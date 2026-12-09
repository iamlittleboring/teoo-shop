const SCHEMA = "https://schema.org/";

const getAvailability = (variant, preorder) => {
    if (preorder) {
        return "PreOrder";
    }

    return variant.inStock ? "InStock" : "OutOfStock";
};

// The offer is the variant the visitor sees.
export const getProductJsonLd = (product, variant, preorder, currency) => ({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description || product.subtitle || undefined,
    sku: product.handle || product.id,
    brand: { "@type": "Brand", name: "16x16" },
    offers: {
        "@type": "Offer",
        price: variant.price,
        priceCurrency: currency.toUpperCase(),
        availability: SCHEMA + getAvailability(variant, preorder),
    },
});
