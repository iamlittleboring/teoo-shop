import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { Muted, Section } from "@shared/styles";
import Reveal from "@shared/ui/Reveal";

import Styled from "./styled";

const WORD_STYLE = { display: "inline-block", marginRight: "0.24em" };

const Word = ({ children, progress, range }) => {
    const opacity = useTransform(progress, range, [0.14, 1]);
    const y = useTransform(progress, range, [14, 0]);

    return <motion.span style={{ ...WORD_STYLE, opacity, y }}>{children}</motion.span>;
};

// Words light up as the section passes.
const Manifesto = () => {
    const { t } = useTranslation();
    const shouldReduceMotion = useReducedMotion();
    const sectionRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start 85%", "center 45%"] });
    const title = t("home.manifestoTitle");
    const words = title.split(" ");

    return (
        <Section>
            <Styled.Manifesto ref={sectionRef}>
                <h2>
                    {shouldReduceMotion
                        ? title
                        : words.map((word, index) => (
                              <Word
                                  key={word + index}
                                  progress={scrollYProgress}
                                  range={[index / words.length, (index + 1) / words.length]}
                              >
                                  {word}
                              </Word>
                          ))}
                </h2>
                <Reveal>
                    <Muted>{t("home.manifestoText")}</Muted>
                </Reveal>
            </Styled.Manifesto>
        </Section>
    );
};

export default Manifesto;
