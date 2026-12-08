import { resolveRegionId, sdk } from "./medusa";

const LIST_FIELDS = [
    "*collection",
    "*images",
    "*type",
    "*categories",
    "*variants",
    "*variants.calculated_price",
    "*variants.options",
    "+variants.inventory_quantity",
    "+variants.manage_inventory",
    "*variants.preorder_variant",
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
        inStock: !variant.manage_inventory || variant.allow_backorder || variant.inventory_quantity > 0,
        preorder: variant.preorder_variant || null,
        options: (variant.options || []).map((o) => ({ title: o.option?.title, value: o.value })),
    };
};

const isSizeOption = (title) => /розмір|размер|size|rozmiar/i.test(title);

const mapProduct = (product) => {
    // A variant without a price in this region cannot be sold.
    const variants = (product.variants || []).filter((v) => v.calculated_price?.calculated_amount != null).map(mapVariant);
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
        inStock: variants.some((v) => v.inStock),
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

// Without a single priced variant there is nothing to buy, so the product is not shown.
const isSellable = (product) => product.variants.length > 0;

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
    return all.map(mapProduct).filter(isSellable);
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
        query: { query, fields: LIST_FIELDS.replace("*variants.preorder_variant,", ""), limit: PAGE, region_id },
    });
    return products.map(mapProduct).filter(isSellable);
};

// URLs carry the handle; ids ("prod_...") still resolve so old links keep working.
const getProduct = async (handleOrId) => {
    const region_id = await resolveRegionId();
    const { products } = await sdk.store.product.list({ [handleOrId.startsWith("prod_") ? "id" : "handle"]: handleOrId, fields: DETAIL_FIELDS, region_id, limit: 1 });
    const product = products?.[0] && mapProduct(products[0]);
    return product && isSellable(product) ? product : null;
};

// Neighbours from the product's categories and collection, topped up with anything else in the shop.
const getRelated = async (product, limit = 4) => {
    const region_id = await resolveRegionId();
    const list = (filter) => sdk.store.product.list({ ...filter, fields: LIST_FIELDS, limit: limit * 2, region_id }).then((r) => r.products);
    const found = new Map();
    const filters = [product.categories.length && { category_id: product.categories.map((c) => c.id) }, product.collection && { collection_id: product.collection.id }, {}];
    for (const filter of filters.filter(Boolean)) {
        (await list(filter)).map(mapProduct).filter((p) => isSellable(p) && p.id !== product.id).forEach((p) => found.set(p.id, p));
        if (found.size >= limit) break;
    }
    return [...found.values()].slice(0, limit);
};

const productPath = (product) => `/product/${product.handle || product.id}`;

const matchesOption = (variant, title, value) =>
    variant.options.some((o) => o.title === title && o.value === value);

const pickVariant = (variants, selected) => {
    const entries = Object.entries(selected).filter(([, v]) => v);
    return variants.find((v) => entries.every(([t, val]) => matchesOption(v, t, val))) || null;
};

const isColorOption = (title) => /колір|цвет|color|kolor/i.test(title);

export { getCatalog, getProduct, getRelated, productPath, isColorOption, isSizeOption, matchesOption, pickVariant, searchProducts };
