export async function getPlants() {
    const response = await fetch('/data/plants.json');

    if (!response.ok) {
        throw new Error('Erreur lors du chargement des plantes');
    }

    const data = await response.json();
    return data.plants;
}

export async function getCityCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=fr&format=json&countryCode=MA`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Erreur de géocodage');
    }

    const data = await response.json();
    const moroccanCity = data.results?.find(result => result.country_code === 'MA');

    if (!moroccanCity) {
        throw new Error('Ville marocaine introuvable');
    }

    return moroccanCity;
}

export async function getWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&hourly=uv_index,visibility&forecast_days=1&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Erreur lors du chargement de la météo');
    }

    const data = await response.json();
    const currentIndex = data.hourly?.time?.indexOf(data.current.time) ?? -1;

    return {
        ...data.current,
        uv_index: currentIndex >= 0 ? data.hourly.uv_index[currentIndex] : null,
        visibility: currentIndex >= 0 ? data.hourly.visibility[currentIndex] : null
    };
}