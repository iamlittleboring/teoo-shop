// What checkout says when complete() gave no order.
export const getOrderErrorMessage = (result, t) => {
    if (result.pending === "payment_pending") {
        return t("checkout.errors.paymentPending");
    }

    if (result.pending) {
        return t("errors.paymentFailed");
    }

    if (result.error?.startsWith("errors.")) {
        return t(result.error);
    }

    return result.error || t("checkout.errors.generic");
};
