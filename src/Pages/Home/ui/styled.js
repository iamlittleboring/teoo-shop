import styled, { keyframes } from "styled-components";
import { Link } from "react-router-dom";
import { Container, Heading } from "@shared/styles";
import { IconButton } from "@shared/ui/Button";
import Reveal from "@shared/ui/Reveal";

const MarqueeBand = styled.div`
    position: relative;
    overflow: hidden;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    padding: 18px 0;
`;

const marquee = keyframes`
    to { transform: translateX(-50%); }
`;

const MarqueeToggle = styled(IconButton)`
    position: absolute;
    right: 12px;
    top: calc(50% - 20px);
    background: ${({ theme }) => theme.color.bg};
    @media (prefers-reduced-motion: reduce) {
        display: none;
    }
`;

const MarqueeRow = styled.div`
    display: flex;
    animation: ${marquee} 36s linear infinite ${({ $paused }) => ($paused ? "paused" : "running")};
    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
    width: max-content;
    span {
        display: inline-flex;
        align-items: center;
        gap: 32px;
        padding-right: 32px;
        font-size: clamp(1.125rem, 1.8vw, 1.5rem);
        font-weight: 540;
        letter-spacing: -0.02em;
        white-space: nowrap;
    }
    svg {
        color: ${({ theme }) => theme.color.accent};
    }
`;

const Manifesto = styled(Container)`
    display: grid;
    gap: 24px;
    justify-items: center;
    text-align: center;
    padding-top: 40px;
    padding-bottom: 40px;
    h2 {
        font-size: clamp(2.4rem, 7vw, 6rem);
        line-height: 1;
        letter-spacing: -0.055em;
        font-weight: 600;
        max-width: 13ch;
        text-wrap: balance;
    }
`;

const Bento = styled.div`
    display: grid;
    gap: 12px;
    grid-template-columns: 1fr;
    @media (min-width: 768px) {
        grid-template-columns: repeat(6, 1fr);
        grid-auto-rows: 300px;
        ${({ $n }) =>
            ({
                1: "> :nth-child(1) { grid-column: span 6; grid-row: span 2; }",
                2: "> :nth-child(1) { grid-column: span 4; grid-row: span 2; } > :nth-child(2) { grid-column: span 2; grid-row: span 2; }",
                3: "> :nth-child(1) { grid-column: span 3; grid-row: span 2; } > :nth-child(2), > :nth-child(3) { grid-column: span 3; }",
                4: "> :nth-child(1), > :nth-child(4) { grid-column: span 4; } > :nth-child(2), > :nth-child(3) { grid-column: span 2; }",
            })[$n]}
    }
`;

const Tile = styled(Link)`
    position: relative;
    min-height: 260px;
    height: 100%;
    overflow: hidden;
    background: ${({ theme, $tone }) => ($tone ? theme.color.inverse : theme.color.photo)};
    color: ${({ theme, $tone }) => ($tone ? theme.color.inverseText : theme.color.text)};
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding: 24px;
    img {
        position: absolute;
        inset: -8% 0;
        width: 100%;
        height: 116%;
        object-fit: cover;
    }
    span {
        position: relative;
        font-size: clamp(1.5rem, 2.6vw, 2.25rem);
        font-weight: 600;
        letter-spacing: -0.04em;
        padding: 4px 10px 6px;
        background: ${({ theme, $tone }) => ($tone ? "transparent" : theme.color.bg)};
        transition: transform 0.6s ${({ theme }) => theme.ease};
    }
    svg {
        position: relative;
        transition: transform 0.5s ${({ theme }) => theme.ease};
    }
    &:hover span {
        transform: translateX(8px);
    }
    &:hover svg {
        transform: translate(4px, -4px) rotate(45deg);
    }
`;

const AlsoHead = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 24px;
    margin-bottom: 32px;
    a {
        white-space: nowrap;
    }
`;

const CategoriesHeading = styled(Heading)`
    margin-bottom: 32px;
`;

const TileReveal = styled(Reveal)`
    display: grid;
`;

const AlsoWrap = styled(Container)`
    padding-top: 48px;
    display: grid;
    gap: 24px;
`;

const Styled = {
    MarqueeBand,
    MarqueeToggle,
    MarqueeRow,
    Manifesto,
    Bento,
    Tile,
    AlsoHead,
    CategoriesHeading,
    TileReveal,
    AlsoWrap,
};

export default Styled;
