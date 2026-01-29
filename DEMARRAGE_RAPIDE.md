# 🚀 DÉMARRAGE RAPIDE

## Installation en 3 étapes

### 1. Installer Node.js
- Téléchargez et installez Node.js depuis https://nodejs.org
- Version recommandée: 18 LTS ou plus récent

### 2. Installer les dépendances
Ouvrez un terminal dans le dossier du projet et tapez:
```bash
npm install
```

### 3. Démarrer le serveur
```bash
npm start
```

Votre site sera accessible à: **http://localhost:3000**

## 🔐 Accès Admin

- URL: http://localhost:3000/admin/login
- Username: **admin**
- Password: **AdminTrouche2026!**

⚠️ Changez ce mot de passe dans le fichier `.env`

## 📝 Personnalisation Rapide

### Changer votre nom et coordonnées:
1. Ouvrez les fichiers dans `/views/`
2. Recherchez "Trouche" et remplacez par votre nom
3. Modifiez téléphone/email dans les fichiers:
   - `views/index.ejs`
   - `views/partials/footer.ejs`

### Changer les couleurs:
1. Ouvrez `/public/css/style.css`
2. Ligne 1-5: modifiez les variables CSS
```css
--primary: #2d5f6d;    /* Votre couleur principale */
--accent: #d4a574;     /* Votre couleur d'accent */
```

### Remplacer les images:
- Les images actuelles sont des liens Unsplash
- Remplacez les URLs dans les fichiers .ejs par vos images

## 🌐 Déployer sur Internet (Gratuit)

### Option 1: Render.com (Recommandé)
1. Créez un compte sur https://render.com
2. Cliquez "New +" → "Web Service"
3. Connectez votre GitHub ou uploadez votre code
4. Render déploie automatiquement !

### Option 2: GitHub + Render
1. Créez un repo GitHub
2. Pushez votre code:
```bash
git init
git add .
git commit -m "Initial commit"
git push
```
3. Sur Render, connectez le repo
4. Déployez automatiquement à chaque push !

## ❓ Problèmes fréquents

**"npm n'est pas reconnu"**
→ Node.js n'est pas installé ou pas dans le PATH

**"Port 3000 déjà utilisé"**
→ Changez le port dans `.env`: `PORT=3001`

**"Cannot connect to database"**
→ Supprimez `database.db` et redémarrez

## 📚 Documentation complète

Consultez `README.md` pour plus de détails !

---

**Besoin d'aide ? Contactez-moi !**
