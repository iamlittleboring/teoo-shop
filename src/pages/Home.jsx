import { ArrowRight, ArrowUpRight, Asterisk } from "@phosphor-icons/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import styled from "styled-components";

import { ProductGrid } from "../components/ProductCard";
import { useProductPreorders } from "../lib/preorders";
import { sdk } from "../lib/medusa";
import { getCatalog } from "../lib/products";
import { useAsync } from "../lib/useAsync";
import { TextLink } from "../ui/Button";
import { ErrorState, Skeleton } from "../ui/feedback";
import { Container, Heading, Muted, Section } from "../ui/layout";
import { Page, Reveal } from "../ui/motion";
import { Seo } from "../lib/seo";
import { Hero } from "./home/Hero";
import { buildSlides } from "./home/slides";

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
                <ProductGrid products={products} preorders={preorders} listName="home" />
            </Container>
        </Section>
    );
};

/* =========================================================
   Page
   ========================================================= */

const HomePage = () => {
    const { t } = useTranslation();
    // Slides from the admin "Slider" page; if they fail to load the slider falls back to automatic.
    const { data, isLoading, error, retry } = useAsync(
        () => Promise.all([getCatalog(), sdk.client.fetch("/store/hero-slides").then((r) => r.hero_slides || [], () => [])]),
        []
    );
    const products = useMemo(() => data?.[0] || [], [data]);
    const configured = data?.[1];
    const { byProduct, isLoading: presalesLoading } = useProductPreorders(products);
    // Re-read when a countdown hits zero so phases (announced -> open -> over) are recomputed.
    const [now, setNow] = useState(() => Date.now());
    const expire = useCallback(() => setNow(Date.now()), []);

    const latest = useMemo(() => [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [products]);

    const slides = useMemo(() => buildSlides(products, byProduct, configured, now), [products, byProduct, configured, now]);

    const others = useMemo(() => {
        const inHero = new Set(slides.map((s) => s.productId));
        const rest = latest.filter((p) => !inHero.has(p.id));
        return [...rest.filter((p) => p.image), ...rest.filter((p) => !p.image)].slice(0, 8);
    }, [latest, slides]);

    if (error) {
        return (
            <Page>
                <Seo />
                <Container>
                    <ErrorState message={t("errors.loadProducts")} onRetry={retry} />
                </Container>
            </Page>
        );
    }

    if (isLoading || presalesLoading) {
        return (
            <Page>
                <Seo />
                <Container style={{ paddingTop: 48, display: "grid", gap: 24 }}>
                    <Skeleton $w="55%" $h="96px" />
                    <Skeleton $h="60vh" />
                </Container>
            </Page>
        );
    }

    return (
        <Page>
            <Seo />
            {slides.length > 0 && <Hero slides={slides} onExpire={expire} />}
            <Marquee />
            {others.length > 0 && <AlsoSection products={others} preorders={byProduct} />}
            <ManifestoSection />
            <CategoriesSection products={products} />
        </Page>
    );
};

export default HomePage;
