import { useTranslation } from "react-i18next";

import { Grid2, Input, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Checkbox from "@shared/ui/Checkbox";
import Field from "@shared/ui/Field";
import PhoneInput from "@shared/ui/PhoneInput";

const ContactForm = ({ contact, onChange, isSaveContactChecked, onSaveContactChange, isBusy, onSubmit }) => {
    const { t } = useTranslation();

    const handleOnFieldChange = (key) => (event) => {
        onChange({ ...contact, [key]: event.target.value });
    };

    const handleOnPhoneChange = (phone) => {
        onChange({ ...contact, phone });
    };

    return (
        <form onSubmit={onSubmit}>
            <Stack $gap={18}>
                <Field label={t("checkout.fields.email")}>
                    {(fieldProps) => (
                        <Input
                            {...fieldProps}
                            type="email"
                            required
                            autoComplete="email"
                            value={contact.email}
                            onChange={handleOnFieldChange("email")}
                        />
                    )}
                </Field>
                <Grid2>
                    <Field label={t("checkout.fields.firstName")}>
                        {(fieldProps) => (
                            <Input
                                {...fieldProps}
                                required
                                autoComplete="given-name"
                                value={contact.first_name}
                                onChange={handleOnFieldChange("first_name")}
                            />
                        )}
                    </Field>
                    <Field label={t("checkout.fields.lastName")}>
                        {(fieldProps) => (
                            <Input
                                {...fieldProps}
                                required
                                autoComplete="family-name"
                                value={contact.last_name}
                                onChange={handleOnFieldChange("last_name")}
                            />
                        )}
                    </Field>
                </Grid2>
                <Field label={t("checkout.fields.phone")} hint={t("checkout.phoneHint")}>
                    {(fieldProps) => (
                        <PhoneInput
                            {...fieldProps}
                            required
                            autoComplete="tel"
                            value={contact.phone}
                            onChange={handleOnPhoneChange}
                        />
                    )}
                </Field>
                <Checkbox
                    label={t("checkout.saveContact")}
                    checked={isSaveContactChecked}
                    onChange={(event) => onSaveContactChange(event.target.checked)}
                />
                <div>
                    <Button type="submit" disabled={isBusy}>
                        {t("checkout.continue")}
                    </Button>
                </div>
            </Stack>
        </form>
    );
};

export default ContactForm;
