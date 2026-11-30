export async function getPlants() {
    const response = await fetch('/data/plants.json');

    if (!response.ok) {
        throw new Error('Impossible de charger les plantes');
    }

    const data = await response.json();

    return data.plants;
}