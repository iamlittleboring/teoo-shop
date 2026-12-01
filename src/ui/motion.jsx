import { motion, useReducedMotion } from "motion/react";

const EASE = [0.16, 1, 0.3, 1];

// Fades content up as it enters the viewport; static under reduced motion.
const Reveal = ({ as = "div", delay = 0, y = 28, children, ...rest }) => {
    const reduce = useReducedMotion();
    const Tag = motion[as] || motion.div;
    return (
        <Tag
            initial={reduce ? false : { opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.9, delay, ease: EASE }}
            {...rest}
        >
            {children}
        </Tag>
    );
};

// Line-by-line headline reveal: each line slides up from behind a mask.
const MaskLines = ({ lines, delay = 0, as = "span" }) => {
    const reduce = useReducedMotion();
    const Tag = motion[as];
    return lines.map((line, i) => (
        <span key={line + i} style={{ display: "block", overflow: "hidden", paddingBottom: "0.08em" }}>
            <Tag
                style={{ display: "block" }}
                initial={reduce ? false : { y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: delay + i * 0.09, ease: EASE }}
            >
                {line}
            </Tag>
        </span>
    ));
};

const pageVariants = {
    initial: { opacity: 0, y: 12 },
    enter: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
};

const Page = ({ children }) => {
    const reduce = useReducedMotion();
    return (
        <motion.main id="main" variants={reduce ? undefined : pageVariants} initial="initial" animate="enter" exit="exit">
            {children}
        </motion.main>
    );
};

export { EASE, MaskLines, Page, Reveal };
