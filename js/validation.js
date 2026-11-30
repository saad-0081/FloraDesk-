const patterns = {
    name: /^[\p{L}\p{M}\s'-]{4,}$/u,
    price: /^\d+(\.\d+)?$/,
    quantity: /^\d+$/,
    image: /^https?:\/\/[^\s/$.?#].[^\s]*$/i
};

export function validateField(field, value) {
    const errors = {
        name: 'Le nom donner au moins 4 caractères.',
        price: 'Le prix doit être supérieur à 0.',
        quantity: 'donner nombre posisif.',
        image: ' saisir une URL valide.'
    };

    if (field === 'image' && value.trim() === '') {
        return '';
    }

    if (!patterns[field].test(value.trim())) {
        return errors[field];
    }

    if (field === 'price' && Number(value) <= 0) {
        return errors.price;
    }

    return '';
}

export function validatePlant(plant) {
    const errors = {
        name: validateField('name', plant.name),
        price: validateField('price', plant.price),
        quantity: validateField('quantity', plant.quantity),
        image: validateField('image', plant.image)
    };

    return errors;
}