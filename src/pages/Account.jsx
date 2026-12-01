import { GoogleLogo, SignOut } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import styled from "styled-components";

import { NovaPoshtaPicker } from "../components/NovaPoshtaPicker";
import { confirmPasswordReset, getEmailPreferences, getOrders, requestPasswordReset, setEmailPreferences, verifyEmail } from "../lib/account";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";
import { formatDate } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { Button } from "../ui/Button";
import { EmptyState, ErrorState, Notice, Price, Skeleton } from "../ui/feedback";
import { Checkbox, Field, Grid2, Input, PasswordInput } from "../ui/form";
import { Container, Display, Muted, Small, Stack, Title } from "../ui/layout";
import { EASE, MaskLines, Page } from "../ui/motion";

const FLOW_KEYS = ["reset-password", "verify-email", "email", "token", "google_return", "code", "state"];

const AuthWrap = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 48px;
    @media (min-width: 1024px) {
        grid-template-columns: 1fr 1fr;
        gap: 96px;
        align-items: start;
    }
`;

const Card = styled(motion.div)`
    display: grid;
    gap: 20px;
    max-width: 480px;
    width: 100%;
`;

const Divider = styled.div`
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 12px;
    align-items: center;
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
    &::before,
    &::after {
        content: "";
        height: 1px;
        background: ${({ theme }) => theme.color.line};
    }
`;

const Switch = styled.p`
    font-size: 0.9375rem;
    color: ${({ theme }) => theme.color.muted};
    button {
        border: 0;
        background: none;
        padding: 0;
        color: ${({ theme }) => theme.color.text};
        text-decoration: underline;
        text-underline-offset: 3px;
    }
`;

const Tabs = styled.div`
    display: flex;
    gap: 4px;
    overflow-x: auto;
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    margin: 32px 0 40px;
    scrollbar-width: none;
    button {
        position: relative;
        flex: none;
        padding: 14px 14px;
        border: 0;
        background: none;
        font-weight: 520;
        color: ${({ theme }) => theme.color.muted};
        &[aria-selected="true"] {
            color: ${({ theme }) => theme.color.text};
        }
    }
    span[data-bar] {
        position: absolute;
        left: 0;
        right: 0;
        bottom: -1px;
        height: 2px;
        background: ${({ theme }) => theme.color.text};
    }
`;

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

const authError = (t, err, mode) => {
    const msg = String(err?.message || "").toLowerCase();
    if (mode === "register" && (msg.includes("exist") || err?.status === 409)) return t("account.errors.exists");
    if (mode === "login" && (err?.status === 401 || msg.includes("invalid") || msg.includes("unauthorized"))) return t("account.errors.invalid");
    return t("account.errors.generic");
};

const useSubmit = () => {
    const [state, setState] = useState({ busy: false, error: null, ok: null });
    const run = async (fn) => {
        setState({ busy: true, error: null, ok: null });
        try {
            const ok = await fn();
            setState({ busy: false, error: null, ok: ok ?? true });
            return true;
        } catch (err) {
            setState({ busy: false, error: err, ok: null });
            return false;
        }
    };
    return [state, run, setState];
};

/* ---------- Signed-out views ---------- */

const LoginForm = ({ onSwitch }) => {
    const { t } = useTranslation();
    const { login, loginWithGoogle } = useAuth();
    const [form, setForm] = useState({ email: "", password: "" });
    const [state, run] = useSubmit();
    const [google, runGoogle] = useSubmit();
    return (
        <Stack $gap={20}>
            <form onSubmit={(e) => (e.preventDefault(), run(() => login(form)))}>
                <Stack $gap={18}>
                    {state.error && <Notice tone="error">{authError(t, state.error, "login")}</Notice>}
                    <Field label={t("account.email")}>
                        {(p) => <Input {...p} type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
                    </Field>
                    <Field label={t("account.password")}>
                        {(p) => <PasswordInput {...p} autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
                    </Field>
                    <Button type="submit" $block disabled={state.busy}>
                        {t("account.submitLogin")}
                    </Button>
                </Stack>
            </form>
            <Button $variant="ghost" $size="s" onClick={() => onSwitch("reset")} style={{ justifySelf: "start" }}>
                {t("account.forgot")}
            </Button>
            <Divider>{t("account.or")}</Divider>
            {google.error && <Notice tone="error">{t("account.googleError")}</Notice>}
            <Button $variant="outline" $block disabled={google.busy} onClick={() => runGoogle(loginWithGoogle)}>
                <GoogleLogo size={18} weight="bold" /> {t("account.google")}
            </Button>
            <Switch>
                {t("account.noAccount")}{" "}
                <button type="button" onClick={() => onSwitch("register")}>
                    {t("account.register")}
                </button>
            </Switch>
        </Stack>
    );
};

const RegisterForm = ({ onSwitch }) => {
    const { t } = useTranslation();
    const { register, loginWithGoogle } = useAuth();
    const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "", repeat: "" });
    const [state, run, setState] = useSubmit();
    const submit = (e) => {
        e.preventDefault();
        if (form.password.length < 8) return setState({ busy: false, error: { local: "short" }, ok: null });
        if (form.password !== form.repeat) return setState({ busy: false, error: { local: "mismatch" }, ok: null });
        return run(() => register(form));
    };
    const message = state.error?.local ? t(`account.errors.${state.error.local}`) : state.error && authError(t, state.error, "register");
    return (
        <Stack $gap={20}>
            <form onSubmit={submit}>
                <Stack $gap={18}>
                    {message && <Notice tone="error">{message}</Notice>}
                    <Grid2>
                        <Field label={t("account.firstName")}>
                            {(p) => <Input {...p} autoComplete="given-name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />}
                        </Field>
                        <Field label={t("account.lastName")}>
                            {(p) => <Input {...p} autoComplete="family-name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />}
                        </Field>
                    </Grid2>
                    <Field label={t("account.email")}>
                        {(p) => <Input {...p} type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
                    </Field>
                    <Field label={t("account.password")} hint={t("account.errors.short")}>
                        {(p) => <PasswordInput {...p} autoComplete="new-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
                    </Field>
                    <Field label={t("account.repeatPassword")}>
                        {(p) => <PasswordInput {...p} autoComplete="new-password" required value={form.repeat} onChange={(e) => setForm({ ...form, repeat: e.target.value })} />}
                    </Field>
                    <Button type="submit" $block disabled={state.busy}>
                        {t("account.submitRegister")}
                    </Button>
                </Stack>
            </form>
            <Divider>{t("account.or")}</Divider>
            <Button $variant="outline" $block onClick={() => loginWithGoogle().catch(() => {})}>
                <GoogleLogo size={18} weight="bold" /> {t("account.google")}
            </Button>
            <Switch>
                {t("account.haveAccount")}{" "}
                <button type="button" onClick={() => onSwitch("login")}>
                    {t("account.login")}
                </button>
            </Switch>
        </Stack>
    );
};

const ResetForm = ({ onSwitch }) => {
    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    const [state, run] = useSubmit();
    return (
        <form onSubmit={(e) => (e.preventDefault(), run(() => requestPasswordReset(email.trim())))}>
            <Stack $gap={18}>
                <Muted>{t("account.reset.text")}</Muted>
                {state.ok && <Notice tone="success">{t("account.reset.sent")}</Notice>}
                {state.error && <Notice tone="error">{t("account.errors.generic")}</Notice>}
                <Field label={t("account.email")}>
                    {(p) => <Input {...p} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
                </Field>
                <Button type="submit" $block disabled={state.busy}>
                    {t("account.reset.submit")}
                </Button>
                <Button $variant="ghost" $size="s" onClick={() => onSwitch("login")} style={{ justifySelf: "start" }}>
                    {t("account.reset.back")}
                </Button>
            </Stack>
        </form>
    );
};

const ResetConfirmForm = ({ email, token, onDone }) => {
    const { t } = useTranslation();
    const [form, setForm] = useState({ password: "", repeat: "" });
    const [state, run, setState] = useSubmit();
    const submit = (e) => {
        e.preventDefault();
        if (form.password.length < 8) return setState({ busy: false, error: { local: "short" }, ok: null });
        if (form.password !== form.repeat) return setState({ busy: false, error: { local: "mismatch" }, ok: null });
        return run(() => confirmPasswordReset({ email, token, password: form.password }));
    };
    if (!email || !token) return <Notice tone="error">{t("account.reset.invalidLink")}</Notice>;
    if (state.ok) {
        return (
            <Stack $gap={18}>
                <Notice tone="success">{t("account.reset.done")}</Notice>
                <Button onClick={onDone}>{t("account.submitLogin")}</Button>
            </Stack>
        );
    }
    return (
        <form onSubmit={submit}>
            <Stack $gap={18}>
                {state.error && <Notice tone="error">{state.error.local ? t(`account.errors.${state.error.local}`) : t("account.reset.invalidLink")}</Notice>}
                <Field label={t("account.email")}>{(p) => <Input {...p} value={email} disabled readOnly />}</Field>
                <Field label={t("account.password")}>
                    {(p) => <PasswordInput {...p} autoComplete="new-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
                </Field>
                <Field label={t("account.repeatPassword")}>
                    {(p) => <PasswordInput {...p} autoComplete="new-password" required value={form.repeat} onChange={(e) => setForm({ ...form, repeat: e.target.value })} />}
                </Field>
                <Button type="submit" $block disabled={state.busy}>
                    {t("account.reset.confirmSubmit")}
                </Button>
            </Stack>
        </form>
    );
};

/* ---------- Signed-in tabs ---------- */

const PAGE = 5;

const OrdersTab = () => {
    const { t, i18n } = useTranslation();
    const [pages, setPages] = useState(1);
    const { data, isLoading, error, retry } = useAsync(() => getOrders({ limit: PAGE * pages }), [pages]);
    if (error) return <ErrorState message={t("account.orders.error")} onRetry={retry} />;
    if (isLoading && !data)
        return (
            <Stack $gap={12}>
                <Skeleton $h="120px" />
                <Skeleton $h="120px" />
            </Stack>
        );
    if (!data?.orders.length) return <EmptyState title={t("account.orders.empty")} text={t("account.orders.emptyText")} />;
    return (
        <Stack $gap={0}>
            {data.orders.map((o) => (
                <OrderCard key={o.id}>
                    <header>
                        <div>
                            <Title>{t("account.orders.number", { id: o.displayId })}</Title>
                            <Small>{formatDate(o.createdAt, i18n.language)}</Small>
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                            <Pill>{t(`account.orders.fulfillment.${o.fulfillmentStatus}`, { defaultValue: o.fulfillmentStatus })}</Pill>
                            <Pill>{t(`account.orders.payment.${o.paymentStatus}`, { defaultValue: o.paymentStatus })}</Pill>
                            <strong>
                                <Price amount={o.total} currency={o.currency} />
                            </strong>
                        </div>
                    </header>
                    <ul aria-label={t("account.orders.items", { count: o.items.length })}>
                        {o.items.map((i) => (
                            <li key={i.id} title={`${i.name} ${i.variant} × ${i.quantity}`}>
                                {i.image ? <img src={i.image} alt={i.name} /> : <span data-ph />}
                            </li>
                        ))}
                    </ul>
                </OrderCard>
            ))}
            {data.count > data.orders.length && (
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

    const save = (e) => {
        e.preventDefault();
        if (!draft?.npWarehouseRef) return;
        run(async () => {
            await updateProfile({
                metadata: {
                    ...customer.metadata,
                    favoriteWarehouse: {
                        cityRef: draft.npCityRef,
                        cityName: draft.npCityName,
                        warehouseRef: draft.npWarehouseRef,
                        warehouseDescription: draft.npWarehouseDescription,
                    },
                },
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
                            <Button $variant="ghost" onClick={() => run(() => updateProfile({ metadata: { ...customer.metadata, favoriteWarehouse: null } }))}>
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

const EmailsTab = () => {
    const { t } = useTranslation();
    const { data, error, isLoading, retry } = useAsync(getEmailPreferences, []);
    const [prefs, setPrefs] = useState(null);
    const [state, run] = useSubmit();
    useEffect(() => {
        if (data?.preferences) setPrefs(data.preferences);
    }, [data]);
    if (error) return <ErrorState message={t("account.emails.loadError")} onRetry={retry} />;
    if (isLoading || !prefs) return <Skeleton $h="80px" style={{ maxWidth: 560 }} />;
    const change = (topic, value) =>
        run(async () => {
            const res = await setEmailPreferences({ [topic]: value });
            setPrefs(res.preferences);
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

const TABS = { orders: OrdersTab, profile: ProfileTab, delivery: DeliveryTab, emails: EmailsTab, security: SecurityTab };

/* ---------- Page ---------- */

const AccountPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const { customer, isLoading, completeGoogleLogin } = useAuth();

    const flow = params.get("reset-password") === "confirm" ? "reset-confirm" : params.get("verify-email") === "confirm" ? "verify" : params.get("google_return") === "1" ? "google" : null;
    const flowEmail = params.get("email") || "";
    const flowToken = params.get("token") || "";
    const [view, setView] = useState(flow === "reset-confirm" ? "reset-confirm" : "login");
    const [flowStatus, setFlowStatus] = useState(null);
    const handled = useRef(false);
    const [flowData] = useState({ email: flowEmail, token: flowToken });

    const clearFlowParams = () => {
        const next = new URLSearchParams(params);
        FLOW_KEYS.forEach((k) => next.delete(k));
        setParams(next, { replace: true });
    };

    useEffect(() => {
        if (handled.current || !flow || flow === "reset-confirm") return;
        handled.current = true;
        const query = Object.fromEntries(params.entries());
        if (flow === "verify") {
            setFlowStatus({ tone: "info", text: t("account.verify.pending") });
            verifyEmail({ email: flowEmail, token: flowToken })
                .then(() => setFlowStatus({ tone: "success", text: t("account.verify.success") }))
                .catch(() => setFlowStatus({ tone: "error", text: t("account.verify.error") }))
                .finally(clearFlowParams);
        }
        if (flow === "google") {
            setFlowStatus({ tone: "info", text: t("account.googlePending") });
            completeGoogleLogin({ code: query.code, state: query.state })
                .then(() => setFlowStatus(null))
                .catch(() => setFlowStatus({ tone: "error", text: t("account.googleError") }))
                .finally(clearFlowParams);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [flow]);

    const tab = TABS[params.get("tab")] ? params.get("tab") : "orders";
    const Tab = TABS[tab];

    if (isLoading) {
        return (
            <Page>
                <Container style={{ paddingTop: 48 }}>
                    <Skeleton $w="40%" $h="64px" />
                </Container>
            </Page>
        );
    }

    if (customer) {
        const name = customer.first_name || customer.email;
        return (
            <Page>
                <Container style={{ paddingTop: 48 }}>
                    {flowStatus && <Notice tone={flowStatus.tone} style={{ marginBottom: 24 }}>{flowStatus.text}</Notice>}
                    <Display as="h1" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
                        <MaskLines lines={[t("account.hello", { name })]} />
                    </Display>
                    <Tabs role="tablist">
                        {Object.keys(TABS).map((key) => (
                            <button
                                key={key}
                                type="button"
                                role="tab"
                                aria-selected={tab === key}
                                onClick={() => {
                                    const next = new URLSearchParams(params);
                                    next.set("tab", key);
                                    setParams(next, { replace: true });
                                }}
                            >
                                {t(`account.tabs.${key}`)}
                                {tab === key && <motion.span data-bar layoutId="account-tab" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                            </button>
                        ))}
                    </Tabs>
                    <AnimatePresence mode="wait">
                        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} role="tabpanel">
                            <Tab />
                        </motion.div>
                    </AnimatePresence>
                </Container>
            </Page>
        );
    }

    const titles = {
        login: t("account.login"),
        register: t("account.register"),
        reset: t("account.reset.title"),
        "reset-confirm": t("account.reset.confirmTitle"),
    };

    return (
        <Page>
            <AuthWrap>
                <Display key={view} style={{ fontSize: "clamp(2.6rem, 6vw, 5rem)" }}>
                    <MaskLines lines={[titles[view]]} />
                </Display>
                <AnimatePresence mode="wait">
                    <Card key={view} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: EASE }}>
                        {flowStatus && <Notice tone={flowStatus.tone}>{flowStatus.text}</Notice>}
                        {view === "login" && <LoginForm onSwitch={setView} />}
                        {view === "register" && <RegisterForm onSwitch={setView} />}
                        {view === "reset" && <ResetForm onSwitch={setView} />}
                        {view === "reset-confirm" && (
                            <ResetConfirmForm
                                email={flowData.email}
                                token={flowData.token}
                                onDone={() => {
                                    clearFlowParams();
                                    setView("login");
                                    navigate("/account", { replace: true });
                                }}
                            />
                        )}
                    </Card>
                </AnimatePresence>
            </AuthWrap>
        </Page>
    );
};

export default AccountPage;
