// Tab management
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    // Show selected tab
    const selectedTab = document.getElementById(`tab-${tabName}`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }

    // Add active class to clicked nav item
    const activeNavItem = document.querySelector(`.nav-item[href="#${tabName}"]`);
    if (activeNavItem) {
        activeNavItem.classList.add('active');
    }
}

// Modal management
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Close modal on outside click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// Switch between modal tabs
function switchModalTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.modal-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');

    // Update tab contents
    document.querySelectorAll('.modal-tab-content').forEach(content => {
        content.classList.remove('active');
    });

    if (tabName === 'simple') {
        document.getElementById('simpleSlotForm').classList.add('active');
    } else if (tabName === 'recurring') {
        document.getElementById('recurringSlotForm').classList.add('active');
    }
}

// Create simple slot
async function createSimpleSlot(event) {
    event.preventDefault();
    
    const date = document.getElementById('simpleDate').value;
    const time = document.getElementById('simpleTime').value;

    try {
        const response = await fetch('/admin/api/create-slot', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ date, time })
        });

        if (response.ok) {
            window.location.reload();
        } else {
            alert('Erreur lors de la création du créneau');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion');
    }
}

// Create recurring slots
async function createRecurringSlots(event) {
    event.preventDefault();

    const startDate = document.getElementById('recurringStartDate').value;
    const endDate = document.getElementById('recurringEndDate').value;
    const timesText = document.getElementById('recurringTimes').value;
    
    // Get selected days
    const daysCheckboxes = document.querySelectorAll('input[name="days"]:checked');
    const daysOfWeek = Array.from(daysCheckboxes).map(cb => cb.value);

    if (daysOfWeek.length === 0) {
        alert('Veuillez sélectionner au moins un jour de la semaine');
        return;
    }

    // Parse times
    const times = timesText.split('\n').map(t => t.trim()).filter(t => t);

    try {
        const response = await fetch('/admin/api/create-recurring-slots', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                startDate,
                endDate,
                times,
                daysOfWeek
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert(`${data.count} créneaux créés avec succès`);
            window.location.reload();
        } else {
            alert('Erreur lors de la création des créneaux récurrents');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion');
    }
}

// Delete slot
async function deleteSlot(slotId) {
    if (!confirm('Voulez-vous vraiment supprimer ce créneau ?')) {
        return;
    }

    try {
        const response = await fetch(`/admin/api/delete-slot/${slotId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            window.location.reload();
        } else {
            alert('Erreur lors de la suppression');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion');
    }
}

// Cancel booking
async function cancelBooking(bookingId) {
    if (!confirm('Voulez-vous vraiment annuler cette réservation ?')) {
        return;
    }

    try {
        const response = await fetch(`/admin/api/cancel-booking/${bookingId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            window.location.reload();
        } else {
            alert('Erreur lors de l\'annulation');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion');
    }
}

// Block dates
async function blockDates(event) {
    event.preventDefault();

    const startDate = document.getElementById('blockStartDate').value;
    const endDate = document.getElementById('blockEndDate').value;
    const reason = document.getElementById('blockReason').value;

    try {
        const response = await fetch('/admin/api/block-dates', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                startDate,
                endDate,
                reason
            })
        });

        if (response.ok) {
            window.location.reload();
        } else {
            alert('Erreur lors du blocage des dates');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion');
    }
}

// Unblock dates
async function unblockDates(blockedId) {
    if (!confirm('Voulez-vous vraiment débloquer cette période ?')) {
        return;
    }

    try {
        const response = await fetch(`/admin/api/unblock-dates/${blockedId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            window.location.reload();
        } else {
            alert('Erreur lors du déblocage');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion');
    }
}

// =====================
// GESTION DU CONTENU
// =====================

// Charger le contenu au chargement de l'onglet
function loadContent() {
    fetch('/admin/api/content')
        .then(response => response.json())
        .then(content => {
            content.forEach(item => {
                const element = document.getElementById(item.section);
                if (element) {
                    if (item.content_type === 'text') {
                        element.value = item.content_text || '';
                    } else if (item.content_type === 'image') {
                        element.value = item.content_url || '';
                    }
                }
            });
        })
        .catch(error => {
            console.error('Erreur lors du chargement du contenu:', error);
        });
}

// Sauvegarder un élément de contenu
async function saveContent(section) {
    const element = document.getElementById(section);
    if (!element) {
        alert('Élément non trouvé');
        return;
    }

    const value = element.value.trim();
    const isImage = element.type === 'url';

    const data = {
        content_text: isImage ? null : value,
        content_url: isImage ? value : null
    };

    try {
        const response = await fetch(`/admin/api/content/${section}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            // Animation de succès
            const button = element.nextElementSibling;
            const originalText = button.textContent;
            button.textContent = '✅ Enregistré !';
            button.style.background = '#10b981';
            
            setTimeout(() => {
                button.textContent = originalText;
                button.style.background = '';
            }, 2000);
        } else {
            alert('Erreur lors de l\'enregistrement');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur de connexion');
    }
}

// Fonction pour afficher une sous-section du contenu
function showContentSection(sectionName) {
    // Cacher toutes les sous-sections
    const subsections = document.querySelectorAll('.content-subsection');
    subsections.forEach(sub => sub.classList.remove('active'));
    
    // Désactiver tous les sous-onglets
    const subtabs = document.querySelectorAll('.subtab');
    subtabs.forEach(tab => tab.classList.remove('active'));
    
    // Afficher la sous-section sélectionnée
    const targetSection = document.getElementById(`section-${sectionName}`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Activer le sous-onglet correspondant
    event.target.classList.add('active');
}

// Charger le contenu quand on bascule sur l'onglet contenu
const originalShowTab = window.showTab;
window.showTab = function(tabName) {
    originalShowTab(tabName);
    if (tabName === 'contenu' || tabName === 'presentation' || tabName === 'interventions' || tabName === 'parcours' || tabName === 'ressources') {
        loadContent();
    }
};

// ===========================================
// GESTION UPLOAD D'IMAGES
// ===========================================

// Stocker les fichiers sélectionnés
window.selectedImages = {};

// Gérer la sélection d'une image
function handleImageSelect(fieldId, targetName) {
    const fileInput = document.getElementById(`${fieldId}_file`);
    const file = fileInput.files[0];
    
    if (file) {
        // Stocker le fichier
        window.selectedImages[fieldId] = file;
        
        // Afficher le nom du fichier (tronqué si trop long)
        const displayName = file.name.length > 30 ? file.name.substring(0, 27) + '...' : file.name;
        document.getElementById(fieldId).value = displayName + ' (sélectionné)';
        
        // Afficher le bouton Upload
        const uploadBtn = document.getElementById(`${fieldId}_upload`);
        if (uploadBtn) {
            uploadBtn.style.display = 'inline-block';
        }
        
        console.log(`📁 Image sélectionnée: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`);
    }
}

// Uploader une image
async function uploadImage(fieldId, targetName) {
    const file = window.selectedImages[fieldId];
    
    if (!file) {
        alert('Veuillez d\'abord sélectionner une image');
        return;
    }
    
    const uploadBtn = document.getElementById(`${fieldId}_upload`);
    const originalText = uploadBtn ? uploadBtn.textContent : '';
    
    try {
        if (uploadBtn) {
            uploadBtn.disabled = true;
            uploadBtn.textContent = '⏳ Upload...';
        }
        
        // Créer FormData
        const formData = new FormData();
        formData.append('image', file);
        formData.append('targetName', targetName);
        
        console.log(`⬆️ Upload de ${file.name} vers ${targetName}...`);
        
        // Envoyer au serveur
        const response = await fetch('/admin/api/upload-image', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            console.log('✅ Upload réussi:', data);
            
            // Mettre à jour le champ avec le nom final
            document.getElementById(fieldId).value = data.filename;
            
            // Sauvegarder dans la base de données
            await saveContent(fieldId);
            
            // Réinitialiser
            delete window.selectedImages[fieldId];
            if (uploadBtn) {
                uploadBtn.style.display = 'none';
                uploadBtn.disabled = false;
                uploadBtn.textContent = originalText;
            }
            
            // Reset file input
            const fileInput = document.getElementById(`${fieldId}_file`);
            if (fileInput) fileInput.value = '';
            
            alert(`✅ Image uploadée avec succès: ${data.filename}`);
        } else {
            throw new Error(data.error || 'Erreur lors de l\'upload');
        }
        
    } catch (error) {
        console.error('❌ Erreur upload:', error);
        alert(`❌ Erreur: ${error.message}`);
        
        if (uploadBtn) {
            uploadBtn.disabled = false;
            uploadBtn.textContent = originalText;
        }
    }
}

// Exposer les fonctions globalement
window.handleImageSelect = handleImageSelect;
window.uploadImage = uploadImage;
