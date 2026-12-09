import { EASE } from "@shared/config/motion";

export const SLIDE_INTERVAL = 9000;

// A pan longer than this (and more sideways than vertical) changes the slide.
export const SWIPE_DISTANCE = 60;

/* Product shots float behind the copy, tilted along a diagonal. Built for cut-out PNGs:
   no backdrop, just a soft shadow, so the slide colour shows through. */
export const SLOT_ROTATION = [-16, -26, -34];

// The third photo is shown from 1024px (see styled.js), so smaller screens don't download it.
export const PIECES_COUNT = window.matchMedia("(min-width: 1024px)").matches ? 3 : 2;

export const SLIDE_MOTION = {
    enter: (direction) => ({ opacity: 0, x: direction * 60 }),
    center: { opacity: 1, x: 0 },
    exit: (direction) => ({ opacity: 0, x: direction * -60 }),
};

export const PIECE_MOTION = {
    enter: ({ direction, rotation }) => ({
        opacity: 0,
        x: direction * 120,
        y: 40,
        rotate: rotation + direction * 14,
        scale: 0.9,
    }),
    center: ({ rotation, slot }) => ({
        opacity: 1,
        x: 0,
        y: 0,
        rotate: rotation,
        scale: 1,
        transition: { duration: 1.1, delay: 0.1 + slot * 0.09, ease: EASE },
    }),
    exit: ({ direction }) => ({
        opacity: 0,
        x: direction * -80,
        scale: 0.94,
        transition: { duration: 0.5, ease: EASE },
    }),
};
