import { readAmount } from "./format";
import { sdk } from "./medusa";

const requestPasswordReset = (email) =>
    sdk.auth.resetPassword("customer", "emailpass", { identifier: email });

const confirmPasswordReset = ({ email, token, password }) =>
    sdk.auth.updateProvider("customer", "emailpass", { email, password }, token);

// [custom] confirms the address from the link in the welcome email.
const verifyEmail = ({ email, token }) =>
    sdk.client.fetch("/store/customers/verify-email", { method: "POST", body: { email, token } });

// [custom] newsletter / reminders subscriptions.
const getEmailPreferences = () => sdk.client.fetch("/store/customers/me/email-preferences");
const setEmailPreferences = (preferences) =>
    sdk.client.fetch("/store/customers/me/email-preferences", { method: "POST", body: preferences });

const ORDER_FIELDS = [
    "id",
    "display_id",
    "status",
    "fulfillment_status",
    "payment_status",
    "total",
    "currency_code",
    "created_at",
    "items.id",
    "items.title",
    "items.product_title",
    "items.thumbnail",
    "items.variant_title",
    "items.quantity",
    "items.unit_price",
].join(",");

const getOrders = async ({ limit = 5, offset = 0 } = {}) => {
    const { orders = [], count = 0 } = await sdk.store.order.list({ limit, offset, fields: ORDER_FIELDS, order: "-created_at" });
    return {
        count,
        orders: orders.map((o) => ({
            id: o.id,
            displayId: o.display_id,
            createdAt: o.created_at,
            fulfillmentStatus: o.fulfillment_status || "not_fulfilled",
            paymentStatus: o.payment_status || "not_paid",
            total: readAmount(o.total),
            currency: o.currency_code || "uah",
            items: (o.items || []).map((i) => ({
                id: i.id,
                image: i.thumbnail || "",
                name: i.product_title || i.title || "",
                variant: i.variant_title || "",
                price: readAmount(i.unit_price),
                quantity: readAmount(i.quantity) || 1,
            })),
        })),
    };
};

export { confirmPasswordReset, getEmailPreferences, getOrders, requestPasswordReset, setEmailPreferences, verifyEmail };
