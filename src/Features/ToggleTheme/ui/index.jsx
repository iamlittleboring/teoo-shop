import { Desktop, Moon, Sun } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { SPRING } from "@shared/config/motion";
import { useTheme } from "@shared/lib";
import { Group, Option, Pill } from "@shared/styles";

const ICONS = {
    light: Sun,
    dark: Moon,
    system: Desktop,
};

const ToggleTheme = ({ id = "theme" }) => {
    const { t } = useTranslation();
    const { mode, setMode, modes } = useTheme();

    return (
        <Group role="group" aria-label={t("nav.theme")}>
            {modes.map((themeMode) => {
                const Icon = ICONS[themeMode];
                const label = t(`nav.themes.${themeMode}`);
                const isActive = themeMode === mode;

                return (
                    <Option
                        key={themeMode}
                        type="button"
                        aria-pressed={isActive}
                        aria-label={label}
                        title={label}
                        $active={isActive}
                        onClick={() => setMode(themeMode)}
                    >
                        {isActive && <Pill layoutId={`${id}-pill`} transition={SPRING} />}
                        <Icon size={15} weight="bold" />
                    </Option>
                );
            })}
        </Group>
    );
};

export default ToggleTheme;
