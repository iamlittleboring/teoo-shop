import { SLIDE_PRESET_ORDER, SLIDE_PRESETS } from "../config";

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const DARK_INK = "#151517";
const LIGHT_INK = "#f2f2ee";

const toLinearChannel = (hex, start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;

    if (channel <= 0.03928) {
        return channel / 12.92;
    }

    return ((channel + 0.055) / 1.055) ** 2.4;
};

// Relative luminance (WCAG) to pick readable ink for a custom background.
const getInkFor = (background) => {
    const [red, green, blue] = [1, 3, 5].map((start) => toLinearChannel(background, start));
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;

    return luminance > 0.18 ? DARK_INK : LIGHT_INK;
};

const isHexColor = (value) => HEX_COLOR.test(value || "");

// Colours and copy of a slide as set on the admin "Slider" page; presets cycle when no theme is chosen.
export const getSlideLook = (config, index) => {
    const preset = SLIDE_PRESETS[config.theme] || SLIDE_PRESETS[SLIDE_PRESET_ORDER[index % SLIDE_PRESET_ORDER.length]];
    const customBackground = isHexColor(config.bg) ? config.bg : null;

    let ink = preset.ink;

    if (isHexColor(config.ink)) {
        ink = config.ink;
    } else if (customBackground) {
        ink = getInkFor(customBackground);
    }

    return {
        bg: customBackground || preset.bg,
        ink,
        title: config.title || null,
        text: config.text || null,
    };
};
