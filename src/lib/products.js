import { resolveRegionId, sdk } from "./medusa";

const LIST_FIELDS = [
    "*collection",
    "*images",
    "*type",
    "*categories",
    "*variants",
    "*variants.prices",
    "*variants.calculated_price",
    "+variants.inventory_quantity",
    "+variants.manage_inventory",
    "+thumbnail",
    "+metadata",
].join(",");
const DETAIL_FIELDS = `${LIST_FIELDS},*options,*variants.options`;

// A "Sale" price list drops calculated_amount below original_amount.
const getVariantPrice = (variant) => {
    const calculated = Number(variant?.calculated_price?.calculated_amount);
    const original = Number(variant?.calculated_price?.original_amount);
    if (Number.isFinite(calculated)) {
        return {
            price: calculated,
            originalPrice: Number.isFinite(original) && original > calculated ? original : null,
        };
    }
    const first = Number(variant?.prices?.[0]?.amount);
    return { price: Number.isFinite(first) ? first : 0, originalPrice: null };
};

// Untracked inventory is always orderable; only a tracked zero is out of stock.
const isInStock = (variant) =>
    variant?.manage_inventory === false || Number(variant?.inventory_quantity) > 0;

const mapVariant = (variant) => ({
    id: variant?.id || null,
    title: variant?.title || "",
    ...getVariantPrice(variant),
    inStock: isInStock(variant),
    options: (variant?.options || []).map((o) => ({ title: o?.option?.title || "", value: o?.value ?? "" })),
});

const mapProduct = (product) => {
    const variants = (product?.variants || []).map(mapVariant);
    const cheapest = [...variants].sort((a, b) => a.price - b.price)[0];
    const images = [...new Set((product?.images || []).map((i) => i?.url).filter(Boolean))];
    if (!images.length && product?.thumbnail) images.push(product.thumbnail);

    return {
        id: product.id,
        handle: product.handle,
        name: product.title,
        subtitle: product.subtitle || "",
        description: product.description || "",
        price: cheapest?.price || 0,
        originalPrice: cheapest?.originalPrice || null,
        inStock: variants.length === 0 || variants.some((v) => v.inStock),
        image: images[0] || "",
        images,
        createdAt: product.created_at,
        categories: (product?.categories || []).map((c) => ({ id: c.id, name: c.name, handle: c.handle })),
        collection: product?.collection
            ? { id: product.collection.id, name: product.collection.title, handle: product.collection.handle }
            : null,
        // Editable in Medusa Admin; drives the presale hero (see presaleOf in lib/preorders.js).
        metadata: product.metadata || {},
        // Admin metadata `size_chart` on the product, else on one of its categories:
        // rows separated by ";" or new lines, cells by "|", first row is the header.
        // e.g. "Розмір | Груди, см | Довжина, см; S | 96 | 68; M | 102 | 70"
        sizeChart: String(product.metadata?.size_chart || product.categories?.find((c) => c.metadata?.size_chart)?.metadata.size_chart || "")
            .split(/[;\n]/)
            .map((row) => row.split("|").map((cell) => cell.trim()))
            .filter((row) => row.some(Boolean)),
        variants,
        options: (product?.options || []).map((o) => ({
            id: o?.id,
            title: o?.title || "",
            values: [...new Set((o?.values || []).map((v) => v?.value).filter(Boolean))],
        })),
    };
};

const PAGE = 100;

// The whole catalog is paged in by `count`; filtering runs in the browser.
const getProducts = async () => {
    const region_id = await resolveRegionId();
    const all = [];
    let offset = 0;
    let count = Infinity;
    while (offset < count) {
        const res = await sdk.store.product.list({ fields: LIST_FIELDS, limit: PAGE, offset, region_id });
        all.push(...(res.products || []));
        count = res.count ?? all.length;
        offset += PAGE;
        if (!res.products?.length) break;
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
    return (products || []).map(mapProduct);
};

// URLs carry the handle; ids ("prod_...") still resolve so old links keep working.
const getProduct = async (handleOrId) => {
    const region_id = await resolveRegionId();
    if (handleOrId.startsWith("prod_")) {
        const { product } = await sdk.store.product.retrieve(handleOrId, { fields: DETAIL_FIELDS, region_id });
        return product ? mapProduct(product) : null;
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

const isColorOption = (title) => /колір|цвет|color|kolor/i.test(String(title || ""));

export { getCatalog, getProduct, productPath, isColorOption, matchesOption, pickVariant, searchProducts };
