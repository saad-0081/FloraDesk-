import { getPlants } from './api.js';
import { store } from './store.js';
import { displayPlants, displayPagination } from './ui.js';
import { validateField, validatePlant } from './validation.js';

const form = document.querySelector('#plant-form');
const addButton = document.querySelector('#add-plant');
const cancelButton = document.querySelector('#cancel-plant');
const plantsList = document.querySelector('#plants-list');
const submitButton = form.querySelector('[type="submit"]');

const searchInput = document.querySelector('#plant-search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#plant-sort');

const plantsPerPage = 10;
const maxPlants = 30;

let currentPage = 1;
let editingId = null;

const fields = {
    name: document.querySelector('#plant-name'),
    category: document.querySelector('#plant-category'),
    exposure: document.querySelector('#plant-exposure'),
    quantity: document.querySelector('#plant-quantity'),
    price: document.querySelector('#plant-price'),
    image: document.querySelector('#plant-image')
};

const errorElements = {
    name: document.querySelector('#name-error'),
    quantity: document.querySelector('#quantity-error'),
    price: document.querySelector('#price-error'),
    image: document.querySelector('#image-error')
};

function showErrors(errors) {
    Object.keys(errorElements).forEach(field => {
        errorElements[field].textContent = errors[field] || '';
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

function getFilteredPlants() {
    let plants = [...store.plants];

    const search = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const sort = sortSelect.value;

    if (search) {
        plants = plants.filter(plant =>
            plant.name.toLowerCase().includes(search)
        );
    }

    if (category) {
        plants = plants.filter(plant => plant.category === category);
    }

    if (sort === 'name') {
        plants.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === 'price') {
        plants.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === 'quantity') {
        plants.sort((a, b) => Number(a.quantity) - Number(b.quantity));
    }

    return plants;
}

function refreshPlants() {
    const filteredPlants = getFilteredPlants().slice(0, maxPlants);
    const totalPages = Math.ceil(filteredPlants.length / plantsPerPage);

    if (currentPage > totalPages) {
        currentPage = Math.max(1, totalPages);
    }

    const start = (currentPage - 1) * plantsPerPage;
    const visiblePlants = filteredPlants.slice(start, start + plantsPerPage);

    displayPlants(visiblePlants);

    displayPagination(filteredPlants.length, currentPage, page => {
        currentPage = page;
        refreshPlants();
    });

    updateKPIs();
}

function resetForm() {
    form.reset();
    form.classList.add('hidden');
    showErrors({});
    editingId = null;
    submitButton.textContent = 'Ajouter';
}

Object.keys(fields).forEach(field => {
    if (errorElements[field]) {
        fields[field].addEventListener('input', () => {
            errorElements[field].textContent =
                validateField(field, fields[field].value);
        });
    }
});

addButton.addEventListener('click', () => {
    resetForm();
    form.classList.remove('hidden');
    form.scrollIntoView({ behavior: 'smooth' });
});

cancelButton.addEventListener('click', resetForm);

searchInput.addEventListener('input', () => {
    currentPage = 1;
    refreshPlants();
});

categoryFilter.addEventListener('change', () => {
    currentPage = 1;
    refreshPlants();
});

sortSelect.addEventListener('change', () => {
    currentPage = 1;
    refreshPlants();
});

plantsList.addEventListener('click', event => {
    const editButton = event.target.closest('[data-id]');
    const deleteButton = event.target.closest('[data-delete-id]');

    if (editButton) {
        const plant = store.plants.find(
            item => item.id === editButton.dataset.id
        );

        if (!plant) return;

        editingId = plant.id;

        fields.name.value = plant.name;
        fields.category.value = plant.category || '';
        fields.exposure.value = plant.exposition || '';
        fields.quantity.value = plant.quantity;
        fields.price.value = plant.price;
        fields.image.value = plant.image || '';

        showErrors({});
        submitButton.textContent = 'Enregistrer les modifications';
        form.classList.remove('hidden');
        form.scrollIntoView({ behavior: 'smooth' });
    }

    if (deleteButton) {
        const confirmed = confirm(
            'Voulez-vous vraiment supprimer cette plante ?'
        );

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
        category: fields.category.value,
        exposition: fields.exposure.value,
        quantity: fields.quantity.value,
        price: fields.price.value,
        image: fields.image.value.trim()
    };

    const errors = validatePlant(plantData);
    showErrors(errors);

    if (Object.values(errors).some(error => error !== '')) return;

    if (editingId) {
        const index = store.plants.findIndex(
            plant => plant.id === editingId
        );

        if (index !== -1) {
            store.plants[index] = {
                ...store.plants[index],
                ...plantData,
                quantity: Number(plantData.quantity),
                price: Number(plantData.price)
            };
        }
    } else {
        store.plants.unshift({
            id: crypto.randomUUID(),
            ...plantData,
            quantity: Number(plantData.quantity),
            price: Number(plantData.price)
        });
    }

    currentPage = 1;
    refreshPlants();
    resetForm();
});


async function init() {
    try {
        const plants = await getPlants();
        store.plants = plants.slice(0, 30);
        currentPage = 1;
        refreshPlants();
    } catch (error) {
        plantsList.textContent = 'Erreur lors du chargement des plantes.';
    }
}

init();