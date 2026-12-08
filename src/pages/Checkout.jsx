import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";

import { NovaPoshtaPicker } from "../components/NovaPoshtaPicker";
import { trackItems } from "../lib/analytics";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";
import { formatPhone } from "../lib/format";
import { sdk } from "../lib/medusa";
import { Seo } from "../lib/seo";
import { Button } from "../ui/Button";
import { EmptyState, Notice, PreorderNotice, Price, Skeleton } from "../ui/feedback";
import { Checkbox, Choice, Field, Grid2, Input, PhoneInput } from "../ui/form";
import { Container, Small, Stack } from "../ui/layout";
import { Page } from "../ui/motion";
import { OrderSummary } from "./checkout/OrderSummary";
import { Step } from "./checkout/Step";

import { Layout, Recap, Shell, CheckoutTitle, SpacedNotice, StepActions, StepActionsSpaced, TermsLink, WrapActions } from "./Checkout.styled";

const MONO_PROVIDER = "pp_plata-by-mono_default";
const COD_PROVIDER = "pp_cash-on-delivery_default";
const PROVIDER_KEYS = { pp_system_default: "system", [MONO_PROVIDER]: "mono", [COD_PROVIDER]: "cod" };
const NP_LOCATION_TYPES = { "np-warehouse": "warehouse", "np-postomat": "postomat", "np-courier": "courier" };
const CARRIER_ORDER = ["novaPoshta", "standard"];

const carrierOf = (option) => {
    const code = option?.type?.code || "";
    return code.startsWith("np-") ? "novaPoshta" : "standard";
};

const CheckoutPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const { customer, isAuthenticated, isLoading: authLoading, updateProfile } = useAuth();
    const favorite = customer?.metadata?.favoriteWarehouse || null;
    const { cart, items, currency, isLoading, updateCheckoutInfo, setShippingMethod, initiatePayment, complete, preordersLoading, preordersError } = useCart();

    const [step, setStep] = useState(0);
    // null until the visitor edits a field: until then it is prefilled from the cart (returning visit), then from the profile.
    const [editedContact, setContact] = useState(null);
    const address = cart?.shipping_address;
    const savedPhone = address?.phone || customer?.phone || "";
    const contact = editedContact || {
        email: cart?.email || customer?.email || "",
        first_name: address?.first_name || customer?.first_name || "",
        last_name: address?.last_name || customer?.last_name || "",
        phone: formatPhone(savedPhone).replace(/ /g, "") || savedPhone,
    };
    const [saveContact, setSaveContact] = useState(false);
    const [shippingOptions, setShippingOptions] = useState(null);
    const [optionId, setOptionId] = useState("");
    const [npData, setNpData] = useState(null);
    const [courierNote, setCourierNote] = useState("");
    const [providers, setProviders] = useState(null);
    const [providerId, setProviderId] = useState("");
    const [sentShippingData, setSentShippingData] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const beganCheckout = useRef(false);
    useEffect(() => {
        if (beganCheckout.current || !items.length) return;
        beganCheckout.current = true;
        trackItems("begin_checkout", items, { currency });
    }, [items, currency]);

    useEffect(() => {
        if (step !== 1 || !cart?.id || shippingOptions) return undefined;
        let cancelled = false;
        sdk.store.fulfillment
            .listCartOptions({ cart_id: cart.id })
            .then(({ shipping_options: all = [] }) => {
                if (cancelled) return;
                // Ukrposhta is no longer offered; this also covers the time until its option is deleted in the admin.
                const options = all.filter((o) => !o.type?.code?.startsWith("ukrposhta-"));
                setShippingOptions(options);
                const fav = favorite ? options.find((o) => o.type?.code === "np-warehouse")?.id : null;
                const saved = cart.shipping_methods?.[0]?.shipping_option_id;
                setOptionId((current) => [current, saved].find((id) => options.some((o) => o.id === id)) || fav || options[0]?.id || "");
            })
            .catch(() => !cancelled && setError(t("checkout.errors.shipping")));
        return () => {
            cancelled = true;
        };
    }, [step, cart?.id, cart?.shipping_methods, shippingOptions, favorite, t]);

    useEffect(() => {
        if (step !== 2 || !cart?.region_id || providers) return undefined;
        let cancelled = false;
        sdk.store.payment
            .listPaymentProviders({ region_id: cart.region_id })
            .then(({ payment_providers: list = [] }) => {
                if (cancelled) return;
                setProviders(list);
                setProviderId((p) => p || list[0]?.id || "");
            })
            .catch(() => !cancelled && setError(t("checkout.errors.payment")));
        return () => {
            cancelled = true;
        };
    }, [step, cart?.region_id, providers, t]);

    // Asking for delivery again mounts empty courier fields, so what was typed there no longer counts.
    // A chosen branch stays: the picker is given it back (see pickedBranch).
    const forgetCourier = () => {
        setNpData((data) => (data?.npWarehouseRef ? data : null));
        setCourierNote("");
    };

    const goTo = (i) => {
        setError(null);
        if (i === 1) forgetCourier();
        setStep(i);
    };

    const option = shippingOptions?.find((o) => o.id === optionId);
    const code = option?.type?.code;
    const npType = NP_LOCATION_TYPES[code];
    const shippingReady = Boolean(optionId) && (!npType || Boolean(npData));

    const grouped = useMemo(() => {
        const g = {};
        (shippingOptions || []).forEach((o) => {
            const c = carrierOf(o);
            (g[c] = g[c] || []).push(o);
        });
        return CARRIER_ORDER.filter((c) => g[c]).map((c) => [c, g[c]]);
    }, [shippingOptions]);

    const submitContact = async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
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
            if (saveContact) {
                await updateProfile({ first_name: contact.first_name, last_name: contact.last_name, phone: contact.phone }).catch(() => {});
            }
            setShippingOptions(null);
            forgetCourier();
            setStep(1);
        } catch {
            setError(t("checkout.errors.generic"));
        } finally {
            setBusy(false);
        }
    };

    const submitShipping = async (e) => {
        e.preventDefault();
        if (busy || !shippingReady) return;
        setBusy(true);
        setError(null);
        const data = npType
            ? { ...npData, ...(code === "np-courier" && courierNote.trim() ? { courierNote: courierNote.trim() } : {}) }
            : undefined;
        try {
            await setShippingMethod(optionId, data);
            trackItems("add_shipping_info", items, { currency, shipping_tier: option?.name || code });
            setSentShippingData(data || {});
            setStep(2);
        } catch {
            setError(t("checkout.errors.generic"));
        } finally {
            setBusy(false);
        }
    };

    const finishOrder = async () => {
        let result = await complete();
        // The bank may still be processing the payment; an unpaid invoice gets a few seconds in case its status is late.
        for (let n = 0; result.pending && n < (result.pending === "payment_pending" ? 15 : 3); n++) {
            await new Promise((resolve) => setTimeout(resolve, 2500));
            result = await complete();
        }
        if (result.order) {
            navigate("/order-confirmation", { state: { order: result.order }, replace: true });
            return;
        }
        if (monoReturn) setParams({}, { replace: true });
        if (result.pending) setError(t(result.pending === "payment_pending" ? "checkout.errors.paymentPending" : "errors.paymentFailed"));
        else setError(result.error?.startsWith("errors.") ? t(result.error) : result.error || t("checkout.errors.generic"));
        setBusy(false);
    };

    const placeOrder = async () => {
        if (busy) return;
        setBusy(true);
        setError(null);
        trackItems("add_payment_info", items, { currency, payment_type: providerId });
        try {
            // A fresh session every time, so neither a changed cart nor a failed payment leaves a stale one.
            // mono returns a hosted page to redirect to; 409 means its earlier invoice is already being paid.
            const collection = await initiatePayment(providerId).catch((err) => {
                if (err.status !== 409) throw err;
            });
            const pageUrl = collection?.payment_sessions?.find((s) => s.provider_id === providerId)?.data?.pageUrl;
            if (pageUrl) {
                window.location.href = pageUrl;
                return;
            }
            await finishOrder();
        } catch {
            setError(t("checkout.errors.generic"));
            setBusy(false);
        }
    };

    // Coming back from the bank's page with the browser's Back button restores this page as it was left: busy.
    useEffect(() => {
        const onShow = (e) => e.persisted && setBusy(false);
        window.addEventListener("pageshow", onShow);
        return () => window.removeEventListener("pageshow", onShow);
    }, []);

    // Back from the mono hosted page: finish the order.
    const handledReturn = useRef(false);
    const monoReturn = params.get("mono_return") === "1";
    useEffect(() => {
        if (handledReturn.current || !monoReturn || !isAuthenticated || isLoading) return;
        handledReturn.current = true;
        setStep(3);
        setProviderId(MONO_PROVIDER);
        setBusy(true);
        finishOrder();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [monoReturn, isAuthenticated, isLoading]);

    const errorRef = useRef(null);
    useEffect(() => {
        if (error) errorRef.current?.scrollIntoView({ block: "center" });
    }, [error]);

    if (isLoading || authLoading) {
        return (
            <Page>
                <Seo title={t("checkout.title")} noindex />
                <Layout>
                    <Skeleton $h="420px" />
                    <Skeleton $h="320px" />
                </Layout>
            </Page>
        );
    }

    // The order may already exist while the cart is gone, so the buyer waits for the answer rather than see an empty cart.
    if (monoReturn && isAuthenticated) {
        return (
            <Page>
                <Seo title={t("checkout.title")} noindex />
                <Shell>
                    <SpacedNotice>{t("checkout.paymentReturn")}</SpacedNotice>
                    <Skeleton $h="320px" />
                </Shell>
            </Page>
        );
    }

    if (!items.length) {
        return (
            <Page>
                <Seo title={t("checkout.title")} noindex />
                <Container>
                    {error && <SpacedNotice tone="error">{error}</SpacedNotice>}
                    <EmptyState title={t("checkout.title")} text={t("checkout.emptyCart")} action={<Button as={Link} to="/shop">{t("checkout.emptyCartCta")}</Button>} />
                </Container>
            </Page>
        );
    }

    // Orders need an account; the backend refuses to start a payment without one too.
    if (!isAuthenticated) return <Navigate to="/account?next=checkout" replace />;

    const method = cart?.shipping_methods?.[0];
    // The default cart response omits shipping method data, so keep what was sent.
    const pickedBranch = npData?.npWarehouseRef && {
        cityRef: npData.npCityRef,
        cityName: npData.npCityName,
        warehouseRef: npData.npWarehouseRef,
        warehouseDescription: npData.npWarehouseDescription,
    };
    const methodData = { ...(sentShippingData || {}), ...(method?.data || {}) };
    const locationText = methodData.npWarehouseDescription || methodData.npWarehouseNumber || methodData.deliveryAddress;
    const providerName = (id) => (PROVIDER_KEYS[id] ? t(`checkout.providers.${PROVIDER_KEYS[id]}`) : id);
    const shippingName = method?.name || shippingOptions?.find((o) => o.id === method?.shipping_option_id)?.name || option?.name;

    return (
        <Page>
            <Seo title={t("checkout.title")} noindex />
            <Shell>
                <CheckoutTitle as="h1">
                    {t("checkout.title")}
                </CheckoutTitle>
            </Shell>
            <Layout>
                <div>
                    {error && (
                        <SpacedNotice tone="error" ref={errorRef}>
                            {error}
                        </SpacedNotice>
                    )}

                    <Step index={0} current={step} title={t("checkout.steps.contact")} onEdit={() => goTo(0)} summary={`${contact.first_name} ${contact.last_name}, ${contact.email}${contact.phone ? `, ${contact.phone}` : ""}`}>
                        <form onSubmit={submitContact}>
                            <Stack $gap={18}>
                                <Field label={t("checkout.fields.email")}>
                                    {(p) => <Input {...p} type="email" required autoComplete="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />}
                                </Field>
                                <Grid2>
                                    <Field label={t("checkout.fields.firstName")}>
                                        {(p) => <Input {...p} required autoComplete="given-name" value={contact.first_name} onChange={(e) => setContact({ ...contact, first_name: e.target.value })} />}
                                    </Field>
                                    <Field label={t("checkout.fields.lastName")}>
                                        {(p) => <Input {...p} required autoComplete="family-name" value={contact.last_name} onChange={(e) => setContact({ ...contact, last_name: e.target.value })} />}
                                    </Field>
                                </Grid2>
                                <Field label={t("checkout.fields.phone")} hint={t("checkout.phoneHint")}>
                                    {(p) => <PhoneInput {...p} required autoComplete="tel" value={contact.phone} onChange={(phone) => setContact({ ...contact, phone })} />}
                                </Field>
                                <Checkbox label={t("checkout.saveContact")} checked={saveContact} onChange={(e) => setSaveContact(e.target.checked)} />
                                <div>
                                    <Button type="submit" disabled={busy}>
                                        {t("checkout.continue")}
                                    </Button>
                                </div>
                            </Stack>
                        </form>
                    </Step>

                    <Step index={1} current={step} title={t("checkout.steps.shipping")} onEdit={() => goTo(1)} summary={[shippingName, locationText].filter(Boolean).join(", ")}>
                        <form onSubmit={submitShipping}>
                            <Stack $gap={22}>
                                {!shippingOptions ? (
                                    <Stack $gap={10}>
                                        <Skeleton $h="64px" />
                                        <Skeleton $h="64px" />
                                    </Stack>
                                ) : shippingOptions.length === 0 ? (
                                    <Notice tone="error">{t("checkout.errors.noShipping")}</Notice>
                                ) : (
                                    grouped.map(([carrier, list]) => (
                                        <Stack key={carrier} $gap={10} role="radiogroup" aria-label={t(`checkout.carriers.${carrier}`)}>
                                            <Small>{t(`checkout.carriers.${carrier}`)}</Small>
                                            {list.map((o) => {
                                                const checked = o.id === optionId;
                                                const type = NP_LOCATION_TYPES[o.type?.code];
                                                const amount = o.calculated_price?.calculated_amount ?? o.amount;
                                                return (
                                                    <Choice
                                                        key={o.id}
                                                        name="shipping"
                                                        value={o.id}
                                                        checked={checked}
                                                        onChange={() => {
                                                            setOptionId(o.id);
                                                            setNpData(null);
                                                            setCourierNote("");
                                                        }}
                                                        title={o.name}
                                                        aside={amount ? <Price amount={amount} currency={currency} /> : t("checkout.free")}
                                                    >
                                                        {type && (
                                                            <NovaPoshtaPicker
                                                                key={o.id}
                                                                locationType={type}
                                                                defaultLocation={type !== "courier" && pickedBranch ? pickedBranch : type === "warehouse" ? favorite : null}
                                                                onSelect={setNpData}
                                                                note={courierNote}
                                                                onNoteChange={setCourierNote}
                                                            />
                                                        )}
                                                    </Choice>
                                                );
                                            })}
                                        </Stack>
                                    ))
                                )}
                                <StepActions>
                                    <Button type="submit" disabled={busy || !shippingReady}>
                                        {t("checkout.continue")}
                                    </Button>
                                    <Button $variant="outline" onClick={() => goTo(0)}>
                                        {t("checkout.back")}
                                    </Button>
                                </StepActions>
                            </Stack>
                        </form>
                    </Step>

                    <Step index={2} current={step} title={t("checkout.steps.payment")} onEdit={() => goTo(2)} summary={providerName(providerId)}>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (providerId) goTo(3);
                            }}
                        >
                            <Stack $gap={10} role="radiogroup" aria-label={t("checkout.steps.payment")}>
                                {!providers ? (
                                    <>
                                        <Skeleton $h="64px" />
                                        <Skeleton $h="64px" />
                                    </>
                                ) : (
                                    providers.map((p) => (
                                        <Choice
                                            key={p.id}
                                            name="payment"
                                            value={p.id}
                                            checked={p.id === providerId}
                                            onChange={() => setProviderId(p.id)}
                                            title={providerName(p.id)}
                                            detail={PROVIDER_KEYS[p.id] && t(`checkout.providerHints.${PROVIDER_KEYS[p.id]}`, { defaultValue: "" })}
                                        />
                                    ))
                                )}
                                <StepActionsSpaced>
                                    <Button type="submit" disabled={!providerId}>
                                        {t("checkout.continue")}
                                    </Button>
                                    <Button $variant="outline" onClick={() => goTo(1)}>
                                        {t("checkout.back")}
                                    </Button>
                                </StepActionsSpaced>
                            </Stack>
                        </form>
                    </Step>

                    <Step index={3} current={step} title={t("checkout.steps.review")}>
                        <Stack $gap={24}>
                            <Recap>
                                <div>
                                    <dt>{t("checkout.reviewContact")}</dt>
                                    <dd>
                                        {contact.first_name} {contact.last_name}
                                        <br />
                                        {contact.email}
                                        <br />
                                        {contact.phone}
                                    </dd>
                                </div>
                                <div>
                                    <dt>{t("checkout.reviewShipping")}</dt>
                                    <dd>
                                        {shippingName}
                                        {locationText && (
                                            <>
                                                <br />
                                                {methodData.npCityName && `${methodData.npCityName}, `}
                                                {locationText}
                                            </>
                                        )}
                                    </dd>
                                </div>
                                <div>
                                    <dt>{t("checkout.reviewPayment")}</dt>
                                    <dd>{providerName(providerId)}</dd>
                                </div>
                            </Recap>
                            {items.filter((i) => i.preorder).map((i) => (
                                <PreorderNotice key={i.id} preorder={i.preorder} />
                            ))}
                            {preordersError && <Notice tone="error">{t("commerce.availabilityError")}</Notice>}
                            <Small as="p">
                                {t("checkout.terms")} <TermsLink to="/terms">{t("footer.terms")}</TermsLink>
                            </Small>
                            <WrapActions>
                                <Button onClick={placeOrder} disabled={busy || preordersLoading || preordersError}>
                                    {busy ? t("checkout.placing") : providerId === MONO_PROVIDER ? t("checkout.payAndPlace") : t("checkout.placeOrder")}
                                </Button>
                                <Button $variant="outline" onClick={() => goTo(2)} disabled={busy}>
                                    {t("checkout.back")}
                                </Button>
                            </WrapActions>
                        </Stack>
                    </Step>
                </div>

                <OrderSummary cashOnDelivery={providerId === COD_PROVIDER && step >= 2} />
            </Layout>
        </Page>
    );
};

export default CheckoutPage;
