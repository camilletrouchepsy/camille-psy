# 🎯 Popup "Mon Parcours Psy" - Guide d'utilisation

## Fonctionnement

Un popup élégant s'affiche automatiquement **uniquement lors de la première visite** d'un utilisateur sur votre site.

### Contenu du popup :
- 💚 Icône animée
- **Titre :** "Connaissez-vous Mon Parcours Psy ?"
- **Message :** Information sur le remboursement des séances
- **Bouton "En savoir plus" :** Lien vers la page Ameli
- **Bouton "Fermer" :** Ferme le popup

## Caractéristiques

✅ **Affichage intelligent**
- S'affiche 1 seconde après le chargement de la page
- Uniquement lors de la première visite
- Utilise `localStorage` pour mémoriser la visite

✅ **Design professionnel**
- Animation fluide d'entrée
- Icône animée (bounce)
- Design responsive (mobile-friendly)
- Overlay sombre pour focaliser l'attention

✅ **Fermeture multiple**
- Bouton de fermeture (×)
- Bouton "Fermer"
- Clic sur le fond noir (overlay)
- Touche Échap du clavier

## Comment tester le popup

### Pour le voir à nouveau après l'avoir fermé :

**Méthode 1 : Console du navigateur**
1. Ouvrez la console (F12)
2. Tapez : `localStorage.removeItem('hasVisitedTrouchePsy')`
3. Appuyez sur Entrée
4. Rechargez la page (F5)

**Méthode 2 : Mode navigation privée**
1. Ouvrez une fenêtre de navigation privée (Ctrl+Shift+N sur Chrome)
2. Visitez votre site
3. Le popup s'affichera à chaque fois en mode privé

**Méthode 3 : Effacer le localStorage**
1. F12 → Application (Chrome) ou Stockage (Firefox)
2. Local Storage → Votre domaine
3. Supprimez la clé `hasVisitedTrouchePsy`
4. Rechargez la page

## Personnalisation

### Changer le délai d'affichage

Fichier : `public/js/popup.js` (ligne 7)

```javascript
// Actuellement : 1 seconde
setTimeout(() => {
    showFirstVisitPopup();
}, 1000);

// Pour 3 secondes :
setTimeout(() => {
    showFirstVisitPopup();
}, 3000);

// Pour affichage immédiat :
setTimeout(() => {
    showFirstVisitPopup();
}, 0);
```

### Modifier le contenu du popup

Fichier : `views/index.ejs` (section popup)

```html
<h2 class="popup-title">Votre nouveau titre</h2>
<p class="popup-text">Votre nouveau message</p>
```

### Changer l'icône

```html
<!-- Actuellement : 💚 -->
<div class="popup-icon">💚</div>

<!-- Autres suggestions : -->
<div class="popup-icon">🏥</div>  <!-- Hôpital -->
<div class="popup-icon">💰</div>  <!-- Argent/Remboursement -->
<div class="popup-icon">ℹ️</div>  <!-- Information -->
<div class="popup-icon">🎯</div>  <!-- Important -->
```

### Modifier le lien

```html
<a href="VOTRE_NOUVEAU_LIEN" 
   target="_blank" 
   class="btn-popup-primary">
```

## Ajouter le popup sur d'autres pages

Le popup est actuellement sur la page d'accueil uniquement. Pour l'ajouter sur d'autres pages :

1. Copiez la section popup de `views/index.ejs`
2. Collez-la avant la balise `</body>` des autres pages
3. Ajoutez `<script src="/js/popup.js"></script>` dans ces pages

**Exemple pour la page Présentation :**

```html
<!-- Fin de views/presentation.ejs -->
    <%- include('partials/footer') %>

    <!-- Popup -->
    <div id="firstVisitPopup" class="popup-overlay">
        <!-- ... contenu du popup ... -->
    </div>

    <script src="/js/main.js"></script>
    <script src="/js/popup.js"></script>
</body>
</html>
```

## Désactiver temporairement le popup

Si vous voulez désactiver le popup sans supprimer le code :

**Méthode 1 : JavaScript**

Fichier `public/js/popup.js`, commentez l'affichage :

```javascript
if (!hasVisited) {
    // Popup désactivé temporairement
    // setTimeout(() => {
    //     showFirstVisitPopup();
    // }, 1000);
}
```

**Méthode 2 : CSS**

Ajoutez dans `public/css/style.css` :

```css
#firstVisitPopup {
    display: none !important;
}
```

## Statistiques d'affichage

Pour savoir combien de personnes ont vu le popup, vous pourriez ajouter un compteur :

```javascript
// Dans public/js/popup.js
function showFirstVisitPopup() {
    const popup = document.getElementById('firstVisitPopup');
    if (popup) {
        popup.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Envoyer une statistique (exemple avec Google Analytics)
        if (typeof gtag !== 'undefined') {
            gtag('event', 'popup_affiche', {
                'event_category': 'engagement',
                'event_label': 'Mon Parcours Psy'
            });
        }
    }
}
```

## Bonnes pratiques

✅ **À faire :**
- Gardez le message court et clair
- Utilisez un CTA (Call To Action) clair : "En savoir plus"
- Offrez plusieurs façons de fermer le popup
- Testez sur mobile

❌ **À éviter :**
- Afficher le popup immédiatement (laissez 1-2 secondes)
- Mettre trop de texte
- Forcer la lecture (toujours permettre de fermer)
- Afficher à chaque visite (c'est agaçant !)

## Problèmes courants

**Le popup s'affiche à chaque fois**
→ Le localStorage ne fonctionne pas ou est désactivé dans le navigateur
→ L'utilisateur est en mode navigation privée

**Le popup ne s'affiche jamais**
→ Vérifiez la console (F12) pour les erreurs JavaScript
→ Vérifiez que `popup.js` est bien chargé
→ Effacez le localStorage et réessayez

**Le popup ne se ferme pas**
→ Vérifiez que la fonction `closeFirstVisitPopup()` est définie
→ Vérifiez la console pour les erreurs

## Alternative : Cookie au lieu de localStorage

Si vous préférez utiliser un cookie (expire après X jours) :

```javascript
// Vérifier si l'utilisateur a déjà visité
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

function setCookie(name, value, days) {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
}

// Utilisation
const hasVisited = getCookie('hasVisitedTrouchePsy');
if (!hasVisited) {
    setTimeout(() => {
        showFirstVisitPopup();
    }, 1000);
}

function closeFirstVisitPopup() {
    // ... code existant ...
    setCookie('hasVisitedTrouchePsy', 'true', 365); // 1 an
}
```

---

**Le popup est maintenant configuré et prêt à informer vos visiteurs sur Mon Parcours Psy ! 🎉**
