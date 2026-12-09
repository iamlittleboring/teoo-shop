const STORAGE_KEY = "teoo-shop-cart-id";

const readCartId = () => {
    try {
        return localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
};

const saveCartId = (id) => {
    try {
        if (id) {
            localStorage.setItem(STORAGE_KEY, id);
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    } catch {
        // keep the in-memory cart
    }
};

// The abandoned-cart email links to /#cart=<id>. Taken out of the URL before analytics can see it.
const readEmailedCartId = () => {
    const cartId = new URLSearchParams(window.location.hash.slice(1)).get("cart");

    if (cartId) {
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }

    return cartId;
};

const emailedCartId = readEmailedCartId();

const isMonoReturn = new URLSearchParams(window.location.search).get("mono_return") === "1";

export { emailedCartId, isMonoReturn, readCartId, saveCartId };
