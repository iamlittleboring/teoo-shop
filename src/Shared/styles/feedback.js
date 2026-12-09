import styled, { keyframes } from "styled-components";

const shimmer = keyframes`
    from { background-position: 150% 0; }
    to { background-position: -50% 0; }
`;

const Skeleton = styled.div`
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

const Badge = styled.span`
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

export { Badge, Skeleton };
