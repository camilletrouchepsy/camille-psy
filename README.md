# Site Web Cabinet de Psychologie - Trouche-psy.fr

Site professionnel pour cabinet de psychologie avec système de réservation de rendez-vous en ligne.

## 🚀 Fonctionnalités

### Site Public
- ✅ Page d'accueil moderne et professionnelle
- ✅ Page présentation du psychologue
- ✅ Page interventions/services détaillée
- ✅ Page ressources/blog
- ✅ **Système de prise de rendez-vous en ligne**
- ✅ **Popup d'information "Mon Parcours Psy"** (première visite uniquement)
- ✅ Design responsive (mobile, tablette, desktop)

### Administration
- ✅ Connexion sécurisée (authentification)
- ✅ Dashboard de gestion des créneaux
- ✅ **Création de créneaux récurrents** (ex: tous les lundis de 9h à 17h pendant 3 mois)
- ✅ **Blocage de périodes** (vacances, imprévus)
- ✅ Gestion des réservations
- ✅ Visualisation des clients

## 📋 Prérequis

- Node.js 16+ installé
- npm ou yarn
- Un compte Render.com (gratuit) ou un compte GitHub

## 🛠️ Installation Locale

1. **Cloner/télécharger le projet**
```bash
cd trouche-psy-site
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configuration**
   
Modifiez le fichier `.env` :
```env
PORT=3000
SESSION_SECRET=votre_secret_tres_securise_a_changer
ADMIN_PASSWORD=VotreMotDePasseAdmin2026!
NODE_ENV=development
```

⚠️ **IMPORTANT:** Changez `ADMIN_PASSWORD` par un mot de passe sécurisé !

4. **Démarrer le serveur**
```bash
npm start
```

Le site sera accessible à : `http://localhost:3000`

## 🔐 Accès Admin

- URL: `http://localhost:3000/admin/login`
- Username: `admin`
- Password: celui défini dans `.env` (par défaut: `AdminTrouche2026!`)

## 🌐 Déploiement sur Render.com (GRATUIT)

### Méthode 1: Avec GitHub (Recommandé)

1. **Pusher votre code sur GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/VOTRE_USERNAME/trouche-psy.git
git push -u origin main
```

2. **Sur Render.com**
   - Créez un compte sur [render.com](https://render.com)
   - Cliquez sur "New +" → "Web Service"
   - Connectez votre repository GitHub
   - Paramètres :
     - **Name:** `trouche-psy`
     - **Environment:** `Node`
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
     - **Instance Type:** `Free`

3. **Variables d'environnement**
   
   Dans l'onglet "Environment", ajoutez :
   ```
   SESSION_SECRET=votre_secret_securise_unique
   ADMIN_PASSWORD=VotreMotDePasseSecurise
   NODE_ENV=production
   ```

4. **Déployer**
   - Cliquez sur "Create Web Service"
   - Render va déployer automatiquement
   - Votre site sera accessible à : `https://trouche-psy.onrender.com`

### Méthode 2: Sans GitHub

1. Connectez-vous à Render.com
2. Créez un "Web Service"
3. Choisissez "Deploy from Git"
4. Uploadez votre code via l'interface

## 📝 Configuration Personnalisée

### 1. Modifier les informations du site

**Dans les vues (.ejs):**
- Remplacez "Trouche Psy" par votre nom
- Modifiez les coordonnées (téléphone, email, adresse)
- Changez les images

**Images:**
- Les images actuelles utilisent Unsplash
- Remplacez les URLs dans les fichiers `.ejs` par vos propres images

### 2. Modifier le mot de passe admin

Après le premier déploiement:
1. Connectez-vous à l'admin
2. Le mot de passe est celui défini dans `.env`

### 3. Personnaliser les couleurs

Dans `/public/css/style.css`, modifiez les variables:
```css
:root {
    --primary: #2d5f6d;     /* Couleur principale */
    --secondary: #5a9aa8;   /* Couleur secondaire */
    --accent: #d4a574;      /* Couleur d'accent */
    --light: #f5f7f9;       /* Fond clair */
}
```

## 🎯 Utilisation du Système de RDV

### Pour l'Admin:

1. **Créer des créneaux simples:**
   - Allez dans "Créneaux" → "+ Ajouter un créneau"
   - Sélectionnez date et heure
   - Cliquez sur "Créer"

2. **Créer des créneaux récurrents:**
   - Allez dans "Créneaux" → "+ Ajouter un créneau"
   - Onglet "Créneaux récurrents"
   - Choisissez:
     - Date de début et fin
     - Jours de la semaine (ex: Lundi, Mardi, Jeudi)
     - Heures (une par ligne, ex: 09:00, 10:00, 11:00, etc.)
   - Exemple: Créer tous les mardis et jeudis de 9h à 17h pendant 3 mois

3. **Bloquer une période (vacances):**
   - Allez dans "Périodes bloquées"
   - "+ Bloquer une période"
   - Sélectionnez dates de début/fin
   - Ajoutez une raison (ex: "Vacances")
   - Les créneaux dans cette période seront automatiquement supprimés

4. **Gérer les réservations:**
   - Onglet "Réservations"
   - Voir toutes les réservations
   - Annuler si nécessaire (le créneau redevient disponible)

### Pour les Clients:

1. Aller sur "Prendre Rendez-vous"
2. Voir les créneaux disponibles par date
3. Cliquer sur un créneau
4. Remplir le formulaire
5. Confirmer

## 🔄 Auto-déploiement

Avec GitHub + Render:
- Chaque `git push` déclenche un nouveau déploiement automatique
- Pas besoin de configuration supplémentaire

## 📊 Base de données

Le site utilise **sql.js** (SQLite en JavaScript):
- ✅ **Aucune compilation nécessaire** - fonctionne directement sur Windows
- ✅ Pas besoin de Visual Studio Build Tools
- ✅ Installation simple avec `npm install`
- ✅ Gratuit
- ✅ Parfait pour un site de RDV
- ✅ Persistant sur Render avec le bon plan

**Note:** Sur Render gratuit, la base de données peut être réinitialisée lors des redémarrages. Pour éviter cela:
- Passez au plan payant ($7/mois)
- Ou utilisez une base externe (PostgreSQL gratuite sur Railway)

## 🎨 Technologies Utilisées

- **Backend:** Node.js + Express
- **Base de données:** sql.js (SQLite en JavaScript)
- **Template Engine:** EJS
- **Authentification:** express-session + bcryptjs
- **Frontend:** HTML5, CSS3, JavaScript vanilla
- **Fonts:** Google Fonts (Crimson Pro + Outfit)

## 📞 Support

Pour toute question sur le code ou le déploiement, contactez-moi !

## 🔐 Sécurité

- ⚠️ Changez TOUJOURS `SESSION_SECRET` et `ADMIN_PASSWORD` en production
- ⚠️ Ne commitez JAMAIS le fichier `.env` sur GitHub
- ⚠️ Utilisez des mots de passe forts

## 📜 Licence

Ce projet est libre d'utilisation pour votre cabinet.

---

**Bon déploiement ! 🚀**
