import { Desktop, Moon, Sun } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { LANG, LANGUAGES, switchLanguage } from "../i18n";
import { useThemeMode } from "../theme/ThemeProvider";

import { Group, Opt, Pill } from "./Switchers.styled";

const Segmented = ({ id, label, options, value, onChange }) => (
    <Group role="radiogroup" aria-label={label}>
        {options.map((o) => (
            <Opt
                key={o.value}
                type="button"
                role="radio"
                aria-checked={value === o.value}
                aria-label={o.label}
                title={o.label}
                $active={value === o.value}
                onClick={() => onChange(o.value)}
            >
                {value === o.value && <Pill layoutId={id} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                {o.content}
            </Opt>
        ))}
    </Group>
);

const LanguageSwitch = ({ id = "lang" }) => {
    const { t } = useTranslation();
    return (
        <Segmented
            id={`${id}-pill`}
            label={t("nav.language")}
            value={LANG}
            onChange={switchLanguage}
            options={LANGUAGES.map((l) => ({ value: l.code, label: l.name, content: l.label }))}
        />
    );
};

const ICONS = { light: Sun, dark: Moon, system: Desktop };

const ThemeSwitch = ({ id = "theme" }) => {
    const { t } = useTranslation();
    const { mode, setMode, modes } = useThemeMode();
    return (
        <Segmented
            id={`${id}-pill`}
            label={t("nav.theme")}
            value={mode}
            onChange={setMode}
            options={modes.map((m) => {
                const Icon = ICONS[m];
                return { value: m, label: t(`nav.themes.${m}`), content: <Icon size={15} weight="bold" /> };
            })}
        />
    );
};

export { LanguageSwitch, ThemeSwitch };
