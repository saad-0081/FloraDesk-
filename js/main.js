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

const WEATHER_CODES = {
    0: { label: "Ciel dégagé", icon: "☀️" },
    1: { label: "Plutôt dégagé", icon: "🌤️" },
    2: { label: "Partiellement nuageux", icon: "⛅" },
    3: { label: "Couvert", icon: "☁️" },
    45: { label: "Brouillard", icon: "🌫️" },
    48: { label: "Brouillard givrant", icon: "🌫️" },
    51: { label: "Bruine légère", icon: "🌦️" },
    53: { label: "Bruine", icon: "🌦️" },
    55: { label: "Bruine forte", icon: "🌦️" },
    56: { label: "Bruine verglaçante", icon: "🌧️" },
    57: { label: "Bruine verglaçante", icon: "🌧️" },
    61: { label: "Pluie légère", icon: "🌧️" },
    63: { label: "Pluie", icon: "🌧️" },
    65: { label: "Pluie forte", icon: "🌧️" },
    66: { label: "Pluie verglaçante", icon: "🌧️" },
    67: { label: "Pluie verglaçante", icon: "🌧️" },
    71: { label: "Neige légère", icon: "🌨️" },
    73: { label: "Neige", icon: "🌨️" },
    75: { label: "Neige forte", icon: "❄️" },
    77: { label: "Grains de neige", icon: "🌨️" },
    80: { label: "Averses légères", icon: "🌦️" },
    81: { label: "Averses", icon: "🌧️" },
    82: { label: "Averses violentes", icon: "⛈️" },
    85: { label: "Averses de neige", icon: "🌨️" },
    86: { label: "Fortes averses de neige", icon: "❄️" },
    95: { label: "Orage", icon: "⛈️" },
    96: { label: "Orage avec grêle", icon: "⛈️" },
    99: { label: "Orage avec forte grêle", icon: "⛈️" }
};

function getWateringAdvice(code) {
    const adviceGroups = [
        {
            codes: [0],
            message: "Ciel dégagé : vérifiez l'humidité du sol avant d'arroser."
        },
        {
            codes: [1, 2, 3, 45, 48],
            message: "Vérifiez l'humidité du sol avant d'arroser."
        },
        {
            codes: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82],
            message: "Il y a déjà de l'humidité : réduisez ou évitez l'arrosage."
        },
        {
            codes: [71, 73, 75, 77, 85, 86, 95, 96, 99],
            message: "Évitez l'arrosage et surveillez les plantes."
        }
    ];

    let groupIndex = 0;
    while (groupIndex < adviceGroups.length) {
        let codeIndex = 0;
        while (codeIndex < adviceGroups[groupIndex].codes.length) {
            if (adviceGroups[groupIndex].codes[codeIndex] === code) {
                return adviceGroups[groupIndex].message;
            }
            codeIndex += 1;
        }
        groupIndex += 1;
    }

    return "Vérifiez l'humidité du sol avant d'arroser.";
}

function displayWeather(weather, cityName) {
    const info = WEATHER_CODES[weather.weather_code] || {
        label: "Conditions inconnues",
        icon: "🌡️"
    };

    document.querySelector("#weather-title").textContent = `Météo à ${cityName}`;
    document.querySelector("#weather-icon").textContent = info.icon;
    document.querySelector("#weather-description").textContent = info.label;
    document.querySelector("#weather-temperature").textContent = Math.round(weather.temperature_2m);
    document.querySelector("#weather-uv").textContent = weather.uv_index == null ? "—" : Math.round(weather.uv_index);
    document.querySelector("#weather-wind").textContent = `${Math.round(weather.wind_speed_10m)} km/h`;
    document.querySelector("#weather-humidity").textContent = weather.relative_humidity_2m == null
        ? "—"
        : `${Math.round(weather.relative_humidity_2m)}%`;
    document.querySelector("#weather-visibility").textContent = weather.visibility == null
        ? "—"
        : `${Math.round(weather.visibility / 1000)} km`;
    document.querySelector("#weather-result").textContent = getWateringAdvice(weather.weather_code);
}

async function chargerMeteo(ville) {
    const resultat = document.querySelector("#weather-result");
    const erreurMeteo = document.querySelector("#weather-error");
    erreurMeteo.textContent = "";

    if (!ville) {
        resultat.textContent = "";
        erreurMeteo.textContent = "Veuillez saisir une ville marocaine.";
        return;
    }

    resultat.textContent = "Chargement des données météo...";
    try {
        const coord = await getCityCoordinates(ville);
        const meteo = await getWeather(coord.latitude, coord.longitude);
        displayWeather(meteo, coord.name);
    } catch (error) {
        resultat.textContent = "";
        erreurMeteo.textContent = !navigator.onLine || error instanceof TypeError
            ? "Problème de connexion. Vérifiez votre connexion internet."
            : "Ville marocaine introuvable. Vérifiez le nom et réessayez.";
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