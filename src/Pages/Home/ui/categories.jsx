import { ArrowUpRight } from "@phosphor-icons/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

import { Container, Section } from "@shared/styles";
import Reveal from "@shared/ui/Reveal";

import { getTopCategories } from "../lib/top-categories";
import Styled from "./styled";

const ParallaxImage = ({ src }) => {
    const imageRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: imageRef, offset: ["start end", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

    return <motion.img ref={imageRef} src={src} alt="" loading="lazy" style={{ y }} />;
};

// Bento of the biggest categories with parallax images.
const Categories = ({ products }) => {
    const { t } = useTranslation();
    const shouldReduceMotion = useReducedMotion();
    const categories = useMemo(() => getTopCategories(products), [products]);

    if (!categories.length) {
        return null;
    }

    const renderImage = (category) => {
        if (!category.image) {
            return null;
        }

        if (shouldReduceMotion) {
            return <img src={category.image} alt="" loading="lazy" />;
        }

        return <ParallaxImage src={category.image} />;
    };

    return (
        <Section $tight>
            <Container>
                <Reveal>
                    <Styled.CategoriesHeading>{t("home.categories")}</Styled.CategoriesHeading>
                </Reveal>
                <Styled.Bento $n={categories.length}>
                    {categories.map((category, index) => (
                        <Styled.TileReveal key={category.handle} delay={index * 0.08} y={40}>
                            <Styled.Tile
                                to={`/category/${encodeURIComponent(category.handle)}`}
                                $tone={index === 1 && !category.image}
                            >
                                {renderImage(category)}
                                <span>{category.name}</span>
                                <ArrowUpRight size={22} />
                            </Styled.Tile>
                        </Styled.TileReveal>
                    ))}
                </Styled.Bento>
            </Container>
        </Section>
    );
};

export default Categories;
