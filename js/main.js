import { getPlants } from './api.js';
import { store } from './store.js';
import { displayPlants } from './ui.js';

async function init() {
    try {
        store.plants = await getPlants();
        displayPlants(store.plants);
    } catch (error) {
        console.error(error);
    }
}

init();