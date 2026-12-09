import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { attributionMetadata, trackItems } from "./analytics";
import { CartContext } from "./cart-context";
import { emailedCartId, isMonoReturn, readCartId, saveCartId } from "./cart-storage";
import { getCompleteCartResult } from "./complete-cart-result";
import { mapCartItem } from "./map-cart-item";
import { resolveRegionId, sdk } from "./medusa";
import { useAuth } from "./use-auth";
import { usePreorders } from "./use-preorders";

// Statuses after which a stored cart is dropped: deleted (404) or another account's (401/403).
const LOST_CART_STATUSES = [401, 403, 404];

const byId = (a, b) => a.id.localeCompare(b.id);

const CartProvider = ({ children }) => {
    const { customer } = useAuth();
    const [cart, setCart] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const cartRef = useRef(null);

    const syncCart = useCallback((nextCart) => {
        cartRef.current = nextCart;
        saveCartId(nextCart?.id || null);
        setCart(nextCart);
    }, []);

    const createCart = useCallback(async () => {
        const regionId = await resolveRegionId();
        const response = await sdk.store.cart.create({ region_id: regionId });
        syncCart(response.cart);
        return response.cart;
    }, [syncCart]);

    // Completed carts can't be modified, so a stored one that is already completed is dropped and replaced.
    // So is a deleted one or another account's; on any other failure the stored cart is kept.
    const ensureCart = useCallback(async () => {
        const current = cartRef.current;

        if (current?.id && !current.completed_at) {
            return current;
        }

        const storedId = readCartId();

        if (storedId) {
            try {
                const response = await sdk.store.cart.retrieve(storedId);

                if (!response.cart.completed_at) {
                    syncCart(response.cart);
                    return response.cart;
                }
            } catch (requestError) {
                if (!LOST_CART_STATUSES.includes(requestError.status)) {
                    throw requestError;
                }
            }

            saveCartId(null);
        }

        return createCart();
    }, [createCart, syncCart]);

    useEffect(() => {
        if (cartRef.current) {
            return;
        }

        const loadCart = async (id, isAccepted = () => true) => {
            const response = await sdk.store.cart.retrieve(id);

            if (response.cart.completed_at || !isAccepted(response.cart)) {
                return false;
            }

            syncCart(response.cart);
            return true;
        };

        const loadStoredCart = async () => {
            const storedId = readCartId();

            if (!storedId) {
                return;
            }

            try {
                const isLoaded = await loadCart(storedId);

                // Back from the bank the webhook may have completed the cart already: checkout still needs its id to show the order.
                if (!isLoaded && !isMonoReturn) {
                    saveCartId(null);
                }
            } catch (requestError) {
                if (requestError.status === 404 || requestError.status === 403) {
                    saveCartId(null);
                    return;
                }

                // 401: an account's cart; loaded once its owner signs in.
                if (requestError.status !== 401) {
                    throw requestError;
                }
            }
        };

        // Reminders go out only for account carts, so a real emailed cart opens only for its signed-in owner;
        // anything else from a link (e.g. someone else's guest cart planted to read what is typed into it) is ignored.
        const isOwnCart = (loadedCart) => Boolean(customer?.id) && loadedCart.customer_id === customer?.id;

        // An emailed cart that is gone or already ordered must not cost the visitor their current one.
        const loadEmailedCart = async () => {
            let isLoaded = false;

            try {
                isLoaded = await loadCart(emailedCartId, isOwnCart);
            } catch (requestError) {
                if (requestError.status === 401 && !readCartId()) {
                    saveCartId(emailedCartId);
                }
            }

            if (isLoaded) {
                setIsOpen(true);
                return;
            }

            await loadStoredCart();
        };

        const loadInitialCart = emailedCartId ? loadEmailedCart : loadStoredCart;

        loadInitialCart()
            .catch(() => setError("errors.loadCart"))
            .finally(() => setIsLoading(false));
    }, [syncCart, customer?.id]);

    // A guest cart is attributed to whoever cart.customer_id says, so hand it over once the customer signs in.
    useEffect(() => {
        if (!customer?.id || !cart?.id || cart.customer_id === customer.id) {
            return;
        }

        sdk.store.cart
            .transferCart(cart.id)
            .then((response) => syncCart(response.cart))
            .catch(() => {});
    }, [customer?.id, cart?.id, cart?.customer_id, syncCart]);

    const mutateCart = useCallback(
        async (request, errorKey = "errors.updateCart") => {
            setIsUpdating(true);
            setError(null);

            try {
                const activeCart = await ensureCart();
                const response = await request(activeCart);
                const nextCart = response?.cart || response?.parent || null;

                if (nextCart) {
                    syncCart(nextCart);
                }

                return nextCart;
            } catch (requestError) {
                setError(errorKey);
                throw requestError;
            } finally {
                setIsUpdating(false);
            }
        },
        [ensureCart, syncCart]
    );

    const items = useMemo(() => {
        return (cart?.items || []).map(mapCartItem).sort(byId);
    }, [cart]);

    const preorderState = usePreorders(items.map((item) => item.variantId));

    const addItem = useCallback(
        async ({ variantId, quantity = 1, options = [] }) => {
            const existingItem = items.find((item) => item.variantId === variantId);
            let nextCart;

            if (existingItem) {
                nextCart = await mutateCart((activeCart) =>
                    sdk.store.cart.updateLineItem(activeCart.id, existingItem.id, {
                        quantity: existingItem.quantity + quantity,
                    })
                );
            } else {
                nextCart = await mutateCart((activeCart) =>
                    sdk.store.cart.createLineItem(activeCart.id, {
                        variant_id: variantId,
                        quantity,
                        metadata: options.length ? { options } : {},
                    })
                );
            }

            const addedLine = nextCart?.items?.find((item) => item.variant_id === variantId);

            if (addedLine) {
                trackItems("add_to_cart", [{ ...mapCartItem(addedLine), quantity }], {
                    currency: nextCart.currency_code,
                });
            }

            return nextCart;
        },
        [items, mutateCart]
    );

    // GA gets the quantity delta of a line change.
    const trackQuantityChange = useCallback(
        (lineId, quantity) => {
            const line = items.find((item) => item.id === lineId);
            const delta = line ? quantity - line.quantity : 0;

            if (!delta) {
                return;
            }

            const eventName = delta > 0 ? "add_to_cart" : "remove_from_cart";

            trackItems(eventName, [{ ...line, quantity: Math.abs(delta) }], { currency: cart?.currency_code });
        },
        [items, cart?.currency_code]
    );

    const removeItem = useCallback(
        async (lineId) => {
            const nextCart = await mutateCart((activeCart) => sdk.store.cart.deleteLineItem(activeCart.id, lineId));
            trackQuantityChange(lineId, 0);
            return nextCart;
        },
        [mutateCart, trackQuantityChange]
    );

    const setQuantity = useCallback(
        async (lineId, quantity) => {
            if (quantity <= 0) {
                return removeItem(lineId);
            }

            const nextCart = await mutateCart((activeCart) =>
                sdk.store.cart.updateLineItem(activeCart.id, lineId, { quantity })
            );
            trackQuantityChange(lineId, quantity);
            return nextCart;
        },
        [mutateCart, removeItem, trackQuantityChange]
    );

    const updateCheckoutInfo = useCallback(
        ({ email, shippingAddress, billingAddress }) => {
            return mutateCart((activeCart) => {
                // First-touch UTMs/referrer so orders in Medusa show where the buyer came from.
                const attribution = attributionMetadata();
                const metadata = attribution ? { metadata: { ...activeCart.metadata, ...attribution } } : {};

                return sdk.store.cart.update(activeCart.id, {
                    email,
                    ...metadata,
                    shipping_address: shippingAddress,
                    billing_address: billingAddress || shippingAddress,
                });
            });
        },
        [mutateCart]
    );

    const setShippingMethod = useCallback(
        (optionId, data) => {
            const body = data ? { option_id: optionId, data } : { option_id: optionId };

            return mutateCart((activeCart) => sdk.store.cart.addShippingMethod(activeCart.id, body));
        },
        [mutateCart]
    );

    const changePromotion = useCallback(
        (code, method) => {
            return mutateCart(
                (activeCart) =>
                    sdk.client.fetch(`/store/carts/${activeCart.id}/promotions`, {
                        method,
                        body: { promo_codes: [code] },
                    }),
                "errors.promo"
            );
        },
        [mutateCart]
    );

    const initiatePayment = useCallback(
        async (providerId) => {
            setIsUpdating(true);
            setError(null);

            try {
                const activeCart = await ensureCart();
                const response = await sdk.store.payment.initiatePaymentSession(activeCart, {
                    provider_id: providerId,
                });

                syncCart({ ...activeCart, payment_collection: response.payment_collection });
                return response.payment_collection;
            } catch (requestError) {
                // 409: the bank is already handling this cart's payment; checkout finishes that one instead.
                if (requestError.status !== 409) {
                    setError("errors.startPayment");
                }

                throw requestError;
            } finally {
                setIsUpdating(false);
            }
        },
        [ensureCart, syncCart]
    );

    // Forgets the cart locally (after an order, logout or account deletion).
    const reset = useCallback(() => {
        saveCartId(null);
        cartRef.current = null;
        setCart(null);
    }, []);

    // [custom] complete-preorder places the order instead of the stock /complete.
    const complete = useCallback(async () => {
        setIsUpdating(true);
        setError(null);

        try {
            // The stored id may belong to a cart the bank's webhook has already turned into an order.
            const cartId = cartRef.current?.id || readCartId();
            const data = await sdk.client.fetch(`/store/carts/${cartId}/complete-preorder`, { method: "POST" });

            if (data.type === "order") {
                reset();
                return { order: data.order };
            }

            if (data.cart) {
                syncCart(data.cart);
            }

            return getCompleteCartResult(data.error);
        } catch {
            setError("errors.placeOrder");
            return { error: "errors.placeOrder" };
        } finally {
            setIsUpdating(false);
        }
    }, [reset, syncCart]);

    const value = useMemo(() => {
        const itemsWithPreorders = items.map((item) => ({
            ...item,
            preorder: preorderState.preorders[item.variantId] || null,
        }));

        return {
            cart,
            items: itemsWithPreorders,
            itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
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
            updateCheckoutInfo,
            setShippingMethod,
            applyPromotion: (code) => changePromotion(code, "POST"),
            removePromotion: (code) => changePromotion(code, "DELETE"),
            initiatePayment,
            complete,
            reset,
        };
    }, [
        cart,
        items,
        preorderState,
        isLoading,
        isUpdating,
        error,
        isOpen,
        addItem,
        removeItem,
        setQuantity,
        updateCheckoutInfo,
        setShippingMethod,
        changePromotion,
        initiatePayment,
        complete,
        reset,
    ]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export { CartProvider };
