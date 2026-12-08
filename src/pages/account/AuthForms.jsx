import { GoogleLogo } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { useAuth } from "../../lib/auth";
import { useTurnstile } from "../../lib/turnstile";
import { sdk } from "../../lib/medusa";
import { useSubmit } from "../../lib/useAsync";
import { Button } from "../../ui/Button";
import { Notice } from "../../ui/feedback";
import { Checkbox, Field, Grid2, Input, PasswordInput } from "../../ui/form";
import { Muted, Stack } from "../../ui/layout";

import { Divider, Switch, SwitchButton } from "./AuthForms.styled";

const authError = (t, err, mode) => {
    const msg = String(err?.message || "").toLowerCase();
    if (mode === "register" && (msg.includes("exist") || err?.status === 409)) return t("account.errors.exists");
    if (mode === "login" && (err?.status === 401 || msg.includes("invalid") || msg.includes("unauthorized"))) return t("account.errors.invalid");
    return t("account.errors.generic");
};

// Returns the i18n key suffix of the problem, or null when the new password is fine.
const passwordProblem = ({ password, repeat }) => (password.length < 8 ? "short" : password !== repeat ? "mismatch" : null);

// Where to go after signing in, kept across the Google redirect.
const NEXT_KEY = "teoo-login-next";

const GoogleButton = () => {
    const { t } = useTranslation();
    const { loginWithGoogle } = useAuth();
    const [params] = useSearchParams();
    const [state, run] = useSubmit();
    const start = () => {
        sessionStorage.setItem(NEXT_KEY, params.get("next") || "");
        run(loginWithGoogle);
    };
    return (
        <>
            {state.error && <Notice tone="error">{t("account.googleError")}</Notice>}
            <Button $variant="outline" $block disabled={state.busy} onClick={start}>
                <GoogleLogo size={18} weight="bold" /> {t("account.google")}
            </Button>
        </>
    );
};

const LoginForm = ({ onSwitch }) => {
    const { t } = useTranslation();
    const { login } = useAuth();
    const [form, setForm] = useState({ email: "", password: "" });
    const [state, run] = useSubmit();
    const captcha = useTurnstile("login");
    return (
        <Stack $gap={20}>
            <form onSubmit={(e) => (e.preventDefault(), run(() => login({ ...form, turnstile_token: captcha.token })).then(captcha.refresh))}>
                <Stack $gap={18}>
                    {state.error && <Notice tone="error">{authError(t, state.error, "login")}</Notice>}
                    <Field label={t("account.email")}>
                        {(p) => <Input {...p} type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
                    </Field>
                    <Field label={t("account.password")}>
                        {(p) => <PasswordInput {...p} autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
                    </Field>
                    {captcha.widget}
                    <Button type="submit" $block disabled={state.busy || !captcha.ready}>
                        {t("account.submitLogin")}
                    </Button>
                </Stack>
            </form>
            <SwitchButton $variant="ghost" $size="s" onClick={() => onSwitch("reset")}>
                {t("account.forgot")}
            </SwitchButton>
            <Divider>{t("account.or")}</Divider>
            <GoogleButton />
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
    const { register } = useAuth();
    const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "", repeat: "", reminders: false });
    const [state, run, setState] = useSubmit();
    const captcha = useTurnstile("register");
    const submit = (e) => {
        e.preventDefault();
        const problem = passwordProblem(form);
        if (problem) return setState({ busy: false, error: { local: problem }, ok: null });
        return run(() => register({ ...form, turnstile_token: captcha.token })).then(captcha.refresh);
    };
    const problem = state.error?.local;
    return (
        <Stack $gap={20}>
            <form onSubmit={submit}>
                <Stack $gap={18}>
                    {state.error && !problem && <Notice tone="error">{authError(t, state.error, "register")}</Notice>}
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
                    <Field label={t("account.password")} hint={t("account.errors.short")} error={problem === "short" && t("account.errors.short")}>
                        {(p) => <PasswordInput {...p} autoComplete="new-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
                    </Field>
                    <Field label={t("account.repeatPassword")} error={problem === "mismatch" && t("account.errors.mismatch")}>
                        {(p) => <PasswordInput {...p} autoComplete="new-password" required value={form.repeat} onChange={(e) => setForm({ ...form, repeat: e.target.value })} />}
                    </Field>
                    <Checkbox label={t("account.emails.optIn")} checked={form.reminders} onChange={(e) => setForm({ ...form, reminders: e.target.checked })} />
                    {captcha.widget}
                    <Button type="submit" $block disabled={state.busy || !captcha.ready}>
                        {t("account.submitRegister")}
                    </Button>
                </Stack>
            </form>
            <Divider>{t("account.or")}</Divider>
            <GoogleButton />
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
    const captcha = useTurnstile("reset_password");
    const submit = (e) => {
        e.preventDefault();
        run(() => sdk.auth.resetPassword("customer", "emailpass", { identifier: email.trim(), turnstile_token: captcha.token })).then(captcha.refresh);
    };
    return (
        <form onSubmit={submit}>
            <Stack $gap={18}>
                <Muted>{t("account.reset.text")}</Muted>
                {state.ok && <Notice tone="success">{t("account.reset.sent")}</Notice>}
                {state.error && <Notice tone="error">{t("account.errors.generic")}</Notice>}
                <Field label={t("account.email")}>
                    {(p) => <Input {...p} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
                </Field>
                {captcha.widget}
                <Button type="submit" $block disabled={state.busy || !captcha.ready}>
                    {t("account.reset.submit")}
                </Button>
                <SwitchButton $variant="ghost" $size="s" onClick={() => onSwitch("login")}>
                    {t("account.reset.back")}
                </SwitchButton>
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
        const problem = passwordProblem(form);
        if (problem) return setState({ busy: false, error: { local: problem }, ok: null });
        return run(() => sdk.auth.updateProvider("customer", "emailpass", { email, password: form.password }, token));
    };
    const problem = state.error?.local;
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
                {state.error && !problem && <Notice tone="error">{t("account.reset.invalidLink")}</Notice>}
                <Field label={t("account.email")}>{(p) => <Input {...p} value={email} disabled readOnly />}</Field>
                <Field label={t("account.password")} error={problem === "short" && t("account.errors.short")}>
                    {(p) => <PasswordInput {...p} autoComplete="new-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
                </Field>
                <Field label={t("account.repeatPassword")} error={problem === "mismatch" && t("account.errors.mismatch")}>
                    {(p) => <PasswordInput {...p} autoComplete="new-password" required value={form.repeat} onChange={(e) => setForm({ ...form, repeat: e.target.value })} />}
                </Field>
                <Button type="submit" $block disabled={state.busy}>
                    {t("account.reset.confirmSubmit")}
                </Button>
            </Stack>
        </form>
    );
};

export { NEXT_KEY, LoginForm, RegisterForm, ResetConfirmForm, ResetForm };
