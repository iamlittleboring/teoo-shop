import { Desktop, Moon, Sun } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { LANGUAGES } from "../i18n";
import { useThemeMode } from "../theme/ThemeProvider";

const Group = styled.div`
    position: relative;
    display: inline-flex;
    padding: 3px;
    border: 1px solid ${({ theme }) => theme.color.line};
    border-radius: 999px;
`;

const Opt = styled.button`
    position: relative;
    z-index: 1;
    display: inline-grid;
    place-items: center;
    min-width: 34px;
    height: 30px;
    padding: 0 8px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: ${({ theme, $active }) => ($active ? theme.color.inverseText : theme.color.muted)};
    transition: color 0.3s;
    &:hover {
        color: ${({ theme, $active }) => ($active ? theme.color.inverseText : theme.color.text)};
    }
`;

const Pill = styled(motion.span)`
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: 999px;
    background: ${({ theme }) => theme.color.inverse};
`;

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
    const { t, i18n } = useTranslation();
    return (
        <Segmented
            id={`${id}-pill`}
            label={t("nav.language")}
            value={i18n.resolvedLanguage}
            onChange={(code) => i18n.changeLanguage(code)}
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
