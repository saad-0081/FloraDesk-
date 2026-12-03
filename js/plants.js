import { getPlants } from './api.js';
import { store } from './store.js';
import { displayPlants, displayPagination } from './ui.js';

let currentPage = 1;

export function resetPage() {
    currentPage = 1;
}

export function afficherPlantes() {
    let plants = [...store.plants];
    const term = document.querySelector('#plant-search').value.trim().toLowerCase();
    const category = document.querySelector('#category-filter');
    const sort = document.querySelector('#plant-sort');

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

    document.querySelector('#empty-message').textContent = '';

    if (plants.length === 0) {
        document.querySelector('#empty-message').textContent = 'Aucune plante à afficher.';
    }

    document.querySelector('#total-plants').textContent = store.plants.length;
    document.querySelector('#total-quantity').textContent =
        store.plants.reduce((sum, p) => sum + Number(p.quantity), 0);
    document.querySelector('#critical-stock').textContent =
        store.plants.filter(p => Number(p.quantity) <= 5).length;
    document.querySelector('#stock-value').textContent =
        store.plants.reduce((sum, p) => sum + p.quantity * p.price, 0)
        .toLocaleString('fr-FR') + ' DH';
}

export async function initPlants() {
    const list = document.querySelector('#plants-list');
    list.textContent = 'Chargement des plantes…';

    try {
        store.plants = await getPlants();
        afficherPlantes();
    } catch {
        list.textContent = 'Erreur lors du chargement des plantes.';
    }
}