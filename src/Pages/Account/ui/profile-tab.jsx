import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth, useSubmit } from "@shared/lib";
import { Grid2, Input, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Field from "@shared/ui/Field";
import Notice from "@shared/ui/Notice";
import PhoneInput from "@shared/ui/PhoneInput";

import Styled from "./styled";

const ProfileTab = () => {
    const { t } = useTranslation();
    const { customer, updateProfile } = useAuth();
    const [form, setForm] = useState({
        first_name: customer.first_name || "",
        last_name: customer.last_name || "",
        phone: customer.phone || "",
    });
    const [state, run] = useSubmit();

    const handleOnSubmit = (event) => {
        event.preventDefault();
        run(() => updateProfile(form));
    };

    const handleOnFieldChange = (key) => (event) => {
        setForm({ ...form, [key]: event.target.value });
    };

    return (
        <Styled.ProfileForm onSubmit={handleOnSubmit}>
            <Stack $gap={18}>
                {state.ok && <Notice tone="success">{t("account.profile.saved")}</Notice>}
                {state.error && <Notice tone="error">{t("account.profile.error")}</Notice>}
                <Field label={t("account.email")}>
                    {(fieldProps) => <Input {...fieldProps} value={customer.email} disabled readOnly />}
                </Field>
                <Grid2>
                    <Field label={t("account.firstName")}>
                        {(fieldProps) => (
                            <Input {...fieldProps} value={form.first_name} onChange={handleOnFieldChange("first_name")} />
                        )}
                    </Field>
                    <Field label={t("account.lastName")}>
                        {(fieldProps) => (
                            <Input {...fieldProps} value={form.last_name} onChange={handleOnFieldChange("last_name")} />
                        )}
                    </Field>
                </Grid2>
                <Field label={t("account.phone")}>
                    {(fieldProps) => (
                        <PhoneInput
                            {...fieldProps}
                            autoComplete="tel"
                            value={form.phone}
                            onChange={(phone) => setForm({ ...form, phone })}
                        />
                    )}
                </Field>
                <div>
                    <Button type="submit" disabled={state.busy}>
                        {t("account.profile.save")}
                    </Button>
                </div>
            </Stack>
        </Styled.ProfileForm>
    );
};

export default ProfileTab;
