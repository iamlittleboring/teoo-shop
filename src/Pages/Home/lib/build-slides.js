import { productPath } from "@entities/ProductCard";
import { presaleOf } from "@shared/lib";

import { MAX_AUTO_SLIDES } from "../config";
import { getSlideLook } from "./slide-look";

const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

// A presale that has not ended yet (announced or open); null otherwise.
const getLivePresale = (product, preorders, now) => {
    const presale = presaleOf(preorders.get(product.id), now);

    if (presale && presale.endsAt > now) {
        return presale;
    }

    return null;
};

const buildProductSlide = (product, presale, config, index) => {
    const look = getSlideLook(config, index);

    return {
        key: `product-${product.id}`,
        productId: product.id,
        look,
        presale,
        name: look.title || product.name,
        images: product.images.slice(0, 3),
        label: product.categories[0]?.name || product.collection?.name || "",
        to: productPath(product),
        price: product.price,
        originalPrice: product.originalPrice,
    };
};

// Collection or category: photos of its newest products, the button opens the filtered catalog.
const buildGroupSlide = (config, products, index) => {
    const isCollection = config.type === "collection";

    const items = products.filter((product) => {
        if (isCollection) {
            return product.collection?.id === config.target_id;
        }

        return product.categories.some((category) => category.id === config.target_id);
    });

    let group = items[0]?.categories.find((category) => category.id === config.target_id);

    if (isCollection) {
        group = items[0]?.collection;
    }

    if (!group) {
        return null;
    }

    const look = getSlideLook(config, index);
    const section = isCollection ? "collection" : "category";

    return {
        key: `${config.type}-${group.id}`,
        productId: null,
        look,
        presale: null,
        name: look.title || group.name,
        images: items
            .filter((product) => product.image)
            .slice(0, 3)
            .map((product) => product.image),
        label: "",
        to: `/${section}/${encodeURIComponent(group.handle)}`,
    };
};

const buildConfiguredSlides = (configured, products, newestProducts, preorders, now) => {
    return configured
        .map((config, index) => {
            if (config.type !== "product") {
                return buildGroupSlide(config, newestProducts, index);
            }

            const product = products.find((item) => item.id === config.target_id);

            if (!product) {
                return null;
            }

            return buildProductSlide(product, getLivePresale(product, preorders, now), config, index);
        })
        .filter(Boolean);
};

// With nothing configured: presales first (soonest deadline), then the newest products with a photo.
const buildAutoSlides = (products, newestProducts, preorders, now) => {
    const presales = products
        .map((product) => ({ product, presale: getLivePresale(product, preorders, now) }))
        .filter((slide) => slide.presale)
        .sort((a, b) => a.presale.target - b.presale.target);

    const inPresale = new Set(presales.map((slide) => slide.product.id));
    const freeSlots = Math.max(0, MAX_AUTO_SLIDES - presales.length);

    const newest = newestProducts
        .filter((product) => product.image && !inPresale.has(product.id))
        .slice(0, freeSlots)
        .map((product) => ({ product, presale: null }));

    return [...presales, ...newest].map((slide, index) => buildProductSlide(slide.product, slide.presale, {}, index));
};

// `configured` comes from the admin "Slider" page, in its order. Slides whose product, collection or
// category is gone are skipped.
export const buildSlides = (products, preorders, configured = [], now = Date.now()) => {
    const newestProducts = [...products].sort(byNewest);
    const configuredSlides = buildConfiguredSlides(configured, products, newestProducts, preorders, now);

    if (configuredSlides.length) {
        return configuredSlides;
    }

    return buildAutoSlides(products, newestProducts, preorders, now);
};
