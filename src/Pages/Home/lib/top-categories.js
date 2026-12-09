import { HOME_CATEGORIES_LIMIT } from "../config";

// The categories with the most products, each with the photo of its first product.
export const getTopCategories = (products) => {
    const categories = new Map();

    products.forEach((product) => {
        product.categories.forEach((category) => {
            const entry = categories.get(category.handle) || { ...category, image: "", count: 0 };

            entry.count += 1;

            if (!entry.image && product.image) {
                entry.image = product.image;
            }

            categories.set(category.handle, entry);
        });
    });

    return [...categories.values()].sort((a, b) => b.count - a.count).slice(0, HOME_CATEGORIES_LIMIT);
};
