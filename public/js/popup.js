// Gestion du popup de première visite
document.addEventListener('DOMContentLoaded', () => {
    // Vérifier si c'est la première visite
    const hasVisited = localStorage.getItem('hasVisitedTrouchePsy');
    
    if (!hasVisited) {
        // Attendre 1 seconde après le chargement de la page pour afficher le popup
        setTimeout(() => {
            showFirstVisitPopup();
        }, 1000);
    }
});

function showFirstVisitPopup() {
    const popup = document.getElementById('firstVisitPopup');
    if (popup) {
        popup.classList.add('active');
        // Empêcher le scroll du body quand le popup est ouvert
        document.body.style.overflow = 'hidden';
    }
}

function closeFirstVisitPopup() {
    const popup = document.getElementById('firstVisitPopup');
    if (popup) {
        popup.classList.remove('active');
        // Réactiver le scroll du body
        document.body.style.overflow = '';
        
        // Marquer que l'utilisateur a visité le site
        localStorage.setItem('hasVisitedTrouchePsy', 'true');
    }
}

// Fermer le popup en cliquant sur l'overlay (fond noir)
document.addEventListener('click', (e) => {
    const popup = document.getElementById('firstVisitPopup');
    if (e.target === popup) {
        closeFirstVisitPopup();
    }
});

// Fermer le popup avec la touche Échap
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeFirstVisitPopup();
    }
});
