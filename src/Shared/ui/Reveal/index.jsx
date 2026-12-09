import { motion, useReducedMotion } from "motion/react";

import { EASE } from "@shared/config/motion";

// Fades content up as it enters the viewport; static under reduced motion.
const Reveal = ({ as = "div", delay = 0, y = 28, children, ...props }) => {
    const shouldReduceMotion = useReducedMotion();
    const Tag = motion[as] || motion.div;

    return (
        <Tag
            initial={shouldReduceMotion ? false : { opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.9, delay, ease: EASE }}
            {...props}
        >
            {children}
        </Tag>
    );
};

export default Reveal;
