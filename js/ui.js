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
        container.append(card);
    });
}