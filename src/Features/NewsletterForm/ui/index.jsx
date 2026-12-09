import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useSubmit, useTurnstile } from "@shared/lib";
import { Input } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";

import { subscribeToNewsletter } from "../api";
import Styled from "./styled";

const NewsletterForm = () => {
    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    // The captcha script loads only once the visitor touches the form, not on every page.
    const [isTouched, setIsTouched] = useState(false);
    const [state, run] = useSubmit();
    const captcha = useTurnstile("newsletter");

    const handleOnSubmit = (event) => {
        event.preventDefault();
        run(() => subscribeToNewsletter({ email, turnstileToken: captcha.token })).then(captcha.refresh);
    };

    const handleOnFocus = () => {
        setIsTouched(true);
    };

    const handleOnChange = (event) => {
        setEmail(event.target.value);
    };

    if (state.ok) {
        return <Notice tone="success">{t("footer.newsletter.done")}</Notice>;
    }

    const isDisabled = state.busy || (isTouched && !captcha.ready);

    return (
        <Styled.Form onSubmit={handleOnSubmit} onFocus={handleOnFocus}>
            <Styled.Row>
                <Input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t("footer.newsletter.placeholder")}
                    aria-label={t("footer.newsletter.placeholder")}
                    value={email}
                    onChange={handleOnChange}
                />
                <Button type="submit" disabled={isDisabled}>
                    {t("footer.newsletter.submit")}
                </Button>
            </Styled.Row>
            {isTouched && captcha.widget}
            {state.error && <Notice tone="error">{t("footer.newsletter.error")}</Notice>}
        </Styled.Form>
    );
};

export default NewsletterForm;
