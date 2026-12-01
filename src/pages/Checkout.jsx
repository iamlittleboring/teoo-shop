import { Check, Tag, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import styled from "styled-components";

import { CartLines } from "../components/CartDrawer";
import { NovaPoshtaPicker } from "../components/NovaPoshtaPicker";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";
import { carrierOf, COD_PROVIDER, codFee, listPaymentProviders, listShippingOptions, NP_LOCATION_TYPES, PROVIDER_KEYS } from "../lib/checkout";
import { readAmount } from "../lib/format";
import { Button } from "../ui/Button";
import { EmptyState, Notice, PreorderNotice, Price, Skeleton } from "../ui/feedback";
import { Checkbox, Choice, Field, Grid2, Input } from "../ui/form";
import { Container, Display, Small, Stack } from "../ui/layout";
import { EASE, Page } from "../ui/motion";

const CARRIER_ORDER = ["novaPoshta", "ukrposhta", "standard"];

const Layout = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 32px;
    @media (min-width: 1024px) {
        grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
        gap: 72px;
        align-items: start;
    }
`;

const StepBox = styled.section`
    border-top: 1px solid ${({ theme, $active }) => ($active ? theme.color.text : theme.color.line)};
    transition: border-color 0.4s;
    &:last-child {
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
`;

const StepHead = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 22px 0;
    h2 {
        flex: 1;
        font-size: 1.25rem;
        font-weight: 600;
        letter-spacing: -0.025em;
        color: ${({ theme, $muted }) => ($muted ? theme.color.muted : theme.color.text)};
    }
`;

const Num = styled.span`
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    font-size: 0.8125rem;
    font-weight: 600;
    border: 1px solid ${({ theme, $state }) => ($state === "todo" ? theme.color.line : theme.color.text)};
    background: ${({ theme, $state }) => ($state === "done" ? theme.color.inverse : "transparent")};
    color: ${({ theme, $state }) => ($state === "done" ? theme.color.inverseText : "inherit")};
`;

const StepBody = styled(motion.div)`
    overflow: hidden;
    > div {
        padding: 4px 0 32px;
    }
`;

const Summary = styled.aside`
    display: grid;
    gap: 20px;
    padding: 24px;
    background: ${({ theme }) => theme.color.elevated};
    @media (min-width: 1024px) {
        position: sticky;
        top: calc(${({ theme }) => theme.layout.header} + 24px);
    }
    ul {
        padding: 0 !important;
    }
`;

const Line = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: ${({ $big }) => ($big ? "1.125rem" : "0.9375rem")};
    font-weight: ${({ $big }) => ($big ? 600 : 400)};
    color: ${({ theme, $muted }) => ($muted ? theme.color.muted : theme.color.text)};
`;

const PromoForm = styled.form`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
`;

const PromoTag = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    padding: 0 10px;
    border: 1px dashed ${({ theme }) => theme.color.lineStrong};
    background: transparent;
    font-size: 0.8125rem;
    font-weight: 560;
`;

const Recap = styled.dl`
    display: grid;
    gap: 16px;
    margin: 0;
    div {
        display: grid;
        grid-template-columns: 120px 1fr;
        gap: 12px;
    }
    dt {
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.875rem;
    }
    dd {
        margin: 0;
    }
`;

const Step = ({ index, current, title, summary, onEdit, children }) => {
    const { t } = useTranslation();
    const state = index < current ? "done" : index === current ? "active" : "todo";
    return (
        <StepBox $active={state === "active"} aria-current={state === "active" ? "step" : undefined}>
            <StepHead $muted={state === "todo"}>
                <Num $state={state}>{state === "done" ? <Check size={14} weight="bold" /> : index + 1}</Num>
                <h2>{title}</h2>
                {state === "done" && onEdit && (
                    <Button $variant="ghost" $size="s" onClick={onEdit}>
                        {t("checkout.edit")}
                    </Button>
                )}
            </StepHead>
            {state === "done" && summary && <Small as="div" style={{ display: "block", padding: "0 0 22px 42px" }}>{summary}</Small>}
            <AnimatePresence initial={false}>
                {state === "active" && (
                    <StepBody initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                        <div>{children}</div>
                    </StepBody>
                )}
            </AnimatePresence>
        </StepBox>
    );
};

const CheckoutPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const { customer, isAuthenticated, updateProfile } = useAuth();
    const favorite = customer?.metadata?.favoriteWarehouse || null;
    const cartApi = useCart();
    const { cart, items, subtotal, currency, isLoading, updateCheckoutInfo, setShippingMethod, initiatePayment, complete, applyPromotion, removePromotion, preordersLoading, preordersError } = cartApi;

    const [step, setStep] = useState(0);
    const [contact, setContact] = useState({ email: "", first_name: "", last_name: "", phone: "" });
    const [saveContact, setSaveContact] = useState(false);
    const [shippingOptions, setShippingOptions] = useState(null);
    const [optionId, setOptionId] = useState("");
    const [npData, setNpData] = useState(null);
    const [ukrNumber, setUkrNumber] = useState("");
    const [courierNote, setCourierNote] = useState("");
    const [providers, setProviders] = useState(null);
    const [providerId, setProviderId] = useState("");
    const [promo, setPromo] = useState("");
    const [promoError, setPromoError] = useState(null);
    const [sentShippingData, setSentShippingData] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const prefilled = useRef(false);

    // Prefill from the cart (returning visit), then from the profile.
    useEffect(() => {
        if (prefilled.current || !cart) return;
        prefilled.current = true;
        const a = cart.shipping_address;
        setContact((c) => ({
            email: cart.email || c.email,
            first_name: a?.first_name || c.first_name,
            last_name: a?.last_name || c.last_name,
            phone: a?.phone || c.phone,
        }));
    }, [cart]);

    useEffect(() => {
        if (!customer) return;
        setContact((c) => ({
            email: c.email || customer.email || "",
            first_name: c.first_name || customer.first_name || "",
            last_name: c.last_name || customer.last_name || "",
            phone: c.phone || customer.phone || "",
        }));
    }, [customer]);

    useEffect(() => {
        if (step !== 1 || !cart?.id || shippingOptions) return undefined;
        let cancelled = false;
        listShippingOptions(cart.id)
            .then((options) => {
                if (cancelled) return;
                setShippingOptions(options);
                const fav = favorite ? options.find((o) => o.type?.code === "np-warehouse")?.id : null;
                setOptionId(cart.shipping_methods?.[0]?.shipping_option_id || fav || options[0]?.id || "");
            })
            .catch(() => !cancelled && setError(t("checkout.errors.shipping")));
        return () => {
            cancelled = true;
        };
    }, [step, cart?.id, cart?.shipping_methods, shippingOptions, favorite, t]);

    useEffect(() => {
        if (step !== 2 || !cart?.region_id || providers) return undefined;
        let cancelled = false;
        listPaymentProviders(cart.region_id)
            .then((list) => {
                if (cancelled) return;
                setProviders(list);
                setProviderId((p) => p || list[0]?.id || "");
            })
            .catch(() => !cancelled && setError(t("checkout.errors.payment")));
        return () => {
            cancelled = true;
        };
    }, [step, cart?.region_id, providers, t]);

    const goTo = (i) => {
        setError(null);
        setStep(i);
    };

    const option = shippingOptions?.find((o) => o.id === optionId);
    const code = option?.type?.code;
    const npType = NP_LOCATION_TYPES[code];
    const needsUkr = code === "ukrposhta-warehouse";
    const shippingReady = Boolean(optionId) && (!npType || Boolean(npData)) && (!needsUkr || Boolean(ukrNumber.trim()));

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
            if (isAuthenticated && saveContact) {
                await updateProfile({ first_name: contact.first_name, last_name: contact.last_name, phone: contact.phone }).catch(() => {});
            }
            setShippingOptions(null);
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
            : needsUkr
              ? { ukrposhtaWarehouseNumber: ukrNumber.trim() }
              : undefined;
        try {
            await setShippingMethod(optionId, data);
            setSentShippingData(data || {});
            setStep(2);
        } catch {
            setError(t("checkout.errors.generic"));
        } finally {
            setBusy(false);
        }
    };

    const placeOrder = async () => {
        if (busy) return;
        setBusy(true);
        setError(null);
        // The payment session is created only here, so cart changes (promo codes)
        // never leave a stale session. mono returns a hosted page to redirect to.
        try {
            const sessions = cart?.payment_collection?.payment_sessions || [];
            const hasSession = sessions.some((s) => s.provider_id === providerId);
            if (!hasSession && providerId) {
                const collection = await initiatePayment(providerId);
                const pageUrl = collection?.payment_sessions?.find((s) => s.provider_id === providerId)?.data?.pageUrl || collection?.payment_sessions?.[0]?.data?.pageUrl;
                if (pageUrl) {
                    window.location.href = pageUrl;
                    return;
                }
            }
            const result = await complete();
            if (result.order) {
                navigate("/order-confirmation", { state: { order: result.order }, replace: true });
                return;
            }
            setError(result.error?.startsWith("errors.") ? t(result.error) : result.error || t("checkout.errors.generic"));
        } catch {
            setError(t("checkout.errors.generic"));
        }
        setBusy(false);
    };

    // Back from the mono hosted page: the session exists, so finish the order.
    const handledReturn = useRef(false);
    const monoReturn = params.get("mono_return") === "1";
    useEffect(() => {
        if (handledReturn.current || !monoReturn || !cart?.payment_collection?.payment_sessions?.length) return;
        handledReturn.current = true;
        setStep(3);
        setProviderId(cart.payment_collection.payment_sessions[0].provider_id);
        placeOrder();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [monoReturn, cart?.payment_collection]);

    const submitPromo = async (e) => {
        e.preventDefault();
        const value = promo.trim();
        if (!value) return;
        setPromoError(null);
        try {
            const next = await applyPromotion(value);
            const applied = (next?.promotions || []).some((p) => p.code?.toLowerCase() === value.toLowerCase());
            if (!applied) setPromoError(t("checkout.promoInvalid"));
            else setPromo("");
        } catch {
            setPromoError(t("checkout.promoInvalid"));
        }
    };

    if (isLoading) {
        return (
            <Page>
                <Layout>
                    <Skeleton $h="420px" />
                    <Skeleton $h="320px" />
                </Layout>
            </Page>
        );
    }

    if (!items.length && !(monoReturn && busy)) {
        return (
            <Page>
                <Container>
                    <EmptyState title={t("checkout.title")} text={t("checkout.emptyCart")} action={<Button as={Link} to="/shop">{t("checkout.emptyCartCta")}</Button>} />
                </Container>
            </Page>
        );
    }

    const method = cart?.shipping_methods?.[0];
    // The default cart response omits shipping method data, so keep what was sent.
    const methodData = { ...(sentShippingData || {}), ...(method?.data || {}) };
    const shippingTotal = readAmount(cart?.shipping_total);
    const discount = readAmount(cart?.discount_total);
    const total = readAmount(cart?.total) || subtotal + shippingTotal;
    const isCod = providerId === COD_PROVIDER;
    const fee = isCod && step >= 2 ? codFee(total) : 0;
    const itemsSubtotal = discount ? readAmount(cart?.original_item_total) || subtotal + discount : subtotal;
    const locationText = methodData.npWarehouseDescription || methodData.npWarehouseNumber || methodData.ukrposhtaWarehouseNumber || methodData.deliveryAddress;
    const providerName = (id) => (PROVIDER_KEYS[id] ? t(`checkout.providers.${PROVIDER_KEYS[id]}`) : id);
    const shippingName = method?.name || shippingOptions?.find((o) => o.id === method?.shipping_option_id)?.name || option?.name;

    return (
        <Page>
            <Container style={{ paddingTop: 40 }}>
                <Display as="h1" style={{ fontSize: "clamp(2.4rem, 5vw, 4rem)" }}>
                    {t("checkout.title")}
                </Display>
            </Container>
            <Layout>
                <div>
                    {monoReturn && busy && <Notice style={{ marginBottom: 20 }}>{t("checkout.paymentReturn")}</Notice>}
                    {error && (
                        <Notice tone="error" style={{ marginBottom: 20 }}>
                            {error}
                        </Notice>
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
                                    {(p) => <Input {...p} type="tel" required autoComplete="tel" placeholder="+380" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />}
                                </Field>
                                {isAuthenticated && <Checkbox label={t("checkout.saveContact")} checked={saveContact} onChange={(e) => setSaveContact(e.target.checked)} />}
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
                                                const amount = readAmount(o.calculated_price?.calculated_amount ?? o.amount);
                                                return (
                                                    <Choice
                                                        key={o.id}
                                                        name="shipping"
                                                        value={o.id}
                                                        checked={checked}
                                                        onChange={() => {
                                                            setOptionId(o.id);
                                                            setNpData(null);
                                                            setUkrNumber("");
                                                            setCourierNote("");
                                                        }}
                                                        title={o.name}
                                                        aside={amount ? <Price amount={amount} currency={currency} /> : t("checkout.free")}
                                                    >
                                                        {type && (
                                                            <NovaPoshtaPicker
                                                                key={o.id}
                                                                locationType={type}
                                                                defaultLocation={type === "warehouse" ? favorite : null}
                                                                onSelect={setNpData}
                                                                note={courierNote}
                                                                onNoteChange={setCourierNote}
                                                            />
                                                        )}
                                                        {o.type?.code === "ukrposhta-warehouse" && (
                                                            <Field label={t("checkout.ukrposhta.warehouse")}>
                                                                {(p) => <Input {...p} value={ukrNumber} placeholder={t("checkout.ukrposhta.placeholder")} onChange={(e) => setUkrNumber(e.target.value)} />}
                                                            </Field>
                                                        )}
                                                    </Choice>
                                                );
                                            })}
                                        </Stack>
                                    ))
                                )}
                                <div style={{ display: "flex", gap: 12 }}>
                                    <Button type="submit" disabled={busy || !shippingReady}>
                                        {t("checkout.continue")}
                                    </Button>
                                    <Button $variant="outline" onClick={() => goTo(0)}>
                                        {t("checkout.back")}
                                    </Button>
                                </div>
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
                                <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                                    <Button type="submit" disabled={!providerId}>
                                        {t("checkout.continue")}
                                    </Button>
                                    <Button $variant="outline" onClick={() => goTo(1)}>
                                        {t("checkout.back")}
                                    </Button>
                                </div>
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
                                {t("checkout.terms")} <Link to="/terms" style={{ textDecoration: "underline" }}>{t("footer.terms")}</Link>
                            </Small>
                            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                                <Button onClick={placeOrder} disabled={busy || preordersLoading || preordersError}>
                                    {busy ? t("checkout.placing") : providerId === "pp_plata-by-mono_default" ? t("checkout.payAndPlace") : t("checkout.placeOrder")}
                                </Button>
                                <Button $variant="outline" onClick={() => goTo(2)} disabled={busy}>
                                    {t("checkout.back")}
                                </Button>
                            </div>
                        </Stack>
                    </Step>
                </div>

                <Summary aria-label={t("checkout.summary")}>
                    <h2 style={{ fontSize: "1.125rem", fontWeight: 600 }}>{t("checkout.summary")}</h2>
                    <CartLines compact />
                    <PromoForm onSubmit={submitPromo}>
                        <Input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder={t("checkout.promo")} aria-label={t("checkout.promo")} />
                        <Button type="submit" $variant="outline" $size="s" style={{ minHeight: 52 }} disabled={!promo.trim() || cartApi.isUpdating}>
                            {t("checkout.promoApply")}
                        </Button>
                    </PromoForm>
                    {promoError && <Small style={{ color: "inherit" }} role="alert">{promoError}</Small>}
                    {(cart?.promotions || []).filter((p) => p.code).length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                            {cart.promotions
                                .filter((p) => p.code)
                                .map((p) => (
                                    <PromoTag key={p.id} type="button" onClick={() => removePromotion(p.code).catch(() => {})} aria-label={t("checkout.promoRemove", { code: p.code })}>
                                        <Tag size={14} /> {p.code} <X size={12} />
                                    </PromoTag>
                                ))}
                        </div>
                    )}
                    <Stack $gap={10}>
                        <Line>
                            <span>{t("checkout.subtotal")}</span>
                            <Price amount={itemsSubtotal} currency={currency} />
                        </Line>
                        {discount > 0 && (
                            <Line>
                                <span>{t("checkout.discount")}</span>
                                <span>
                                    −<Price amount={discount} currency={currency} />
                                </span>
                            </Line>
                        )}
                        <Line $muted={!method}>
                            <span>{t("checkout.shipping")}</span>
                            {method ? shippingTotal ? <Price amount={shippingTotal} currency={currency} /> : <span>{t("checkout.free")}</span> : <span>{t("checkout.shippingLater")}</span>}
                        </Line>
                        {fee > 0 && (
                            <Line>
                                <span>{t("checkout.codFee")}</span>
                                <Price amount={fee} currency={currency} />
                            </Line>
                        )}
                        <Line $big style={{ paddingTop: 12, borderTop: "1px solid currentColor", borderColor: "inherit" }}>
                            <span>{fee > 0 ? t("checkout.totalOnDelivery") : t("checkout.total")}</span>
                            <Price amount={total + fee} currency={currency} />
                        </Line>
                    </Stack>
                </Summary>
            </Layout>
        </Page>
    );
};

export default CheckoutPage;
