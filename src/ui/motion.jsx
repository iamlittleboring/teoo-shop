import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { LineMask, LineInner } from "./motion.styled";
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
        <LineMask key={line + i}>
            <LineInner
                as={Tag}
                initial={reduce ? false : { y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: delay + i * 0.09, ease: EASE }}
            >
                {line}
            </LineInner>
        </LineMask>
    ));
};

const pageVariants = {
    initial: { opacity: 0, y: 12 },
    enter: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
};

// The first page of a visit shows at once; later ones fade in and take the focus, as a page load would.
let firstPage = true;

const Page = ({ children }) => {
    const reduce = useReducedMotion();
    const ref = useRef(null);
    const [isFirst] = useState(() => firstPage);
    useEffect(() => {
        if (!isFirst) ref.current.focus({ preventScroll: true });
        firstPage = false;
    }, [isFirst]);
    return (
        <motion.main ref={ref} id="main" tabIndex={-1} variants={reduce ? undefined : pageVariants} initial={isFirst ? false : "initial"} animate="enter" exit="exit">
            {children}
        </motion.main>
    );
};

export { EASE, MaskLines, Page, Reveal };
