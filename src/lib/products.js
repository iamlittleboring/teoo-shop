import { resolveRegionId, sdk } from "./medusa";

const LIST_FIELDS = [
    "*collection",
    "*images",
    "*type",
    "*categories",
    "*variants",
    "*variants.prices",
    "*variants.calculated_price",
    "*variants.options",
    "+variants.inventory_quantity",
    "+variants.manage_inventory",
    "+thumbnail",
    "+metadata",
].join(",");
const DETAIL_FIELDS = `${LIST_FIELDS},*options`;

const mapVariant = (variant) => {
    // A "Sale" price list drops calculated_amount below original_amount.
    const { calculated_amount: price, original_amount: original } = variant.calculated_price;
    return {
        id: variant.id,
        title: variant.title,
        price,
        originalPrice: original > price ? original : null,
        // Untracked inventory is always orderable.
        inStock: !variant.manage_inventory || variant.inventory_quantity > 0,
        options: (variant.options || []).map((o) => ({ title: o.option?.title, value: o.value })),
    };
};

const isSizeOption = (title) => /розмір|размер|size|rozmiar/i.test(title);

const mapProduct = (product) => {
    const variants = product.variants.map(mapVariant);
    const cheapest = [...variants].sort((a, b) => a.price - b.price)[0];
    const images = product.images.length ? product.images.map((i) => i.url) : [product.thumbnail].filter(Boolean);

    return {
        id: product.id,
        handle: product.handle,
        name: product.title,
        subtitle: product.subtitle,
        description: product.description || "",
        price: cheapest?.price ?? 0,
        originalPrice: cheapest?.originalPrice ?? null,
        inStock: !variants.length || variants.some((v) => v.inStock),
        image: images[0],
        images,
        createdAt: product.created_at,
        categories: product.categories,
        collection: product.collection && { ...product.collection, name: product.collection.title },
        type: product.type?.value || "",
        metadata: product.metadata || {},
        // Admin metadata `size_chart` on the product or one of its categories, e.g.
        // "Розмір | Груди, см; S | 96; M | 102": rows split by ";" or new lines, cells by "|", first row is the header.
        sizeChart: String(product.metadata?.size_chart || product.categories.find((c) => c.metadata?.size_chart)?.metadata.size_chart || "")
            .split(/[;\n]/)
            .map((row) => row.split("|").map((cell) => cell.trim()))
            .filter((row) => row.some(Boolean)),
        variants,
        options: (product.options || []).map((o) => ({ id: o.id, title: o.title, values: o.values.map((v) => v.value) })),
    };
};

const PAGE = 100;

// The whole catalog is loaded; filtering runs in the browser.
const getProducts = async () => {
    const region_id = await resolveRegionId();
    const all = [];
    for (let count = Infinity; all.length < count; ) {
        const res = await sdk.store.product.list({ fields: LIST_FIELDS, limit: PAGE, offset: all.length, region_id });
        all.push(...res.products);
        count = res.count;
    }
    return all.map(mapProduct);
};

// Catalog is shared between pages for the session.
let catalogPromise;
const getCatalog = () => {
    if (!catalogPromise) {
        catalogPromise = getProducts();
        catalogPromise.catch(() => {
            catalogPromise = undefined;
        });
    }
    return catalogPromise;
};

// Typo-tolerant Meilisearch route [custom]. Callers fall back to local filtering on failure.
const searchProducts = async (query) => {
    const region_id = await resolveRegionId();
    const { products } = await sdk.client.fetch("/store/meilisearch/products", {
        query: { query, fields: LIST_FIELDS, limit: PAGE, region_id },
    });
    return products.map(mapProduct);
};

// URLs carry the handle; ids ("prod_...") still resolve so old links keep working.
const getProduct = async (handleOrId) => {
    const region_id = await resolveRegionId();
    if (handleOrId.startsWith("prod_")) {
        const { product } = await sdk.store.product.retrieve(handleOrId, { fields: DETAIL_FIELDS, region_id });
        return mapProduct(product);
    }
    const { products } = await sdk.store.product.list({ handle: handleOrId, fields: DETAIL_FIELDS, region_id, limit: 1 });
    return products?.[0] ? mapProduct(products[0]) : null;
};

const productPath = (product) => `/product/${product.handle || product.id}`;

const matchesOption = (variant, title, value) =>
    variant.options.some((o) => o.title === title && o.value === value);

const pickVariant = (variants, selected) => {
    if (!variants.length) return null;
    const entries = Object.entries(selected).filter(([, v]) => v);
    return (
        variants.find((v) => entries.every(([t, val]) => matchesOption(v, t, val))) ||
        variants.find((v) => entries.some(([t, val]) => matchesOption(v, t, val))) ||
        variants[0]
    );
};

const isColorOption = (title) => /колір|цвет|color|kolor/i.test(title);

export { getCatalog, getProduct, productPath, isColorOption, isSizeOption, matchesOption, pickVariant, searchProducts };
