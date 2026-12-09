import { ArrowLeft, ArrowRight, Pause, Play } from "@phosphor-icons/react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { EASE } from "@shared/config/motion";

import { PIECE_MOTION, PIECES_COUNT, SLIDE_INTERVAL, SLIDE_MOTION, SLOT_ROTATION, SWIPE_DISTANCE } from "../config";
import { pad } from "../lib/pad";
import ProgressTrack from "./progress-track";
import Slide from "./slide";
import Styled from "./styled";

/* Full-screen presale slider. Each slide repaints the whole screen (palette, copy, photo). */
const HomeHero = ({ slides, onExpire }) => {
    const { t } = useTranslation();
    const shouldReduceMotion = useReducedMotion();
    const [[position, direction], setPosition] = useState([0, 1]);
    const [isPaused, setIsPaused] = useState(false);
    const [isStopped, setIsStopped] = useState(false);
    const count = slides.length;
    const activeIndex = position % count;
    const slide = slides[activeIndex];
    const isAutoplay = !shouldReduceMotion && !isPaused && !isStopped && count > 1;
    const isPresale = Boolean(slide.presale);

    const goTo = useCallback(
        (step) => {
            setPosition(([current]) => [(current + step + count) % count, step]);
        },
        [count]
    );

    useEffect(() => {
        if (!isAutoplay) {
            return undefined;
        }

        const timer = setTimeout(() => goTo(1), SLIDE_INTERVAL);

        return () => {
            clearTimeout(timer);
        };
    }, [activeIndex, isAutoplay, goTo]);

    const handleOnPanEnd = (_, info) => {
        const { x, y } = info.offset;
        const isSwipe = Math.abs(x) > SWIPE_DISTANCE && Math.abs(x) > Math.abs(y);

        if (isSwipe) {
            goTo(x < 0 ? 1 : -1);
        }
    };

    const handleOnStopToggle = () => {
        setIsStopped((stopped) => !stopped);
    };

    const eyebrow = isPresale ? `${t("commerce.presale")} · ${pad(activeIndex + 1)}` : t("home.heroEyebrow");

    return (
        <Styled.Stage
            aria-roledescription="carousel"
            aria-label={t("home.heroEyebrow")}
            style={{ "--ink": slide.look.ink, "--bg": slide.look.bg }}
            initial={false}
            animate={{ backgroundColor: slide.look.bg }}
            transition={{ duration: 0.9, ease: EASE }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
        >
            <Styled.Decor aria-hidden="true">
                <AnimatePresence initial={false}>
                    {slide.images.slice(0, PIECES_COUNT).map((src, slot) => (
                        <Styled.Piece
                            key={`${slide.key}-${slot}`}
                            data-slot={slot}
                            custom={{ direction, rotation: SLOT_ROTATION[slot], slot }}
                            variants={shouldReduceMotion ? undefined : PIECE_MOTION}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            style={shouldReduceMotion ? { rotate: SLOT_ROTATION[slot] } : undefined}
                        >
                            <img
                                src={src}
                                alt=""
                                fetchPriority={activeIndex === 0 && slot === 0 ? "high" : undefined}
                            />
                        </Styled.Piece>
                    ))}
                </AnimatePresence>
            </Styled.Decor>
            <Styled.StageInner>
                <Styled.Bar>
                    <Styled.Eyebrow data-live={isPresale || undefined}>{eyebrow}</Styled.Eyebrow>
                    <span>{slide.label}</span>
                </Styled.Bar>

                <Styled.Main onPanEnd={handleOnPanEnd}>
                    <AnimatePresence mode="wait" custom={direction} initial={false}>
                        <Styled.Copy
                            key={slide.key}
                            custom={direction}
                            variants={shouldReduceMotion ? undefined : SLIDE_MOTION}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.55, ease: EASE }}
                            aria-live={isAutoplay ? "off" : "polite"}
                        >
                            <Slide slide={slide} index={activeIndex} onExpire={onExpire} />
                        </Styled.Copy>
                    </AnimatePresence>
                </Styled.Main>

                <Styled.Foot>
                    {count > 1 ? (
                        <ProgressTrack slides={slides} activeIndex={activeIndex} isAutoplay={isAutoplay} />
                    ) : (
                        <span />
                    )}
                    {count > 1 && (
                        <Styled.Nav>
                            <span>
                                <b>{pad(activeIndex + 1)}</b> / {pad(count)}
                            </span>
                            {!shouldReduceMotion && (
                                <Styled.Arrow aria-label={t(isStopped ? "home.play" : "home.pause")} onClick={handleOnStopToggle}>
                                    {isStopped ? <Play size={18} weight="fill" /> : <Pause size={18} weight="fill" />}
                                </Styled.Arrow>
                            )}
                            <Styled.Arrow aria-label={t("home.prev")} onClick={() => goTo(-1)}>
                                <ArrowLeft size={20} />
                            </Styled.Arrow>
                            <Styled.Arrow aria-label={t("home.next")} onClick={() => goTo(1)}>
                                <ArrowRight size={20} />
                            </Styled.Arrow>
                        </Styled.Nav>
                    )}
                </Styled.Foot>
            </Styled.StageInner>
        </Styled.Stage>
    );
};

export default HomeHero;
