import { afficherPlantes, resetPage } from './plants.js';

const search = document.querySelector('#plant-search');
const category = document.querySelector('#category-filter');
const sort = document.querySelector('#plant-sort');

function majPastilles() {
    document.querySelectorAll('#category-pills [data-category]').forEach(button => {
        button.setAttribute(
            'aria-pressed',
            String(button.dataset.category === category.value)
        );
    });
}

function actualiserFiltres() {
    resetPage();
    afficherPlantes();
}

export function initFilters() {
    [search, category, sort].forEach(input => {
        input.addEventListener('input', actualiserFiltres);
    });

    document.querySelector('#category-pills').addEventListener('click', event => {
        const button = event.target.closest('[data-category]');

        if (!button) return;

        category.value = button.dataset.category;
        majPastilles();
        actualiserFiltres();
    });

    document.querySelector('#reset-filters').addEventListener('click', () => {
        search.value = '';
        category.value = '';
        sort.value = '';
        majPastilles();
        actualiserFiltres();
    });
}