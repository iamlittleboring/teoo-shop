import { COMPLETE_RETRY_DELAY, OTHER_PENDING_RETRIES, PAYMENT_PENDING_RETRIES } from "../config";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Asks again while the payment is pending, a limited number of times.
export const completeWithRetries = async (complete) => {
    let result = await complete();
    let attempt = 0;

    const getRetries = () => (result.pending === "payment_pending" ? PAYMENT_PENDING_RETRIES : OTHER_PENDING_RETRIES);

    while (result.pending && attempt < getRetries()) {
        await wait(COMPLETE_RETRY_DELAY);
        result = await complete();
        attempt += 1;
    }

    return result;
};
