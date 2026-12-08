import { SignOut } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { NovaPoshtaPicker } from "../../components/NovaPoshtaPicker";
import { useAuth } from "../../lib/auth";
import { useCart } from "../../lib/cart";
import { formatDate } from "../../lib/format";
import { sdk } from "../../lib/medusa";
import { useAsync, useSubmit } from "../../lib/useAsync";
import { Button } from "../../ui/Button";
import { EmptyState, ErrorState, Notice, Price, Skeleton } from "../../ui/feedback";
import { Checkbox, Field, Grid2, Input, PhoneInput } from "../../ui/form";
import { Muted, Small, Stack, Title } from "../../ui/layout";

import { OrderCard, Pill, ParcelBox, TrackLink, Pills, MoreButton, ProfileForm, Narrow, Note, Actions, SkeletonNarrow, WrapActions } from "./AccountTabs.styled";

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
                    <TrackLink href={tr.url} target="_blank" rel="noopener noreferrer">
                        {t("account.orders.track")}
                    </TrackLink>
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
                            <Pills>
                                <Pill>{t(`account.orders.fulfillment.${fulfillment}`, { defaultValue: fulfillment })}</Pill>
                                <Pill>{t(`account.orders.payment.${payment}`, { defaultValue: payment })}</Pill>
                                <strong>
                                    <Price amount={o.total} currency={o.currency_code} />
                                </strong>
                            </Pills>
                        </header>
                        <ul aria-label={t("account.orders.items", { count: o.items?.length || 0 })}>
                            {(o.items || []).map((i) => {
                                const name = i.product_title;
                                return (
                                    <li key={i.id} title={`${name} ${i.variant_title} × ${i.quantity}`}>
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
                <MoreButton $variant="outline" onClick={() => setPages((p) => p + 1)} disabled={isLoading}>
                    {t("account.orders.more")}
                </MoreButton>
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
        <ProfileForm onSubmit={(e) => (e.preventDefault(), run(() => updateProfile(form)))}>
            <Stack $gap={18}>
                {state.ok && <Notice tone="success">{t("account.profile.saved")}</Notice>}
                {state.error && <Notice tone="error">{t("account.profile.error")}</Notice>}
                <Field label={t("account.email")}>{(p) => <Input {...p} value={customer.email} disabled readOnly />}</Field>
                <Grid2>
                    <Field label={t("account.firstName")}>{(p) => <Input {...p} value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />}</Field>
                    <Field label={t("account.lastName")}>{(p) => <Input {...p} value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />}</Field>
                </Grid2>
                <Field label={t("account.phone")}>{(p) => <PhoneInput {...p} autoComplete="tel" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />}</Field>
                <div>
                    <Button type="submit" disabled={state.busy}>
                        {t("account.profile.save")}
                    </Button>
                </div>
            </Stack>
        </ProfileForm>
    );
};

const DeliveryTab = () => {
    const { t } = useTranslation();
    const { customer, updateProfile } = useAuth();
    const saved = customer.metadata?.favoriteWarehouse;
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(null);
    const [state, run] = useSubmit();
    const saveFavorite = (favoriteWarehouse) => updateProfile({ metadata: { favoriteWarehouse } });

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
        <Narrow $gap={20}>
            <div>
                <Title>{t("account.favorite.title")}</Title>
                <Note>{t("account.favorite.text")}</Note>
            </div>
            {state.error && <Notice tone="error">{t("account.favorite.error")}</Notice>}
            {!editing ? (
                <>
                    <Notice>{saved ? `${saved.cityName}, ${saved.warehouseDescription}` : t("account.favorite.none")}</Notice>
                    <Actions>
                        <Button $variant="outline" onClick={() => (setDraft(null), setEditing(true))}>
                            {saved ? t("account.favorite.change") : t("account.favorite.add")}
                        </Button>
                        {saved && (
                            <Button $variant="ghost" onClick={() => run(() => saveFavorite(null))}>
                                {t("account.favorite.remove")}
                            </Button>
                        )}
                    </Actions>
                </>
            ) : (
                <form onSubmit={save}>
                    <Stack $gap={18}>
                        <NovaPoshtaPicker locationType="warehouse" onSelect={setDraft} />
                        <Actions>
                            <Button type="submit" disabled={!draft?.npWarehouseRef || state.busy}>
                                {t("account.favorite.save")}
                            </Button>
                            <Button $variant="outline" onClick={() => setEditing(false)}>
                                {t("account.favorite.cancel")}
                            </Button>
                        </Actions>
                    </Stack>
                </form>
            )}
        </Narrow>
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
    if (isLoading || !prefs) return <SkeletonNarrow $h="80px" />;
    const change = (topic, value) =>
        run(async () => {
            const res = await sdk.client.fetch(PREFERENCES_URL, { method: "POST", body: { [topic]: value } });
            setChanged(res.preferences);
            return res;
        });
    return (
        <Narrow $gap={18}>
            {state.ok && <Notice tone="success">{t(state.ok.pending ? "account.emails.pending" : "account.profile.saved")}</Notice>}
            {state.error && <Notice tone="error">{t("account.profile.error")}</Notice>}
            {["newsletter", "reminders"].map((topic) => (
                <Checkbox key={topic} label={t(`account.emails.${topic}`)} checked={Boolean(prefs[topic])} disabled={state.busy} onChange={(e) => change(topic, e.target.checked)} />
            ))}
            <Small as="p">{t("account.emails.note")}</Small>
        </Narrow>
    );
};

const SecurityTab = () => {
    const { t } = useTranslation();
    const { deleteAccount, logout } = useAuth();
    const { reset } = useCart();
    const [confirming, setConfirming] = useState(false);
    const [state, run] = useSubmit();
    return (
        <Narrow $gap={32}>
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
                    <WrapActions>
                        <Button $variant="danger" disabled={state.busy} onClick={() => run(async () => (await deleteAccount(), reset()))}>
                            {t("account.delete.confirm")}
                        </Button>
                        <Button $variant="outline" onClick={() => setConfirming(false)}>
                            {t("account.delete.cancel")}
                        </Button>
                    </WrapActions>
                )}
            </Stack>
        </Narrow>
    );
};

export const TABS = { orders: OrdersTab, profile: ProfileTab, delivery: DeliveryTab, emails: EmailsTab, security: SecurityTab };
