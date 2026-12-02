import { getPlants, getCityCoordinates, getWeather } from './api.js';
import { store } from './store.js';
import { displayPlants, displayPagination } from './ui.js';
import { validateField, validatePlant } from './validation.js';

const form = document.querySelector('#plant-form');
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

function afficherPlantes() {
    let plants = [...store.plants];

    plants = plants.filter(plant =>
        plant.name.toLowerCase().includes(search.value.toLowerCase())
    );

    if (category.value) {
        plants = plants.filter(plant => plant.category === category.value);
    }

    if (sort.value === 'name') {
        plants.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort.value === 'price') {
        plants.sort((a, b) => a.price - b.price);
    } else if (sort.value === 'quantity') {
        plants.sort((a, b) => a.quantity - b.quantity);
    }

    const debut = (currentPage - 1) * 10;
    displayPlants(plants.slice(debut, debut + 10));

    displayPagination(plants.length, currentPage, page => {
        currentPage = page;
        afficherPlantes();
    });

    document.querySelector('#total-plants').textContent = store.plants.length;

    document.querySelector('#total-quantity').textContent =
        store.plants.reduce((total, plant) => total + Number(plant.quantity), 0);

    document.querySelector('#critical-stock').textContent =
        store.plants.filter(plant => Number(plant.quantity) <= 5).length;

    document.querySelector('#stock-value').textContent =
        store.plants.reduce((total, plant) =>
            total + Number(plant.quantity) * Number(plant.price), 0
        ).toFixed(2) + ' DH';
}

function viderFormulaire() {
    form.reset();
    editingId = null;
    form.classList.add('hidden');
    form.querySelector('button[type="submit"]').textContent = 'Ajouter';
    document.querySelectorAll('[id$="-error"]').forEach(error => {
        error.textContent = '';
    });
}

document.querySelector('#add-plant').addEventListener('click', () => {
    viderFormulaire();
    form.classList.remove('hidden');
});

document.querySelector('#cancel-plant').addEventListener('click', viderFormulaire);

Object.entries(fields).forEach(([field, input]) => {
    input.addEventListener('input', () => {
        document.querySelector(`#${field}-error`).textContent =
            validateField(field, input.value);
    });
});

form.addEventListener('submit', event => {
    event.preventDefault();

    const plant = {
        name: fields.name.value.trim(),
        category: fields.category.value,
        exposition: fields.exposure.value,
        quantity: Number(fields.quantity.value),
        price: Number(fields.price.value),
        image: fields.image.value.trim()
    };

    const errors = validatePlant(plant);

    Object.entries(errors).forEach(([field, message]) => {
        document.querySelector(`#${field}-error`).textContent = message;
    });

    if (Object.values(errors).some(error => error !== '')) return;

    if (editingId !== null) {
        const index = store.plants.findIndex(plant => plant.id === editingId);
        store.plants[index] = {...store.plants[index], ...plant };
    } else {
        plant.id = `plt-${Date.now()}`;
        store.plants.unshift(plant);
    }

    viderFormulaire();
    currentPage = 1;
    afficherPlantes();
});

document.querySelector('#plants-list').addEventListener('click', event => {
    const edit = event.target.closest('[data-action="edit"]');
    const remove = event.target.closest('[data-action="delete"]');

    if (edit) {
        const plant = store.plants.find(item => String(item.id) === String(edit.dataset.id));
        if (!plant) return;

        editingId = plant.id;
        fields.name.value = plant.name;
        fields.category.value = plant.category;
        fields.exposure.value = plant.exposition || plant.exposure;
        fields.quantity.value = plant.quantity;
        fields.price.value = plant.price;
        fields.image.value = plant.image || '';

        form.classList.remove('hidden');
        form.querySelector('button[type="submit"]').textContent = 'Modifier';
    }

    if (remove && confirm('Voulez-vous supprimer cette plante ?')) {
        store.plants = store.plants.filter(plant =>
            String(plant.id) !== remove.dataset.deleteId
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


document.querySelector('#weather-form').addEventListener('submit', async event => {
    event.preventDefault();

    const result = document.querySelector('#weather-result');
    const error = document.querySelector('#weather-error');
    const city = document.querySelector('#city').value.trim();

    result.textContent = '';
    error.textContent = '';

    if (!city) {
        error.textContent = 'Veuillez saisir une ville.';
        return;
    }

    try {
        const coordinates = await getCityCoordinates(city);
        const weather = await getWeather(
            coordinates.latitude,
            coordinates.longitude
        );


        let advice = 'Arrosage normal selon l’humidité du sol.';

        if (weather.precipitation >= 5) {
            advice = 'Évitez l’arrosage : les précipitations sont suffisantes.';
        } else if (weather.wind_speed_10m >= 20) {
            advice = 'Évitez les heures venteuses et arrosez tôt le matin.';
        } else if (weather.temperature_2m >= 30) {
            advice = 'Arrosage conseillé tôt le matin ou en soirée.';
        } else if (weather.temperature_2m <= 5) {
            advice = 'Limitez l’arrosage et surveillez l’humidité du sol.';
        }

        result.textContent =
            `${coordinates.name}, ${coordinates.country}
             Température : ${weather.temperature_2m} °C
             Vent : ${weather.wind_speed_10m} km/h
             Précipitations : ${weather.precipitation} mm

            Conseil : ${advice}`;
    } catch (err) {
        error.textContent = err.message;
    }
});


async function initialiser() {
    try {
        store.plants = await getPlants();
        afficherPlantes();
    } catch (error) {
        document.querySelector('#plants-list').textContent =
            'Erreur lors du chargement des plantes.';
    }
}

initialiser();