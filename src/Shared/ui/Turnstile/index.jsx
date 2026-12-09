import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { loadTurnstile, TURNSTILE_SITE_KEY } from "@shared/lib/turnstile";

import Styled from "./styled";

const Turnstile = ({ action, onToken, onFail }) => {
    const boxRef = useRef(null);
    const { i18n } = useTranslation();

    useEffect(() => {
        let isMounted = true;
        let widgetId;

        const renderWidget = (turnstile) => {
            if (!isMounted) {
                return;
            }

            widgetId = turnstile.render(boxRef.current, {
                sitekey: TURNSTILE_SITE_KEY,
                action,
                language: i18n.language,
                callback: onToken,
                "expired-callback": () => onToken(""),
                "error-callback": () => {
                    onFail();
                    return true;
                },
            });
        };

        const handleOnLoadError = () => {
            if (isMounted) {
                onFail();
            }
        };

        loadTurnstile().then(renderWidget, handleOnLoadError);

        return () => {
            isMounted = false;

            if (widgetId !== undefined) {
                window.turnstile?.remove(widgetId);
            }
        };
        // Rendered once per mount; a new token comes from remounting (see useTurnstile's refresh).
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <Styled.Box ref={boxRef} />;
};

export default Turnstile;
