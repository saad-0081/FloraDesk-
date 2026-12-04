const placeholderColors = {
    'Aromatique': 'bg-emerald-100',
    'Intérieur': 'bg-lime-100',
    "Plante d'intérieur": 'bg-lime-100',
    'Succulente': 'bg-teal-100',
    'Arbre fruitier': 'bg-amber-100',
    'Plante ornementale': 'bg-green-100'
};

function optimizeImageUrl(url) {
    if (!url.includes('images.unsplash.com')) return url;
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}w=600&q=65&fm=webp`;
}

export function displayPlants(plants) {
    const container = document.querySelector('#plants-list');
    const template = document.querySelector('#plant-card-template');

    container.textContent = '';

    plants.forEach(plant => {
        const card = template.content.cloneNode(true);
        const isCritical = Number(plant.quantity) <= 5;

        card.querySelector('[data-field="name"]').textContent = plant.name;
        card.querySelector('[data-field="scientific"]').textContent = plant.scientificName || '';
        card.querySelector('[data-field="category"]').textContent = plant.category || '';
        card.querySelector('[data-field="price"]').textContent = `${plant.price} DH`;

        const quantity = card.querySelector('[data-field="quantity"]');
        quantity.textContent = `Stock : ${plant.quantity}`;
        quantity.classList.add(isCritical ? 'text-red-700' : 'text-gray-600');

        const image = card.querySelector('[data-field="photo"]');
        const placeholder = card.querySelector('[data-field="placeholder"]');

        if (plant.image) {
            image.src = optimizeImageUrl(plant.image);
            image.alt = plant.name;
            placeholder.remove();
        } else {
            image.remove();
            placeholder.classList.add(placeholderColors[plant.category] || 'bg-green-100');
        }

        const badge = card.querySelector('[data-field="badge"]');
        if (isCritical) {
            badge.textContent = 'Stock critique';
        } else {
            badge.remove();
        }

        const edit = card.querySelector('[data-action="edit"]');
        edit.dataset.id = plant.id;
        edit.setAttribute('aria-label', `Modifier ${plant.name}`);

        const remove = card.querySelector('[data-action="delete"]');
        remove.dataset.deleteId = plant.id;
        remove.setAttribute('aria-label', `Supprimer ${plant.name}`);

        container.append(card);
    });

    document.querySelector('#empty-state').classList.toggle('hidden', plants.length > 0);
}

export function displayPagination(totalPlants, currentPage, onPageChange) {
    const container = document.querySelector('#pagination');
    const plantsPerPage = 10;
    const totalPages = Math.ceil(totalPlants / plantsPerPage);

    container.textContent = '';

    if (totalPages <= 1) return;

    for (let page = 1; page <= totalPages; page++) {
        const button = document.createElement('button');

        button.textContent = page;
        button.setAttribute('aria-label', `Page ${page}`);
        if (page === currentPage) button.setAttribute('aria-current', 'page');
        button.className = page === currentPage ?
            'bg-forest text-white px-4 py-2 rounded-lg text-sm' :
            'bg-white border border-line px-4 py-2 rounded-lg text-sm hover:bg-leaf';

        button.addEventListener('click', () => onPageChange(page));

        container.append(button);
    }
}