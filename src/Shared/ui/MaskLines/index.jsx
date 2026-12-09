import { motion, useReducedMotion } from "motion/react";

import { EASE } from "@shared/config/motion";

import Styled from "./styled";

// Line-by-line headline reveal: each line slides up from behind a mask.
const MaskLines = ({ lines, delay = 0, as = "span" }) => {
    const shouldReduceMotion = useReducedMotion();
    const Tag = motion[as];

    return lines.map((line, index) => (
        <Styled.LineMask key={line + index}>
            <Styled.LineInner
                as={Tag}
                initial={shouldReduceMotion ? false : { y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: delay + index * 0.09, ease: EASE }}
            >
                {line}
            </Styled.LineInner>
        </Styled.LineMask>
    ));
};

export default MaskLines;
