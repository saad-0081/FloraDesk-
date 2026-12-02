export async function getPlants() {
    const response = await fetch('/data/plants.json');

    if (!response.ok) {
        throw new Error('Erreur lors du chargement des plantes');
    }

    const data = await response.json();
    return data.plants;
}

export async function getCityCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Erreur de géocodage');
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error('Ville introuvable');
    }

    return data.results[0];
}

export async function getWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,precipitation&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Erreur lors du chargement de la météo');
    }

    const data = await response.json();

    return data.current;
}