const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const PDFGenerator = require('./pdfGenerator');
const EmailService = require('./emailService');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration
const config = {
    adminEmail: 'aboudhar380@gmail.com',
    smtpConfig: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // true pour 465, false pour autres ports
        auth: {
            user: 'aboudhar380@gmail.com',
            pass: 'yckedyumtpawffis'
        }
    },
    dataFile: 'inscriptions.json'
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public')); // Pour servir les fichiers statiques

const pdfGenerator = new PDFGenerator();
const emailService = new EmailService(config);

// Initialiser le service email au démarrage
emailService.init().catch(console.error);

// Fonction pour charger les inscriptions
async function loadInscriptions() {
    try {
        const data = await fs.readFile(config.dataFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

// Fonction pour sauvegarder les inscriptions
async function saveInscriptions(inscriptions) {
    await fs.writeFile(config.dataFile, JSON.stringify(inscriptions, null, 2), 'utf8');
}

// Fonction de validation
function validateInscription(data) {
    const errors = [];

    if (!data.prenom || data.prenom.trim() === '') {
        errors.push('Le prénom est requis');
    }

    if (!data.nom || data.nom.trim() === '') {
        errors.push('Le nom est requis');
    }

    if (!data.sexe || data.sexe.trim() === '') {
        errors.push('Le sexe est requis');
    }

    return errors;
}

// Fonction pour vérifier si les inscriptions sont ouvertes
function areInscriptionsOpen() {
    const now = new Date();
    const currentDay = now.getDate();

    // Les inscriptions sont ouvertes du 1er au 15 de chaque mois
    return currentDay >= 1 && currentDay <= 15;
}

// Fonction pour obtenir les informations sur la période d'inscription
function getInscriptionPeriodInfo() {
    const now = new Date();
    const currentDay = now.getDate();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    if (currentDay >= 1 && currentDay <= 15) {
        // Période d'inscription en cours
        const endDate = new Date(currentYear, currentMonth, 15);
        return {
            isOpen: true,
            message: `Inscriptions ouvertes jusqu'au 15 ${now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`,
            endDate: endDate.toLocaleDateString('fr-FR')
        };
    } else {
        // Période d'inscription fermée
        const nextMonth = currentMonth === 10 ? 0 : currentMonth + 1;
        const nextYear = currentMonth === 10 ? currentYear + 1 : currentYear;
        const nextStartDate = new Date(nextYear, nextMonth, 1);

        return {
            isOpen: false,
            message: `Inscriptions fermées. Prochaine période d'inscription : du 1er au 15 ${nextStartDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`,
            nextStartDate: nextStartDate.toLocaleDateString('fr-FR')
        };
    }
}

// Fonction pour formater les données d'inscription
function formatInscription(data) {
    return {
        id: uuidv4(),
        prenom: data.prenom.trim().charAt(0).toUpperCase() + data.prenom.trim().slice(1).toLowerCase(),
        nom: data.nom.trim().toUpperCase(),
        sexe: data.sexe.trim(),
        suggestions: data.suggestions ? data.suggestions.trim() : '',
        date_inscription: new Date().toLocaleString('fr-FR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }),
        timestamp: Date.now()
    };
}

// Route pour traiter les inscriptions
app.post('/api/inscription', async (req, res) => {
    try {
        // Vérifier si les inscriptions sont ouvertes
        if (!areInscriptionsOpen()) {
            const periodInfo = getInscriptionPeriodInfo();
            return res.status(403).json({
                success: false,
                errors: ['Période d\'inscription fermée'],
                periodInfo: periodInfo
            });
        }

        // Validation
        const errors = validateInscription(req.body);
        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                errors: errors
            });
        }

        // Formater les données
        const inscription = formatInscription(req.body);

        // Charger les inscriptions existantes
        const inscriptions = await loadInscriptions();

        // Ajouter la nouvelle inscription
        inscriptions.push(inscription);

        // Sauvegarder
        await saveInscriptions(inscriptions);

        // Répondre avec succès immédiatement
        res.json({
            success: true,
            message: 'Inscription enregistrée avec succès',
            inscription: inscription,
            numeroParticipant: inscriptions.length
        });

        // Traitement asynchrone : génération PDF et envoi email
        processInscriptionAsync(inscription, inscriptions);

    } catch (error) {
        console.error('Erreur lors de l\'inscription:', error);
        res.status(500).json({
            success: false,
            errors: ['Erreur interne du serveur']
        });
    }
});

// Fonction pour traiter l'inscription de manière asynchrone
async function processInscriptionAsync(inscription, allInscriptions) {
    try {
        const numeroParticipant = allInscriptions.length;
        console.log(`🔄 Début du traitement asynchrone pour: ${inscription.prenom} ${inscription.nom} (Participant n°${numeroParticipant})`);

        // Générer un nouveau PDF avec tous les participants inscrits jusqu'à maintenant
        const pdfResult = await pdfGenerator.generateParticipantsPDF(allInscriptions);

        if (pdfResult.success) {
            console.log(`✅ PDF généré avec succès - ${allInscriptions.length} participant(s) inclus`);

            // Envoyer l'email avec le PDF mis à jour
            const emailResult = await emailService.sendEmailWithAttachment(inscription, pdfResult.buffer);

            if (emailResult.success) {
                console.log('✅ Email envoyé avec succès avec PDF mis à jour');
            } else {
                console.error('❌ Erreur lors de l\'envoi de l\'email:', emailResult.error);
            }

            // Nettoyer le fichier temporaire
            await pdfGenerator.cleanupTempFile(pdfResult.filepath);
        } else {
            console.error('❌ Erreur lors de la génération du PDF:', pdfResult.error);

            // Envoyer l'email sans pièce jointe en cas d'échec de génération PDF
            const emailResult = await emailService.sendEmailWithAttachment(inscription, null);

            if (emailResult.success) {
                console.log('✅ Email envoyé sans pièce jointe (échec génération PDF)');
            } else {
                console.error('❌ Erreur lors de l\'envoi de l\'email sans pièce jointe:', emailResult.error);
            }
        }

    } catch (error) {
        console.error('❌ Erreur lors du traitement asynchrone:', error);
    }
}

// Route pour obtenir toutes les inscriptions (pour l'admin)
app.get('/api/inscriptions', async (req, res) => {
    try {
        const inscriptions = await loadInscriptions();
        res.json({
            success: true,
            inscriptions: inscriptions
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des inscriptions:', error);
        res.status(500).json({
            success: false,
            errors: ['Erreur interne du serveur']
        });
    }
});

// Route pour vérifier le statut des inscriptions
app.get('/api/inscription-status', (req, res) => {
    try {
        const periodInfo = getInscriptionPeriodInfo();
        res.json({
            success: true,
            ...periodInfo
        });
    } catch (error) {
        console.error('Erreur lors de la vérification du statut:', error);
        res.status(500).json({
            success: false,
            errors: ['Erreur interne du serveur']
        });
    }
});

// Route de test
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'Serveur Node.js fonctionne correctement',
        timestamp: new Date().toISOString()
    });
});

// Route de test pour l'email
app.get('/api/test-email', async (req, res) => {
    try {
        const result = await emailService.testConnection();
        res.json(result);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Route le PDF
app.get('/api/test-pdf', async (req, res) => {
    try {
        const testInscriptions = [
            {
                prenom: 'Ahmed',
                nom: 'BENALI',
                sexe: 'masculin',
                date_inscription: new Date().toLocaleString('fr-FR')
            },
            {
                prenom: 'Fatima',
                nom: 'HASSAN',
                sexe: 'féminin',
                date_inscription: new Date().toLocaleString('fr-FR')
            }
        ];

        const pdfResult = await pdfGenerator.generateParticipantsPDF(testInscriptions);

        if (pdfResult.success) {
            // Nettoyer le fichier temporaire
            await pdfGenerator.cleanupTempFile(pdfResult.filepath);
            res.json({
                success: true,
                message: 'PDF généré avec succès'
            });
        } else {
            res.status(500).json(pdfResult);
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Démarrage du serveur
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🕌 Serveur Concours Coran démarré sur le port ${PORT}`);
    console.log(`📧 Email admin configuré: ${config.adminEmail}`);
    console.log(`📁 Fichier de données: ${config.dataFile}`);
});

module.exports = app;

