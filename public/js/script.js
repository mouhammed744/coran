const API_BASE_URL = window.location.origin + '/api';

const form = document.getElementById('inscriptionForm');
const submitBtn = document.getElementById('submitBtn');
const confirmationMessage = document.getElementById('confirmationMessage');
const errorMessage = document.getElementById('errorMessage');
const loadingSpinner = submitBtn.querySelector('.loading-spinner');
const btnText = submitBtn.querySelector('.btn-text');

// Validation en temps réel
document.addEventListener('DOMContentLoaded', function() {
    // Vérifie le statut des inscriptions au chargement
    checkInscriptionStatus();
    
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => clearFieldError(input));
    });

    form.addEventListener('submit', handleFormSubmit);
});
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    const errorElement = document.getElementById(`${fieldName}-error`);
    
    let isValid = true;
    let errorMessage = '';

    switch (fieldName) {
        case 'prenom':
            if (!value) {
                errorMessage = 'Le prénom est requis';
                isValid = false;
            } else if (value.length < 2) {
                errorMessage = 'Le prénom doit contenir au moins 2 caractères';
                isValid = false;
            }
            break;
        
        case 'nom':
            if (!value) {
                errorMessage = 'Le nom est requis';
                isValid = false;
            } else if (value.length < 2) {
                errorMessage = 'Le nom doit contenir au moins 2 caractères';
                isValid = false;
            }
            break;
        
        case 'sexe':
            if (!value) {
                errorMessage = 'Veuillez sélectionner votre sexe';
                isValid = false;
            }
            break;
    }

    if (errorElement) {
        errorElement.textContent = errorMessage;
        errorElement.style.display = errorMessage ? 'block' : 'none';
    }

    field.classList.toggle('error', !isValid);
    return isValid;
}

// Fonction pour effacer l'erreur d'un champ
function clearFieldError(field) {
    const errorElement = document.getElementById(`${field.name}-error`);
    if (errorElement) {
        errorElement.style.display = 'none';
    }
    field.classList.remove('error');
}

// Fonction de validation complète du formulaire
function validateForm() {
    const requiredFields = form.querySelectorAll('input[required], select[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });

    return isValid;
}

// Fonction pour vérifier le statut des inscriptions
async function checkInscriptionStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/inscription-status`);
        const result = await response.json();
        
        if (result.success) {
            updateInscriptionStatus(result);
        } else {
            console.error('Erreur lors de la vérification du statut:', result);
        }
    } catch (error) {
        console.error('Erreur de connexion lors de la vérification du statut:', error);
    }
}

// Fonction pour mettre à jour l'affichage du statut des inscriptions
function updateInscriptionStatus(statusInfo) {
    const statusContainer = document.getElementById('inscriptionStatus');
    const statusIcon = document.getElementById('statusIcon');
    const statusMessage = document.getElementById('statusMessage');
    const formContainer = document.getElementById('formContainer');
    
    statusContainer.style.display = 'block';
    statusMessage.textContent = statusInfo.message;
    
    if (statusInfo.isOpen) {
        // Inscriptions ouvertes
        statusContainer.className = 'inscription-status status-open';
        statusIcon.innerHTML = '<i class="fas fa-check-circle"></i>';
        formContainer.style.display = 'block';
    } else {
        // Inscriptions fermées
        statusContainer.className = 'inscription-status status-closed';
        statusIcon.innerHTML = '<i class="fas fa-times-circle"></i>';
        formContainer.style.display = 'none';
    }
}

// Gestionnaire de soumission du formulaire
async function handleFormSubmit(event) {
    event.preventDefault();

    // Validation du formulaire
    if (!validateForm()) {
        showError('Veuillez corriger les erreurs dans le formulaire.');
        return;
    }

    // Afficher le loading
    setLoadingState(true);

    try {
        // Préparer les données
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Envoyer la requête
        const response = await fetch(`${API_BASE_URL}/inscription`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showSuccess(result.inscription, result.numeroParticipant);
        } else {
            if (result.periodInfo && !result.periodInfo.isOpen) {
                // Période d'inscription fermée
                updateInscriptionStatus(result.periodInfo);
                showError('Les inscriptions sont actuellement fermées.');
            } else {
                // Autres erreurs de validation
                showError(result.errors ? result.errors.join('<br>') : 'Erreur lors de l\'inscription');
            }
        }

    } catch (error) {
        console.error('Erreur lors de l\'inscription:', error);
        showError('Erreur de connexion. Veuillez réessayer.');
    } finally {
        setLoadingState(false);
    }
}

// Fonction pour afficher/masquer l'état de chargement
function setLoadingState(loading) {
    submitBtn.disabled = loading;
    loadingSpinner.style.display = loading ? 'inline-block' : 'none';
    btnText.style.display = loading ? 'none' : 'inline';
    
    if (loading) {
        submitBtn.classList.add('loading');
    } else {
        submitBtn.classList.remove('loading');
    }
}

// Fonction pour afficher le message de succès
function showSuccess(inscription, numeroParticipant) {
    // Masquer le formulaire et les erreurs
    form.style.display = 'none';
    errorMessage.style.display = 'none';
    
    // Afficher le message de confirmation avec le numéro de participant
    confirmationMessage.style.display = 'block';
    
    // Mettre à jour le numéro de participant
    if (numeroParticipant) {
        document.getElementById('numeroParticipant').textContent = numeroParticipant;
    }
    
    // Faire défiler vers le message de confirmation
    confirmationMessage.scrollIntoView({ behavior: 'smooth' });
}

// Fonction pour afficher le message d'erreur
function showError(message) {
    const errorText = document.getElementById('errorText');
    errorText.innerHTML = message;
    
    errorMessage.style.display = 'block';
    confirmationMessage.style.display = 'none';

    // Faire défiler vers le message d'erreur
    errorMessage.scrollIntoView({ behavior: 'smooth' });

    // Ajouter une animation
    errorMessage.classList.add('fade-in');
}

// Fonction pour masquer le message d'erreur
function hideError() {
    errorMessage.style.display = 'none';
    errorMessage.classList.remove('fade-in');
}

// Fonction pour réinitialiser le formulaire
function resetForm() {
    form.reset();
    form.style.display = 'block';
    confirmationMessage.style.display = 'none';
    errorMessage.style.display = 'none';

    // Effacer toutes les erreurs
    const errorElements = form.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.style.display = 'none';
    });

    // Enlever les classes d'erreur
    const inputElements = form.querySelectorAll('.error');
    inputElements.forEach(element => {
        element.classList.remove('error');
    });

    // Faire défiler vers le formulaire
    form.scrollIntoView({ behavior: 'smooth' });

    // Remettre le focus sur le premier champ
    const firstInput = form.querySelector('input');
    if (firstInput) {
        firstInput.focus();
    }
}

// Fonction de test de l'API
async function testAPI() {
    try {
        const response = await fetch(`${API_BASE_URL}/test`);
        const result = await response.json();
        console.log('Test API:', result);
        return result.success;
    } catch (error) {
        console.error('Erreur de test API:', error);
        return false;
    }
}

// Tester l'API au chargement de la page
document.addEventListener('DOMContentLoaded', async function() {
    const apiWorking = await testAPI();
    if (!apiWorking) {
        console.warn('L\'API ne semble pas fonctionner correctement');
    }
});

// Ajouter des animations CSS
const style = document.createElement('style');
style.textContent = `
    .fade-in {
        animation: fadeIn 0.5s ease-in;
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .loading {
        opacity: 0.7;
        cursor: not-allowed;
    }

    .form-input.error,
    .form-select.error {
        border-color: #e74c3c;
        box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.2);
    }

    .error-message {
        color: #e74c3c;
        font-size: 0.875rem;
        margin-top: 0.25rem;
        display: none;
    }

    .error-message-container,
    .confirmation-message {
        text-align: center;
        padding: 2rem;
        border-radius: 15px;
        margin: 2rem 0;
    }

    .confirmation-message {
        background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
        border: 2px solid #28a745;
        color: #155724;
    }

    .error-message-container {
        background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%);
        border: 2px solid #dc3545;
        color: #721c24;
    }

    .success-icon,
    .error-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }

    .success-icon {
        color: #28a745;
    }

    .error-icon {
        color: #dc3545;
    }

    .return-btn {
        background: linear-gradient(135deg, #2E8B57 0%, #3CB371 100%);
        color: white;
        border: none;
        padding: 0.75rem 1.5rem;
        border-radius: 8px;
        cursor: pointer;
        font-size: 1rem;
        margin-top: 1rem;
        transition: all 0.3s ease;
    }

    .return-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(46, 139, 87, 0.3);
    }

    .arabic-blessing {
        font-size: 1.2rem;
        color: #B8860B;
        font-weight: bold;
        margin: 1rem 0;
    }

    .email-status {
        font-size: 0.9rem;
        color: #666;
        font-style: italic;
    }
`;
document.head.appendChild(style);

