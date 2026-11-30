import { getPlants } from './api.js';
import { store } from './store.js';
import { displayPlants } from './ui.js';
import { validateField, validatePlant } from './validation.js';

const form = document.querySelector('#plant-form');
const addButton = document.querySelector('#add-plant');
const cancelButton = document.querySelector('#cancel-plant');

const fields = {
    name: document.querySelector('#plant-name'),
    price: document.querySelector('#plant-price'),
    quantity: document.querySelector('#plant-quantity'),
    image: document.querySelector('#plant-image')
};

const errorElements = {
    name: document.querySelector('#name-error'),
    price: document.querySelector('#price-error'),
    quantity: document.querySelector('#quantity-error'),
    image: document.querySelector('#image-error')
};

function showErrors(errors) {
    Object.keys(errors).forEach(field => {
        errorElements[field].textContent = errors[field];
    });
}

Object.keys(fields).forEach(field => {
    fields[field].addEventListener('input', () => {
        const error = validateField(field, fields[field].value);
        errorElements[field].textContent = error;
    });
});

addButton.addEventListener('click', () => {
    form.classList.toggle('hidden');
});

cancelButton.addEventListener('click', () => {
    form.reset();
    form.classList.add('hidden');
    showErrors({ name: '', price: '', quantity: '', image: '' });
});

form.addEventListener('submit', event => {
    event.preventDefault();

    const plantData = {
        name: fields.name.value.trim(),
        price: fields.price.value,
        quantity: fields.quantity.value,
        image: fields.image.value.trim()
    };

    const errors = validatePlant(plantData);
    showErrors(errors);

    if (Object.values(errors).some(error => error !== '')) {
        return;
    }

    const newPlant = {
        id: crypto.randomUUID(),
        name: plantData.name,
        category: 'Nouvelle plante',
        quantity: Number(plantData.quantity),
        price: Number(plantData.price),
        image: plantData.image
    };

    store.plants.unshift(newPlant);
    displayPlants(store.plants);

    form.reset();
    form.classList.add('hidden');
    showErrors({ name: '', price: '', quantity: '', image: '' });
});

async function init() {
    try {
        store.plants = await getPlants();
        displayPlants(store.plants);
    } catch (error) {
        document.querySelector('#plants-list').textContent =
            'Erreur lors du chargement des plantes.';
    }
}

init();