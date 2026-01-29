require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcryptjs');

const { initDatabase, TimeSlotModel, BookingModel, BlockedDateModel, AdminModel, ContentModel } = require('./models/database');
const { requireAuth, redirectIfAuth } = require('./middleware/auth');
const { sendBookingConfirmation, sendAdminNotification } = require('./services/emailService');
const multer = require('multer');
const sharp = require('sharp');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session configuration
app.set('trust proxy', 1); // Faire confiance au proxy de Render
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  proxy: true, // Important pour Render
  cookie: { 
    secure: false, // Render gère le HTTPS au niveau du proxy
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 heures
    sameSite: 'lax' // Permet les redirections
  }
}));

// =====================
// ROUTES PUBLIQUES
// =====================

// Helper function pour obtenir le contenu
function getContentMap() {
  const content = ContentModel.getAll();
  const contentMap = {};
  content.forEach(item => {
    contentMap[item.section] = item;
  });
  return contentMap;
}

app.get('/', (req, res) => {
  res.render('index', { page: 'accueil', content: getContentMap() });
});

app.get('/presentation', (req, res) => {
  res.render('presentation', { page: 'presentation', content: getContentMap() });
});

app.get('/interventions', (req, res) => {
  res.render('interventions', { page: 'interventions', content: getContentMap() });
});

app.get('/ressources', (req, res) => {
  res.render('ressources', { page: 'ressources', content: getContentMap() });
});

app.get('/mon-parcours-psy', (req, res) => {
  res.render('mon-parcours-psy', { page: 'mon-parcours-psy', content: getContentMap() });
});

app.get('/rendez-vous', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const availableSlots = TimeSlotModel.getAvailable(today);
  
  const slotsByDate = {};
  availableSlots.forEach(slot => {
    if (!slotsByDate[slot.date]) {
      slotsByDate[slot.date] = [];
    }
    slotsByDate[slot.date].push(slot);
  });
  
  res.render('rendez-vous', { 
    page: 'rendez-vous', 
    slotsByDate,
    success: req.query.success,
    error: req.query.error,
    content: getContentMap()
  });
});

app.post('/api/book-appointment', async (req, res) => {
  try {
    const { slotId, name, email, phone, message, consultation_type } = req.body;
    
    if (!slotId || !name || !email || !phone) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }
    
    // Récupérer les infos du créneau avant de le réserver
    const slots = TimeSlotModel.getAll();
    const slot = slots.find(s => s.id == slotId);
    
    if (!slot || !slot.is_available) {
      return res.status(400).json({ error: 'Ce créneau n\'est plus disponible' });
    }
    
    // Créer la réservation
    BookingModel.create(slotId, name, email, phone, message, consultation_type);
    
    // Envoyer les emails de confirmation
    const bookingData = { 
      client_name: name, 
      client_email: email, 
      client_phone: phone, 
      message,
      consultation_type: consultation_type || 'individuel'
    };
    
    // Email au client (non bloquant)
    sendBookingConfirmation(bookingData, slot).catch(err => {
      console.error('Erreur email client:', err);
    });
    
    // Email à l'admin (non bloquant)
    sendAdminNotification(bookingData, slot).catch(err => {
      console.error('Erreur email admin:', err);
    });
    
    res.json({ success: true, message: 'Rendez-vous réservé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la réservation:', error);
    res.status(500).json({ error: 'Erreur lors de la réservation' });
  }
});

// =====================
// ROUTES ADMIN
// =====================

app.get('/admin/login', redirectIfAuth, (req, res) => {
  res.render('admin/login', { error: req.query.error });
});

app.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log('🔐 Tentative de connexion:', username);
    
    const admin = AdminModel.findByUsername(username);
    
    if (!admin) {
      console.log('❌ Utilisateur non trouvé:', username);
      return res.redirect('/admin/login?error=Identifiants incorrects');
    }
    
    console.log('✅ Utilisateur trouvé');
    const isValidPassword = await bcrypt.compare(password, admin.password);
    
    if (!isValidPassword) {
      console.log('❌ Mot de passe incorrect');
      return res.redirect('/admin/login?error=Identifiants incorrects');
    }
    
    console.log('✅ Mot de passe correct, création session');
    req.session.isAuthenticated = true;
    req.session.adminId = admin.id;
    
    // Forcer la sauvegarde de la session avant de rediriger
    req.session.save((err) => {
      if (err) {
        console.error('❌ Erreur sauvegarde session:', err);
        return res.redirect('/admin/login?error=Erreur de session');
      }
      console.log('✅ Session sauvegardée avec succès');
      console.log('✅ Session créée, redirection vers dashboard');
      res.redirect('/admin/dashboard');
    });
  } catch (error) {
    console.error('❌ Erreur de connexion:', error);
    res.redirect('/admin/login?error=Erreur de connexion');
  }
});

app.get('/admin/dashboard', requireAuth, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 60);
  const endDateStr = endDate.toISOString().split('T')[0];
  
  const slots = TimeSlotModel.getAll(today, endDateStr);
  const bookings = BookingModel.getAll();
  const blockedDates = BlockedDateModel.getAll();
  
  res.render('admin/dashboard', { 
    slots, 
    bookings, 
    blockedDates,
    success: req.query.success,
    error: req.query.error
  });
});

app.post('/admin/api/create-slot', requireAuth, (req, res) => {
  try {
    const { date, time } = req.body;
    TimeSlotModel.create(date, time);
    res.json({ success: true });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de la création du créneau' });
  }
});

app.post('/admin/api/create-recurring-slots', requireAuth, (req, res) => {
  try {
    const { startDate, endDate, times, daysOfWeek } = req.body;
    
    const timesArray = typeof times === 'string' ? times.split(',').map(t => t.trim()) : times;
    const daysArray = typeof daysOfWeek === 'string' 
      ? daysOfWeek.split(',').map(d => parseInt(d.trim()))
      : daysOfWeek.map(d => parseInt(d));
    
    const slots = TimeSlotModel.createRecurring(startDate, endDate, timesArray, daysArray);
    res.json({ success: true, count: slots.length });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de la création des créneaux récurrents' });
  }
});

app.delete('/admin/api/delete-slot/:id', requireAuth, (req, res) => {
  try {
    TimeSlotModel.delete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

app.delete('/admin/api/cancel-booking/:id', requireAuth, (req, res) => {
  try {
    BookingModel.cancel(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annulation' });
  }
});

app.post('/admin/api/block-dates', requireAuth, (req, res) => {
  try {
    const { startDate, endDate, reason } = req.body;
    BlockedDateModel.create(startDate, endDate, reason);
    res.json({ success: true });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors du blocage des dates' });
  }
});

app.delete('/admin/api/unblock-dates/:id', requireAuth, (req, res) => {
  try {
    BlockedDateModel.delete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors du déblocage' });
  }
});

// Configuration Multer pour l'upload d'images
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Type de fichier non supporté. Utilisez JPG, PNG ou WebP.'));
    }
  }
});

// Route d'upload d'image
app.post('/admin/api/upload-image', requireAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }

    const { targetName } = req.body; // Nom cible (ex: "hero-background.jpg")
    
    if (!targetName) {
      return res.status(400).json({ error: 'Nom cible manquant' });
    }

    // Créer le dossier images s'il n'existe pas
    const imagesDir = path.join(__dirname, 'public', 'images');
    try {
      await fs.access(imagesDir);
    } catch {
      await fs.mkdir(imagesDir, { recursive: true });
    }

    // Déterminer l'extension
    const ext = path.extname(targetName) || '.jpg';
    const nameWithoutExt = path.basename(targetName, ext);
    const finalName = `${nameWithoutExt}${ext}`;
    const outputPath = path.join(imagesDir, finalName);

    // Optimiser et sauvegarder l'image avec sharp
    await sharp(req.file.buffer)
      .resize(1600, 1200, { 
        fit: 'inside', 
        withoutEnlargement: true 
      })
      .jpeg({ quality: 85 })
      .toFile(outputPath);

    console.log(`✅ Image uploadée: ${finalName}`);
    res.json({ 
      success: true, 
      filename: finalName,
      path: `/images/${finalName}`
    });

  } catch (error) {
    console.error('❌ Erreur upload:', error);
    res.status(500).json({ error: error.message || 'Erreur lors de l\'upload' });
  }
});

// Routes API pour gérer le contenu du site
app.get('/admin/api/content', requireAuth, (req, res) => {
  try {
    const content = ContentModel.getAll();
    res.json(content);
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du contenu' });
  }
});

app.put('/admin/api/content/:section', requireAuth, (req, res) => {
  try {
    const { section } = req.params;
    const { content_text, content_url } = req.body;
    ContentModel.update(section, content_text, content_url);
    res.json({ success: true });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour' });
  }
});

app.get('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// =====================
// INITIALISATION ET DÉMARRAGE
// =====================

async function startServer() {
  try {
    await initDatabase();
    console.log('✅ Base de données initialisée');

    // Vérifier et créer l'admin
    const existingAdmin = AdminModel.findByUsername('admin');
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    
    if (!existingAdmin) {
      console.log('🔑 Création admin avec mot de passe:', adminPassword.substring(0, 3) + '***');
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      AdminModel.create('admin', hashedPassword);
      console.log('✅ Admin créé avec succès');
    } else {
      console.log('ℹ️ Admin existe déjà');
    }
    
    console.log('👤 Identifiants admin:');
    console.log('   Username: admin');
    console.log('   Password: ' + adminPassword);

    // NOUVEAU : Vérifier le contenu de la base
    const allContent = ContentModel.getAll();
    console.log('📊 Contenu dans la base:', allContent.length, 'éléments');
    allContent.forEach(item => {
      console.log('   -', item.section, ':', item.content_text ? item.content_text.substring(0, 30) + '...' : item.content_url);
    });

    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
      console.log(`📊 Admin: http://localhost:${PORT}/admin/login`);
      console.log(`🔐 SESSION_SECRET défini: ${!!process.env.SESSION_SECRET}`);
      if (!process.env.SESSION_SECRET) {
        console.log('⚠️  ATTENTION: SESSION_SECRET n\'est pas défini!');
      }
    });
  } catch (error) {
    console.error('❌ Erreur lors du démarrage:', error);
    process.exit(1);
  }
}

startServer();
