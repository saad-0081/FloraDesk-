import { getPlants } from './api.js';
import { store } from './store.js';
import { displayPlants, displayPagination } from './ui.js';
import { validateField, validatePlant } from './validation.js';

const formulaire = document.querySelector('#plant-form');
const listePlantes = document.querySelector('#plants-list');
const boutonAjouter = document.querySelector('#add-plant');
const boutonAnnuler = document.querySelector('#cancel-plant');
const boutonSoumission = formulaire.querySelector('[type="submit"]');

const recherche = document.querySelector('#plant-search');
const categorie = document.querySelector('#category-filter');
const tri = document.querySelector('#plant-sort');

const champs = {
    name: document.querySelector('#plant-name'),
    category: document.querySelector('#plant-category'),
    exposure: document.querySelector('#plant-exposure'),
    quantity: document.querySelector('#plant-quantity'),
    price: document.querySelector('#plant-price'),
    image: document.querySelector('#plant-image')
};

const erreursHTML = {
    name: document.querySelector('#name-error'),
    category: document.querySelector('#category-error'),
    exposure: document.querySelector('#exposure-error'),
    quantity: document.querySelector('#quantity-error'),
    price: document.querySelector('#price-error'),
    image: document.querySelector('#image-error')
};

let pageActuelle = 1;
let identifiantModification = null;
const plantesParPage = 10;

function afficherErreurs(erreurs) {
    Object.keys(erreursHTML).forEach(champ => {
        erreursHTML[champ].textContent = erreurs[champ] || '';
    });
}

function statistiques() {
    document.querySelector('#total-plants').textContent = store.plants.length;
    document.querySelector('#total-quantity').textContent =
        store.plants.reduce((total, plante) => total + Number(plante.quantity), 0);
    document.querySelector('#stock-value').textContent =
        store.plants.reduce((total, plante) => total + plante.price * plante.quantity, 0) + ' DH';
    document.querySelector('#critical-stock').textContent =
        store.plants.filter(plante => plante.quantity <= 5).length;
}

function actualiserPlantes() {
    let plantes = [...store.plants];

    if (recherche.value) {
        plantes = plantes.filter(plante =>
            plante.name.toLowerCase().includes(recherche.value.toLowerCase())
        );
    }

    if (categorie.value) {
        plantes = plantes.filter(plante => plante.category === categorie.value);
    }

    if (tri.value) {
        plantes.sort((a, b) => {
            if (tri.value === 'name') return a.name.localeCompare(b.name);
            return Number(a[tri.value]) - Number(b[tri.value]);
        });
    }

    const totalPages = Math.ceil(plantes.length / plantesParPage);
    pageActuelle = Math.min(pageActuelle, Math.max(1, totalPages));

    const debut = (pageActuelle - 1) * plantesParPage;
    displayPlants(plantes.slice(debut, debut + plantesParPage));

    displayPagination(plantes.length, pageActuelle, page => {
        pageActuelle = page;
        actualiserPlantes();
    });

    statistiques();
}

function reinitialiserFormulaire() {
    formulaire.reset();
    formulaire.classList.add('hidden');
    afficherErreurs({});
    identifiantModification = null;
    boutonSoumission.textContent = 'Ajouter';
}

Object.keys(champs).forEach(champ => {
    const evenement = champ === 'category' || champ === 'exposure' ?
        'change' :
        'input';

    champs[champ].addEventListener(evenement, () => {
        erreursHTML[champ].textContent =
            validateField(champ, champs[champ].value);
    });
});

boutonAjouter.addEventListener('click', () => {
    reinitialiserFormulaire();
    formulaire.classList.remove('hidden');
});

boutonAnnuler.addEventListener('click', reinitialiserFormulaire);

[recherche, categorie, tri].forEach(champ => {
    champ.addEventListener('input', () => {
        pageActuelle = 1;
        actualiserPlantes();
    });
});

listePlantes.addEventListener('click', evenement => {
    const modifier = evenement.target.closest('[data-id]');
    const supprimer = evenement.target.closest('[data-delete-id]');

    if (modifier) {
        const plante = store.plants.find(p => p.id === modifier.dataset.id);
        if (!plante) return;

        identifiantModification = plante.id;

        Object.keys(champs).forEach(champ => {
            champs[champ].value = plante[champ === 'exposure' ? 'exposition' : champ] || '';
        });

        boutonSoumission.textContent = 'Enregistrer';
        afficherErreurs({});
        formulaire.classList.remove('hidden');
    }

    if (supprimer && confirm('Voulez-vous supprimer cette plante ?')) {
        store.plants = store.plants.filter(p => p.id !== supprimer.dataset.deleteId);
        actualiserPlantes();
    }
});

formulaire.addEventListener('submit', evenement => {
    evenement.preventDefault();

    const donnees = Object.fromEntries(
        Object.entries(champs).map(([cle, champ]) => [cle, champ.value.trim()])
    );

    donnees.exposition = donnees.exposure;
    delete donnees.exposure;

    const erreurs = validatePlant(donnees);
    afficherErreurs(erreurs);

    if (Object.values(erreurs).some(erreur => erreur)) return;

    donnees.quantity = Number(donnees.quantity);
    donnees.price = Number(donnees.price);

    if (identifiantModification) {
        const indice = store.plants.findIndex(p => p.id === identifiantModification);
        if (indice === -1) return;
        store.plants[indice] = {...store.plants[indice], ...donnees };
    } else {
        store.plants.unshift({ id: crypto.randomUUID(), ...donnees });
    }

    pageActuelle = 1;
    actualiserPlantes();
    reinitialiserFormulaire();
});

async function initialiserApplication() {
    try {
        store.plants = (await getPlants()).slice(0, 30);
        actualiserPlantes();
    } catch {
        listePlantes.textContent = 'Erreur lors du chargement des plantes.';
    }
}

initialiserApplication();