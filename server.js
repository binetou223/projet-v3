const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Autoriser les requêtes du frontend
app.use(cors());

// Lire le JSON envoyé par le navigateur
app.use(express.json());

// Servir les fichiers du dossier parfumerie
app.use(express.static(path.join(__dirname, 'parfumerie')));

const FILE_PATH = path.join(__dirname, 'utilisateurs.json');

// Fonction pour lire le fichier JSON
function lireFichier() {
    if (!fs.existsSync(FILE_PATH)) {
        fs.writeFileSync(FILE_PATH, JSON.stringify([], null, 2));
        return [];
    }

    const data = fs.readFileSync(FILE_PATH, 'utf8');

    if (!data.trim()) {
        return [];
    }

    return JSON.parse(data);
}

// Page d'accueil
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'parfumerie', 'index.html'));
});

// Route d'inscription
app.post('/api/inscription', (req, res) => {
    const nouvelUtilisateur = req.body;
    const utilisateurs = lireFichier();

    const existe = utilisateurs.find(
        utilisateur => utilisateur.email === nouvelUtilisateur.email
    );

    if (existe) {
        return res.status(400).json({
            message: 'Cet email est déjà utilisé.'
        });
    }

    utilisateurs.push(nouvelUtilisateur);

    fs.writeFileSync(
        FILE_PATH,
        JSON.stringify(utilisateurs, null, 2)
    );

    res.status(201).json({
        message: 'Compte créé avec succès !'
    });
});

// Route de connexion
app.post('/api/connexion', (req, res) => {
    const { email, mdp } = req.body;

    const utilisateurs = lireFichier();

    const utilisateur = utilisateurs.find(
        user => user.email === email && user.mdp === mdp
    );

    if (!utilisateur) {
        return res.status(401).json({
            message: 'Email ou mot de passe incorrect.'
        });
    }

    res.status(200).json({
        message: 'Connexion réussie !',
        user: {
            nom: utilisateur.nom,
            email: utilisateur.email
        }
    });
});

// Test API
app.get('/api/hello', (req, res) => {
    res.json({
        message: 'Hello depuis Express !'
    });
});

// Lancement du serveur
app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});