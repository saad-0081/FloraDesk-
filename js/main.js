import { getPlants, getCityCoordinates, getWeather } from './api.js';
import { store } from './store.js';
import { displayPlants, displayPagination } from './ui.js';
import { validateField, validatePlant } from './validation.js';

const form = document.querySelector('#plant-form');
const title = document.querySelector('#form-title');
const submit = form.querySelector('[type="submit"]');
const list = document.querySelector('#plants-list');

const fields = {
    name: document.querySelector('#plant-name'),
    category: document.querySelector('#plant-category'),
    exposure: document.querySelector('#plant-exposure'),
    quantity: document.querySelector('#plant-quantity'),
    price: document.querySelector('#plant-price'),
    image: document.querySelector('#plant-image')
};

const search = document.querySelector('#plant-search');
const category = document.querySelector('#category-filter');
const sort = document.querySelector('#plant-sort');

let currentPage = 1;
let editingId = null;
let derniereVille = '';

function afficherPlantes() {
    let plants = [...store.plants];
    const term = search.value.trim().toLowerCase();

    plants = plants.filter(plant =>
        plant.name.toLowerCase().includes(term) ||
        (plant.scientificName || '').toLowerCase().includes(term)
    );

    if (category.value) {
        plants = plants.filter(p => p.category === category.value);
    }

    if (sort.value === 'name') plants.sort((a, b) => a.name.localeCompare(b.name));
    if (sort.value === 'name-desc') plants.sort((a, b) => b.name.localeCompare(a.name));
    if (sort.value === 'price') plants.sort((a, b) => a.price - b.price);
    if (sort.value === 'price-desc') plants.sort((a, b) => b.price - a.price);
    if (sort.value === 'quantity') plants.sort((a, b) => a.quantity - b.quantity);

    const start = (currentPage - 1) * 10;
    displayPlants(plants.slice(start, start + 10));

    displayPagination(plants.length, currentPage, page => {
        currentPage = page;
        afficherPlantes();
    });

    document.querySelector('#empty-message').textContent = plants.length ?
        '' :
        'Aucune plante à afficher.';

    document.querySelector('#total-plants').textContent = store.plants.length;
    document.querySelector('#total-quantity').textContent =
        store.plants.reduce((sum, p) => sum + Number(p.quantity), 0);
    document.querySelector('#critical-stock').textContent =
        store.plants.filter(p => Number(p.quantity) <= 5).length;
    document.querySelector('#stock-value').textContent =
        store.plants.reduce((sum, p) => sum + p.quantity * p.price, 0)
        .toLocaleString('fr-FR') + ' DH';
}

function erreur(field, message) {
    document.querySelector(`#${field}-error`).textContent = message;
    fields[field].setAttribute('aria-invalid', String(Boolean(message)));
}

function effacerErreurs() {
    Object.keys(fields).forEach(field => erreur(field, ''));
}

function fermerFormulaire() {
    form.reset();
    editingId = null;
    form.classList.add('hidden');
    title.textContent = 'Ajouter une plante';
    submit.textContent = 'Enregistrer';
    effacerErreurs();
}

function ouvrirFormulaire() {
    form.classList.remove('hidden');
    form.scrollIntoView({ behavior: 'smooth' });
    fields.name.focus();
}

document.querySelector('#add-plant').addEventListener('click', () => {
    fermerFormulaire();
    ouvrirFormulaire();
});

document.querySelector('#cancel-plant').addEventListener('click', fermerFormulaire);

Object.entries(fields).forEach(([field, input]) => {
    input.addEventListener('input', () => {
        erreur(field, validateField(field, input.value));
    });
});

form.addEventListener('submit', event => {
    event.preventDefault();

    const plant = {
        name: fields.name.value.trim(),
        category: fields.category.value,
        exposition: fields.exposure.value,
        quantity: fields.quantity.value,
        price: fields.price.value,
        image: fields.image.value.trim()
    };

    const errors = validatePlant(plant);
    Object.entries(errors).forEach(([field, message]) => erreur(field, message));

    const firstError = Object.keys(errors).find(field => errors[field]);
    if (firstError) {
        fields[firstError].focus();
        return;
    }

    plant.quantity = Number(plant.quantity);
    plant.price = Number(plant.price);

    if (editingId !== null) {
        const index = store.plants.findIndex(p => p.id === editingId);
        if (index !== -1) store.plants[index] = {...store.plants[index], ...plant };
    } else {
        plant.id = `plt-${Date.now()}`;
        store.plants.unshift(plant);
    }

    fermerFormulaire();
    currentPage = 1;
    afficherPlantes();
});

list.addEventListener('click', event => {
    const edit = event.target.closest('[data-action="edit"]');
    const remove = event.target.closest('[data-action="delete"]');

    if (edit) {
        const plant = store.plants.find(p => String(p.id) === edit.dataset.id);
        if (!plant) return;

        editingId = plant.id;
        fields.name.value = plant.name;
        fields.category.value = plant.category;
        fields.exposure.value = plant.exposition || plant.exposure;
        fields.quantity.value = plant.quantity;
        fields.price.value = plant.price;
        fields.image.value = plant.image || '';

        effacerErreurs();
        title.textContent = 'Modifier la plante';
        submit.textContent = 'Mettre à jour';
        ouvrirFormulaire();
    }

    if (remove && confirm('Voulez-vous supprimer cette plante ?')) {
        store.plants = store.plants.filter(p =>
            String(p.id) !== remove.dataset.deleteId
        );
        currentPage = 1;
        afficherPlantes();
    }
});

[search, category, sort].forEach(input => {
    input.addEventListener('input', () => {
        currentPage = 1;
        afficherPlantes();
    });
});

function majPastilles() {
    document.querySelectorAll('#category-pills [data-category]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.category === category.value));
    });
}

document.querySelector('#category-pills').addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (!button) return;

    category.value = button.dataset.category;
    majPastilles();
    currentPage = 1;
    afficherPlantes();
});

document.querySelector('#reset-filters').addEventListener('click', () => {
    search.value = '';
    category.value = '';
    sort.value = '';
    majPastilles();
    currentPage = 1;
    afficherPlantes();
});

function creer(tag, classes, text = '') {
    const element = document.createElement(tag);
    element.className = classes;
    element.textContent = text;
    return element;
}

function conseilArrosage(weather) {
    if (weather.precipitation >= 5) return 'Évitez l’arrosage : les précipitations sont suffisantes.';
    if (weather.wind_speed_10m >= 20) return 'Arrosez tôt le matin.';
    if (weather.temperature_2m >= 30) return 'Arrosez tôt le matin ou en soirée.';
    if (weather.temperature_2m <= 5) return 'Limitez l’arrosage.';
    return 'Arrosage normal selon l’humidité du sol.';
}

function afficherMeteo(ville, weather) {
    document.querySelector('#weather-title').textContent = `Météo à ${ville.name}`;

    const details = creer('div', 'text-xs text-gray-600');
    details.append(
        creer('p', '', `Vent : ${weather.wind_speed_10m} km/h`),
        creer('p', '', `Précipitations : ${weather.precipitation} mm`)
    );

    const ligne = creer('div', 'flex items-center gap-3');
    ligne.append(
        creer('p', 'font-display text-4xl font-bold text-forest', `${Math.round(weather.temperature_2m)}°C`),
        details
    );

    document.querySelector('#weather-result').replaceChildren(
        ligne,
        creer('p', 'bg-white rounded-lg px-3 py-2 text-sm mt-3', conseilArrosage(weather))
    );
}

function afficherErreurMeteo(message) {
    document.querySelector('#weather-title').textContent = 'Météo';
    document.querySelector('#weather-error').textContent = message;

    const retry = creer('button', 'bg-forest text-white rounded-lg px-3 py-1.5', 'Réessayer');
    retry.type = 'button';
    retry.addEventListener('click', () => chargerMeteo(derniereVille));

    document.querySelector('#weather-result').replaceChildren(retry);
}

async function chargerMeteo(city, button = null) {
    const result = document.querySelector('#weather-result');
    const error = document.querySelector('#weather-error');

    error.textContent = '';

    if (!city) {
        result.replaceChildren();
        error.textContent = 'Veuillez saisir une ville.';
        return;
    }

    derniereVille = city;
    if (button) button.disabled = true;

    result.textContent = 'Chargement de la météo...';

    try {
        const ville = await getCityCoordinates(city);
        const weather = await getWeather(ville.latitude, ville.longitude);
        afficherMeteo(ville, weather);
    } catch (err) {
        let message = 'Erreur lors du chargement.';

        if (err.message === 'Ville introuvable') {
            message = 'Ville introuvable.';
        } else if (!navigator.onLine || err instanceof TypeError) {
            message = 'Hors ligne. Vérifiez votre connexion.';
        }

        afficherErreurMeteo(message);
    } finally {
        if (button) button.disabled = false;
    }
}

document.querySelector('#weather-form').addEventListener('submit', event => {
    event.preventDefault();
    chargerMeteo(document.querySelector('#city').value.trim(), event.submitter);
});

async function initialiser() {
    list.textContent = 'Chargement des plantes…';
    chargerMeteo(document.querySelector('#city').value.trim());

    try {
        store.plants = await getPlants();
        afficherPlantes();
    } catch {
        list.textContent = 'Erreur lors du chargement des plantes.';
    }
}

initialiser();