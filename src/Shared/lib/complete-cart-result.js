// Turns a failed complete-preorder answer into what checkout shows.
// The backend may send `error: null`.
export const getCompleteCartResult = (error) => {
    const { type, message = "" } = error || {};

    if (type === "payment_pending" || type === "payment_not_started") {
        return { pending: type };
    }

    if (type === "payment_failed") {
        return { error: "errors.paymentFailed" };
    }

    if (type === "order_failed" || /inventory/i.test(message)) {
        return { error: "errors.outOfStock" };
    }

    return { error: message || "errors.placeOrder" };
};
