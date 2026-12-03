import { getPlants, getCityCoordinates, getWeather } from './api.js';
import { store } from './store.js';
import { displayPlants, displayPagination } from './ui.js';
import { validateField, validatePlant } from './validation.js';

const form = document.querySelector('#plant-form');
const liste = document.querySelector('#plants-list');
const titre = document.querySelector('#form-title');
const champs = ['name', 'category', 'exposure', 'quantity', 'price', 'image'];
const champsDOM = Object.fromEntries(champs.map(c => [c, document.querySelector(`#plant-${c}`)]));
let page = 1,
    idModification = null,
    derniereVille = '';

function afficherPlantes() {
    let plantes = [...store.plants];
    const recherche = document.querySelector('#plant-search').value.toLowerCase();
    const categorie = document.querySelector('#category-filter').value;
    const tri = document.querySelector('#plant-sort').value;

    plantes = plantes.filter(p => p.name.toLowerCase().includes(recherche) || (p.scientificName || '').toLowerCase().includes(recherche));
    if (categorie) plantes = plantes.filter(p => p.category === categorie);

    const tris = {
        name: (a, b) => a.name.localeCompare(b.name),
        'name-desc': (a, b) => b.name.localeCompare(a.name),
        price: (a, b) => a.price - b.price,
        'price-desc': (a, b) => b.price - a.price,
        quantity: (a, b) => a.quantity - b.quantity
    };
    if (tris[tri]) plantes.sort(tris[tri]);

    displayPlants(plantes.slice((page - 1) * 10, page * 10));
    displayPagination(plantes.length, page, p => { page = p;
        afficherPlantes(); });
    document.querySelector('#empty-message').textContent = plantes.length ? '' : 'Aucune plante à afficher.';
    document.querySelector('#total-plants').textContent = store.plants.length;
    document.querySelector('#total-quantity').textContent = store.plants.reduce((s, p) => s + Number(p.quantity), 0);
    document.querySelector('#critical-stock').textContent = store.plants.filter(p => p.quantity <= 5).length;
    document.querySelector('#stock-value').textContent = store.plants.reduce((s, p) => s + p.quantity * p.price, 0).toLocaleString('fr-FR') + ' DH';
}

function erreur(champ, message) {
    document.querySelector(`#${champ}-error`).textContent = message;
    champsDOM[champ].setAttribute('aria-invalid', String(Boolean(message)));
}

function fermerFormulaire() {
    form.reset();
    idModification = null;
    form.classList.add('hidden');
    titre.textContent = 'Ajouter une plante';
    form.querySelector('[type="submit"]').textContent = 'Enregistrer';
    champs.forEach(c => erreur(c, ''));
}

function ouvrirFormulaire() {
    form.classList.remove('hidden');
    form.scrollIntoView({ behavior: 'smooth' });
}

form.addEventListener('submit', e => {
    e.preventDefault();
    const plante = {};
    champs.forEach(c => plante[c] = champsDOM[c].value.trim());
    const erreurs = validatePlant(plante);
    Object.entries(erreurs).forEach(([c, m]) => erreur(c, m));
    const premier = champs.find(c => erreurs[c]);
    if (premier) return champsDOM[premier].focus();

    plante.quantity = Number(plante.quantity);
    plante.price = Number(plante.price);
    if (idModification !== null) {
        const index = store.plants.findIndex(p => p.id === idModification);
        if (index !== -1) store.plants[index] = {...store.plants[index], ...plante };
    } else {
        plante.id = `plt-${Date.now()}`;
        store.plants.unshift(plante);
    }
    fermerFormulaire();
    page = 1;
    afficherPlantes();
});

champs.forEach(c => champsDOM[c].addEventListener('input', () => erreur(c, validateField(c, champsDOM[c].value))));

document.querySelector('#add-plant').addEventListener('click', () => { fermerFormulaire();
    ouvrirFormulaire(); });
document.querySelector('#cancel-plant').addEventListener('click', fermerFormulaire);

liste.addEventListener('click', e => {
    const bouton = e.target.closest('[data-action]');
    if (!bouton) return;
    const id = bouton.dataset.id || bouton.dataset.deleteId;
    if (bouton.dataset.action === 'delete') {
        if (!confirm('Voulez-vous supprimer cette plante ?')) return;
        store.plants = store.plants.filter(p => String(p.id) !== id);
    } else {
        const p = store.plants.find(p => String(p.id) === id);
        if (!p) return;
        idModification = p.id;
        champsDOM.name.value = p.name;
        champsDOM.category.value = p.category;
        champsDOM.exposure.value = p.exposition || p.exposure;
        champsDOM.quantity.value = p.quantity;
        champsDOM.price.value = p.price;
        champsDOM.image.value = p.image || '';
        titre.textContent = 'Modifier la plante';
        form.querySelector('[type="submit"]').textContent = 'Mettre à jour';
        ouvrirFormulaire();
    }
    page = 1;
    afficherPlantes();
});

['plant-search', 'category-filter', 'plant-sort'].forEach(id => {
    document.querySelector(`#${id}`).addEventListener('input', () => { page = 1;
        afficherPlantes(); });
});

document.querySelector('#category-pills').addEventListener('click', e => {
    const bouton = e.target.closest('[data-category]');
    if (!bouton) return;
    document.querySelector('#category-filter').value = bouton.dataset.category;
    document.querySelectorAll('#category-pills [data-category]').forEach(b => b.setAttribute('aria-pressed', String(b === bouton)));
    page = 1;
    afficherPlantes();
});

document.querySelector('#reset-filters').addEventListener('click', () => {
    ['plant-search', 'category-filter', 'plant-sort'].forEach(id => document.querySelector(`#${id}`).value = '');
    document.querySelectorAll('#category-pills [data-category]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    page = 1;
    afficherPlantes();
});

function conseilArrosage(m) {
    if (m.precipitation >= 5) return 'Évitez l’arrosage.';
    if (m.wind_speed_10m >= 20 || m.temperature_2m >= 30) return 'Arrosez tôt le matin.';
    if (m.temperature_2m <= 5) return 'Limitez l’arrosage.';
    return 'Arrosage normal selon l’humidité du sol.';
}

async function chargerMeteo(ville) {
    const resultat = document.querySelector('#weather-result');
    const erreurMeteo = document.querySelector('#weather-error');
    erreurMeteo.textContent = '';
    derniereVille = ville;
    if (!ville) { erreurMeteo.textContent = 'Veuillez saisir une ville.'; return; }
    resultat.textContent = 'Chargement...';
    try {
        const coord = await getCityCoordinates(ville);
        const m = await getWeather(coord.latitude, coord.longitude);
        document.querySelector('#weather-title').textContent = `Météo à ${coord.name}`;
        resultat.textContent = `${Math.round(m.temperature_2m)}°C | Vent : ${m.wind_speed_10m} km/h | Pluie : ${m.precipitation} mm | ${conseilArrosage(m)}`;
    } catch (e) {
        erreurMeteo.textContent = !navigator.onLine || e instanceof TypeError ? 'Hors ligne. Vérifiez votre connexion.' : 'Ville introuvable ou erreur météo.';
        resultat.textContent = '';
    }
}

document.querySelector('#weather-form').addEventListener('submit', e => {
    e.preventDefault();
    chargerMeteo(document.querySelector('#city').value.trim());
});

async function initialiser() {
    try {
        liste.textContent = 'Chargement des plantes…';
        store.plants = await getPlants();
        afficherPlantes();
        chargerMeteo(document.querySelector('#city').value.trim());
    } catch {
        liste.textContent = 'Erreur lors du chargement des plantes.';
    }
}

initialiser();