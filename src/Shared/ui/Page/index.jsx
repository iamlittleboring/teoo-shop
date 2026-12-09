import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { EASE } from "@shared/config/motion";

const pageVariants = {
    initial: { opacity: 0, y: 12 },
    enter: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
};

// The first page of a visit shows at once; later ones fade in and take the focus, as a page load would.
let isFirstPageOfVisit = true;

const Page = ({ children }) => {
    const shouldReduceMotion = useReducedMotion();
    const pageRef = useRef(null);
    const [isFirst] = useState(() => isFirstPageOfVisit);

    useEffect(() => {
        if (!isFirst) {
            pageRef.current.focus({ preventScroll: true });
        }

        isFirstPageOfVisit = false;
    }, [isFirst]);

    return (
        <motion.main
            ref={pageRef}
            id="main"
            tabIndex={-1}
            variants={shouldReduceMotion ? undefined : pageVariants}
            initial={isFirst ? false : "initial"}
            animate="enter"
            exit="exit"
        >
            {children}
        </motion.main>
    );
};

export default Page;
