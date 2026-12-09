import { sdk } from "@shared/lib";

// Only Nova Poshta is offered; any other option left in the admin is ignored.
const listShippingOptions = async (cartId) => {
    const response = await sdk.store.fulfillment.listCartOptions({ cart_id: cartId });
    const options = response.shipping_options || [];

    return options.filter((option) => option.type?.code?.startsWith("np-"));
};

const listPaymentProviders = async (regionId) => {
    const response = await sdk.store.payment.listPaymentProviders({ region_id: regionId });

    return response.payment_providers || [];
};

export { listPaymentProviders, listShippingOptions };
