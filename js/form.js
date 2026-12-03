import { store } from './store.js';
import { validateField, validatePlant } from './validation.js';
import { afficherPlantes, resetPage } from './plants.js';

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

let editingId = null;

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

function ajouterModifierPlante(event) {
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

        if (index !== -1) {
            store.plants[index] = {...store.plants[index], ...plant };
        }
    } else {
        plant.id = `plt-${Date.now()}`;
        store.plants.unshift(plant);
    }

    fermerFormulaire();
    resetPage();
    afficherPlantes();
}

function gererActions(event) {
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

        resetPage();
        afficherPlantes();
    }
}

export function initForm() {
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

    form.addEventListener('submit', ajouterModifierPlante);
    list.addEventListener('click', gererActions);
}