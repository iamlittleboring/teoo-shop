import { motion } from "motion/react";

import { SLIDE_INTERVAL } from "../config";
import Styled from "./styled";

// Progress is time, so it fills linearly; re-keyed so each slide restarts it.
const ProgressTrack = ({ slides, activeIndex, isAutoplay }) => {
    return (
        <Styled.Track aria-hidden="true">
            {slides.map((slide, index) => {
                const isActive = index === activeIndex;
                const isFilled = index < activeIndex || (isActive && !isAutoplay);
                const transition = isActive && isAutoplay ? { duration: SLIDE_INTERVAL / 1000, ease: "linear" } : { duration: 0 };

                return (
                    <span key={slide.key}>
                        <motion.i
                            key={isActive ? `${activeIndex}-${isAutoplay}` : "idle"}
                            initial={{ scaleX: isFilled ? 1 : 0 }}
                            animate={{ scaleX: index <= activeIndex ? 1 : 0 }}
                            transition={transition}
                        />
                    </span>
                );
            })}
        </Styled.Track>
    );
};

export default ProgressTrack;
