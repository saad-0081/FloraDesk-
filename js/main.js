import { getPlants, getCityCoordinates, getWeather } from "./api.js";
import { store } from "./store.js";
import { displayPlants, displayPagination } from "./ui.js";
import { validateField, validatePlant } from "./validation.js";

const form = document.getElementById("plant-form");
const plantList = document.getElementById("plants-list");
const fields = ["name", "category", "exposure", "quantity", "price", "image"];

let currentPage = 1;
let editingId = null;
let weatherRequestId = 0;

const WEATHER_CODES = {
    0: { label: "Ciel dégagé", icon: "☀️" },
    1: { label: "Plutôt dégagé", icon: "🌤️" },
    2: { label: "Partiellement nuageux", icon: "⛅" },
    3: { label: "Couvert", icon: "☁️" },
    45: { label: "Brouillard", icon: "🌫️" },
    48: { label: "Brouillard givrant", icon: "🌫️" },
    51: { label: "Bruine légère", icon: "🌦️" },
    53: { label: "Bruine", icon: "🌦️" },
    55: { label: "Bruine forte", icon: "🌦️" },
    56: { label: "Bruine verglaçante", icon: "🌧️" },
    57: { label: "Bruine verglaçante", icon: "🌧️" },
    61: { label: "Pluie légère", icon: "🌧️" },
    63: { label: "Pluie", icon: "🌧️" },
    65: { label: "Pluie forte", icon: "🌧️" },
    66: { label: "Pluie verglaçante", icon: "🌧️" },
    67: { label: "Pluie verglaçante", icon: "🌧️" },
    71: { label: "Neige légère", icon: "🌨️" },
    73: { label: "Neige", icon: "🌨️" },
    75: { label: "Neige forte", icon: "❄️" },
    77: { label: "Grains de neige", icon: "🌨️" },
    80: { label: "Averses légères", icon: "🌦️" },
    81: { label: "Averses", icon: "🌧️" },
    82: { label: "Averses violentes", icon: "⛈️" },
    85: { label: "Averses de neige", icon: "🌨️" },
    86: { label: "Fortes averses de neige", icon: "❄️" },
    95: { label: "Orage", icon: "⛈️" },
    96: { label: "Orage avec grêle", icon: "⛈️" },
    99: { label: "Orage avec forte grêle", icon: "⛈️" }
};

function getField(name) {
    return document.getElementById(`plant-${name}`);
}

function showError(field, message) {
    document.getElementById(`${field}-error`).textContent = message;
    getField(field).setAttribute("aria-invalid", String(Boolean(message)));
}

function getFormData() {
    return {
        name: getField("name").value.trim(),
        category: getField("category").value,
        exposition: getField("exposure").value,
        quantity: getField("quantity").value.trim(),
        price: getField("price").value.trim(),
        image: getField("image").value.trim()
    };
}

function closeForm() {
    form.reset();
    editingId = null;
    form.classList.add("hidden");
    document.getElementById("form-title").textContent = "Ajouter une plante";
    form.querySelector('[type="submit"]').textContent = "Enregistrer";
    fields.forEach(function (field) {
        showError(field, "");
    });
}

function openForm() {
    form.classList.remove("hidden");
    form.scrollIntoView({ behavior: "smooth" });
}

function matchesCategory(plant, selectedCategory) {
    if (selectedCategory === "") return true;
    if (selectedCategory === "Intérieur") {
        return plant.category === "Intérieur" || plant.category === "Plante d'intérieur";
    }
    return plant.category === selectedCategory;
}

function getVisiblePlants() {
    const search = document.getElementById("plant-search").value.trim().toLowerCase();
    const category = document.getElementById("category-filter").value;
    const sort = document.getElementById("plant-sort").value;
    let visiblePlants = store.plants.filter(function (plant) {
        const name = (plant.name || "").toLowerCase();
        const scientificName = (plant.scientificName || "").toLowerCase();
        const matchesSearch = name.includes(search) || scientificName.includes(search);
        return matchesSearch && matchesCategory(plant, category);
    });

    switch (sort) {
        case "name":
            visiblePlants.sort(function (a, b) {
                return (a.name || "").localeCompare(b.name || "", "fr");
            });
            break;
        case "name-desc":
            visiblePlants.sort(function (a, b) {
                return (b.name || "").localeCompare(a.name || "", "fr");
            });
            break;
        case "price":
            visiblePlants.sort(function (a, b) {
                return a.price - b.price;
            });
            break;
        case "price-desc":
            visiblePlants.sort(function (a, b) {
                return b.price - a.price;
            });
            break;
        case "quantity":
            visiblePlants.sort(function (a, b) {
                return a.quantity - b.quantity;
            });
            break;
    }

    return visiblePlants;
}

function updateDashboard() {
    const totalQuantity = store.plants.reduce(function (total, plant) {
        return total + (Number(plant.quantity) || 0);
    }, 0);
    const totalValue = store.plants.reduce(function (total, plant) {
        return total + (Number(plant.quantity) || 0) * (Number(plant.price) || 0);
    }, 0);
    const criticalStock = store.plants.filter(function (plant) {
        return Number(plant.quantity) <= 5;
    }).length;

    document.getElementById("total-plants").textContent = store.plants.length;
    document.getElementById("total-quantity").textContent = totalQuantity;
    document.getElementById("critical-stock").textContent = criticalStock;
    document.getElementById("stock-value").textContent = `${totalValue.toLocaleString("fr-FR")} DH`;
}

function renderPlants() {
    const visiblePlants = getVisiblePlants();
    const totalPages = Math.max(1, Math.ceil(visiblePlants.length / 10));
    currentPage = Math.min(currentPage, totalPages);

    const firstPlant = (currentPage - 1) * 10;
    const plantsOnPage = visiblePlants.slice(firstPlant, firstPlant + 10);
    displayPlants(plantsOnPage);
    displayPagination(visiblePlants.length, currentPage, function (page) {
        currentPage = page;
        renderPlants();
    });

    document.getElementById("empty-message").textContent = visiblePlants.length
        ? ""
        : "Aucune plante à afficher.";
    document.getElementById("reset-filters").classList.remove("hidden");
    updateDashboard();
}

function savePlant(event) {
    event.preventDefault();

    const plant = getFormData();
    const errors = validatePlant(plant);
    fields.forEach(function (field) {
        showError(field, errors[field] || "");
    });

    const firstError = fields.find(function (field) {
        return errors[field];
    });
    if (firstError) {
        getField(firstError).focus();
        return;
    }

    plant.quantity = Number(plant.quantity);
    plant.price = Number(plant.price);

    if (editingId !== null) {
        const index = store.plants.findIndex(function (item) {
            return item.id === editingId;
        });
        if (index !== -1) {
            store.plants[index] = { ...store.plants[index], ...plant };
        }
    } else {
        store.plants.unshift({ ...plant, id: `plt-${Date.now()}` });
    }

    closeForm();
    currentPage = 1;
    renderPlants();
}

function editPlant(id) {
    const plant = store.plants.find(function (item) {
        return String(item.id) === id;
    });
    if (!plant) return;

    editingId = plant.id;
    getField("name").value = plant.name || "";
    getField("category").value = plant.category === "Plante d'intérieur"
        ? "Intérieur"
        : plant.category || "";
    getField("exposure").value = plant.exposition || plant.exposure || "";
    getField("quantity").value = plant.quantity ?? "";
    getField("price").value = plant.price ?? "";
    getField("image").value = plant.image || "";
    document.getElementById("form-title").textContent = "Modifier la plante";
    form.querySelector('[type="submit"]').textContent = "Mettre à jour";
    openForm();
}

function deletePlant(id) {
    if (!confirm("Voulez-vous supprimer cette plante ?")) return;
    store.plants = store.plants.filter(function (plant) {
        return String(plant.id) !== id;
    });
    currentPage = 1;
    renderPlants();
}

form.addEventListener("submit", savePlant);

fields.forEach(function (field) {
    getField(field).addEventListener("input", function () {
        showError(field, validateField(field, getField(field).value));
    });
});

document.getElementById("add-plant").addEventListener("click", function () {
    closeForm();
    openForm();
});

document.getElementById("cancel-plant").addEventListener("click", closeForm);

plantList.addEventListener("click", function (event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const id = button.dataset.id || button.dataset.deleteId;
    if (button.dataset.action === "delete") {
        deletePlant(id);
    } else {
        editPlant(id);
    }
});

document.getElementById("plant-search").addEventListener("input", function () {
    currentPage = 1;
    renderPlants();
});

document.getElementById("category-filter").addEventListener("change", function () {
    currentPage = 1;
    renderPlants();
});

document.getElementById("plant-sort").addEventListener("change", function () {
    currentPage = 1;
    renderPlants();
});

document.getElementById("category-pills").addEventListener("click", function (event) {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    document.getElementById("category-filter").value = button.dataset.category;
    document.querySelectorAll("#category-pills [data-category]").forEach(function (item) {
        item.setAttribute("aria-pressed", String(item === button));
    });
    currentPage = 1;
    renderPlants();
});

document.getElementById("reset-filters").addEventListener("click", function () {
    document.getElementById("plant-search").value = "";
    document.getElementById("category-filter").value = "";
    document.getElementById("plant-sort").value = "";
    document.querySelectorAll("#category-pills [data-category]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.category === ""));
    });
    currentPage = 1;
    renderPlants();
});

function getWateringAdvice(code) {
    const adviceGroups = [
        {
            codes: [0],
            message: "Ciel dégagé : vérifiez l'humidité du sol avant d'arroser."
        },
        {
            codes: [1, 2, 3, 45, 48],
            message: "Pas de pluie importante : vérifiez l'humidité du sol avant d'arroser."
        },
        {
            codes: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82],
            message: "Risque de pluie : réduisez l'arrosage extérieur."
        },
        {
            codes: [71, 73, 75, 77, 85, 86, 95, 96, 99],
            message: "Risque de précipitations : évitez l'arrosage extérieur."
        }
    ];

    let groupIndex = 0;
    while (groupIndex < adviceGroups.length) {
        let codeIndex = 0;
        while (codeIndex < adviceGroups[groupIndex].codes.length) {
            if (adviceGroups[groupIndex].codes[codeIndex] === code) {
                return adviceGroups[groupIndex].message;
            }
            codeIndex += 1;
        }
        groupIndex += 1;
    }

    return "Pas de pluie importante : vérifiez l'humidité du sol avant d'arroser.";
}

function displayWeather(weather, cityName) {
    const info = WEATHER_CODES[weather.weather_code] || {
        label: "Conditions inconnues",
        icon: ""
    };

    document.getElementById("weather-title").textContent = `Météo à ${cityName}`;
    document.getElementById("weather-icon").textContent = info.icon;
    document.getElementById("weather-description").textContent = info.label;
    document.getElementById("weather-temperature").textContent = Math.round(weather.temperature_2m);
    document.getElementById("weather-wind").textContent = `${Math.round(weather.wind_speed_10m)} km/h`;
    document.getElementById("weather-rain").textContent = weather.precipitation == null
        ? "—"
        : `${weather.precipitation} mm`;
    document.getElementById("weather-result").textContent = getWateringAdvice(weather.weather_code);
}

async function loadWeather(city) {
    const requestId = ++weatherRequestId;
    const result = document.getElementById("weather-result");
    const error = document.getElementById("weather-error");
    error.textContent = "";
    document.getElementById("weather-title").textContent = city ? `Météo à ${city}` : "Météo";
    document.getElementById("weather-description").textContent = "";
    document.getElementById("weather-temperature").textContent = "—";
    document.getElementById("weather-wind").textContent = "—";
    document.getElementById("weather-rain").textContent = "—";

    if (city === "") {
        result.textContent = "";
        error.textContent = "Veuillez saisir une ville marocaine.";
        return;
    }

    result.textContent = "Chargement des données météo...";

    try {
        const location = await getCityCoordinates(city);
        const weather = await getWeather(location.latitude, location.longitude);
        if (requestId !== weatherRequestId) return;
        displayWeather(weather, location.name);
    } catch (requestError) {
        if (requestId !== weatherRequestId) return;
        result.textContent = "";
        if (!navigator.onLine || requestError instanceof TypeError) {
            error.textContent = "Problème de connexion. Vérifiez votre connexion internet.";
        } else {
            error.textContent = "Ville marocaine introuvable. Vérifiez le nom et réessayez.";
        }
    }
}

document.getElementById("weather-form").addEventListener("submit", function (event) {
    event.preventDefault();
    loadWeather(document.getElementById("city").value.trim());
});

async function loadApplication() {
    try {
        plantList.textContent = "Chargement des plantes…";
        store.plants = await getPlants();
        renderPlants();
        const city = document.getElementById("city").value.trim();
        if (city) loadWeather(city);
    } catch {
        plantList.textContent = "";
        document.getElementById("empty-state").classList.remove("hidden");
        document.getElementById("empty-message").textContent = "Impossible de charger les plantes.";
        document.getElementById("reset-filters").classList.add("hidden");
    }
}

loadApplication();
