import styled, { css } from "styled-components";

const variants = {
    primary: css`
        background: ${({ theme }) => theme.color.inverse};
        color: ${({ theme }) => theme.color.inverseText};
        border-color: ${({ theme }) => theme.color.inverse};
        &:hover:not(:disabled) {
            background: ${({ theme }) => theme.color.accent};
            border-color: ${({ theme }) => theme.color.accent};
            color: ${({ theme }) => theme.color.accentText};
        }
    `,
    outline: css`
        background: transparent;
        color: ${({ theme }) => theme.color.text};
        border-color: ${({ theme }) => theme.color.lineStrong};
        &:hover:not(:disabled) {
            border-color: ${({ theme }) => theme.color.text};
        }
    `,
    ghost: css`
        background: transparent;
        color: ${({ theme }) => theme.color.text};
        border-color: transparent;
        padding-left: 0;
        padding-right: 0;
        text-decoration: underline;
        text-underline-offset: 4px;
        text-decoration-color: ${({ theme }) => theme.color.lineStrong};
        &:hover:not(:disabled) {
            text-decoration-color: currentColor;
        }
    `,
    danger: css`
        background: transparent;
        color: ${({ theme }) => theme.color.danger};
        border-color: ${({ theme }) => theme.color.danger};
        &:hover:not(:disabled) {
            background: ${({ theme }) => theme.color.danger};
            color: ${({ theme }) => theme.color.bg};
        }
    `,
};

export const Button = styled.button.attrs(({ type, as }) => ({ type: as ? undefined : type || "button" }))`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: ${({ $size }) => ($size === "s" ? "40px" : "52px")};
    padding: 0 ${({ $size }) => ($size === "s" ? "18px" : "28px")};
    border: 1px solid transparent;
    border-radius: 0;
    font-size: ${({ $size }) => ($size === "s" ? "0.875rem" : "0.9375rem")};
    font-weight: 540;
    letter-spacing: -0.005em;
    white-space: nowrap;
    width: ${({ $block }) => ($block ? "100%" : "auto")};
    transition:
        background-color 0.35s ${({ theme }) => theme.ease},
        color 0.35s ${({ theme }) => theme.ease},
        border-color 0.35s ${({ theme }) => theme.ease},
        transform 0.2s ${({ theme }) => theme.ease};
    ${({ $variant = "primary" }) => variants[$variant]}

    &:active:not(:disabled) {
        transform: scale(0.98);
    }
    &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }
`;

export const IconButton = styled.button.attrs({ type: "button" })`
    position: relative;
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid transparent;
    border-radius: 999px;
    background: transparent;
    color: ${({ theme }) => theme.color.text};
    transition: background-color 0.3s ${({ theme }) => theme.ease}, transform 0.2s ${({ theme }) => theme.ease};
    &:hover {
        background: ${({ theme }) => theme.color.surface};
    }
    &:active {
        transform: scale(0.94);
    }
    &:disabled,
    &[aria-disabled="true"] {
        opacity: 0.4;
        cursor: not-allowed;
    }
`;

export const TextLink = styled.a`
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 520;
    &::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: -3px;
        height: 1px;
        background: currentColor;
        transform: scaleX(0.25);
        transform-origin: left;
        transition: transform 0.5s ${({ theme }) => theme.ease};
    }
    &:hover::after {
        transform: scaleX(1);
    }
    svg {
        transition: transform 0.5s ${({ theme }) => theme.ease};
    }
    &:hover svg {
        transform: translateX(4px);
    }
`;
