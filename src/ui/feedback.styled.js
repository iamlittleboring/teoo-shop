import styled, { keyframes } from "styled-components";

export const shimmer = keyframes`
    from { background-position: 150% 0; }
    to { background-position: -50% 0; }
`;

export const Skeleton = styled.div`
    width: ${({ $w = "100%" }) => $w};
    height: ${({ $h = "16px" }) => $h};
    aspect-ratio: ${({ $ratio }) => $ratio || "auto"};
    background: linear-gradient(
        100deg,
        ${({ theme }) => theme.color.skeleton} 40%,
        ${({ theme }) => theme.color.surface} 50%,
        ${({ theme }) => theme.color.skeleton} 60%
    );
    background-size: 200% 100%;
    animation: ${shimmer} 1.6s linear infinite;
`;

export const NoticeBox = styled.div`
    padding: 14px 16px;
    border-left: 2px solid
        ${({ theme, $tone }) => ($tone === "error" ? theme.color.danger : $tone === "success" ? theme.color.success : theme.color.accent)};
    background: ${({ theme }) => theme.color.surface};
    font-size: 0.9375rem;
    color: ${({ theme }) => theme.color.text};
`;

export const EmptyBox = styled.div`
    display: grid;
    gap: 16px;
    justify-items: start;
    padding: 56px 0;
    h2 {
        font-size: 1.5rem;
        letter-spacing: -0.03em;
        font-weight: 600;
    }
    p {
        color: ${({ theme }) => theme.color.muted};
        max-width: 48ch;
    }
`;

export const PriceBox = styled.span`
    position: relative;
    display: inline-flex;
    gap: 10px;
    align-items: baseline;
    font-variant-numeric: tabular-nums;
    s {
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.875em;
    }
    ins {
        text-decoration: none;
        color: ${({ $sale, theme }) => ($sale ? theme.color.accent : "inherit")};
    }
`;

export const Badge = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 9px;
    font-size: 0.75rem;
    font-weight: 560;
    letter-spacing: 0.01em;
    background: ${({ theme, $tone }) => ($tone === "accent" ? theme.color.accent : theme.color.elevated)};
    color: ${({ theme, $tone }) => ($tone === "accent" ? theme.color.accentText : theme.color.text)};
`;
