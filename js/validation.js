const patterns = {
    name: /^[\p{L}\p{M}\s'-]{4,}$/u,
    price: /^\d+(\.\d+)?$/,
    quantity: /^[1-9]\d*$/,
    image: /^https?:\/\/[^\s/$.?#].[^\s]*$/i
};

export function validateField(field, value) {
    const errors = {
        name: 'Le nom doit contenir au moins 4 caractères.',
        category: 'Veuillez choisir une catégorie.',
        exposure: 'Veuillez choisir une exposition.',
        price: 'Le prix doit être supérieur à 0.',
        quantity: 'La quantité doit être un nombre positif.',
        image: 'Veuillez saisir une URL valide.'
    };

    if (field === 'image' && !value.trim()) return '';

    if (field === 'category' || field === 'exposure') {
        return value.trim() ? '' : errors[field];
    }

    if (!patterns[field] || !patterns[field].test(value.trim())) {
        return errors[field] || '';
    }

    if (field === 'price' && Number(value) <= 0) {
        return errors.price;
    }

    return '';
}

export function validatePlant(plant) {
    return {
        name: validateField('name', plant.name),
        category: validateField('category', plant.category),
        exposure: validateField('exposure', plant.exposition),
        quantity: validateField('quantity', String(plant.quantity)),
        price: validateField('price', String(plant.price)),
        image: validateField('image', plant.image || '')
    };
}