import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { attributionMetadata, trackItems } from "./analytics";
import { useAuth } from "./auth";
import { resolveRegionId, sdk } from "./medusa";
import { usePreorders } from "./preorders";

const CartContext = createContext(null);
const STORAGE_KEY = "teoo-shop-cart-id";

const storage = {
    get: () => {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch {
            return null;
        }
    },
    set: (id) => {
        try {
            if (id) localStorage.setItem(STORAGE_KEY, id);
            else localStorage.removeItem(STORAGE_KEY);
        } catch {
            // keep the in-memory cart
        }
    },
};

// The abandoned-cart email links to /#cart=<id>. Taken out of the URL before analytics can see it.
const emailedCart = new URLSearchParams(window.location.hash.slice(1)).get("cart");
if (emailedCart) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);

// Selected options are stored in line item metadata when the item is added.
const mapItem = (item) => ({
    id: item.id,
    variantId: item.variant_id,
    productId: item.product_id,
    productHandle: item.product_handle,
    image: item.thumbnail,
    name: item.product_title,
    options: item.metadata?.options || [],
    optionsLabel: item.metadata?.options?.map((o) => o.value).join(" / ") || item.variant_title,
    price: item.unit_price,
    quantity: item.quantity,
});

const CartProvider = ({ children }) => {
    const { customer } = useAuth();
    const [cart, setCart] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const cartRef = useRef(null);

    const sync = useCallback((next) => {
        cartRef.current = next;
        storage.set(next?.id || null);
        setCart(next);
    }, []);

    const create = useCallback(async () => {
        const region_id = await resolveRegionId();
        const { cart: next } = await sdk.store.cart.create({ region_id });
        sync(next);
        return next;
    }, [sync]);

    // Completed carts can't be modified, so a stored one that is already
    // completed is dropped and replaced.
    const ensure = useCallback(async () => {
        if (cartRef.current?.id && !cartRef.current.completed_at) return cartRef.current;
        const stored = storage.get();
        if (stored) {
            try {
                const { cart: existing } = await sdk.store.cart.retrieve(stored);
                if (!existing.completed_at) {
                    sync(existing);
                    return existing;
                }
            } catch {
                // stale id
            }
            storage.set(null);
        }
        return create();
    }, [create, sync]);

    useEffect(() => {
        const load = (id) =>
            sdk.store.cart.retrieve(id).then(({ cart: existing }) => {
                if (existing.completed_at) return false;
                sync(existing);
                return true;
            });
        const loadStored = () => {
            const stored = storage.get();
            return stored && load(stored).then((ok) => ok || storage.set(null)).catch(() => storage.set(null));
        };
        // An emailed cart that is gone or already ordered must not cost the visitor their current one.
        const boot = emailedCart
            ? load(emailedCart)
                  .catch(() => false)
                  .then((ok) => (ok ? setIsOpen(true) : loadStored()))
            : Promise.resolve(loadStored());
        boot.catch(() => setError("errors.loadCart")).finally(() => setIsLoading(false));
    }, [sync]);

    // A guest cart is attributed to whoever cart.customer_id says, so hand it
    // over once the customer signs in.
    useEffect(() => {
        if (!customer?.id || !cart?.id || cart.customer_id === customer.id) return;
        sdk.store.cart
            .transferCart(cart.id)
            .then(({ cart: next }) => sync(next))
            .catch(() => {});
    }, [customer?.id, cart?.id, cart?.customer_id, sync]);

    const mutate = useCallback(
        async (fn, errorKey = "errors.updateCart") => {
            setIsUpdating(true);
            setError(null);
            try {
                const active = await ensure();
                const res = await fn(active);
                const next = res?.cart || res?.parent || null;
                if (next) sync(next);
                return next;
            } catch (err) {
                setError(errorKey);
                throw err;
            } finally {
                setIsUpdating(false);
            }
        },
        [ensure, sync]
    );

    const items = useMemo(() => (cart?.items || []).map(mapItem).sort((a, b) => a.id.localeCompare(b.id)), [cart]);
    const preorderState = usePreorders(items.map((i) => i.variantId));

    const addItem = useCallback(
        async ({ variantId, quantity = 1, options = [] }) => {
            const existing = items.find((i) => i.variantId === variantId);
            const next = existing
                ? await mutate((c) => sdk.store.cart.updateLineItem(c.id, existing.id, { quantity: existing.quantity + quantity }))
                : await mutate((c) =>
                      sdk.store.cart.createLineItem(c.id, {
                          variant_id: variantId,
                          quantity,
                          metadata: options.length ? { options } : {},
                      })
                  );
            const line = next?.items?.find((i) => i.variant_id === variantId);
            if (line) trackItems("add_to_cart", [{ ...mapItem(line), quantity }], { currency: next.currency_code });
            return next;
        },
        [items, mutate]
    );

    // GA gets the quantity delta of a line change.
    const trackDelta = useCallback(
        (lineId, quantity) => {
            const line = items.find((i) => i.id === lineId);
            const delta = line ? quantity - line.quantity : 0;
            if (delta) trackItems(delta > 0 ? "add_to_cart" : "remove_from_cart", [{ ...line, quantity: Math.abs(delta) }], { currency: cart?.currency_code });
        },
        [items, cart?.currency_code]
    );

    const removeItem = useCallback(
        async (lineId) => {
            const next = await mutate((c) => sdk.store.cart.deleteLineItem(c.id, lineId));
            trackDelta(lineId, 0);
            return next;
        },
        [mutate, trackDelta]
    );

    const setQuantity = useCallback(
        async (lineId, quantity) => {
            if (quantity <= 0) return removeItem(lineId);
            const next = await mutate((c) => sdk.store.cart.updateLineItem(c.id, lineId, { quantity }));
            trackDelta(lineId, quantity);
            return next;
        },
        [mutate, removeItem, trackDelta]
    );

    const clear = useCallback(
        () =>
            mutate(async (c) => {
                await Promise.all((c.items || []).map((i) => sdk.store.cart.deleteLineItem(c.id, i.id)));
                return sdk.store.cart.retrieve(c.id);
            }),
        [mutate]
    );

    const updateCheckoutInfo = useCallback(
        ({ email, shippingAddress, billingAddress }) =>
            mutate((c) =>
                sdk.store.cart.update(c.id, {
                    email,
                    // First-touch UTMs/referrer so orders in Medusa show where the buyer came from.
                    ...(attributionMetadata() && { metadata: { ...c.metadata, ...attributionMetadata() } }),
                    shipping_address: shippingAddress,
                    billing_address: billingAddress || shippingAddress,
                })
            ),
        [mutate]
    );

    const setShippingMethod = useCallback(
        (optionId, data) =>
            mutate((c) => sdk.store.cart.addShippingMethod(c.id, { option_id: optionId, ...(data ? { data } : {}) })),
        [mutate]
    );

    const promotion = useCallback(
        (code, method) =>
            mutate(
                (c) => sdk.client.fetch(`/store/carts/${c.id}/promotions`, { method, body: { promo_codes: [code] } }),
                "errors.promo"
            ),
        [mutate]
    );

    const initiatePayment = useCallback(
        async (providerId) => {
            setIsUpdating(true);
            setError(null);
            try {
                const active = await ensure();
                const { payment_collection } = await sdk.store.payment.initiatePaymentSession(active, {
                    provider_id: providerId,
                });
                sync({ ...active, payment_collection });
                return payment_collection;
            } catch (err) {
                setError("errors.startPayment");
                throw err;
            } finally {
                setIsUpdating(false);
            }
        },
        [ensure, sync]
    );

    // Forgets the cart locally (after an order, logout or account deletion).
    const reset = useCallback(() => {
        storage.set(null);
        cartRef.current = null;
        setCart(null);
    }, []);

    // [custom] complete-preorder places the order instead of the stock /complete.
    const complete = useCallback(async () => {
        setIsUpdating(true);
        setError(null);
        try {
            const active = await ensure();
            const data = await sdk.client.fetch(`/store/carts/${active.id}/complete-preorder`, { method: "POST" });
            if (data.type === "order") {
                reset();
                return { order: data.order };
            }
            if (data.cart) sync(data.cart);
            return { error: data.error?.message || "errors.placeOrder" };
        } catch {
            setError("errors.placeOrder");
            return { error: "errors.placeOrder" };
        } finally {
            setIsUpdating(false);
        }
    }, [ensure, reset, sync]);

    const value = useMemo(() => {
        return {
            cart,
            items: items.map((i) => ({ ...i, preorder: preorderState.preorders[i.variantId] || null })),
            itemCount: items.reduce((s, i) => s + i.quantity, 0),
            subtotal: cart?.item_total ?? 0,
            currency: cart?.currency_code || "uah",
            preordersLoading: preorderState.isLoading,
            preordersError: preorderState.error,
            isLoading,
            isUpdating,
            error,
            isOpen,
            open: () => setIsOpen(true),
            close: () => setIsOpen(false),
            addItem,
            removeItem,
            setQuantity,
            clear,
            updateCheckoutInfo,
            setShippingMethod,
            applyPromotion: (code) => promotion(code, "POST"),
            removePromotion: (code) => promotion(code, "DELETE"),
            initiatePayment,
            complete,
            reset,
        };
    }, [cart, items, preorderState, isLoading, isUpdating, error, isOpen, addItem, removeItem, setQuantity, clear, updateCheckoutInfo, setShippingMethod, promotion, initiatePayment, complete, reset]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

const useCart = () => useContext(CartContext);

export { CartProvider, useCart };
