import { getCityCoordinates, getWeather } from './api.js';

let derniereVille = '';

function creer(tag, classes, text = '') {
    const element = document.createElement(tag);
    element.className = classes;
    element.textContent = text;
    return element;
}

function conseilArrosage(weather) {
    if (weather.precipitation >= 5) return 'Évitez l’arrosage : les précipitations sont suffisantes.';
    if (weather.wind_speed_10m >= 20) return 'Arrosez tôt le matin.';
    if (weather.temperature_2m >= 30) return 'Arrosez tôt le matin ou en soirée.';
    if (weather.temperature_2m <= 5) return 'Limitez l’arrosage.';

    return 'Arrosage normal selon l’humidité du sol.';
}

function afficherMeteo(ville, weather) {
    document.querySelector('#weather-title').textContent = `Météo à ${ville.name}`;

    const details = creer('div', 'text-xs text-gray-600');

    details.append(
        creer('p', '', `Vent : ${weather.wind_speed_10m} km/h`),
        creer('p', '', `Précipitations : ${weather.precipitation} mm`)
    );

    const ligne = creer('div', 'flex items-center gap-3');

    ligne.append(
        creer('p', 'font-display text-4xl font-bold text-forest', `${Math.round(weather.temperature_2m)}°C`),
        details
    );

    document.querySelector('#weather-result').replaceChildren(
        ligne,
        creer('p', 'bg-white rounded-lg px-3 py-2 text-sm mt-3', conseilArrosage(weather))
    );
}

function afficherErreurMeteo(message) {
    document.querySelector('#weather-title').textContent = 'Météo';
    document.querySelector('#weather-error').textContent = message;

    const retry = creer('button', 'bg-forest text-white rounded-lg px-3 py-1.5', 'Réessayer');
    retry.type = 'button';
    retry.addEventListener('click', () => chargerMeteo(derniereVille));

    document.querySelector('#weather-result').replaceChildren(retry);
}

async function chargerMeteo(city, button = null) {
    const result = document.querySelector('#weather-result');
    const error = document.querySelector('#weather-error');

    error.textContent = '';

    if (!city) {
        result.replaceChildren();
        error.textContent = 'Veuillez saisir une ville.';
        return;
    }

    derniereVille = city;

    if (button) button.disabled = true;

    result.textContent = 'Chargement de la météo…';

    try {
        const ville = await getCityCoordinates(city);
        const weather = await getWeather(ville.latitude, ville.longitude);

        afficherMeteo(ville, weather);
    } catch (err) {
        let message = err.message;

        if (err instanceof TypeError) {
            message = 'Connexion impossible. Vérifiez votre réseau.';
        }

        afficherErreurMeteo(message);
    } finally {
        if (button) button.disabled = false;
    }
}

export function initWeather() {
    document.querySelector('#weather-form').addEventListener('submit', event => {
        event.preventDefault();

        chargerMeteo(
            document.querySelector('#city').value.trim(),
            event.submitter
        );
    });

    chargerMeteo(document.querySelector('#city').value.trim());
}