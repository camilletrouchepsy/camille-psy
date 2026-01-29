const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../database.db');
let db = null;

// Initialiser la base de données
async function initDatabase() {
  const SQL = await initSqlJs();
  
  // Charger la base de données existante ou créer une nouvelle
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Créer les tables
  db.run(`
    CREATE TABLE IF NOT EXISTS time_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      is_available INTEGER DEFAULT 1,
      is_recurring INTEGER DEFAULT 0,
      recurrence_type TEXT,
      recurrence_end_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slot_id INTEGER NOT NULL,
      client_name TEXT NOT NULL,
      client_email TEXT NOT NULL,
      client_phone TEXT NOT NULL,
      consultation_type TEXT DEFAULT 'individuel',
      message TEXT,
      status TEXT DEFAULT 'pending',
      payment_status TEXT DEFAULT 'pending',
      payment_intent_id TEXT,
      payment_amount INTEGER,
      daily_room_url TEXT,
      daily_room_name TEXT,
      daily_room_token TEXT,
      video_access_token TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (slot_id) REFERENCES time_slots(id)
    )
  `);
  
  // Migration: Ajouter les colonnes si elles n'existent pas
  try {
    db.run(`ALTER TABLE bookings ADD COLUMN consultation_type TEXT DEFAULT 'individuel'`);
  } catch(e) { /* Column already exists */ }
  
  try {
    db.run(`ALTER TABLE bookings ADD COLUMN payment_status TEXT DEFAULT 'pending'`);
  } catch(e) { /* Column already exists */ }
  
  try {
    db.run(`ALTER TABLE bookings ADD COLUMN payment_intent_id TEXT`);
  } catch(e) { /* Column already exists */ }
  
  try {
    db.run(`ALTER TABLE bookings ADD COLUMN payment_amount INTEGER`);
  } catch(e) { /* Column already exists */ }
  
  try {
    db.run(`ALTER TABLE bookings ADD COLUMN daily_room_url TEXT`);
  } catch(e) { /* Column already exists */ }
  
  try {
    db.run(`ALTER TABLE bookings ADD COLUMN daily_room_name TEXT`);
  } catch(e) { /* Column already exists */ }
  
  try {
    db.run(`ALTER TABLE bookings ADD COLUMN daily_room_token TEXT`);
  } catch(e) { /* Column already exists */ }
  
  try {
    db.run(`ALTER TABLE bookings ADD COLUMN video_access_token TEXT`);
  } catch(e) { /* Column already exists */ }

  db.run(`
    CREATE TABLE IF NOT EXISTS blocked_dates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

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

  saveDatabase();
  
  // Initialiser le contenu par défaut si nécessaire
  console.log('🔍 Vérification du contenu de la base...');
  const countStmt = db.prepare('SELECT COUNT(*) as count FROM content');
  const countResult = countStmt.getAsObject();
  countStmt.free();
  
  console.log('📊 Nombre d\'éléments de contenu trouvés:', countResult.count);
  console.log('📊 Type de countResult.count:', typeof countResult.count);
  
  if (!countResult.count || countResult.count === 0) {
    console.log('⚠️  Table content vide, initialisation du contenu par défaut...');
    
    const defaultContent = [
      // NAVIGATION
      ['site_name', 'text', 'Trouche Psy', null],
      
      // HERO SECTION
      ['home_hero_subtitle_cabinet', 'text', 'CABINET DE PSYCHOLOGIE', null],
      ['home_hero_title', 'text', "Un espace d'écoute et d'accompagnement", null],
      ['home_hero_subtitle', 'text', "Psychologue clinicienne diplômée, je vous accompagne avec bienveillance dans vos moments difficiles et vos questionnements personnels.", null],
      ['home_hero_background', 'image', 'background.jpg', null],
      
      // À PROPOS SECTION
      ['home_about_title', 'text', 'Bienvenue sur mon site', null],
      ['home_about_text', 'text', "Psychologue diplômée, je vous propose un accompagnement personnalisé dans un cadre bienveillant et confidentiel. Mon approche intégrative combine plusieurs méthodes thérapeutiques adaptées à vos besoins spécifiques. Que vous traversiez une période difficile ou que vous souhaitiez mieux vous comprendre, je suis là pour vous soutenir.", null],
      
      // MON APPROCHE SECTION
      ['home_approach_title', 'text', 'Mon Approche', null],
      ['home_approach_text', 'text', "Ma pratique s'inscrit dans une approche intégrative, combinant différents courants thérapeutiques pour s'adapter au mieux à vos besoins spécifiques.", null],
      
      // Mon Approche - Valeur 1
      ['approach_value1_icon', 'image', 'bienveillance.png', null],
      ['approach_value1_title', 'text', 'Bienveillance', null],
      ['approach_value1_text', 'text', "Un accueil chaleureux et une écoute sans jugement pour vous permettre de vous exprimer en toute liberté dans un espace sécurisé.", null],
      
      // Mon Approche - Valeur 2
      ['approach_value2_icon', 'image', 'introspection.png', null],
      ['approach_value2_title', 'text', 'Introspection', null],
      ['approach_value2_text', 'text', "Un accompagnement pour explorer vos pensées et émotions, mieux vous comprendre et développer votre conscience de soi.", null],
      
      // Mon Approche - Valeur 3
      ['approach_value3_icon', 'image', 'compassion.png', null],
      ['approach_value3_title', 'text', 'Compassion', null],
      ['approach_value3_text', 'text', "Une approche empathique centrée sur vos besoins, respectueuse de votre rythme et de votre singularité.", null],
      
      // EXPERTISES SECTION
      ['home_expertise_title', 'text', 'Mes Services', null],
      
      // Service 1 - Psychothérapie Individuelle
      ['service1_image', 'image', 'psychotherapie.jpg', null],
      ['service1_title', 'text', 'Psychothérapie Individuelle', null],
      ['service1_summary', 'text', "Accompagnement personnalisé dans un cadre bienveillant pour surmonter vos difficultés et développer votre potentiel.", null],
      
      // Service 2 - Thérapie couple/familiale/groupe
      ['service2_image', 'image', 'couple-famille.jpg', null],
      ['service2_title', 'text', 'Thérapie couple/familiale/groupe', null],
      ['service2_summary', 'text', "Travail relationnel en couple, famille ou groupe pour améliorer la communication et résoudre les conflits.", null],
      
      // Service 3 - Analyse de la pratique
      ['service3_image', 'image', 'analyse-pratique.jpg', null],
      ['service3_title', 'text', 'Analyse de la pratique', null],
      ['service3_summary', 'text', "Supervision et analyse de la pratique dédiées aux professionnels, avec déplacement sur site possible.", null],
      
      // Service 4 - Intervention domicile et visioconférence
      ['service4_image', 'image', 'domicile-visio.jpg', null],
      ['service4_title', 'text', 'Intervention domicile et visioconférence', null],
      ['service4_summary', 'text', "Consultations flexibles à votre domicile ou en visioconférence pour s'adapter à vos contraintes.", null],
      
      // ========================================
      // PAGE PRÉSENTATION
      // ========================================
      
      // HEADER
      ['presentation_header_title', 'text', 'Présentation', null],
      ['presentation_header_subtitle', 'text', 'Découvrez mon parcours et mon approche thérapeutique', null],
      
      // QUI SUIS-JE
      ['presentation_about_title', 'text', 'Qui suis-je ?', null],
      ['presentation_about_text1', 'text', "Psychologue clinicien(ne) diplômé(e) d'État, je pratique depuis plusieurs années dans le domaine de la psychologie et de la psychothérapie. Passionné(e) par l'accompagnement des personnes en souffrance, j'ai développé une expertise dans la prise en charge des troubles anxieux, dépressifs et des difficultés relationnelles.", null],
      ['presentation_about_text2', 'text', "Ma pratique s'inscrit dans une approche intégrative, alliant différentes méthodes thérapeutiques pour répondre au mieux aux besoins spécifiques de chaque personne. Je crois fermement en la capacité de chacun à évoluer et à trouver ses propres ressources pour surmonter les épreuves de la vie.", null],
      ['presentation_about_image', 'image', 'psychologue.jpg', null],
      
      // FORMATION
      ['presentation_formation_title', 'text', 'Formation & Qualifications', null],
      
      ['formation1_year', 'text', '2015-2020', null],
      ['formation1_title', 'text', 'Master 2 en Psychologie Clinique', null],
      ['formation1_description', 'text', 'Université [Nom de l\'Université] - Spécialisation en psychopathologie et psychothérapie', null],
      
      ['formation2_year', 'text', '2020-2022', null],
      ['formation2_title', 'text', 'Formation en Thérapies Comportementales et Cognitives', null],
      ['formation2_description', 'text', 'Institut de formation agréé - Certification en TCC', null],
      
      ['formation3_year', 'text', '2022-2024', null],
      ['formation3_title', 'text', 'Formation en Thérapie de Couple et Familiale', null],
      ['formation3_description', 'text', 'Formation continue - Approche systémique', null],
      
      ['formation4_year', 'text', 'Depuis 2024', null],
      ['formation4_title', 'text', 'Formation continue en Mindfulness (Pleine Conscience)', null],
      ['formation4_description', 'text', 'Programme MBSR - Gestion du stress par la pleine conscience', null],
      
      // PHILOSOPHIE
      ['presentation_philosophy_title', 'text', 'Ma Philosophie', null],
      
      ['philosophy1_icon', 'text', '🌱', null],
      ['philosophy1_title', 'text', 'Approche Humaniste', null],
      ['philosophy1_text', 'text', 'Je considère chaque personne dans sa globalité, avec ses forces et ses faiblesses. Mon rôle est de vous accompagner avec bienveillance dans votre cheminement personnel, en respectant votre rythme et vos choix.', null],
      
      ['philosophy2_icon', 'text', '🤝', null],
      ['philosophy2_title', 'text', 'Relation Thérapeutique', null],
      ['philosophy2_text', 'text', 'La qualité de la relation thérapeutique est au cœur de mon travail. Je m\'engage à créer un espace sécurisant où vous pourrez vous exprimer librement, sans jugement, dans la confidentialité la plus totale.', null],
      
      ['philosophy3_icon', 'text', '🎯', null],
      ['philosophy3_title', 'text', 'Approche Personnalisée', null],
      ['philosophy3_text', 'text', 'Chaque personne est unique. C\'est pourquoi j\'adapte ma méthode de travail à vos besoins spécifiques, en puisant dans différentes approches thérapeutiques pour vous offrir l\'accompagnement le plus adapté.', null],
      
      // ========================================
      // PAGE INTERVENTIONS / TARIF
      // ========================================
      
      // HEADER
      ['interventions_header_title', 'text', 'Mes Interventions', null],
      ['interventions_header_subtitle', 'text', 'Des accompagnements adaptés à vos besoins', null],
      
      // SERVICE DÉTAILLÉ 1 - Psychothérapie Individuelle
      ['service_detail1_image', 'image', 'psychotherapie-detail.jpg', null],
      ['service_detail1_title', 'text', 'Psychothérapie Individuelle', null],
      ['service_detail1_intro', 'text', 'Un accompagnement personnalisé pour surmonter vos difficultés psychologiques et émotionnelles, retrouver un équilibre de vie et développer votre potentiel.', null],
      ['service_detail1_for_who', 'text', 'Personnes souffrant d\'anxiété, de stress chronique ou d\'angoisse|Troubles dépressifs, humeur basse, perte de motivation|Difficultés relationnelles et conflits interpersonnels|Traumatismes psychologiques et événements de vie difficiles|Questionnements existentiels et recherche de sens', null],
      ['service_detail1_how_title', 'text', 'Comment se déroule l\'accompagnement ?', null],
      ['service_detail1_how_text', 'text', 'Les séances durent généralement 50 minutes et se déroulent à un rythme adapté à vos besoins (hebdomadaire, bimensuel). Lors de la première séance, nous faisons le point sur votre situation, vos attentes et définissons ensemble les objectifs thérapeutiques.', null],
      
      // SERVICE DÉTAILLÉ 2 - Thérapie de Couple et Familiale
      ['service_detail2_image', 'image', 'couple-detail.jpg', null],
      ['service_detail2_title', 'text', 'Thérapie de Couple et Familiale', null],
      ['service_detail2_intro', 'text', 'Un espace neutre et bienveillant pour améliorer la communication, résoudre les conflits et renforcer les liens affectifs au sein du couple ou de la famille.', null],
      ['service_detail2_for_who', 'text', 'Couples en difficulté de communication|Conflits récurrents et incompréhensions|Crises relationnelles (infidélité, séparation envisagée)|Familles confrontées à des tensions intergénérationnelles|Difficultés dans l\'éducation des enfants', null],
      ['service_detail2_how_title', 'text', 'L\'approche systémique', null],
      ['service_detail2_how_text', 'text', 'Je travaille avec une approche systémique qui considère les interactions entre les membres du couple ou de la famille. L\'objectif est de comprendre les dynamiques relationnelles et de trouver ensemble de nouvelles façons de fonctionner ensemble.', null],
      
      // SERVICE DÉTAILLÉ 3 - Gestion du Stress
      ['service_detail3_image', 'image', 'stress-detail.jpg', null],
      ['service_detail3_title', 'text', 'Gestion du Stress et des Émotions', null],
      ['service_detail3_intro', 'text', 'Apprenez à identifier, comprendre et gérer vos émotions grâce à des techniques concrètes et des outils pratiques issus des thérapies comportementales et de la pleine conscience.', null],
      ['service_detail3_for_who', 'text', 'Exercices de relaxation et de respiration|Méditation de pleine conscience (Mindfulness)|Techniques de gestion de l\'anxiété (TCC)|Restructuration cognitive des pensées stressantes|Développement de stratégies d\'adaptation (coping)', null],
      ['service_detail3_how_title', 'text', 'Les bénéfices', null],
      ['service_detail3_how_text', 'text', 'Ces approches vous permettront de mieux gérer votre stress au quotidien, d\'améliorer votre bien-être émotionnel, de développer votre résilience et de retrouver un sentiment de calme et de contrôle dans votre vie.', null],
      
      // SERVICE DÉTAILLÉ 4 - Développement Personnel
      ['service_detail4_image', 'image', 'developpement-detail.jpg', null],
      ['service_detail4_title', 'text', 'Développement Personnel', null],
      ['service_detail4_intro', 'text', 'Un accompagnement pour mieux vous connaître, identifier vos ressources internes et atteindre vos objectifs personnels et professionnels.', null],
      ['service_detail4_for_who', 'text', 'Manque de confiance en soi|Questionnements sur l\'orientation professionnelle|Besoin de clarifier ses valeurs et priorités|Souhait de développer son potentiel|Transitions de vie importantes', null],
      ['service_detail4_how_title', 'text', 'Une démarche personnalisée', null],
      ['service_detail4_how_text', 'text', 'Ensemble, nous travaillons à l\'identification de vos forces, à la définition d\'objectifs clairs et à la mise en place d\'actions concrètes pour avancer vers la vie que vous souhaitez mener.', null],
      
      // TARIFS
      ['tarifs_title', 'text', 'Tarifs & Modalités', null],
      
      ['tarif1_title', 'text', 'Séance Individuelle', null],
      ['tarif1_price', 'text', '60€', null],
      ['tarif1_duration', 'text', '50 minutes', null],
      ['tarif1_features', 'text', 'Première consultation|Suivi thérapeutique|Bilan et évaluation', null],
      
      ['tarif2_title', 'text', 'Thérapie de Couple', null],
      ['tarif2_price', 'text', '80€', null],
      ['tarif2_duration', 'text', '1h15', null],
      ['tarif2_features', 'text', 'Séance de couple|Thérapie familiale|Suivi régulier', null],
      ['tarif2_featured', 'text', 'true', null],
      
      ['tarif3_title', 'text', 'Consultation en ligne', null],
      ['tarif3_price', 'text', '55€', null],
      ['tarif3_duration', 'text', '50 minutes', null],
      ['tarif3_features', 'text', 'Visioconférence sécurisée|Même qualité d\'accompagnement|Flexibilité horaire', null],
      
      ['tarifs_info_refund', 'text', 'Les consultations chez un psychologue ne sont pas remboursées par la Sécurité sociale, mais certaines mutuelles proposent une prise en charge partielle. N\'hésitez pas à vous renseigner auprès de votre mutuelle.', null],
      ['tarifs_info_cancellation', 'text', 'Toute séance non annulée 48h à l\'avance est due.', null],
      
      // ========================================
      // PAGE MON PARCOURS PSY
      // ========================================
      
      // HEADER
      ['parcours_header_title', 'text', 'Mon Parcours Psy', null],
      ['parcours_header_subtitle', 'text', 'Vos séances peuvent être remboursées', null],
      
      // INTRO
      ['parcours_intro_icon', 'text', '💚', null],
      ['parcours_intro_title', 'text', 'Le dispositif "Mon soutien psy"', null],
      ['parcours_intro_text', 'text', 'Depuis avril 2022, l\'Assurance Maladie propose un dispositif de remboursement des consultations de psychologues pour les personnes âgées de 3 ans et plus.', null],
      
      // COMMENT ÇA FONCTIONNE
      ['parcours_steps_title', 'text', 'Comment ça fonctionne ?', null],
      
      ['parcours_step1_title', 'text', 'Consultez votre médecin', null],
      ['parcours_step1_text', 'text', 'Prenez rendez-vous avec votre médecin traitant qui évaluera votre situation et vous prescrira des séances si nécessaire.', null],
      
      ['parcours_step2_title', 'text', 'Première séance d\'évaluation', null],
      ['parcours_step2_text', 'text', 'Cette séance permet d\'évaluer vos besoins et de définir le suivi adapté.', null],
      
      ['parcours_step3_title', 'text', 'Jusqu\'à 8 séances remboursées', null],
      ['parcours_step3_text', 'text', 'Vous bénéficiez de la prise en charge de 7 séances de suivi après l\'évaluation initiale.', null],
      
      ['parcours_step4_title', 'text', 'Remboursement automatique', null],
      ['parcours_step4_text', 'text', 'Les séances sont remboursées à 60% par l\'Assurance Maladie, le reste par votre mutuelle.', null],
      
      // TARIFS
      ['parcours_tarifs_title', 'text', 'Tarifs des séances remboursées', null],
      
      ['parcours_tarif1_title', 'text', 'Séance d\'évaluation', null],
      ['parcours_tarif1_price', 'text', '40€', null],
      ['parcours_tarif1_text', 'text', 'Remboursée à 60% par l\'Assurance Maladie', null],
      
      ['parcours_tarif2_title', 'text', 'Séances de suivi', null],
      ['parcours_tarif2_price', 'text', '30€', null],
      ['parcours_tarif2_text', 'text', 'Remboursées à 60% par l\'Assurance Maladie', null],
      
      // CONDITIONS
      ['parcours_conditions_title', 'text', 'Conditions d\'accès', null],
      ['parcours_conditions_list', 'text', 'Être âgé de 3 ans ou plus|Avoir une prescription du médecin traitant|Consulter un psychologue conventionné|Souffrir de troubles psychiques d\'intensité légère à modérée', null],
      
      // ALERTE
      ['parcours_alert_title', 'text', '📋 Important', null],
      ['parcours_alert_text', 'text', 'Le dispositif Mon soutien psy s\'adresse aux personnes présentant des troubles d\'intensité légère à modérée. Pour des troubles plus sévères, votre médecin vous orientera vers un psychiatre.', null],
      
      // PLUS D'INFOS
      ['parcours_more_title', 'text', 'Plus d\'informations', null],
      ['parcours_more_text', 'text', 'Pour en savoir plus sur le dispositif et vérifier votre éligibilité :', null],
      ['parcours_more_url', 'text', 'https://www.ameli.fr/assure/remboursements/rembourse/remboursement-seance-psychologue-mon-soutien-psy', null],
      
      // SIDEBAR
      ['parcours_sidebar1_title', 'text', 'Besoin d\'aide ?', null],
      ['parcours_sidebar1_text', 'text', 'N\'hésitez pas à me contacter pour toute question concernant le dispositif Mon soutien psy.', null],
      
      ['parcours_sidebar2_title', 'text', 'En bref', null],
      ['parcours_fact1_number', 'text', '8 séances', null],
      ['parcours_fact1_text', 'text', 'par personne et par an', null],
      ['parcours_fact2_number', 'text', '60%', null],
      ['parcours_fact2_text', 'text', 'remboursés par l\'Assurance Maladie', null],
      ['parcours_fact3_number', 'text', '40%', null],
      ['parcours_fact3_text', 'text', 'pris en charge par votre mutuelle', null],
      
      // ========================================
      // PAGE RESSOURCES
      // ========================================
      
      // HEADER
      ['ressources_header_title', 'text', 'Ressources', null],
      ['ressources_header_subtitle', 'text', 'Articles, conseils et outils pour votre bien-être', null],
      
      // ARTICLE 1
      ['article1_image', 'image', 'anxiete.jpg', null],
      ['article1_date', 'text', '15 Janvier 2026', null],
      ['article1_category', 'text', 'Santé mentale', null],
      ['article1_title', 'text', 'Comprendre et gérer l\'anxiété au quotidien', null],
      ['article1_text', 'text', 'L\'anxiété est une réaction naturelle de notre corps face à une situation perçue comme menaçante ou stressante. Si elle peut être utile dans certains contextes (en nous préparant à réagir face au danger), elle devient problématique lorsqu\'elle est excessive ou chronique.|Il existe plusieurs techniques efficaces pour gérer l\'anxiété au quotidien. La respiration profonde, par exemple, permet d\'activer le système nerveux parasympathique et de calmer les réactions physiques de l\'anxiété. La pratique régulière de la pleine conscience aide également à prendre du recul par rapport aux pensées anxieuses et à les observer sans jugement.|Les thérapies comportementales et cognitives (TCC) ont démontré leur efficacité dans le traitement des troubles anxieux. Elles permettent d\'identifier les pensées automatiques négatives, de les remettre en question et de développer des stratégies d\'adaptation plus fonctionnelles.', null],
      ['article1_tags', 'text', '#anxiété|#gestiondustress|#TCC', null],
      
      // ARTICLE 2
      ['article2_image', 'image', 'meditation.jpg', null],
      ['article2_date', 'text', '8 Janvier 2026', null],
      ['article2_category', 'text', 'Pleine conscience', null],
      ['article2_title', 'text', 'Les bienfaits de la méditation de pleine conscience', null],
      ['article2_text', 'text', 'La méditation de pleine conscience, ou mindfulness, consiste à porter intentionnellement son attention sur l\'instant présent, sans jugement. Cette pratique millénaire, aujourd\'hui validée par de nombreuses études scientifiques, offre de multiples bénéfices pour la santé mentale et physique.|Les recherches ont démontré que la pratique régulière de la méditation de pleine conscience permet de réduire significativement le stress, l\'anxiété et les symptômes dépressifs. Elle améliore également la qualité du sommeil, la concentration et la régulation émotionnelle.|Pour débuter, nul besoin de longues heures de pratique. Commencer par 5 à 10 minutes par jour suffit. L\'essentiel est la régularité. Vous pouvez commencer par observer votre respiration, en portant attention aux sensations de l\'air qui entre et sort de vos narines, au mouvement de votre abdomen.', null],
      ['article2_tags', 'text', '#méditation|#pleineconscienceconsciousness|#bienêtre', null],
      
      // ARTICLE 3
      ['article3_image', 'image', 'estime.jpg', null],
      ['article3_date', 'text', '1 Janvier 2026', null],
      ['article3_category', 'text', 'Développement personnel', null],
      ['article3_title', 'text', 'Cultiver l\'estime de soi', null],
      ['article3_text', 'text', 'L\'estime de soi est le regard que nous portons sur nous-mêmes, la valeur que nous nous accordons. Elle se construit tout au long de la vie, influencée par nos expériences, nos relations et nos réussites comme nos échecs.|Une bonne estime de soi ne signifie pas se croire parfait, mais plutôt s\'accepter avec ses forces et ses faiblesses. C\'est reconnaître sa valeur intrinsèque en tant qu\'être humain, indépendamment de ses performances ou du regard des autres.|Pour renforcer votre estime de soi, commencez par identifier vos qualités et vos réussites, même les plus petites. Pratiquez l\'auto-compassion : parlez-vous comme vous parleriez à un ami cher. Fixez-vous des objectifs réalistes et célébrez vos progrès. N\'hésitez pas à demander de l\'aide si nécessaire.', null],
      ['article3_tags', 'text', '#estime|#confiance|#développement', null],
      
      // FOOTER
      ['footer_title', 'text', 'Trouche Psy', null],
      ['footer_description', 'text', "Cabinet de psychologie dédié à votre bien-être mental et émotionnel. Un accompagnement bienveillant et professionnel pour vous aider à surmonter vos difficultés et à vous épanouir.", null],
      ['contact_phone', 'text', '01 23 45 67 89', null],
      ['contact_email', 'text', 'contact@trouche-psy.fr', null],
      ['contact_address', 'text', '123 Rue de la Santé, 75014 Paris', null]
    ];
    
    console.log('📝 Insertion de', defaultContent.length, 'éléments de contenu...');
    
    const insertStmt = db.prepare('INSERT INTO content (section, content_type, content_text, content_url) VALUES (?, ?, ?, ?)');
    defaultContent.forEach((item, index) => {
      console.log('  → Insertion #' + (index + 1) + ':', item[0]);
      insertStmt.run(item);
    });
    insertStmt.free();
    saveDatabase();
    
    console.log('✅ Contenu par défaut initialisé avec succès !');
  } else {
    console.log('✅ La table content contient déjà des données');
  }
  
  return db;
}

// Sauvegarder la base de données dans un fichier
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

// Fonctions pour les créneaux
const TimeSlotModel = {
  // Créer un créneau simple
  create(date, time) {
    db.run('INSERT INTO time_slots (date, time) VALUES (?, ?)', [date, time]);
    saveDatabase();
    return { success: true };
  },

  // Créer des créneaux récurrents
  createRecurring(startDate, endDate, times, daysOfWeek) {
    const slots = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    while (start <= end) {
      const dayOfWeek = start.getDay();
      
      if (daysOfWeek.includes(dayOfWeek)) {
        times.forEach(time => {
          const dateStr = start.toISOString().split('T')[0];
          slots.push([dateStr, time]);
        });
      }
      
      start.setDate(start.getDate() + 1);
    }

    const stmt = db.prepare('INSERT INTO time_slots (date, time, is_recurring) VALUES (?, ?, 1)');
    slots.forEach(slot => {
      stmt.run(slot);
    });
    stmt.free();
    saveDatabase();
    
    return { success: true, count: slots.length };
  },

  // Récupérer tous les créneaux
  getAll(startDate, endDate) {
    let query = 'SELECT * FROM time_slots WHERE 1=1';
    const params = [];
    
    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }
    
    query += ' ORDER BY date, time';
    
    const stmt = db.prepare(query);
    stmt.bind(params);
    
    const slots = [];
    while (stmt.step()) {
      slots.push(stmt.getAsObject());
    }
    stmt.free();
    
    return slots;
  },

  // Récupérer les créneaux disponibles
  getAvailable(startDate) {
    const stmt = db.prepare('SELECT * FROM time_slots WHERE date >= ? AND is_available = 1 ORDER BY date, time');
    stmt.bind([startDate]);
    
    const slots = [];
    while (stmt.step()) {
      slots.push(stmt.getAsObject());
    }
    stmt.free();
    
    return slots;
  },

  // Marquer un créneau comme indisponible
  markUnavailable(id) {
    db.run('UPDATE time_slots SET is_available = 0 WHERE id = ?', [id]);
    saveDatabase();
  },

  // Marquer un créneau comme disponible
  markAvailable(id) {
    db.run('UPDATE time_slots SET is_available = 1 WHERE id = ?', [id]);
    saveDatabase();
  },

  // Supprimer un créneau
  delete(id) {
    db.run('DELETE FROM time_slots WHERE id = ?', [id]);
    saveDatabase();
  },

  // Supprimer les créneaux dans une période
  deleteInPeriod(startDate, endDate) {
    db.run('DELETE FROM time_slots WHERE date >= ? AND date <= ?', [startDate, endDate]);
    saveDatabase();
  }
};

// Fonctions pour les réservations
const BookingModel = {
  // Créer une réservation
  create(slotId, clientName, clientEmail, clientPhone, message, consultationType = 'individuel') {
    db.run('INSERT INTO bookings (slot_id, client_name, client_email, client_phone, message, consultation_type) VALUES (?, ?, ?, ?, ?, ?)',
      [slotId, clientName, clientEmail, clientPhone, message || '', consultationType]);
    saveDatabase();
    
    // Marquer le créneau comme indisponible
    TimeSlotModel.markUnavailable(slotId);
    
    return { success: true };
  },

  // Récupérer toutes les réservations
  getAll() {
    const stmt = db.prepare(`
      SELECT b.*, t.date, t.time 
      FROM bookings b 
      JOIN time_slots t ON b.slot_id = t.id 
      ORDER BY t.date DESC, t.time DESC
    `);
    
    const bookings = [];
    while (stmt.step()) {
      bookings.push(stmt.getAsObject());
    }
    stmt.free();
    
    return bookings;
  },

  // Annuler une réservation
  cancel(id) {
    // Récupérer le slot_id avant de supprimer
    const stmt = db.prepare('SELECT slot_id FROM bookings WHERE id = ?');
    stmt.bind([id]);
    
    let slotId = null;
    if (stmt.step()) {
      slotId = stmt.getAsObject().slot_id;
    }
    stmt.free();
    
    // Supprimer la réservation
    db.run('DELETE FROM bookings WHERE id = ?', [id]);
    saveDatabase();
    
    // Libérer le créneau
    if (slotId) {
      TimeSlotModel.markAvailable(slotId);
    }
    
    return { success: true };
  }
};

// Fonctions pour les périodes bloquées
const BlockedDateModel = {
  // Créer un blocage de période
  create(startDate, endDate, reason) {
    db.run('INSERT INTO blocked_dates (start_date, end_date, reason) VALUES (?, ?, ?)',
      [startDate, endDate, reason || '']);
    saveDatabase();
    
    // Supprimer les créneaux dans cette période
    TimeSlotModel.deleteInPeriod(startDate, endDate);
    
    return { success: true };
  },

  // Récupérer toutes les périodes bloquées
  getAll() {
    const stmt = db.prepare('SELECT * FROM blocked_dates ORDER BY start_date DESC');
    
    const periods = [];
    while (stmt.step()) {
      periods.push(stmt.getAsObject());
    }
    stmt.free();
    
    return periods;
  },

  // Supprimer un blocage
  delete(id) {
    db.run('DELETE FROM blocked_dates WHERE id = ?', [id]);
    saveDatabase();
    return { success: true };
  }
};

// Fonctions pour les admins
const AdminModel = {
  // Créer un admin
  create(username, hashedPassword) {
    db.run('INSERT INTO admin_users (username, password) VALUES (?, ?)', 
      [username, hashedPassword]);
    saveDatabase();
    return { success: true };
  },

  // Trouver un admin par username
  findByUsername(username) {
    const stmt = db.prepare('SELECT * FROM admin_users WHERE username = ?');
    stmt.bind([username]);
    
    if (stmt.step()) {
      const result = stmt.getAsObject();
      stmt.free();
      return result;
    }
    
    stmt.free();
    return null;
  }
};

// Fonctions pour le contenu du site
const ContentModel = {
  // Récupérer tout le contenu
  getAll() {
    const stmt = db.prepare('SELECT * FROM content ORDER BY section');
    const contents = [];
    while (stmt.step()) {
      contents.push(stmt.getAsObject());
    }
    stmt.free();
    return contents;
  },

  // Récupérer un élément de contenu par section
  getBySection(section) {
    const stmt = db.prepare('SELECT * FROM content WHERE section = ?');
    stmt.bind([section]);
    
    if (stmt.step()) {
      const result = stmt.getAsObject();
      stmt.free();
      return result;
    }
    
    stmt.free();
    return null;
  },

  // Mettre à jour un élément de contenu
  update(section, contentText, contentUrl) {
    db.run('UPDATE content SET content_text = ?, content_url = ?, updated_at = CURRENT_TIMESTAMP WHERE section = ?',
      [contentText, contentUrl, section]);
    saveDatabase();
  },

  // Créer un nouvel élément de contenu
  create(section, contentType, contentText, contentUrl) {
    db.run('INSERT INTO content (section, content_type, content_text, content_url) VALUES (?, ?, ?, ?)',
      [section, contentType, contentText, contentUrl]);
    saveDatabase();
  }
};

module.exports = {
  initDatabase,
  saveDatabase,
  TimeSlotModel,
  BookingModel,
  BlockedDateModel,
  AdminModel,
  ContentModel
};
