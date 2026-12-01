import styled from "styled-components";
import { Link } from "react-router-dom";
import printSurface from "@shared/assets/images/teoo-print-surface.webp";

const paper = "#eee8d9";
const accent = ({ theme }) => theme.ui.accents.classic;

// The hero is a printed brand surface, so it stays dark in both themes.
const Section = styled.section`
    position: relative;
    isolation: isolate;
    overflow: hidden;
    border-radius: 18px;
    color: ${paper};
    background-color: #211f1b;
    background-image: linear-gradient(90deg, #151410e0, #15141066 55%, #1514101a), url(${printSurface});
    background-position: center 60%;
    background-size: cover;
    padding: 48px 5%;
    @media (max-width: 640px) { padding: 28px 20px 32px; border-radius: 14px; }
`;
const Layout = styled.div`
    display: grid;
    grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
    align-items: center;
    gap: 32px;
    max-width: 1280px;
    margin-inline: auto;
    min-height: min(520px, calc(100dvh - 180px));
    @media (max-width: 800px) {
        grid-template-columns: 1fr;
        gap: 12px;
        min-height: 0;
    }
`;
const Copy = styled.div`
    position: relative; z-index: 4;
    display: flex; flex-direction: column; align-items: flex-start; gap: 22px;
    @media (max-width: 800px) { order: 2; gap: 16px; }
`;
const Title = styled.h1`
    font-family: "Manrope", sans-serif;
    font-size: clamp(64px, 8.4vw, 132px);
    font-weight: 800;
    letter-spacing: -.04em;
    line-height: .92;
    span { display: block; color: ${accent}; }
    @media (max-width: 800px) {
        font-size: clamp(48px, 13vw, 80px);
        span { display: inline; margin-left: .12em; }
    }
`;
const Lead = styled.p`
    max-width: 34ch;
    font-size: 18px; font-weight: 500; line-height: 1.45;
    color: ${paper}d9;
    strong { color: ${paper}; font-weight: 800; }
    @media (max-width: 640px) { font-size: 16px; }
`;
const Cta = styled(Link)`
    display: inline-flex; align-items: center; gap: 12px;
    height: 52px; padding: 0 22px;
    border-radius: 999px;
    background: ${accent};
    color: #171615;
    font-size: 15px; font-weight: 800; white-space: nowrap;
    img { width: 18px; height: 18px; }
    &:focus-visible { outline: 2px solid ${paper}; outline-offset: 4px; }
    &:active { transform: translateY(1px); }
    @media (prefers-reduced-motion: no-preference) {
        transition: transform .25s cubic-bezier(.16, 1, .3, 1), background-color .25s ease;
        &:hover { transform: translateY(-2px); }
        &:hover img { transform: translateX(3px); }
        img { transition: transform .25s cubic-bezier(.16, 1, .3, 1); }
    }
`;
const Collage = styled.div`
    position: relative; height: 440px; min-width: 0;
    @media (max-width: 800px) { order: 1; height: 300px; }
    @media (max-width: 640px) { height: 250px; }
`;
// Product shots are full studio frames where the garment fills ~40% of the
// picture, so each card crops in (--zoom) to make the product the subject.
const Photo = styled(Link)`
    position: absolute; display: block;
    background: #f7f7fa;
    border: 6px solid #f7f7fa;
    box-shadow: 0 24px 48px #0b0a0880, 0 2px 6px #0b0a0840;
    overflow: hidden;
    ${({ $position }) => [
        "left: 24%; top: 0; width: 50%; height: 96%; --tilt: 3deg; z-index: 2;",
        "left: 0; top: 34%; width: 34%; height: 58%; --tilt: -7deg; z-index: 3;",
        "right: 0; top: 6%; width: 30%; height: 48%; --tilt: 8deg; z-index: 1;",
    ][$position]}
    transform: rotate(var(--tilt));
    &:focus-visible { outline: 3px solid ${accent}; outline-offset: 4px; }
    @media (hover: hover) { &:hover { z-index: 5; } }
    @media (prefers-reduced-motion: no-preference) {
        transition: transform .4s cubic-bezier(.16, 1, .3, 1);
        @media (hover: hover) { &:hover { transform: rotate(var(--tilt)) translateY(-6px); } }
    }
    @media (max-width: 640px) { border-width: 4px; }
`;
const PhotoImage = styled.img`
    width: 100%; height: 100%; object-fit: cover; object-position: center 52%;
    transform: scale(var(--zoom, 1.55));
    @media (prefers-reduced-motion: no-preference) {
        transition: transform .5s cubic-bezier(.16, 1, .3, 1);
        @media (hover: hover) { ${Photo}:hover & { transform: scale(calc(var(--zoom, 1.55) + .08)); } }
    }
`;
const Mascot = styled.img`
    position: absolute; width: 84px; height: 84px; object-fit: contain;
    right: 2%; bottom: 0; z-index: 6;
    transform: rotate(11deg);
    filter: drop-shadow(0 6px 8px #0005);
    pointer-events: none;
    @media (max-width: 640px) { width: 60px; height: 60px; }
`;
export default { Section, Layout, Copy, Title, Lead, Cta, Collage, Photo, PhotoImage, Mascot };
