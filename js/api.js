export async function getPlants() {
    const response = await fetch('/data/plants.json');

    if (!response.ok) {
        throw new Error('Erreur lors du chargement des plantes');
    }

    const data = await response.json();

    return data.plants;
}