import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useSubmit } from "@shared/lib";
import { Input, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Field from "@shared/ui/Field";
import Notice from "@shared/ui/Notice";
import PasswordInput from "@shared/ui/PasswordInput";

import { updatePassword } from "../api";
import { getPasswordProblem } from "../lib/password-problem";

const ResetConfirmForm = ({ email, token, onDone }) => {
    const { t } = useTranslation();
    const [form, setForm] = useState({ password: "", repeat: "" });
    const [state, run, setState] = useSubmit();
    const problem = state.error?.local;

    const handleOnSubmit = (event) => {
        event.preventDefault();

        const passwordProblem = getPasswordProblem(form);

        if (passwordProblem) {
            setState({ busy: false, error: { local: passwordProblem }, ok: null });
            return;
        }

        run(() => updatePassword(email, form.password, token));
    };

    const handleOnFieldChange = (key) => (event) => {
        setForm({ ...form, [key]: event.target.value });
    };

    if (!email || !token) {
        return <Notice tone="error">{t("account.reset.invalidLink")}</Notice>;
    }

    if (state.ok) {
        return (
            <Stack $gap={18}>
                <Notice tone="success">{t("account.reset.done")}</Notice>
                <Button onClick={onDone}>{t("account.submitLogin")}</Button>
            </Stack>
        );
    }

    return (
        <form onSubmit={handleOnSubmit}>
            <Stack $gap={18}>
                {state.error && !problem && <Notice tone="error">{t("account.reset.invalidLink")}</Notice>}
                <Field label={t("account.email")}>
                    {(fieldProps) => <Input {...fieldProps} value={email} disabled readOnly />}
                </Field>
                <Field label={t("account.password")} error={problem === "short" && t("account.errors.short")}>
                    {(fieldProps) => (
                        <PasswordInput
                            {...fieldProps}
                            autoComplete="new-password"
                            required
                            value={form.password}
                            onChange={handleOnFieldChange("password")}
                        />
                    )}
                </Field>
                <Field label={t("account.repeatPassword")} error={problem === "mismatch" && t("account.errors.mismatch")}>
                    {(fieldProps) => (
                        <PasswordInput
                            {...fieldProps}
                            autoComplete="new-password"
                            required
                            value={form.repeat}
                            onChange={handleOnFieldChange("repeat")}
                        />
                    )}
                </Field>
                <Button type="submit" $block disabled={state.busy}>
                    {t("account.reset.confirmSubmit")}
                </Button>
            </Stack>
        </form>
    );
};

export default ResetConfirmForm;
