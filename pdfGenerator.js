const puppeteer = require('puppeteer');
const fs = require('fs').promises;
const path = require('path');

class PDFGenerator {
    constructor() {
        this.browser = null;
    }

    async init() {
        if (!this.browser) {
            this.browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
        }
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }

    // Mélanger aléatoirement les participants
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    // Générer le contenu HTML pour le PDF avec numérotation des noms
    generateHTMLContent(inscriptions) {
        // Trier les inscriptions par ordre d'inscription (timestamp) pour maintenir l'ordre chronologique
        const sortedInscriptions = [...inscriptions].sort((a, b) => a.timestamp - b.timestamp);
        
        const participantsRows = sortedInscriptions.map((participant, index) => {
            const bgColor = index % 2 === 0 ? '#f0f8f0' : '#ffffff';
            const numeroParticipant = index + 1; // Numéro d'ordre basé sur l'ordre d'inscription
            return `
            <tr style="background-color: ${bgColor};">
                <td style="padding: 8px; text-align: center; border: 1px solid #ddd; font-weight: bold; color: #2E8B57;">${numeroParticipant}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${numeroParticipant}. ${this.escapeHtml(participant.prenom)}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${this.escapeHtml(participant.nom)}</td>
                <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${this.escapeHtml(participant.sexe.charAt(0).toUpperCase() + participant.sexe.slice(1))}</td>
            </tr>`;
        }).join('');

        const currentDate = new Date().toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: Arial, sans-serif;
                    margin: 20px;
                    background: white;
                }
                .header {
                    text-align: center;
                    margin-bottom: 30px;
                }
                .title {
                    color: #2E8B57;
                    font-size: 24px;
                    font-weight: bold;
                    margin-bottom: 10px;
                }
                .subtitle {
                    font-size: 16px;
                    margin-bottom: 5px;
                }
                .date {
                    font-size: 12px;
                    color: #666;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                }
                th {
                    background-color: #2E8B57;
                    color: white;
                    padding: 12px;
                    text-align: center;
                    border: 1px solid #ddd;
                }
                .footer {
                    text-align: center;
                    margin-top: 40px;
                    padding-top: 20px;
                    border-top: 2px solid #2E8B57;
                }
                .arabic-verse {
                    color: #B8860B;
                    font-size: 16px;
                    font-style: italic;
                    margin-bottom: 5px;
                }
                .verse-translation {
                    font-size: 12px;
                    color: #666;
                }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="title">🕌 Concours de Lecture du Saint Coran</div>
                <div class="subtitle">Liste des Participants</div>
                <div class="date">Générée le: ${currentDate}</div>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>N° d'Ordre</th>
                        <th>Prénom</th>
                        <th>Nom</th>
                        <th>Sexe</th>
                    </tr>
                </thead>
                <tbody>
                    ${participantsRows}
                </tbody>
            </table>
            
            <div class="footer">
                <div class="arabic-verse">وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</div>
                <div class="verse-translation">"Et récite le Coran lentement et clairement" - Sourate Al-Muzzammil (73:4)</div>
            </div>
        </body>
        </html>`;
    }

    // Échapper les caractères HTML
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    // Générer le PDF des participants
    async generateParticipantsPDF(inscriptions) {
        try {
            await this.init();

            const htmlContent = this.generateHTMLContent(inscriptions);
            const page = await this.browser.newPage();
            
            await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
            
            const pdfBuffer = await page.pdf({
                format: 'A4',
                margin: {
                    top: '0.75in',
                    right: '0.75in',
                    bottom: '0.75in',
                    left: '0.75in'
                },
                printBackground: true
            });

            await page.close();

            // Sauvegarder le PDF temporairement
            const filename = `participants_${Date.now()}.pdf`;
            const filepath = path.join(__dirname, filename);
            await fs.writeFile(filepath, pdfBuffer);

            return {
                success: true,
                filepath: filepath,
                filename: filename,
                buffer: pdfBuffer
            };

        } catch (error) {
            console.error('Erreur lors de la génération du PDF:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Nettoyer les fichiers temporaires
    async cleanupTempFile(filepath) {
        try {
            await fs.unlink(filepath);
        } catch (error) {
            console.error('Erreur lors du nettoyage du fichier temporaire:', error);
        }
    }
}

module.exports = PDFGenerator;

