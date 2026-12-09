import styled from "styled-components";
import { motion } from "motion/react";
import { Container } from "@shared/styles";
import { Button } from "@shared/ui/Button";

const CtaIcon = styled.span`
    display: inline-grid;
    place-items: center;
    width: 34px;
    height: 34px;
    margin-right: -16px;
    background: color-mix(in srgb, currentColor 14%, transparent);
    transition: transform 0.5s ${({ theme }) => theme.ease};
    a:hover > & {
        transform: translate(3px, -3px);
    }
`;

const HeroButton = styled(Button)`
    background: var(--ink);
    border-color: var(--ink);
    color: var(--bg);
    &:hover:not(:disabled) {
        background: transparent;
        border-color: var(--ink);
        color: var(--ink);
    }
`;

const Stage = styled(motion.section)`
    --soft: color-mix(in srgb, var(--ink) 72%, transparent);
    --line: color-mix(in srgb, var(--ink) 18%, transparent);
    position: relative;
    overflow: hidden;
    color: var(--ink);
    ::selection {
        background: var(--ink);
        color: var(--bg);
    }
`;

const StageInner = styled(Container)`
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 20px;
    @media (min-width: 1024px) {
        gap: 28px;
    }
    position: relative;
    z-index: 1;
    min-height: calc(100dvh - ${({ theme }) => theme.layout.header});
    padding-top: 24px;
    padding-bottom: 24px;
`;

const Bar = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    font-size: 0.75rem;
    font-weight: 560;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--soft);
`;

const Eyebrow = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    &::before {
        content: "";
        width: 6px;
        height: 6px;
        background: currentColor;
    }
    &[data-live]::before {
        background: var(--ink);
        animation: hero-blink 1.6s steps(2, jump-none) infinite;
    }
    @keyframes hero-blink {
        50% {
            opacity: 0.2;
        }
    }
`;

const Main = styled(motion.div)`
    display: grid;
    align-items: start;
    touch-action: pan-y;
    @media (min-width: 1024px) {
        align-items: center;
    }
`;

const Copy = styled(motion.div)`
    display: grid;
    gap: 20px;
    @media (min-width: 1024px) {
        gap: 28px;
    }
    justify-items: start;
    min-width: 0;
`;

const Label = styled.span`
    font-size: 0.875rem;
    color: var(--soft);
`;

const Clock = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 0.12em;
    font-size: clamp(3.1rem, 7.6vw, 8.4rem);
    font-variant-numeric: tabular-nums;
`;

const Unit = styled.div`
    flex: none;
    display: grid;
    gap: 10px;
    > span:first-child {
        display: block;
        overflow: hidden;
        height: 1em;
        line-height: 1;
        font-weight: 600;
        letter-spacing: -0.04em;
    }
    small {
        font-size: 0.75rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--soft);
    }
`;

const Colon = styled.span`
    flex: none;
    font-size: 0.6em;
    line-height: 1.6;
    font-weight: 300;
    color: var(--soft);
`;

const Name = styled.h2`
    font-size: clamp(1.75rem, 3.2vw, 3rem);
    line-height: 1.02;
    letter-spacing: -0.035em;
    font-weight: 600;
    text-wrap: balance;
`;

const BigName = styled.h2`
    font-size: clamp(3rem, 8.5vw, 8.6rem);
    line-height: 0.92;
    letter-spacing: -0.055em;
    font-weight: 600;
    text-wrap: balance;
`;

const Lead = styled.p`
    max-width: 46ch;
    font-size: clamp(1rem, 1.3vw, 1.125rem);
    color: var(--soft);
    text-wrap: pretty;
`;

const Meta = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 28px;
    color: var(--soft);
    font-size: 0.9375rem;
    strong {
        color: var(--ink);
        font-weight: 560;
    }
    ins {
        color: inherit;
    }
`;

const Decor = styled.div`
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
`;

const Piece = styled(motion.div)`
    position: absolute;
    aspect-ratio: 4 / 5;
    filter: drop-shadow(0 30px 40px rgba(0, 0, 0, 0.32));
    img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        @media (min-width: 1024px) {
            animation: hero-float 6.5s ease-in-out infinite alternate;
        }
    }
    &[data-slot="0"] {
        right: -8%;
        bottom: 17%;
        width: 50vw;
        z-index: 2;
    }
    &[data-slot="1"] {
        left: 6%;
        bottom: 15%;
        width: 36vw;
        z-index: 1;
        img {
            animation-delay: -2.2s;
        }
    }
    &[data-slot="2"] {
        display: none;
        img {
            animation-delay: -4.1s;
        }
    }
    @media (min-width: 1024px) {
        &[data-slot="0"] {
            right: auto;
            bottom: auto;
            left: 60%;
            top: 36%;
            width: min(26vw, 430px);
        }
        &[data-slot="1"] {
            left: 76%;
            bottom: auto;
            top: 3%;
            width: min(18vw, 300px);
        }
        &[data-slot="2"] {
            display: block;
            left: 47%;
            top: 1%;
            width: min(13vw, 220px);
        }
    }
    @keyframes hero-float {
        to {
            transform: translateY(-14px);
        }
    }
`;

const Foot = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    padding-top: 20px;
    border-top: 1px solid var(--line);
`;

const Track = styled.div`
    display: flex;
    gap: 6px;
    flex: 1;
    max-width: 360px;
    span {
        position: relative;
        flex: 1;
        height: 2px;
        background: var(--line);
        overflow: hidden;
    }
    i {
        position: absolute;
        inset: 0;
        background: var(--ink);
        transform-origin: left;
    }
`;

const Nav = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    color: var(--soft);
    b {
        color: var(--ink);
        font-weight: 560;
    }
`;

const Arrow = styled.button.attrs({ type: "button" })`
    display: inline-grid;
    place-items: center;
    width: 52px;
    height: 52px;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--ink) 60%, transparent);
    background: transparent;
    color: var(--ink);
    transition:
        background-color 0.4s ${({ theme }) => theme.ease},
        color 0.4s ${({ theme }) => theme.ease},
        border-color 0.4s ${({ theme }) => theme.ease},
        transform 0.2s ${({ theme }) => theme.ease};
    &:hover {
        background: var(--ink);
        border-color: var(--ink);
        color: var(--bg);
    }
    &:active {
        transform: scale(0.94);
    }
    &:focus-visible {
        outline-color: var(--ink);
    }
`;

const DigitRoll = styled(motion.span)`
    display: block;
`;

const NameBlock = styled.div`
    display: grid;
    gap: 14px;
`;

const Styled = {
    CtaIcon,
    HeroButton,
    Stage,
    StageInner,
    Bar,
    Eyebrow,
    Main,
    Copy,
    Label,
    Clock,
    Unit,
    Colon,
    Name,
    BigName,
    Lead,
    Meta,
    Decor,
    Piece,
    Foot,
    Track,
    Nav,
    Arrow,
    DigitRoll,
    NameBlock,
};

export default Styled;
