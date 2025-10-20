# Guide d'Installation - Concours de Lecture du Coran (avec Node.js)

Ce guide vous aidera à installer et configurer le projet de concours de lecture du Coran, qui utilise un backend Node.js avec Express.js, Nodemailer pour l'envoi d'e-mails et Puppeteer pour la génération de PDF.

## 🆕 Nouvelles Fonctionnalités

### 📅 Gestion des Périodes d'Inscription
- **Inscriptions ouvertes** : Du 1er au 15 de chaque mois uniquement
- **Inscriptions fermées** : Du 16 au dernier jour du mois
- **Réouverture automatique** : Le 1er de chaque mois suivant
- **Vérification en temps réel** : Le statut est vérifié automatiquement au chargement de la page

### 📊 Numérotation des Participants
- **Ordre chronologique** : Les participants sont numérotés selon leur ordre d'inscription
- **Numérotation visible** : Chaque participant reçoit son numéro d'ordre dans la confirmation
- **PDF mis à jour** : Un nouveau PDF est généré à chaque inscription avec tous les participants numérotés

### 📄 Génération PDF Améliorée
- **PDF par inscription** : Un nouveau PDF est créé à chaque nouvelle inscription
- **Liste complète** : Chaque PDF contient tous les participants inscrits jusqu'à ce moment
- **Numérotation claire** : Les noms sont préfixés par leur numéro d'ordre (ex: "1. Ahmed")

## Fichiers Créés et Modifiés

### Nouveaux Fichiers Créés :
1.  **`server.js`** - Le fichier principal du backend Node.js avec Express.js.
2.  **`pdfGenerator.js`** - Module pour la génération de PDF à partir de contenu HTML en utilisant Puppeteer.
3.  **`emailService.js`** - Module pour l'envoi d'e-mails via SMTP en utilisant Nodemailer.
4.  **`package.json`** - Fichier de configuration du projet Node.js et des dépendances.
5.  **`inscriptions.json`** - Fichier de stockage des données d'inscription (similaire à la version PHP).

### Fichiers Frontend (copiés et adaptés) :
1.  **`public/index.html`** - Page d'accueil du formulaire, adaptée pour interagir avec le backend Node.js.
2.  **`public/css/style.css`** - Styles CSS.
3.  **`public/js/script.js`** - Logique JavaScript du formulaire, adaptée pour envoyer des requêtes au backend Node.js.

## Prérequis Système

### Pour un serveur local (développement) :
-   **Node.js** (version 14 ou supérieure) et **npm** (Node Package Manager) installés.
    -   Téléchargez depuis : [https://nodejs.org/](https://nodejs.org/)
-   Un navigateur web (Chrome, Firefox, etc.) pour tester le frontend.

## Installation du Projet

1.  **Téléchargez le projet :**
    Décompressez l'archive `concours-coran-nodejs.tar.gz` dans le répertoire de votre choix.

2.  **Accédez au répertoire du projet :**
    ```bash
    cd /chemin/vers/votre/projet/concours-coran-nodejs
    ```

3.  **Installez les dépendances Node.js :**
    ```bash
    npm install
    ```
    Cela installera `express`, `cors`, `multer`, `nodemailer`, `puppeteer`, et `uuid`.

## Configuration

### 1. Configuration Email (dans `server.js`)

Ouvrez le fichier `server.js` et modifiez la section `smtpConfig` avec vos propres informations. Il est fortement recommandé d'utiliser un **mot de passe d'application** pour Gmail si vous utilisez la validation en deux étapes.

```javascript
const config = {
    adminEmail: 'votre_email_admin@example.com', // Remplacez par l'adresse email de l'administrateur
    smtpConfig: {
        host: 'smtp.gmail.com', 
        port: 587, 
        secure: false, // true pour 465 (SSL), false pour 587 (TLS)
        auth: {
            user: 'votre_email@gmail.com', // Votre adresse email Gmail
            pass: 'votre_mot_de_passe_application_gmail' // Votre mot de passe d'application Gmail
        }
    },
    dataFile: 'inscriptions.json'
};
```

### 2. Configuration Gmail (Recommandé)

Pour utiliser Gmail comme serveur SMTP :

1.  **Activez la validation en 2 étapes** sur votre compte Google.
2.  **Générez un mot de passe d'application :**
    -   Allez dans les paramètres de sécurité de votre compte Google.
    -   Sélectionnez "Mots de passe d'application".
    -   Générez un mot de passe pour "Mail".
    -   Utilisez ce mot de passe dans la configuration `config.smtpConfig.auth.pass` dans `server.js`.

### 3. Permissions des Fichiers

Assurez-vous que le répertoire du projet et le fichier `inscriptions.json` ont les permissions d'écriture nécessaires pour le processus Node.js.

```bash
chmod -R 755 /chemin/vers/votre/projet/concours-coran-nodejs
chmod 666 /chemin/vers/votre/projet/concours-coran-nodejs/inscriptions.json
```

## Structure du Projet Node.js

```
concours-coran-nodejs/
├── server.js                   # Backend principal (Express.js)
├── pdfGenerator.js             # Module de génération PDF (Puppeteer)
├── emailService.js             # Module d'envoi d'emails (Nodemailer)
├── package.json                # Dépendances et scripts Node.js
├── package-lock.json           # Verrouillage des dépendances
├── inscriptions.json           # Base de données des inscriptions
├── public/                     # Fichiers frontend statiques
│   ├── index.html              # Page d'accueil du formulaire
│   ├── css/
│   │   └── style.css           # Styles CSS
│   └── js/
│       └── script.js           # Logique JavaScript du formulaire
└── README_INSTALLATION.md      # Ce fichier
```

## Lancement et Test Local

### 1. Démarrer le serveur Node.js :

```bash
cd /chemin/vers/votre/projet/concours-coran-nodejs
node server.js
```
Le serveur devrait démarrer sur le port 3000 (ou celui configuré dans `server.js`). Vous verrez un message de confirmation dans la console.

### 2. Accéder au site :

Ouvrez votre navigateur et allez sur `http://localhost:3000` (ou l'adresse de votre serveur si déployé).

### 3. Tester les API :

-   **Test du serveur :** `http://localhost:3000/api/test`
-   **Test de l'envoi d'e-mail :** `http://localhost:3000/api/test-email` (nécessite une configuration SMTP valide)
-   **Test de la génération PDF :** `http://localhost:3000/api/test-pdf`
-   **Vérifier le statut des inscriptions :** `http://localhost:3000/api/inscription-status`
-   **Voir toutes les inscriptions :** `http://localhost:3000/api/inscriptions`

### 4. Tester une inscription :

-   Remplissez le formulaire sur `http://localhost:3000`.
-   Vérifiez que le fichier `inscriptions.json` est mis à jour.
-   Vérifiez que l'e-mail est envoyé à l'adresse `adminEmail` configurée (consultez votre boîte de réception).

## Déploiement Permanent

Pour déployer ce projet de manière permanente, vous aurez besoin d'un service d'hébergement qui supporte les applications Node.js. Voici quelques options populaires :

-   **Heroku** (offre un plan gratuit limité)
-   **Vercel** (pour le frontend, le backend peut être déployé séparément)
-   **Render** (offre un plan gratuit limité)
-   **DigitalOcean** (VPS, nécessite plus de configuration manuelle)
-   **AWS EC2 / Google Cloud Compute Engine** (VPS, nécessite plus de configuration manuelle)

### Étapes Générales de Déploiement :

1.  **Poussez votre code vers un dépôt Git** (GitHub, GitLab, Bitbucket).
2.  **Configurez votre service d'hébergement** pour se connecter à votre dépôt Git.
3.  **Définissez les variables d'environnement** pour les informations sensibles (comme `config.smtpConfig.auth.user` et `config.smtpConfig.auth.pass`) au lieu de les coder en dur dans `server.js`.
    -   Exemple pour `server.js` :
        ```javascript
        // ...
        smtpConfig: {
            // ...
            auth: {
                user: process.env.SMTP_USER, 
                pass: process.env.SMTP_PASS 
            }
        },
        // ...
        ```
    -   Vous devrez ensuite définir `SMTP_USER` et `SMTP_PASS` dans les variables d'environnement de votre plateforme d'hébergement.
4.  **Déployez l'application.** La plateforme installera les dépendances et démarrera votre `server.js`.

## Dépannage

### Problème : Erreur Nodemailer "Invalid login: 535-5.7.8 Username and Password not accepted."
**Solutions :**
1.  Vérifiez vos identifiants SMTP (`user` et `pass`) dans `server.js`.
2.  Assurez-vous d'utiliser un mot de passe d'application pour Gmail si la validation en 2 étapes est activée.
3.  Vérifiez que les ports et la sécurité (`secure: false` pour 587, `secure: true` pour 465) sont corrects.

### Problème : La génération PDF échoue ou est lente
**Solutions :**
1.  Puppeteer nécessite des ressources système (RAM, CPU). Sur certains hébergements gratuits, il peut être difficile de le faire fonctionner.
2.  Assurez-vous que les dépendances nécessaires pour Puppeteer sont installées sur le serveur (souvent géré automatiquement par les plateformes Node.js).

### Problème : Caractères arabes mal affichés
**Solutions :**
1.  Assurez-vous que l'encodage UTF-8 est configuré partout (HTML, headers).
2.  Nodemailer et Puppeteer gèrent généralement bien l'UTF-8 par défaut.

### Problème : Emails marqués comme spam
**Solutions :**
1.  Utilisez un domaine d'expéditeur cohérent.
2.  Évitez les mots-clés de spam dans l'objet et le corps de l'e-mail.
3.  Configurez SPF/DKIM pour votre domaine si possible.

## Support

Pour toute question ou problème :
1.  Vérifiez les logs de votre application Node.js.
2.  Testez d'abord en local avant le déploiement.
3.  Consultez la documentation de Nodemailer et Puppeteer.

---

*Barakallahu fik pour utiliser ce projet pour promouvoir la lecture du Saint Coran.*

**وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا**

*"Et récite le Coran lentement et clairement" - Sourate Al-Muzzammil (73:4)*




## 📋 Règles de Fonctionnement

### 🗓️ Calendrier des Inscriptions

Le système fonctionne selon un calendrier mensuel strict :

1. **Du 1er au 15 de chaque mois** : Période d'inscription ouverte
   - Les utilisateurs peuvent s'inscrire librement
   - Le formulaire est accessible et fonctionnel
   - Un message vert indique la période d'ouverture

2. **Du 16 au dernier jour du mois** : Période d'inscription fermée
   - Les inscriptions sont automatiquement bloquées
   - Le formulaire est masqué
   - Un message rouge indique la fermeture et la prochaine ouverture

3. **Le 1er du mois suivant** : Réouverture automatique
   - Le système se remet automatiquement en mode ouvert
   - Aucune intervention manuelle nécessaire

### 🔢 Système de Numérotation

- **Ordre chronologique** : Les participants sont numérotés dans l'ordre de leur inscription
- **Numérotation permanente** : Une fois attribué, le numéro ne change pas
- **Affichage multiple** :
  - Dans la confirmation d'inscription sur le site
  - Dans l'e-mail de confirmation
  - Dans le PDF généré

### 📧 Envoi d'E-mails

À chaque inscription :
1. **E-mail immédiat** : Envoyé automatiquement après validation
2. **PDF en pièce jointe** : Contient la liste complète des participants
3. **Informations incluses** :
   - Confirmation de l'inscription
   - Numéro de participant attribué
   - Liste mise à jour de tous les participants

### 🔄 Gestion Automatique

Le système gère automatiquement :
- **Vérification des dates** : Contrôle en temps réel de la période d'inscription
- **Génération PDF** : Création automatique à chaque nouvelle inscription
- **Numérotation** : Attribution séquentielle des numéros
- **Sauvegarde** : Stockage automatique dans `inscriptions.json`


