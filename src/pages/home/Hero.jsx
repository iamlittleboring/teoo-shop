import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "@phosphor-icons/react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { Fragment, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { formatDate } from "../../lib/format";
import { Price } from "../../ui/feedback";
import { EASE } from "../../ui/motion";

import { CtaIcon, HeroButton, Stage, StageInner, Bar, Eyebrow, Main, Copy, Label, Clock, Unit, Colon, Name, BigName, Lead, Meta, Decor, Piece, Foot, Track, Nav, Arrow, DigitRoll, NameBlock } from "./Hero.styled";

/* =========================================================
   Hero: full-screen presale slider. Each slide repaints the
   whole screen (palette, copy, photo); a presale slide is
   built around its countdown.
   ========================================================= */

const SLIDE_INTERVAL = 9000;
// The third photo is shown from 1024px (see Hero.styled.js), so smaller screens don't download it.
const pieces = window.matchMedia("(min-width: 1024px)").matches ? 3 : 2;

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

// Ink-coloured button so it reads on every slide palette.
const Cta = ({ to, children }) => (
    <HeroButton as={Link} to={to}>
        {children}
        <CtaIcon aria-hidden="true">
            <ArrowUpRight size={16} />
        </CtaIcon>
    </HeroButton>
);

// Secondary text and hairlines derive from the slide's ink, so any background from metadata works.
// One font-size drives the whole clock so it scales as a unit and never clips its digits.
// Enter-only roll: each new value drops in from above; nothing lingers in the DOM.
const Digits = ({ value }) => (
    <span>
        <DigitRoll
            key={value}

            initial={{ y: "-70%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45, ease: EASE }}
        >
            {value}
        </DigitRoll>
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

/* Product shots float behind the copy, tilted along a diagonal. Built for cut-out PNGs:
   no backdrop, just a soft shadow, so the slide colour shows through. */
const SLOT_ROTATION = [-16, -26, -34];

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
            <NameBlock>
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
            </NameBlock>
            <Cta to={slide.to}>{upcoming ? t("home.details") : t("product.preorder")}</Cta>
        </>
    );
};

export const Hero = ({ slides, onExpire }) => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const [[index, dir], setPos] = useState([0, 1]);
    const [paused, setPaused] = useState(false);
    const [stopped, setStopped] = useState(false);
    const count = slides.length;
    const i = index % count;
    const slide = slides[i];
    const autoplay = !reduce && !paused && !stopped && count > 1;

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
            aria-label={t("home.heroEyebrow")}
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
                    {slide.images.slice(0, pieces).map((src, n) => (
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
                            aria-live={autoplay ? "off" : "polite"}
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
                            {!reduce && (
                                <Arrow aria-label={t(stopped ? "home.play" : "home.pause")} onClick={() => setStopped((s) => !s)}>
                                    {stopped ? <Play size={18} weight="fill" /> : <Pause size={18} weight="fill" />}
                                </Arrow>
                            )}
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
