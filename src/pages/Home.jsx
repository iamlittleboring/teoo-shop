import { ArrowRight, ArrowUpRight, Asterisk, Pause, Play } from "@phosphor-icons/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { ProductGrid } from "../components/ProductCard";
import { useProductPreorders } from "../lib/preorders";
import { sdk } from "../lib/medusa";
import { getCatalog } from "../lib/products";
import { useAsync } from "../lib/useAsync";
import { TextLink } from "../ui/Button";
import { ErrorState, Skeleton } from "../ui/feedback";
import { Container, Heading, Hidden, Muted, Section } from "../ui/layout";
import { Page, Reveal } from "../ui/motion";
import { Seo } from "../lib/seo";
import { Hero } from "./home/Hero";
import { buildSlides } from "./home/slides";

import { MarqueeBand, MarqueeRow, MarqueeToggle, Manifesto, Bento, Tile, AlsoHead, CategoriesHeading, TileReveal, AlsoWrap } from "./Home.styled";

/* =========================================================
   Marquee: service facts
   ========================================================= */

const Marquee = () => {
    const { t } = useTranslation();
    const [paused, setPaused] = useState(false);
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
            <MarqueeRow $paused={paused}>
                {row(0)}
                {row(1)}
            </MarqueeRow>
            <MarqueeToggle aria-label={t(paused ? "home.play" : "home.pause")} onClick={() => setPaused((p) => !p)}>
                {paused ? <Play size={16} weight="fill" /> : <Pause size={16} weight="fill" />}
            </MarqueeToggle>
        </MarqueeBand>
    );
};

/* =========================================================
   Manifesto: words light up as the section passes
   ========================================================= */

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
                    <CategoriesHeading>{t("home.categories")}</CategoriesHeading>
                </Reveal>
                <Bento $n={categories.length}>
                    {categories.map((c, i) => (
                        <TileReveal key={c.handle} delay={i * 0.08} y={40}>
                            <Tile to={`/category/${encodeURIComponent(c.handle)}`} $tone={i === 1 && !c.image}>
                                {c.image && (reduce ? <img src={c.image} alt="" loading="lazy" /> : <ParallaxImg src={c.image} />)}
                                <span>{c.name}</span>
                                <ArrowUpRight size={22} />
                            </Tile>
                        </TileReveal>
                    ))}
                </Bento>
            </Container>
        </Section>
    );
};

/* =========================================================
   Also in store: everything that is not in the hero
   ========================================================= */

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
    const byProduct = useProductPreorders(products);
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

    if (isLoading) {
        return (
            <Page>
                <Seo />
                <Hidden as="h1">{t("seo.title")}</Hidden>
                <AlsoWrap>
                    <Skeleton $w="55%" $h="96px" />
                    <Skeleton $h="60vh" />
                </AlsoWrap>
            </Page>
        );
    }

    return (
        <Page>
            <Seo />
            <Hidden as="h1">{t("seo.title")}</Hidden>
            {slides.length > 0 && <Hero slides={slides} onExpire={expire} />}
            <Marquee />
            {others.length > 0 && <AlsoSection products={others} preorders={byProduct} />}
            <ManifestoSection />
            <CategoriesSection products={products} />
        </Page>
    );
};

export default HomePage;
