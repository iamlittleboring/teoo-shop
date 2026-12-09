// Selected options are stored in line item metadata when the item is added.
export const mapCartItem = (item) => {
    const options = item.metadata?.options || [];
    const optionsLabel = options.map((option) => option.value).join(" / ");

    return {
        id: item.id,
        variantId: item.variant_id,
        productId: item.product_id,
        productHandle: item.product_handle,
        image: item.thumbnail,
        name: item.product_title,
        options,
        optionsLabel: optionsLabel || item.variant_title,
        price: item.unit_price,
        quantity: item.quantity,
    };
};
