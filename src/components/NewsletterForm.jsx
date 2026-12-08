import { useState } from "react";
import { useTranslation } from "react-i18next";

import { sdk } from "../lib/medusa";
import { useTurnstile } from "../lib/turnstile";
import { useSubmit } from "../lib/useAsync";
import { Button } from "../ui/Button";
import { Notice } from "../ui/feedback";
import { Input } from "../ui/form";

import { Form, Row } from "./NewsletterForm.styled";

const NewsletterForm = () => {
    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    // The captcha script loads only once the visitor touches the form, not on every page.
    const [touched, setTouched] = useState(false);
    const [state, run] = useSubmit();
    const captcha = useTurnstile("newsletter");
    const submit = (e) => {
        e.preventDefault();
        run(() => sdk.client.fetch("/store/newsletter", { method: "POST", body: { email: email.trim(), turnstile_token: captcha.token } })).then(captcha.refresh);
    };

    if (state.ok) return <Notice tone="success">{t("footer.newsletter.done")}</Notice>;
    return (
        <Form onSubmit={submit} onFocus={() => setTouched(true)}>
            <Row>
                <Input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t("footer.newsletter.placeholder")}
                    aria-label={t("footer.newsletter.placeholder")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <Button type="submit" disabled={state.busy || (touched && !captcha.ready)}>
                    {t("footer.newsletter.submit")}
                </Button>
            </Row>
            {touched && captcha.widget}
            {state.error && <Notice tone="error">{t("footer.newsletter.error")}</Notice>}
        </Form>
    );
};

export { NewsletterForm };
