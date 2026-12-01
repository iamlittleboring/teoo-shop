import { ArrowLeft, ArrowRight, ArrowUpRight, Asterisk } from "@phosphor-icons/react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import styled from "styled-components";

import { ProductGrid } from "../components/ProductCard";
import { formatDate } from "../lib/format";
import { buildSlides } from "../lib/hero";
import { useProductPreorders } from "../lib/preorders";
import { getCatalog } from "../lib/products";
import { useAsync } from "../lib/useAsync";
import { Button, TextLink } from "../ui/Button";
import { ErrorState, Price, Skeleton } from "../ui/feedback";
import { Container, Heading, Muted, Section } from "../ui/layout";
import { EASE, Page, Reveal } from "../ui/motion";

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
    const { product, presale, look } = slide;
    const day = (ms) => formatDate(ms, i18n.language, { day: "numeric", month: "long" });

    if (!presale) {
        return (
            <>
                <BigName>{look.title || product.name}</BigName>
                {look.text && <Lead>{look.text}</Lead>}
                <Meta>
                    <strong>
                        <Price amount={product.price} original={product.originalPrice} />
                    </strong>
                    {product.categories[0] && <span>{product.categories[0].name}</span>}
                </Meta>
                <Cta to={`/product/${product.id}`}>{t("home.viewProduct")}</Cta>
            </>
        );
    }

    const upcoming = presale.phase === "upcoming";
    return (
        <>
            <Label>{upcoming ? t("home.presaleStartsIn") : t("home.presaleEndsIn")}</Label>
            <Countdown key={`${index}-${presale.target}`} target={presale.target} onDone={onExpire} />
            <div style={{ display: "grid", gap: 14 }}>
                <Name>{look.title || product.name}</Name>
                {look.text && <Lead>{look.text}</Lead>}
                <Meta>
                    <strong>
                        <Price amount={product.price} original={product.originalPrice} />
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
            <Cta to={`/product/${product.id}`}>{upcoming ? t("home.details") : t("product.preorder")}</Cta>
        </>
    );
};

const Hero = ({ slides, onExpire }) => {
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
                    {slide.product.images.slice(0, 3).map((src, n) => (
                        <Piece
                            key={`${slide.product.id}-${n}`}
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
                    <span>{slide.product.categories[0]?.name || slide.product.collection?.name || ""}</span>
                </Bar>

                <Main
                    onPanEnd={(_, info) => {
                        if (Math.abs(info.offset.x) > 60 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) go(info.offset.x < 0 ? 1 : -1);
                    }}
                >
                    <AnimatePresence mode="wait" custom={dir} initial={false}>
                        <Copy
                            key={slide.product.id}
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
                                <span key={s.product.id}>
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

/* =========================================================
   Marquee: service facts
   ========================================================= */

const MarqueeBand = styled.div`
    overflow: hidden;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    padding: 18px 0;
`;

const MarqueeRow = styled(motion.div)`
    display: flex;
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

const Marquee = () => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const items = t("home.marquee", { returnObjects: true });
    const row = (copy) =>
        items.map((item, i) => (
            <span key={`${copy}-${i}`} aria-hidden={copy > 0 || undefined}>
                {item}
                <Asterisk size={16} weight="bold" />
            </span>
        ));
    return (
        <MarqueeBand>
            <MarqueeRow
                animate={reduce ? undefined : { x: ["0%", "-50%"] }}
                transition={{ duration: 36, ease: "linear", repeat: Infinity }}
            >
                {row(0)}
                {row(1)}
            </MarqueeRow>
        </MarqueeBand>
    );
};

/* =========================================================
   Manifesto: words light up as the section passes
   ========================================================= */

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

const Word = ({ children, progress, range }) => {
    const opacity = useTransform(progress, range, [0.14, 1]);
    const y = useTransform(progress, range, [14, 0]);
    return (
        <motion.span style={{ opacity, y, display: "inline-block", marginRight: "0.24em" }}>{children}</motion.span>
    );
};

const ManifestoSection = () => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 45%"] });
    const words = t("home.manifestoTitle").split(" ");
    return (
        <Section>
            <Manifesto ref={ref}>
                <h2>
                    {reduce
                        ? t("home.manifestoTitle")
                        : words.map((w, i) => (
                              <Word key={w + i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                                  {w}
                              </Word>
                          ))}
                </h2>
                <Reveal>
                    <Muted>{t("home.manifestoText")}</Muted>
                </Reveal>
            </Manifesto>
        </Section>
    );
};

/* =========================================================
   Categories: bento with parallax images
   ========================================================= */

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

const ParallaxImg = ({ src }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
    return <motion.img ref={ref} src={src} alt="" loading="lazy" style={{ y }} />;
};

const CategoriesSection = ({ products }) => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const categories = useMemo(() => {
        const map = new Map();
        products.forEach((p) =>
            p.categories.forEach((c) => {
                const entry = map.get(c.handle) || { ...c, image: "", count: 0 };
                entry.count += 1;
                if (!entry.image && p.image) entry.image = p.image;
                map.set(c.handle, entry);
            })
        );
        return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 4);
    }, [products]);

    if (!categories.length) return null;

    return (
        <Section $tight>
            <Container>
                <Reveal>
                    <Heading style={{ marginBottom: 32 }}>{t("home.categories")}</Heading>
                </Reveal>
                <Bento $n={categories.length}>
                    {categories.map((c, i) => (
                        <Reveal key={c.handle} delay={i * 0.08} y={40} style={{ display: "grid" }}>
                            <Tile to={`/shop?category=${encodeURIComponent(c.handle)}`} $tone={i === 1 && !c.image}>
                                {c.image && (reduce ? <img src={c.image} alt="" loading="lazy" /> : <ParallaxImg src={c.image} />)}
                                <span>{c.name}</span>
                                <ArrowUpRight size={22} />
                            </Tile>
                        </Reveal>
                    ))}
                </Bento>
            </Container>
        </Section>
    );
};

/* =========================================================
   Also in store: everything that is not in the hero
   ========================================================= */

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

const AlsoSection = ({ products, preorders }) => {
    const { t } = useTranslation();
    return (
        <Section>
            <Container>
                <AlsoHead>
                    <Reveal>
                        <Heading>{t("home.alsoTitle")}</Heading>
                    </Reveal>
                    <TextLink as={Link} to="/shop">
                        {t("home.viewAll")} <ArrowRight size={16} />
                    </TextLink>
                </AlsoHead>
                <ProductGrid products={products} preorders={preorders} />
            </Container>
        </Section>
    );
};

/* =========================================================
   Page
   ========================================================= */

const HomeSkeleton = () => (
    <Container style={{ paddingTop: 48, display: "grid", gap: 24 }}>
        <Skeleton $w="55%" $h="96px" />
        <Skeleton $h="60vh" />
    </Container>
);

const HomePage = () => {
    const { t } = useTranslation();
    const { data, isLoading, error, retry } = useAsync(getCatalog, []);
    const products = useMemo(() => data || [], [data]);
    const { byProduct, isLoading: presalesLoading } = useProductPreorders(products);
    // Re-read when a countdown hits zero so phases (announced -> open -> over) are recomputed.
    const [now, setNow] = useState(() => Date.now());
    const expire = useCallback(() => setNow(Date.now()), []);

    const latest = useMemo(() => [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [products]);

    const slides = useMemo(() => buildSlides(products, byProduct, now), [products, byProduct, now]);

    const others = useMemo(() => {
        const inHero = new Set(slides.map((s) => s.product.id));
        const rest = latest.filter((p) => !inHero.has(p.id));
        return [...rest.filter((p) => p.image), ...rest.filter((p) => !p.image)].slice(0, 8);
    }, [latest, slides]);

    if (error) {
        return (
            <Page>
                <Container>
                    <ErrorState message={t("errors.loadProducts")} onRetry={retry} />
                </Container>
            </Page>
        );
    }

    if (isLoading || presalesLoading) {
        return (
            <Page>
                <HomeSkeleton />
            </Page>
        );
    }

    return (
        <Page>
            {slides.length > 0 && <Hero slides={slides} onExpire={expire} />}
            <Marquee />
            {others.length > 0 && <AlsoSection products={others} preorders={byProduct} />}
            <ManifestoSection />
            <CategoriesSection products={products} />
        </Page>
    );
};

export default HomePage;
