export function displayPlants(plants) {
    const container = document.querySelector('#plants-list');
    const template = document.querySelector('#plant-card-template');

    container.textContent = '';

    plants.forEach(plant => {
        const card = template.content.cloneNode(true);

        card.querySelector('[data-field="name"]').textContent = plant.name;
        card.querySelector('[data-field="scientific"]').textContent = plant.scientificName || '';
        card.querySelector('[data-field="category"]').textContent = plant.category || '';
        card.querySelector('[data-field="quantity"]').textContent = `Quantité : ${plant.quantity}`;
        card.querySelector('[data-field="price"]').textContent = `${plant.price} DH`;

        const image = card.querySelector('[data-field="photo"]');
        const imageWrap = card.querySelector('[data-field="image-wrap"]');

        if (plant.image) {
            image.src = plant.image;
            image.alt = plant.name;
        } else {
            imageWrap.remove();
        }

        if (Number(plant.quantity) <= 5) {
            card.querySelector('[data-field="badge"]').textContent = 'Stock critique';
            card.querySelector('[data-field="badge"]').className = 'bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm';
        } else {
            card.querySelector('[data-field="badge"]').remove();
        }

        card.querySelector('[data-action="edit"]').dataset.id = plant.id;
        card.querySelector('[data-action="delete"]').dataset.deleteId = plant.id;

        container.append(card);
    });

    document.querySelector('#empty-state').classList.toggle('hidden', plants.length > 0);
}

export function displayPagination(totalPlants, currentPage, onPageChange) {
    const container = document.querySelector('#pagination');
    const plantsPerPage = 20;
    const totalPages = Math.ceil(totalPlants / plantsPerPage);

    container.textContent = '';

    if (totalPages <= 1) return;

    for (let page = 1; page <= totalPages; page++) {
        const button = document.createElement('button');

        button.textContent = page;
        button.className = page === currentPage ?
            'bg-green-700 text-white px-4 py-2 rounded-lg' :
            'bg-gray-200 px-4 py-2 rounded-lg';

        button.addEventListener('click', () => onPageChange(page));

        container.append(button);
    }
}