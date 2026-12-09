import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";

import { trackItems, useAuth, useCart } from "@shared/lib";
import { Container, Display, Skeleton } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import EmptyState from "@shared/ui/EmptyState";
import Page from "@shared/ui/Page";
import Seo from "@shared/ui/Seo";

import { listPaymentProviders, listShippingOptions } from "../api";
import { COD_PROVIDER, MONO_PROVIDER, PROVIDER_KEYS, STEP } from "../config";
import { completeWithRetries } from "../lib/complete-with-retries";
import { getInitialContact } from "../lib/initial-contact";
import { getOrderErrorMessage } from "../lib/order-error";
import { buildShippingData, getLocationType, getPickedBranch, pickShippingOptionId } from "../lib/shipping";
import ContactForm from "./contact-form";
import OrderReview from "./order-review";
import OrderSummary from "./order-summary";
import PaymentForm from "./payment-form";
import ShippingForm from "./shipping-form";
import Step from "./step";
import Styled from "./styled";

const CheckoutPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const { customer, isAuthenticated, isLoading: isAuthLoading, updateProfile } = useAuth();
    const favorite = customer?.metadata?.favoriteWarehouse || null;
    const {
        cart,
        items,
        currency,
        isLoading,
        updateCheckoutInfo,
        setShippingMethod,
        initiatePayment,
        complete,
    } = useCart();

    const [step, setStep] = useState(STEP.CONTACT);
    // null until the visitor edits a field: until then it is prefilled.
    const [editedContact, setEditedContact] = useState(null);
    const contact = editedContact || getInitialContact(cart, customer);
    const [isSaveContactChecked, setIsSaveContactChecked] = useState(false);
    const [shippingOptions, setShippingOptions] = useState(null);
    const [optionId, setOptionId] = useState("");
    const [npData, setNpData] = useState(null);
    const [courierNote, setCourierNote] = useState("");
    const [providers, setProviders] = useState(null);
    const [providerId, setProviderId] = useState("");
    const [sentShippingData, setSentShippingData] = useState(null);
    const [isBusy, setIsBusy] = useState(false);
    const [error, setError] = useState(null);
    const isMonoReturn = params.get("mono_return") === "1";

    const hasBegunCheckoutRef = useRef(false);

    useEffect(() => {
        if (hasBegunCheckoutRef.current || !items.length) {
            return;
        }

        hasBegunCheckoutRef.current = true;
        trackItems("begin_checkout", items, { currency });
    }, [items, currency]);

    useEffect(() => {
        if (step !== STEP.SHIPPING || !cart?.id || shippingOptions) {
            return undefined;
        }

        let isCancelled = false;

        listShippingOptions(cart.id)
            .then((options) => {
                if (isCancelled) {
                    return;
                }

                setShippingOptions(options);
                setOptionId((currentId) =>
                    pickShippingOptionId(options, {
                        currentId,
                        savedId: cart.shipping_methods?.[0]?.shipping_option_id,
                        favorite,
                    })
                );
            })
            .catch(() => {
                if (!isCancelled) {
                    setError(t("checkout.errors.shipping"));
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [step, cart?.id, cart?.shipping_methods, shippingOptions, favorite, t]);

    useEffect(() => {
        if (step !== STEP.PAYMENT || !cart?.region_id || providers) {
            return undefined;
        }

        let isCancelled = false;

        listPaymentProviders(cart.region_id)
            .then((list) => {
                if (isCancelled) {
                    return;
                }

                setProviders(list);
                setProviderId((currentId) => currentId || list[0]?.id || "");
            })
            .catch(() => {
                if (!isCancelled) {
                    setError(t("checkout.errors.payment"));
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [step, cart?.region_id, providers, t]);

    // Asking for delivery again mounts empty courier fields, so what was typed there no longer counts.
    // A chosen branch stays: the picker is given it back (see pickedBranch).
    const forgetCourier = () => {
        setNpData((data) => (data?.npWarehouseRef ? data : null));
        setCourierNote("");
    };

    const goToStep = (nextStep) => {
        setError(null);

        if (nextStep === STEP.SHIPPING) {
            forgetCourier();
        }

        setStep(nextStep);
    };

    const option = shippingOptions?.find((item) => item.id === optionId);
    const isShippingReady = Boolean(optionId) && (!getLocationType(option) || Boolean(npData));

    const handleOnShippingOptionChange = (nextOptionId) => {
        setOptionId(nextOptionId);
        setNpData(null);
        setCourierNote("");
    };

    const handleOnContactSubmit = async (event) => {
        event.preventDefault();

        if (isBusy) {
            return;
        }

        setIsBusy(true);
        setError(null);

        try {
            // The store ships only within Ukraine; each shipping option collects its own location.
            await updateCheckoutInfo({
                email: contact.email.trim(),
                shippingAddress: {
                    first_name: contact.first_name.trim(),
                    last_name: contact.last_name.trim(),
                    phone: contact.phone.trim() || undefined,
                    country_code: "ua",
                },
            });

            if (isSaveContactChecked) {
                await updateProfile({
                    first_name: contact.first_name,
                    last_name: contact.last_name,
                    phone: contact.phone,
                }).catch(() => {});
            }

            setShippingOptions(null);
            forgetCourier();
            setStep(STEP.SHIPPING);
        } catch {
            setError(t("checkout.errors.generic"));
        } finally {
            setIsBusy(false);
        }
    };

    const handleOnShippingSubmit = async (event) => {
        event.preventDefault();

        if (isBusy || !isShippingReady) {
            return;
        }

        setIsBusy(true);
        setError(null);

        const data = buildShippingData(option, npData, courierNote);

        try {
            await setShippingMethod(optionId, data);
            trackItems("add_shipping_info", items, { currency, shipping_tier: option?.name || option?.type?.code });
            setSentShippingData(data || {});
            setStep(STEP.PAYMENT);
        } catch {
            setError(t("checkout.errors.generic"));
        } finally {
            setIsBusy(false);
        }
    };

    const finishOrder = async () => {
        const result = await completeWithRetries(complete);

        if (result.order) {
            navigate("/order-confirmation", { state: { order: result.order }, replace: true });
            return;
        }

        if (isMonoReturn) {
            setParams({}, { replace: true });
        }

        setError(getOrderErrorMessage(result, t));
        setIsBusy(false);
    };

    const handleOnPlaceOrder = async () => {
        if (isBusy) {
            return;
        }

        setIsBusy(true);
        setError(null);
        trackItems("add_payment_info", items, { currency, payment_type: providerId });

        try {
            // A fresh session every time, so neither a changed cart nor a failed payment leaves a stale one.
            // mono returns a hosted page to redirect to; 409 means its earlier invoice is already being paid.
            const collection = await initiatePayment(providerId).catch((requestError) => {
                if (requestError.status !== 409) {
                    throw requestError;
                }
            });

            const session = collection?.payment_sessions?.find((item) => item.provider_id === providerId);
            const pageUrl = session?.data?.pageUrl;

            // Only a real https page leaves the shop; anything else (javascript:, data:) is not followed.
            if (pageUrl && new URL(pageUrl).protocol === "https:") {
                window.location.href = pageUrl;
                return;
            }

            await finishOrder();
        } catch {
            setError(t("checkout.errors.generic"));
            setIsBusy(false);
        }
    };

    // Coming back from the bank's page with the browser's Back button restores this page as it was left: busy.
    useEffect(() => {
        const handleOnPageShow = (event) => {
            if (event.persisted) {
                setIsBusy(false);
            }
        };

        window.addEventListener("pageshow", handleOnPageShow);

        return () => {
            window.removeEventListener("pageshow", handleOnPageShow);
        };
    }, []);

    // Back from the mono hosted page: finish the order.
    const hasHandledReturnRef = useRef(false);

    useEffect(() => {
        if (hasHandledReturnRef.current || !isMonoReturn || !isAuthenticated || isLoading) {
            return;
        }

        hasHandledReturnRef.current = true;
        setStep(STEP.REVIEW);
        setProviderId(MONO_PROVIDER);
        setIsBusy(true);
        finishOrder();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isMonoReturn, isAuthenticated, isLoading]);

    const errorRef = useRef(null);

    useEffect(() => {
        if (error) {
            errorRef.current?.scrollIntoView({ block: "center" });
        }
    }, [error]);

    if (isLoading || isAuthLoading) {
        return (
            <Page>
                <Seo title={t("checkout.title")} noindex />
                <Styled.Layout>
                    <Skeleton $h="420px" />
                    <Skeleton $h="320px" />
                </Styled.Layout>
            </Page>
        );
    }

    // The order may already exist while the cart is gone, so the buyer waits for the answer rather than see an empty cart.
    if (isMonoReturn && isAuthenticated) {
        return (
            <Page>
                <Seo title={t("checkout.title")} noindex />
                <Styled.Shell>
                    <Styled.SpacedNotice>{t("checkout.paymentReturn")}</Styled.SpacedNotice>
                    <Skeleton $h="320px" />
                </Styled.Shell>
            </Page>
        );
    }

    if (!items.length) {
        return (
            <Page>
                <Seo title={t("checkout.title")} noindex />
                <Container>
                    {error && <Styled.SpacedNotice tone="error">{error}</Styled.SpacedNotice>}
                    <EmptyState
                        title={t("checkout.title")}
                        text={t("checkout.emptyCart")}
                        action={
                            <Button as={Link} to="/shop">
                                {t("checkout.emptyCartCta")}
                            </Button>
                        }
                    />
                </Container>
            </Page>
        );
    }

    // Orders need an account; the backend refuses to start a payment without one too.
    if (!isAuthenticated) {
        return <Navigate to="/account?next=checkout" replace />;
    }

    const method = cart?.shipping_methods?.[0];
    // The default cart response omits shipping method data, so keep what was sent.
    const shippingData = { ...(sentShippingData || {}), ...(method?.data || {}) };
    const locationText = shippingData.npWarehouseDescription || shippingData.npWarehouseNumber || shippingData.deliveryAddress;
    const methodOption = shippingOptions?.find((item) => item.id === method?.shipping_option_id);
    const shippingName = method?.name || methodOption?.name || option?.name;

    const getProviderName = (id) => {
        if (PROVIDER_KEYS[id]) {
            return t(`checkout.providers.${PROVIDER_KEYS[id]}`);
        }

        return id;
    };

    const contactPhone = contact.phone ? `, ${contact.phone}` : "";
    const contactSummary = `${contact.first_name} ${contact.last_name}, ${contact.email}${contactPhone}`;
    const shippingSummary = [shippingName, locationText].filter(Boolean).join(", ");

    return (
        <Page>
            <Seo title={t("checkout.title")} noindex />
            <Styled.Shell>
                <Display $size="clamp(2.4rem, 5vw, 4rem)">{t("checkout.title")}</Display>
            </Styled.Shell>
            <Styled.Layout>
                <div>
                    {error && (
                        <Styled.SpacedNotice tone="error" ref={errorRef}>
                            {error}
                        </Styled.SpacedNotice>
                    )}

                    <Step
                        index={STEP.CONTACT}
                        current={step}
                        title={t("checkout.steps.contact")}
                        onEdit={() => goToStep(STEP.CONTACT)}
                        summary={contactSummary}
                    >
                        <ContactForm
                            contact={contact}
                            onChange={setEditedContact}
                            isSaveContactChecked={isSaveContactChecked}
                            onSaveContactChange={setIsSaveContactChecked}
                            isBusy={isBusy}
                            onSubmit={handleOnContactSubmit}
                        />
                    </Step>

                    <Step
                        index={STEP.SHIPPING}
                        current={step}
                        title={t("checkout.steps.shipping")}
                        onEdit={() => goToStep(STEP.SHIPPING)}
                        summary={shippingSummary}
                    >
                        <ShippingForm
                            options={shippingOptions}
                            optionId={optionId}
                            onOptionChange={handleOnShippingOptionChange}
                            pickedBranch={getPickedBranch(npData)}
                            favorite={favorite}
                            onLocationSelect={setNpData}
                            courierNote={courierNote}
                            onCourierNoteChange={setCourierNote}
                            isBusy={isBusy}
                            isReady={isShippingReady}
                            onSubmit={handleOnShippingSubmit}
                            onBack={() => goToStep(STEP.CONTACT)}
                        />
                    </Step>

                    <Step
                        index={STEP.PAYMENT}
                        current={step}
                        title={t("checkout.steps.payment")}
                        onEdit={() => goToStep(STEP.PAYMENT)}
                        summary={getProviderName(providerId)}
                    >
                        <PaymentForm
                            providers={providers}
                            providerId={providerId}
                            onProviderChange={setProviderId}
                            getProviderName={getProviderName}
                            onSubmit={() => goToStep(STEP.REVIEW)}
                            onBack={() => goToStep(STEP.SHIPPING)}
                        />
                    </Step>

                    <Step index={STEP.REVIEW} current={step} title={t("checkout.steps.review")}>
                        <OrderReview
                            contact={contact}
                            shippingName={shippingName}
                            shippingData={shippingData}
                            locationText={locationText}
                            providerId={providerId}
                            providerName={getProviderName(providerId)}
                            isBusy={isBusy}
                            onPlaceOrder={handleOnPlaceOrder}
                            onBack={() => goToStep(STEP.PAYMENT)}
                        />
                    </Step>
                </div>

                <OrderSummary cashOnDelivery={providerId === COD_PROVIDER && step >= STEP.PAYMENT} />
            </Styled.Layout>
        </Page>
    );
};

export default CheckoutPage;
