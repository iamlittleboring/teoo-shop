import { Desktop, Moon, Sun } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { useLocation } from "react-router-dom";

import { LANG, LANGUAGES, localizedPath, rememberLanguage } from "../i18n";
import { useThemeMode } from "../theme/ThemeProvider";

import { Group, Opt, Pill } from "./Switchers.styled";

const SPRING = { type: "spring", stiffness: 420, damping: 34 };

// Plain links: each language is its own address, and the router's basename is fixed per page load.
const LanguageSwitch = ({ id = "lang" }) => {
    const { t } = useTranslation();
    const { pathname, search, hash } = useLocation();
    return (
        <Group role="group" aria-label={t("nav.language")}>
            {LANGUAGES.map((l) => (
                <Opt
                    key={l.code}
                    as="a"
                    href={localizedPath(l.code, pathname) + search + hash}
                    hrefLang={l.code}
                    lang={l.code}
                    aria-label={l.name}
                    title={l.name}
                    aria-current={l.code === LANG ? "true" : undefined}
                    $active={l.code === LANG}
                    onClick={() => rememberLanguage(l.code)}
                >
                    {l.code === LANG && <Pill layoutId={`${id}-pill`} transition={SPRING} />}
                    {l.label}
                </Opt>
            ))}
        </Group>
    );
};

const ICONS = { light: Sun, dark: Moon, system: Desktop };

const ThemeSwitch = ({ id = "theme" }) => {
    const { t } = useTranslation();
    const { mode, setMode, modes } = useThemeMode();
    return (
        <Group role="group" aria-label={t("nav.theme")}>
            {modes.map((m) => {
                const Icon = ICONS[m];
                const label = t(`nav.themes.${m}`);
                return (
                    <Opt key={m} type="button" aria-pressed={m === mode} aria-label={label} title={label} $active={m === mode} onClick={() => setMode(m)}>
                        {m === mode && <Pill layoutId={`${id}-pill`} transition={SPRING} />}
                        <Icon size={15} weight="bold" />
                    </Opt>
                );
            })}
        </Group>
    );
};

export { LanguageSwitch, ThemeSwitch };
