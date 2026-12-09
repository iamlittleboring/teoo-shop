// One palette, two modes: monochrome neutrals plus a single cobalt accent.
// Shape system: everything sharp (radius 0) except fully round icon buttons.
const baseTheme = {
    font: {
        sans: '"Onest Variable", "Segoe UI", system-ui, sans-serif',
    },
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    layout: { max: "1440px", gutter: "clamp(16px, 4vw, 48px)", header: "68px" },
    bp: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px" },
    z: { header: 20, toast: 30, drawer: 40, grain: 60 },
};

const lightTheme = {
    ...baseTheme,
    mode: "light",
    color: {
        bg: "#f1f1ef",
        surface: "#e7e7e4",
        elevated: "#fafaf9",
        text: "#121214",
        muted: "#5c5c61",
        line: "rgba(18, 18, 20, 0.12)",
        lineStrong: "rgba(18, 18, 20, 0.54)",
        accent: "#2f3fe0",
        accentText: "#fafaf9",
        inverse: "#121214",
        inverseText: "#f1f1ef",
        danger: "#b3261e",
        success: "#1f7a4a",
        scrim: "rgba(18, 18, 20, 0.42)",
        skeleton: "#e0e0dc",
        // Packshots are shot on near-white; image wells match it in both modes so photos sit seamlessly.
        photo: "#f5f5f7",
    },
    shadow: "0 24px 60px -24px rgba(18, 18, 20, 0.28)",
};

const darkTheme = {
    ...baseTheme,
    mode: "dark",
    color: {
        bg: "#0f0f11",
        surface: "#18181b",
        elevated: "#1d1d21",
        text: "#ededea",
        muted: "#9b9ba1",
        line: "rgba(237, 237, 234, 0.12)",
        lineStrong: "rgba(237, 237, 234, 0.42)",
        accent: "#8c98ff",
        accentText: "#0f0f11",
        inverse: "#ededea",
        inverseText: "#0f0f11",
        danger: "#ff8a80",
        success: "#6fd39b",
        scrim: "rgba(0, 0, 0, 0.6)",
        skeleton: "#222226",
        photo: "#f5f5f7",
    },
    shadow: "0 24px 60px -24px rgba(0, 0, 0, 0.7)",
};

const media = {
    sm: `@media (min-width: ${baseTheme.bp.sm})`,
    md: `@media (min-width: ${baseTheme.bp.md})`,
    lg: `@media (min-width: ${baseTheme.bp.lg})`,
    xl: `@media (min-width: ${baseTheme.bp.xl})`,
};

export { darkTheme, lightTheme, media };
