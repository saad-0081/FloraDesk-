import { getPlants } from './api.js';
import { store } from './store.js';
import { displayPlants } from './ui.js';
import { validateField, validatePlant } from './validation.js';

const form = document.querySelector('#plant-form');
const addButton = document.querySelector('#add-plant');
const cancelButton = document.querySelector('#cancel-plant');
const plantsList = document.querySelector('#plants-list');
const submitButton = form.querySelector('[type="submit"]');

let editingId = null;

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

function updateKPIs() {
    document.querySelector('#total-plants').textContent = store.plants.length;

    document.querySelector('#total-quantity').textContent =
        store.plants.reduce((total, plant) => total + Number(plant.quantity), 0);

    document.querySelector('#stock-value').textContent =
        store.plants.reduce((total, plant) => total + Number(plant.price) * Number(plant.quantity), 0) + ' DH';

    document.querySelector('#critical-stock').textContent =
        store.plants.filter(plant => Number(plant.quantity) <= 5).length;
}

function refreshPlants() {
    displayPlants(store.plants);
    updateKPIs();
}

function resetForm() {
    form.reset();
    form.classList.add('hidden');
    showErrors({ name: '', price: '', quantity: '', image: '' });
    editingId = null;
    submitButton.textContent = 'Ajouter';
}

Object.keys(fields).forEach(field => {
    fields[field].addEventListener('input', () => {
        errorElements[field].textContent = validateField(field, fields[field].value);
    });
});

addButton.addEventListener('click', () => {
    resetForm();
    form.classList.remove('hidden');
});

cancelButton.addEventListener('click', resetForm);

plantsList.addEventListener('click', event => {
    const editButton = event.target.closest('[data-id]');
    const deleteButton = event.target.closest('[data-delete-id]');

    if (editButton) {
        const plant = store.plants.find(item => item.id === editButton.dataset.id);

        if (!plant) return;

        editingId = plant.id;
        fields.name.value = plant.name;
        fields.price.value = plant.price;
        fields.quantity.value = plant.quantity;
        fields.image.value = plant.image || '';

        showErrors({ name: '', price: '', quantity: '', image: '' });

        submitButton.textContent = 'Enregistrer les modifications';
        form.classList.remove('hidden');
        form.scrollIntoView({ behavior: 'smooth' });
    }

    if (deleteButton) {
        const confirmed = confirm('Voulez-vous vraiment supprimer cette plante ?');

        if (!confirmed) return;

        store.plants = store.plants.filter(
            plant => plant.id !== deleteButton.dataset.deleteId
        );

        refreshPlants();
    }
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

    if (Object.values(errors).some(error => error !== '')) return;

    if (editingId) {
        const index = store.plants.findIndex(plant => plant.id === editingId);

        if (index !== -1) {
            store.plants[index] = {
                ...store.plants[index],
                name: plantData.name,
                price: Number(plantData.price),
                quantity: Number(plantData.quantity),
                image: plantData.image
            };
        }
    } else {
        store.plants.unshift({
            id: crypto.randomUUID(),
            name: plantData.name,
            category: 'Nouvelle plante',
            quantity: Number(plantData.quantity),
            price: Number(plantData.price),
            image: plantData.image
        });
    }

    refreshPlants();
    resetForm();
});

async function init() {
    try {
        store.plants = await getPlants();
        refreshPlants();
    } catch (error) {
        plantsList.textContent = 'Erreur lors du chargement des plantes.';
    }
}

init();