import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

import { LANG, LANGUAGES, localizedPath, rememberLanguage } from "@shared/config/i18n";
import { SPRING } from "@shared/config/motion";
import { Group, Option, Pill } from "@shared/styles";

// Plain links: each language is its own address, and the router's basename is fixed per page load.
const ToggleLanguage = ({ id = "lang" }) => {
    const { t } = useTranslation();
    const { pathname, search, hash } = useLocation();

    return (
        <Group role="group" aria-label={t("nav.language")}>
            {LANGUAGES.map((language) => {
                const isActive = language.code === LANG;

                return (
                    <Option
                        key={language.code}
                        as="a"
                        href={localizedPath(language.code, pathname) + search + hash}
                        hrefLang={language.code}
                        lang={language.code}
                        aria-label={language.name}
                        title={language.name}
                        aria-current={isActive ? "true" : undefined}
                        $active={isActive}
                        onClick={() => rememberLanguage(language.code)}
                    >
                        {isActive && <Pill layoutId={`${id}-pill`} transition={SPRING} />}
                        {language.label}
                    </Option>
                );
            })}
        </Group>
    );
};

export default ToggleLanguage;
