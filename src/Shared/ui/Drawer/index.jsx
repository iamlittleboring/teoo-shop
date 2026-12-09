import { X } from "@phosphor-icons/react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";

import { EASE } from "@shared/config/motion";
import { IconButton } from "@shared/ui/Button";

import Styled from "./styled";

const Drawer = ({ open, onClose, title, side = "right", width = "440px", footer, children }) => {
    const { t } = useTranslation();
    const shouldReduceMotion = useReducedMotion();
    const panelRef = useRef(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    });

    // Runs only on open/close: callers pass a new onClose on every render, and focus must not move on those.
    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const previousFocus = document.activeElement;
        const root = document.getElementById("root");
        const previousOverflow = document.body.style.overflow;

        const handleOnKeyDown = (event) => {
            if (event.key === "Escape") {
                onCloseRef.current();
            }
        };

        root.inert = true;
        document.addEventListener("keydown", handleOnKeyDown);
        document.body.style.overflow = "hidden";
        requestAnimationFrame(() => panelRef.current?.focus());

        return () => {
            document.removeEventListener("keydown", handleOnKeyDown);
            document.body.style.overflow = previousOverflow;
            root.inert = false;
            previousFocus?.focus?.();
        };
    }, [open]);

    const offset = side === "left" ? "-100%" : "100%";
    const hidden = shouldReduceMotion ? { opacity: 0 } : { x: offset };
    const shown = shouldReduceMotion ? { opacity: 1 } : { x: 0 };

    return createPortal(
        <AnimatePresence>
            {open && (
                <>
                    <Styled.Scrim
                        key="scrim"
                        onClick={onClose}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                    />
                    <Styled.Panel
                        key="panel"
                        ref={panelRef}
                        tabIndex={-1}
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        $side={side}
                        $width={width}
                        initial={hidden}
                        animate={shown}
                        exit={hidden}
                        transition={{ duration: 0.6, ease: EASE }}
                    >
                        <Styled.Head>
                            <h2>{title}</h2>
                            <IconButton onClick={onClose} aria-label={t("nav.close")}>
                                <X size={20} />
                            </IconButton>
                        </Styled.Head>
                        <Styled.Body>{children}</Styled.Body>
                        {footer}
                    </Styled.Panel>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default Drawer;
