import { SignOut } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { NovaPoshtaPicker } from "../../components/NovaPoshtaPicker";
import { useAuth } from "../../lib/auth";
import { useCart } from "../../lib/cart";
import { formatDate, readAmount } from "../../lib/format";
import { sdk } from "../../lib/medusa";
import { useAsync, useSubmit } from "../../lib/useAsync";
import { Button } from "../../ui/Button";
import { EmptyState, ErrorState, Notice, Price, Skeleton } from "../../ui/feedback";
import { Checkbox, Field, Grid2, Input } from "../../ui/form";
import { Muted, Small, Stack, Title } from "../../ui/layout";

const OrderCard = styled.article`
    display: grid;
    gap: 16px;
    padding: 24px 0;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 8px 24px;
    }
    ul {
        display: flex;
        gap: 8px;
        list-style: none;
        margin: 0;
        padding: 0;
        overflow-x: auto;
    }
    img,
    span[data-ph] {
        width: 64px;
        aspect-ratio: 4 / 5;
        object-fit: cover;
        background: ${({ theme }) => theme.color.photo};
        display: block;
    }
`;

const Pill = styled.span`
    display: inline-block;
    padding: 3px 8px;
    font-size: 0.75rem;
    font-weight: 560;
    border: 1px solid ${({ theme }) => theme.color.line};
`;

const PAGE = 5;
const ORDER_FIELDS = "id,display_id,fulfillment_status,payment_status,total,currency_code,created_at,items.id,items.title,items.product_title,items.thumbnail,items.variant_title,items.quantity,shipping_methods.data,fulfillments.labels.tracking_number,fulfillments.labels.tracking_url";

// Tracking numbers entered in admin when the order is marked as shipped, linked to the carrier picked at checkout.
const trackingOf = (order) => {
    const ukrposhta = order.shipping_methods?.some((m) => m.data?.ukrposhtaWarehouseNumber);
    return (order.fulfillments || [])
        .flatMap((f) => f.labels || [])
        .filter((l) => l.tracking_number)
        .map((l) => ({
            number: l.tracking_number,
            // Admin saves "#" when the URL field is left empty, so only a real link overrides the carrier's page.
            url:
                (/^https?:\/\//.test(l.tracking_url || "") && l.tracking_url) ||
                (ukrposhta
                    ? `https://track.ukrposhta.ua/tracking_UA.html?barcode=${encodeURIComponent(l.tracking_number)}`
                    : `https://novaposhta.ua/tracking/${encodeURIComponent(l.tracking_number)}`),
        }));
};

const ParcelBox = styled.div`
    display: grid;
    gap: 4px;
    padding: 14px 16px;
    border: 1px solid ${({ theme }) => theme.color.line};
    strong {
        font-weight: 560;
    }
`;

// Nova Poshta sends "dd.mm.yyyy HH:MM:SS" or "dd-mm-yyyy HH:MM:SS" → "dd.mm.yyyy".
const npDate = (value) => String(value || "").split(" ")[0].replaceAll("-", ".");

// Live status from Nova Poshta under the order; the carrier link stays as a fallback (and is all Ukrposhta gets).
const Tracking = ({ order }) => {
    const { t } = useTranslation();
    const parcels = trackingOf(order);
    const { data } = useAsync(
        () => (parcels.length ? sdk.client.fetch(`/store/customers/me/orders/${order.id}/tracking`).catch(() => null) : null),
        [order.id, parcels.length]
    );
    return parcels.map((tr) => {
        const live = data?.parcels?.find((p) => p.number === tr.number);
        return (
            <ParcelBox key={tr.number}>
                <Small>{t("account.orders.tracking", { number: tr.number })}</Small>
                {live?.status && <strong>{live.status}</strong>}
                {live?.receivedAt ? (
                    <Small>{t("account.orders.received", { date: npDate(live.receivedAt) })}</Small>
                ) : (
                    live?.scheduledDelivery && <Small>{t("account.orders.expected", { date: npDate(live.scheduledDelivery) })}</Small>
                )}
                {live?.warehouse && <Small>{[live.city, live.warehouse].filter(Boolean).join(", ")}</Small>}
                <Small>
                    <a href={tr.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
                        {t("account.orders.track")}
                    </a>
                </Small>
            </ParcelBox>
        );
    });
};

const OrdersTab = () => {
    const { t, i18n } = useTranslation();
    const [pages, setPages] = useState(1);
    const { data, isLoading, error, retry } = useAsync(
        () => sdk.store.order.list({ limit: PAGE * pages, fields: ORDER_FIELDS, order: "-created_at" }),
        [pages]
    );
    if (error) return <ErrorState message={t("account.orders.error")} onRetry={retry} />;
    if (isLoading && !data)
        return (
            <Stack $gap={12}>
                <Skeleton $h="120px" />
                <Skeleton $h="120px" />
            </Stack>
        );
    const orders = data?.orders || [];
    if (!orders.length) return <EmptyState title={t("account.orders.empty")} text={t("account.orders.emptyText")} />;
    return (
        <Stack $gap={0}>
            {orders.map((o) => {
                const fulfillment = o.fulfillment_status || "not_fulfilled";
                const payment = o.payment_status || "not_paid";
                return (
                    <OrderCard key={o.id}>
                        <header>
                            <div>
                                <Title>{t("account.orders.number", { id: o.display_id })}</Title>
                                <Small>{formatDate(o.created_at, i18n.language)}</Small>
                            </div>
                            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                                <Pill>{t(`account.orders.fulfillment.${fulfillment}`, { defaultValue: fulfillment })}</Pill>
                                <Pill>{t(`account.orders.payment.${payment}`, { defaultValue: payment })}</Pill>
                                <strong>
                                    <Price amount={readAmount(o.total)} currency={o.currency_code || "uah"} />
                                </strong>
                            </div>
                        </header>
                        <ul aria-label={t("account.orders.items", { count: o.items?.length || 0 })}>
                            {(o.items || []).map((i) => {
                                const name = i.product_title || i.title || "";
                                return (
                                    <li key={i.id} title={`${name} ${i.variant_title || ""} × ${readAmount(i.quantity) || 1}`}>
                                        {i.thumbnail ? <img src={i.thumbnail} alt={name} /> : <span data-ph />}
                                    </li>
                                );
                            })}
                        </ul>
                        <Tracking order={o} />
                    </OrderCard>
                );
            })}
            {(data.count || 0) > orders.length && (
                <Button $variant="outline" onClick={() => setPages((p) => p + 1)} disabled={isLoading} style={{ justifySelf: "start", marginTop: 16 }}>
                    {t("account.orders.more")}
                </Button>
            )}
        </Stack>
    );
};

const ProfileTab = () => {
    const { t } = useTranslation();
    const { customer, updateProfile } = useAuth();
    const [form, setForm] = useState({ first_name: customer.first_name || "", last_name: customer.last_name || "", phone: customer.phone || "" });
    const [state, run] = useSubmit();
    return (
        <form onSubmit={(e) => (e.preventDefault(), run(() => updateProfile(form)))} style={{ maxWidth: 560 }}>
            <Stack $gap={18}>
                {state.ok && <Notice tone="success">{t("account.profile.saved")}</Notice>}
                {state.error && <Notice tone="error">{t("account.profile.error")}</Notice>}
                <Field label={t("account.email")}>{(p) => <Input {...p} value={customer.email} disabled readOnly />}</Field>
                <Grid2>
                    <Field label={t("account.firstName")}>{(p) => <Input {...p} value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />}</Field>
                    <Field label={t("account.lastName")}>{(p) => <Input {...p} value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />}</Field>
                </Grid2>
                <Field label={t("account.phone")}>{(p) => <Input {...p} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />}</Field>
                <div>
                    <Button type="submit" disabled={state.busy}>
                        {t("account.profile.save")}
                    </Button>
                </div>
            </Stack>
        </form>
    );
};

const DeliveryTab = () => {
    const { t } = useTranslation();
    const { customer, updateProfile } = useAuth();
    const saved = customer.metadata?.favoriteWarehouse || null;
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(null);
    const [state, run] = useSubmit();
    const saveFavorite = (favoriteWarehouse) => updateProfile({ metadata: { ...customer.metadata, favoriteWarehouse } });

    const save = (e) => {
        e.preventDefault();
        if (!draft?.npWarehouseRef) return;
        run(async () => {
            await saveFavorite({
                cityRef: draft.npCityRef,
                cityName: draft.npCityName,
                warehouseRef: draft.npWarehouseRef,
                warehouseDescription: draft.npWarehouseDescription,
            });
            setEditing(false);
        });
    };

    return (
        <Stack $gap={20} style={{ maxWidth: 560 }}>
            <div>
                <Title>{t("account.favorite.title")}</Title>
                <Muted style={{ marginTop: 6 }}>{t("account.favorite.text")}</Muted>
            </div>
            {state.error && <Notice tone="error">{t("account.favorite.error")}</Notice>}
            {!editing ? (
                <>
                    <Notice>{saved ? `${saved.cityName}, ${saved.warehouseDescription}` : t("account.favorite.none")}</Notice>
                    <div style={{ display: "flex", gap: 12 }}>
                        <Button $variant="outline" onClick={() => (setDraft(null), setEditing(true))}>
                            {saved ? t("account.favorite.change") : t("account.favorite.add")}
                        </Button>
                        {saved && (
                            <Button $variant="ghost" onClick={() => run(() => saveFavorite(null))}>
                                {t("account.favorite.remove")}
                            </Button>
                        )}
                    </div>
                </>
            ) : (
                <form onSubmit={save}>
                    <Stack $gap={18}>
                        <NovaPoshtaPicker locationType="warehouse" onSelect={setDraft} />
                        <div style={{ display: "flex", gap: 12 }}>
                            <Button type="submit" disabled={!draft?.npWarehouseRef || state.busy}>
                                {t("account.favorite.save")}
                            </Button>
                            <Button $variant="outline" onClick={() => setEditing(false)}>
                                {t("account.favorite.cancel")}
                            </Button>
                        </div>
                    </Stack>
                </form>
            )}
        </Stack>
    );
};

const PREFERENCES_URL = "/store/customers/me/email-preferences";

const EmailsTab = () => {
    const { t } = useTranslation();
    const { data, error, isLoading, retry } = useAsync(() => sdk.client.fetch(PREFERENCES_URL), []);
    const [changed, setChanged] = useState(null);
    const [state, run] = useSubmit();
    const prefs = changed || data?.preferences;
    if (error) return <ErrorState message={t("account.emails.loadError")} onRetry={retry} />;
    if (isLoading || !prefs) return <Skeleton $h="80px" style={{ maxWidth: 560 }} />;
    const change = (topic, value) =>
        run(async () => {
            const res = await sdk.client.fetch(PREFERENCES_URL, { method: "POST", body: { [topic]: value } });
            setChanged(res.preferences);
        });
    return (
        <Stack $gap={18} style={{ maxWidth: 560 }}>
            {state.ok && <Notice tone="success">{t("account.profile.saved")}</Notice>}
            {state.error && <Notice tone="error">{t("account.profile.error")}</Notice>}
            {["newsletter", "reminders"].map((topic) => (
                <Checkbox key={topic} label={t(`account.emails.${topic}`)} checked={Boolean(prefs[topic])} disabled={state.busy} onChange={(e) => change(topic, e.target.checked)} />
            ))}
            <Small as="p">{t("account.emails.note")}</Small>
        </Stack>
    );
};

const SecurityTab = () => {
    const { t } = useTranslation();
    const { deleteAccount, logout } = useAuth();
    const { reset } = useCart();
    const [confirming, setConfirming] = useState(false);
    const [state, run] = useSubmit();
    return (
        <Stack $gap={32} style={{ maxWidth: 560 }}>
            <div>
                <Button $variant="outline" onClick={() => logout().finally(reset)}>
                    <SignOut size={18} /> {t("account.logout")}
                </Button>
            </div>
            <Stack $gap={14}>
                <Title>{t("account.delete.title")}</Title>
                <Muted>{t("account.delete.text")}</Muted>
                {state.error && <Notice tone="error">{t("account.delete.error")}</Notice>}
                {!confirming ? (
                    <div>
                        <Button $variant="danger" onClick={() => setConfirming(true)}>
                            {t("account.delete.submit")}
                        </Button>
                    </div>
                ) : (
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                        <Button $variant="danger" disabled={state.busy} onClick={() => run(async () => (await deleteAccount(), reset()))}>
                            {t("account.delete.confirm")}
                        </Button>
                        <Button $variant="outline" onClick={() => setConfirming(false)}>
                            {t("account.delete.cancel")}
                        </Button>
                    </div>
                )}
            </Stack>
        </Stack>
    );
};

export const TABS = { orders: OrdersTab, profile: ProfileTab, delivery: DeliveryTab, emails: EmailsTab, security: SecurityTab };
