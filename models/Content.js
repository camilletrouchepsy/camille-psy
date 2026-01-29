const Database = require('./database');

class ContentModel {
  // Initialiser la table content
  static init() {
    const db = Database.getDatabase();
    db.run(`
      CREATE TABLE IF NOT EXISTS content (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section TEXT NOT NULL UNIQUE,
        content_type TEXT NOT NULL,
        content_text TEXT,
        content_url TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insérer le contenu par défaut si la table est vide
    const stmt = db.prepare('SELECT COUNT(*) as count FROM content');
    const result = stmt.get();
    
    if (result.count === 0) {
      this.initializeDefaultContent();
    }
  }

  // Initialiser le contenu par défaut
  static initializeDefaultContent() {
    const defaultContent = [
      // Page d'accueil
      { section: 'home_hero_title', content_type: 'text', content_text: 'Un espace d\'écoute et d\'accompagnement', content_url: null },
      { section: 'home_hero_subtitle', content_type: 'text', content_text: 'Psychologue clinicienne diplômée, je vous accompagne avec bienveillance dans vos moments difficiles et vos questionnements personnels.', content_url: null },
      { section: 'home_hero_image', content_type: 'image', content_text: null, content_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80' },
      
      // Approche
      { section: 'home_approach_title', content_type: 'text', content_text: 'Mon Approche', content_url: null },
      { section: 'home_approach_text', content_type: 'text', content_text: 'Ma pratique s\'inscrit dans une approche intégrative, combinant différents courants thérapeutiques pour s\'adapter au mieux à vos besoins spécifiques. Je privilégie une écoute active et un dialogue authentique, dans un espace confidentiel et sans jugement.', content_url: null },
      
      // Expertises
      { section: 'home_expertise_1_title', content_type: 'text', content_text: 'Anxiété & Stress', content_url: null },
      { section: 'home_expertise_1_text', content_type: 'text', content_text: 'Gestion de l\'anxiété, crises de panique, stress chronique', content_url: null },
      { section: 'home_expertise_2_title', content_type: 'text', content_text: 'Relations & Communication', content_url: null },
      { section: 'home_expertise_2_text', content_type: 'text', content_text: 'Difficultés relationnelles, thérapie de couple, conflits familiaux', content_url: null },
      { section: 'home_expertise_3_title', content_type: 'text', content_text: 'Développement Personnel', content_url: null },
      { section: 'home_expertise_3_text', content_type: 'text', content_text: 'Confiance en soi, estime de soi, transitions de vie', content_url: null },
      
      // Contact
      { section: 'contact_phone', content_type: 'text', content_text: '01 23 45 67 89', content_url: null },
      { section: 'contact_email', content_type: 'text', content_text: 'contact@trouche-psy.fr', content_url: null },
      { section: 'contact_address', content_type: 'text', content_text: '123 Rue de la Santé, 75014 Paris', content_url: null },
    ];

    const stmt = Database.getDatabase().prepare(`
      INSERT INTO content (section, content_type, content_text, content_url)
      VALUES (?, ?, ?, ?)
    `);

    defaultContent.forEach(item => {
      stmt.run(item.section, item.content_type, item.content_text, item.content_url);
    });
  }

  // Récupérer tout le contenu
  static getAll() {
    const stmt = Database.getDatabase().prepare('SELECT * FROM content ORDER BY section');
    return stmt.all();
  }

  // Récupérer un élément de contenu par section
  static getBySection(section) {
    const stmt = Database.getDatabase().prepare('SELECT * FROM content WHERE section = ?');
    return stmt.get(section);
  }

  // Mettre à jour un élément de contenu
  static update(section, contentText, contentUrl) {
    const stmt = Database.getDatabase().prepare(`
      UPDATE content 
      SET content_text = ?, content_url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE section = ?
    `);
    stmt.run(contentText, contentUrl, section);
  }

  // Créer un nouvel élément de contenu
  static create(section, contentType, contentText, contentUrl) {
    const stmt = Database.getDatabase().prepare(`
      INSERT INTO content (section, content_type, content_text, content_url)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(section, contentType, contentText, contentUrl);
  }

  // Supprimer un élément de contenu
  static delete(section) {
    const stmt = Database.getDatabase().prepare('DELETE FROM content WHERE section = ?');
    stmt.run(section);
  }
}

module.exports = ContentModel;
