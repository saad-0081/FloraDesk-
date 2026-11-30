export function displayPlants(plants) {
    const container = document.querySelector('#plants-list');
    container.textContent = '';

    plants.forEach(plant => {
        const card = document.createElement('article');
        card.className = 'bg-white rounded-xl p-4 shadow-sm border border-gray-100';

        if (plant.image) {
            const image = document.createElement('img');
            image.src = plant.image;
            image.alt = plant.name;
            image.className = 'w-full h-48 object-cover rounded-lg';
            card.append(image);
        }

        const name = document.createElement('h3');
        name.textContent = plant.name;
        name.className = 'font-semibold text-lg mt-3';

        const category = document.createElement('p');
        category.textContent = plant.category || 'Nouvelle plante';
        category.className = 'text-sm text-gray-500';

        const quantity = document.createElement('p');
        quantity.textContent = `Quantité : ${plant.quantity}`;
        quantity.className = 'mt-2 text-sm';

        const price = document.createElement('p');
        price.textContent = `${plant.price} DH`;
        price.className = 'font-bold text-green-700 mt-2';

        card.append(name, category, quantity, price);

        if (Number(plant.quantity) <= 5) {
            const badge = document.createElement('span');
            badge.textContent = 'Stock critique';
            badge.className = 'inline-block mt-2 px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full';
            card.append(badge);
        }

        const editButton = document.createElement('button');
        editButton.textContent = 'Modifier';
        editButton.className = 'mt-3 px-4 py-2 bg-green-100 text-green-700 rounded-lg';
        editButton.dataset.id = plant.id;

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Supprimer';
        deleteButton.className = 'mt-3 ml-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg';
        deleteButton.dataset.deleteId = plant.id;

        card.append(editButton, deleteButton);
        container.append(card);
    });
}