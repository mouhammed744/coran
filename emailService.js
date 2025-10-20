const nodemailer = require('nodemailer');

class EmailService {
    constructor(config) {
        this.adminEmail = config.adminEmail;
        this.smtpConfig = config.smtpConfig;
        this.transporter = null;
    }

    // Initialiser le transporteur SMTP
    async init() {
        try {
            this.transporter = nodemailer.createTransport({
                host: this.smtpConfig.host,
                port: this.smtpConfig.port,
                secure: this.smtpConfig.secure,
                auth: this.smtpConfig.auth
            });
            console.log("Transporter créé:", this.transporter);

            // Vérifier la connexion
            await this.transporter.verify();
            console.log('✅ Service email initialisé avec succès');
            return true;
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation du service email:', error);
            return false;
        }
    }

    // Générer le corps de l'email HTML
    generateEmailBody(inscription) {
        const suggestionsSection = inscription.suggestions ? `
            <div style="background: #FFF9E6; border-radius: 10px; padding: 15px; margin: 20px 0; border-left: 5px solid #FFD700;">
                <h3 style="color: #B8860B; margin-top: 0;">💡 Suggestions du participant:</h3>
                <p style="margin-bottom: 0;">${this.escapeHtml(inscription.suggestions)}</p>
            </div>` : '';

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: 'Arial', sans-serif;
                    background: linear-gradient(135deg, #F0F8F0 0%, #E6F3E6 100%);
                    margin: 0;
                    padding: 20px;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background: white;
                    border-radius: 15px;
                    overflow: hidden;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                    border: 3px solid #FFD700;
                }
                .header {
                    background: linear-gradient(135deg, #2E8B57 0%, #3CB371 100%);
                    color: white;
                    padding: 30px;
                    text-align: center;
                }
                .header h1 {
                    margin: 0;
                    font-size: 24px;
                }
                .mosque-icon {
                    font-size: 40px;
                    margin-bottom: 15px;
                }
                .content {
                    padding: 30px;
                }
                .participant-info {
                    background: #F8F9FA;
                    border-radius: 10px;
                    padding: 20px;
                    margin: 20px 0;
                    border-left: 5px solid #2E8B57;
                }
                .info-row {
                    margin-bottom: 10px;
                }
                .info-label {
                    font-weight: bold;
                    color: #2E8B57;
                    display: inline-block;
                    width: 120px;
                }
                .info-value {
                    color: #333;
                }
                .footer {
                    background: #2E8B57;
                    color: white;
                    padding: 20px;
                    text-align: center;
                    font-style: italic;
                }
                .arabic {
                    font-size: 18px;
                    color: #FFD700;
                    margin-bottom: 10px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="mosque-icon">🕌</div>
                    <h1>Nouvelle Inscription au Concours</h1>
                    <p>Concours de Lecture du Saint Coran</p>
                </div>
                
                <div class="content">
                    <h2 style="color: #2E8B57; text-align: center;">Détails du Participant</h2>
                    
                    <div class="participant-info">
                        <div class="info-row">
                            <span class="info-label">👤 Prénom:</span>
                            <span class="info-value">${this.escapeHtml(inscription.prenom)}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">👥 Nom:</span>
                            <span class="info-value">${this.escapeHtml(inscription.nom)}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">⚧ Sexe:</span>
                            <span class="info-value">${this.escapeHtml(inscription.sexe.charAt(0).toUpperCase() + inscription.sexe.slice(1))}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">📅 Date:</span>
                            <span class="info-value">${inscription.date_inscription}</span>
                        </div>
                    </div>
                    
                    ${suggestionsSection}
                    
                    <p style="text-align: center; color: #666; margin-top: 30px;">
                        📎 Vous trouverez en pièce jointe la liste complète des participants avec un ordre aléatoire.
                    </p>
                </div>
                
                <div class="footer">
                    <div class="arabic">وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</div>
                    <p>"Et récite le Coran lentement et clairement" - Sourate Al-Muzzammil (73:4)</p>
                </div>
            </div>
        </body>
        </html>`;
    }

    // Échapper les caractères HTML
    escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    // Envoyer l'email avec pièce jointe
    async sendEmailWithAttachment(inscription, pdfBuffer = null) {
        try {
            if (!this.transporter) {
                throw new Error('Service email non initialisé');
            }

            const mailOptions = {
                from: {
                    name: 'Concours Coran',
                    address: this.smtpConfig.auth.user
                },
                to: {
                    name: 'Administrateur',
                    address: this.adminEmail
                },
                subject: '🕌 Nouvelle inscription au concours de lecture du Coran',
                html: this.generateEmailBody(inscription)
            };

            // Ajouter la pièce jointe PDF si disponible
            if (pdfBuffer) {
                mailOptions.attachments = [{
                    filename: 'participants_concours.pdf',
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                }];
            }

            const result = await this.transporter.sendMail(mailOptions);
            console.log('✅ Email envoyé avec succès:', result.messageId);
            return {
                success: true,
                messageId: result.messageId
            };

        } catch (error) {
            console.error('❌ Erreur lors de l\'envoi de l\'email:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Tester la configuration email
    async testConnection() {
        try {
            if (!this.transporter) {
                await this.init();
            }
            
            await this.transporter.verify();
            return {
                success: true,
                message: 'Connexion SMTP réussie'
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = EmailService;

