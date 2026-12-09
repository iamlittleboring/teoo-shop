import { formatPhone } from "@shared/lib";

// Prefilled from the cart (returning visit), then from the profile.
export const getInitialContact = (cart, customer) => {
    const address = cart?.shipping_address;
    const savedPhone = address?.phone || customer?.phone || "";

    return {
        email: cart?.email || customer?.email || "",
        first_name: address?.first_name || customer?.first_name || "",
        last_name: address?.last_name || customer?.last_name || "",
        phone: formatPhone(savedPhone).replace(/ /g, "") || savedPhone,
    };
};
