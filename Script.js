// === Variables globales ===
let livres = [];
let livreASupprimer = null;

// === Chargement au démarrage ===
document.addEventListener('DOMContentLoaded', () => {
    chargerLivres();
    afficherLivres();
    mettreAJourStats();
});

// === Charger les livres depuis localStorage ===
function chargerLivres() {
    const livresStockes = localStorage.getItem('bibliotheque');
    if (livresStockes) {
        livres = JSON.parse(livresStockes);
    }
}

// === Sauvegarder dans localStorage ===
function sauvegarderLivres() {
    localStorage.setItem('bibliotheque', JSON.stringify(livres));
    mettreAJourStats();
}

// === Ajouter un livre ===
document.getElementById('formulaire-livre').addEventListener('submit', (e) => {
    e.preventDefault();

    const titre = document.getElementById('titre').value.trim();
    const auteur = document.getElementById('auteur').value.trim();
    const categorie = document.getElementById('categorie').value.trim();

    if (titre && auteur && categorie) {
        const nouveauLivre = {
            id: Date.now(),
            titre: titre,
            auteur: auteur,
            categorie: categorie,
            disponible: true,
            dateEmprunt: null
        };

        livres.push(nouveauLivre);
        sauvegarderLivres();
        afficherLivres();
        
        // Réinitialiser le formulaire
        document.getElementById('formulaire-livre').reset();
    }
});

// === Afficher les livres ===
function afficherLivres() {
    const corpsTableau = document.getElementById('corps-tableau');
    const messageVide = document.getElementById('message-vide');
    const recherche = document.getElementById('barre-recherche').value.toLowerCase();

    // Filtrer les livres selon la recherche
    const livresFiltres = livres.filter(livre => 
        livre.titre.toLowerCase().includes(recherche) ||
        livre.auteur.toLowerCase().includes(recherche) ||
        livre.categorie.toLowerCase().includes(recherche)
    );

    corpsTableau.innerHTML = '';

    if (livresFiltres.length === 0) {
        messageVide.style.display = 'block';
        return;
    }

    messageVide.style.display = 'none';

    livresFiltres.forEach(livre => {
        const ligne = document.createElement('tr');
        ligne.innerHTML = `
            <td><strong>${livre.titre}</strong></td>
            <td>${livre.auteur}</td>
            <td><span class="badge">${livre.categorie}</span></td>
            <td>
                <span class="statut ${livre.disponible ? 'disponible' : 'emprunté'}">
                    ${livre.disponible ? 'Disponible' : 'Emprunté'}
                </span>
            </td>
            <td class="actions">
                <button class="btn-action btn-emprunter" onclick="toggleEmprunt(${livre.id})">
                    <i class="fas ${livre.disponible ? 'fa-hand-holding' : 'fa-undo'}"></i>
                    ${livre.disponible ? 'Emprunter' : 'Retour'}
                </button>
                <button class="btn-action btn-supprimer" onclick="confirmerSuppression(${livre.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        corpsTableau.appendChild(ligne);
    });
}

// === Rechercher en temps réel ===
document.getElementById('barre-recherche').addEventListener('input', afficherLivres);

// === Basculer le statut emprunt/disponible ===
function toggleEmprunt(id) {
    const livre = livres.find(l => l.id === id);
    if (livre) {
        livre.disponible = !livre.disponible;
        livre.dateEmprunt = livre.disponible ? null : new Date().toLocaleDateString();
        sauvegarderLivres();
        afficherLivres();
    }
}

// === Supprimer un livre ===
function confirmerSuppression(id) {
    livreASupprimer = id;
    const modal = document.getElementById('modal');
    const message = document.getElementById('modal-message');
    
    message.textContent = 'Êtes-vous sûr de vouloir supprimer ce livre ?';
    modal.style.display = 'flex';
}

document.getElementById('btn-confirmer').addEventListener('click', () => {
    if (livreASupprimer !== null) {
        livres = livres.filter(l => l.id !== livreASupprimer);
        sauvegarderLivres();
        afficherLivres();
        livreASupprimer = null;
    }
    document.getElementById('modal').style.display = 'none';
});

document.getElementById('btn-annuler').addEventListener('click', () => {
    livreASupprimer = null;
    document.getElementById('modal').style.display = 'none';
});

// === Mettre à jour les statistiques ===
function mettreAJourStats() {
    const total = livres.length;
    const disponibles = livres.filter(l => l.disponible).length;
    const empruntes = total - disponibles;

    document.getElementById('total-livres').textContent = total;
    document.getElementById('livres-disponibles').textContent = disponibles;
    document.getElementById('livres-empruntes').textContent = empruntes;
}