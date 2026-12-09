import { HOME_PRODUCTS_LIMIT } from "../config";

// Newest products that are not in the hero, those with a photo first.
export const getOtherProducts = (products, slides) => {
    const inHero = new Set(slides.map((slide) => slide.productId));

    const rest = [...products]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .filter((product) => !inHero.has(product.id));

    const withImage = rest.filter((product) => product.image);
    const withoutImage = rest.filter((product) => !product.image);

    return [...withImage, ...withoutImage].slice(0, HOME_PRODUCTS_LIMIT);
};
