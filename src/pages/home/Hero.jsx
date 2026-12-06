import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { Fragment, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import styled from "styled-components";

import { formatDate } from "../../lib/format";
import { Button } from "../../ui/Button";
import { Price } from "../../ui/feedback";
import { Container } from "../../ui/layout";
import { EASE } from "../../ui/motion";

/* =========================================================
   Hero: full-screen presale slider. Each slide repaints the
   whole screen (palette, copy, photo); a presale slide is
   built around its countdown.
   ========================================================= */

const SLIDE_INTERVAL = 9000;

const pad = (n) => String(n).padStart(2, "0");

const useNow = (enabled = true) => {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (!enabled) return undefined;
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, [enabled]);
    return now;
};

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

// Ink-coloured button so it reads on every slide palette.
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

const Cta = ({ to, children }) => (
    <HeroButton as={Link} to={to}>
        {children}
        <CtaIcon aria-hidden="true">
            <ArrowUpRight size={16} />
        </CtaIcon>
    </HeroButton>
);

// Secondary text and hairlines derive from the slide's ink, so any background from metadata works.
const Stage = styled(motion.section)`
    --soft: color-mix(in srgb, var(--ink) 60%, transparent);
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

// One font-size drives the whole clock so it scales as a unit and never clips its digits.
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

// Enter-only roll: each new value drops in from above; nothing lingers in the DOM.
const Digits = ({ value }) => (
    <span>
        <motion.span
            key={value}
            style={{ display: "block" }}
            initial={{ y: "-70%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45, ease: EASE }}
        >
            {value}
        </motion.span>
    </span>
);

const Countdown = ({ target, onDone }) => {
    const { t } = useTranslation();
    // Freeze while the slide animates out: a digit mounted inside an exiting tree would block its exit forever.
    const now = useNow(useIsPresent());
    const ms = Math.max(0, target - now);
    useEffect(() => {
        if (ms === 0) onDone?.();
    }, [ms, onDone]);
    const s = Math.floor(ms / 1000);
    const parts = [
        [pad(Math.floor(s / 86400)), t("home.units.d")],
        [pad(Math.floor((s % 86400) / 3600)), t("home.units.h")],
        [pad(Math.floor((s % 3600) / 60)), t("home.units.m")],
        [pad(s % 60), t("home.units.s")],
    ];
    return (
        <Clock role="timer" aria-label={parts.map(([v, u]) => `${v} ${u}`).join(" ")}>
            {parts.map(([v, u], i) => (
                <Fragment key={u}>
                    {i > 0 && <Colon aria-hidden="true">:</Colon>}
                    <Unit aria-hidden="true">
                        <Digits value={v} />
                        <small>{u}</small>
                    </Unit>
                </Fragment>
            ))}
        </Clock>
    );
};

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

/* Product shots float behind the copy, tilted along a diagonal. Built for cut-out PNGs:
   no backdrop, just a soft shadow, so the slide colour shows through. */
const Decor = styled.div`
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
`;

const SLOT_ROTATION = [-16, -26, -34];

const Piece = styled(motion.div)`
    position: absolute;
    aspect-ratio: 4 / 5;
    filter: drop-shadow(0 30px 40px rgba(0, 0, 0, 0.32));
    img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        animation: hero-float 6.5s ease-in-out infinite alternate;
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
    gap: 16px;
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
    border: 1px solid var(--line);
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

const slideMotion = {
    enter: (dir) => ({ opacity: 0, x: dir * 60 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => ({ opacity: 0, x: dir * -60 }),
};

const pieceMotion = {
    enter: ({ dir, r }) => ({ opacity: 0, x: dir * 120, y: 40, rotate: r + dir * 14, scale: 0.9 }),
    center: ({ r, n }) => ({ opacity: 1, x: 0, y: 0, rotate: r, scale: 1, transition: { duration: 1.1, delay: 0.1 + n * 0.09, ease: EASE } }),
    exit: ({ dir }) => ({ opacity: 0, x: dir * -80, scale: 0.94, transition: { duration: 0.5, ease: EASE } }),
};

const Slide = ({ slide, index, onExpire }) => {
    const { t, i18n } = useTranslation();
    const { presale, look } = slide;
    const day = (ms) => formatDate(ms, i18n.language, { day: "numeric", month: "long" });

    if (!presale) {
        return (
            <>
                <BigName>{slide.name}</BigName>
                {look.text && <Lead>{look.text}</Lead>}
                {slide.productId && (
                    <Meta>
                        <strong>
                            <Price amount={slide.price} original={slide.originalPrice} />
                        </strong>
                        {slide.label && <span>{slide.label}</span>}
                    </Meta>
                )}
                <Cta to={slide.to}>{t("home.viewProduct")}</Cta>
            </>
        );
    }

    const upcoming = presale.phase === "upcoming";
    return (
        <>
            <Label>{upcoming ? t("home.presaleStartsIn") : t("home.presaleEndsIn")}</Label>
            <Countdown key={`${index}-${presale.target}`} target={presale.target} onDone={onExpire} />
            <div style={{ display: "grid", gap: 14 }}>
                <Name>{slide.name}</Name>
                {look.text && <Lead>{look.text}</Lead>}
                <Meta>
                    <strong>
                        <Price amount={slide.price} original={slide.originalPrice} />
                    </strong>
                    {upcoming && (
                        <span>
                            {t("home.startsOn", {
                                date: formatDate(presale.startsAt, i18n.language, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" }),
                            })}
                        </span>
                    )}
                    <span>{t("commerce.shipsOn", { date: day(presale.endsAt) })}</span>
                </Meta>
            </div>
            <Cta to={slide.to}>{upcoming ? t("home.details") : t("product.preorder")}</Cta>
        </>
    );
};

export const Hero = ({ slides, onExpire }) => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const [[index, dir], setPos] = useState([0, 1]);
    const [paused, setPaused] = useState(false);
    const count = slides.length;
    const i = index % count;
    const slide = slides[i];
    const autoplay = !reduce && !paused && count > 1;

    const go = useCallback((step) => setPos(([n]) => [(n + step + count) % count, step]), [count]);

    useEffect(() => {
        if (!autoplay) return undefined;
        const id = setTimeout(() => go(1), SLIDE_INTERVAL);
        return () => clearTimeout(id);
    }, [i, autoplay, go]);

    const isPresale = Boolean(slide.presale);

    return (
        <Stage
            aria-roledescription="carousel"
            style={{ "--ink": slide.look.ink, "--bg": slide.look.bg }}
            initial={false}
            animate={{ backgroundColor: slide.look.bg }}
            transition={{ duration: 0.9, ease: EASE }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
        >
            <Decor aria-hidden="true">
                <AnimatePresence initial={false}>
                    {slide.images.map((src, n) => (
                        <Piece
                            key={`${slide.key}-${n}`}
                            data-slot={n}
                            custom={{ dir, r: SLOT_ROTATION[n], n }}
                            variants={reduce ? undefined : pieceMotion}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            style={reduce ? { rotate: SLOT_ROTATION[n] } : undefined}
                        >
                            <img src={src} alt="" fetchPriority={i === 0 && n === 0 ? "high" : undefined} />
                        </Piece>
                    ))}
                </AnimatePresence>
            </Decor>
            <StageInner>
                <Bar>
                    <Eyebrow data-live={isPresale || undefined}>
                        {isPresale ? `${t("commerce.presale")} · ${pad(i + 1)}` : t("home.heroEyebrow")}
                    </Eyebrow>
                    <span>{slide.label}</span>
                </Bar>

                <Main
                    onPanEnd={(_, info) => {
                        if (Math.abs(info.offset.x) > 60 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) go(info.offset.x < 0 ? 1 : -1);
                    }}
                >
                    <AnimatePresence mode="wait" custom={dir} initial={false}>
                        <Copy
                            key={slide.key}
                            custom={dir}
                            variants={reduce ? undefined : slideMotion}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.55, ease: EASE }}
                            aria-live="polite"
                        >
                            <Slide slide={slide} index={i} onExpire={onExpire} />
                        </Copy>
                    </AnimatePresence>
                </Main>

                <Foot>
                    {count > 1 ? (
                        <Track aria-hidden="true">
                            {slides.map((s, n) => (
                                <span key={s.key}>
                                    {/* Progress is time, so it fills linearly; re-keyed so each slide restarts it. */}
                                    <motion.i
                                        key={n === i ? `${i}-${autoplay}` : "idle"}
                                        initial={{ scaleX: n < i || (n === i && !autoplay) ? 1 : 0 }}
                                        animate={{ scaleX: n <= i ? 1 : 0 }}
                                        transition={n === i && autoplay ? { duration: SLIDE_INTERVAL / 1000, ease: "linear" } : { duration: 0 }}
                                    />
                                </span>
                            ))}
                        </Track>
                    ) : (
                        <span />
                    )}
                    {count > 1 && (
                        <Nav>
                            <span>
                                <b>{pad(i + 1)}</b> / {pad(count)}
                            </span>
                            <Arrow aria-label={t("home.prev")} onClick={() => go(-1)}>
                                <ArrowLeft size={20} />
                            </Arrow>
                            <Arrow aria-label={t("home.next")} onClick={() => go(1)}>
                                <ArrowRight size={20} />
                            </Arrow>
                        </Nav>
                    )}
                </Foot>
            </StageInner>
        </Stage>
    );
};
