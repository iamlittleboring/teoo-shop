const mapVariant = (variant) => {
    // A "Sale" price list drops calculated_amount below original_amount.
    const { calculated_amount: price, original_amount: original } = variant.calculated_price;
    // Untracked inventory is always orderable.
    const inStock = !variant.manage_inventory || variant.allow_backorder || variant.inventory_quantity > 0;

    return {
        id: variant.id,
        title: variant.title,
        price,
        originalPrice: original > price ? original : null,
        inStock,
        preorder: variant.preorder_variant || null,
        options: (variant.options || []).map((option) => ({ title: option.option?.title, value: option.value })),
    };
};

// Admin metadata `size_chart` on the product or one of its categories, e.g.
// "Розмір | Груди, см; S | 96; M | 102": rows split by ";" or new lines, cells by "|", first row is the header.
const parseSizeChart = (product) => {
    const categoryWithChart = product.categories.find((category) => category.metadata?.size_chart);
    const source = product.metadata?.size_chart || categoryWithChart?.metadata.size_chart || "";

    return String(source)
        .split(/[;\n]/)
        .map((row) => row.split("|").map((cell) => cell.trim()))
        .filter((row) => row.some(Boolean));
};

const hasPrice = (variant) => variant.calculated_price?.calculated_amount != null;

const mapProduct = (product) => {
    // A variant without a price in this region cannot be sold.
    const variants = (product.variants || []).filter(hasPrice).map(mapVariant);
    const cheapest = [...variants].sort((a, b) => a.price - b.price)[0];

    let images = [product.thumbnail].filter(Boolean);

    if (product.images.length) {
        images = product.images.map((image) => image.url);
    }

    return {
        id: product.id,
        handle: product.handle,
        name: product.title,
        subtitle: product.subtitle,
        description: product.description || "",
        price: cheapest?.price ?? 0,
        originalPrice: cheapest?.originalPrice ?? null,
        inStock: variants.some((variant) => variant.inStock),
        image: images[0],
        images,
        createdAt: product.created_at,
        categories: product.categories,
        collection: product.collection && { ...product.collection, name: product.collection.title },
        type: product.type?.value || "",
        metadata: product.metadata || {},
        sizeChart: parseSizeChart(product),
        variants,
        options: (product.options || []).map((option) => ({
            id: option.id,
            title: option.title,
            values: option.values.map((value) => value.value),
        })),
    };
};

// Without a single priced variant there is nothing to buy, so the product is not shown.
const isSellable = (product) => product.variants.length > 0;

export { isSellable, mapProduct };
