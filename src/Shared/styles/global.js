import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
    *, *::before, *::after { box-sizing: border-box; }
    html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
    body {
        margin: 0;
        min-height: 100dvh;
        background: ${({ theme }) => theme.color.bg};
        color: ${({ theme }) => theme.color.text};
        font-family: ${({ theme }) => theme.font.sans};
        font-size: 16px;
        line-height: 1.55;
        font-feature-settings: "ss01", "tnum";
        -webkit-font-smoothing: antialiased;
        transition: background-color 0.4s ${({ theme }) => theme.ease}, color 0.4s ${({ theme }) => theme.ease};
    }
    /* Film grain: fixed, non-interactive layer so it never repaints with scroll. */
    body::after {
        content: "";
        position: fixed;
        inset: 0;
        z-index: ${({ theme }) => theme.z.grain};
        pointer-events: none;
        opacity: ${({ theme }) => (theme.mode === "dark" ? 0.05 : 0.04)};
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    }
    img { display: block; max-width: 100%; }
    a { color: inherit; text-decoration: none; }
    button, input, select, textarea { font: inherit; color: inherit; }
    button { cursor: pointer; }
    h1, h2, h3, h4, p { margin: 0; }
    ::selection { background: ${({ theme }) => theme.color.accent}; color: ${({ theme }) => theme.color.accentText}; }
    :focus-visible { outline: 2px solid ${({ theme }) => theme.color.accent}; outline-offset: 3px; }
    main:focus { outline: none; }
    @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
    }
`;

export { GlobalStyles };
