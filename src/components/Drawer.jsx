import { X } from "@phosphor-icons/react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";

import { IconButton } from "../ui/Button";
import { EASE } from "../ui/motion";

import { Scrim, Panel, Head, Body } from "./Drawer.styled";

const Drawer = ({ open, onClose, title, side = "right", width = "440px", footer, children }) => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const panelRef = useRef(null);
    const closeRef = useRef(onClose);
    useEffect(() => {
        closeRef.current = onClose;
    });

    // Runs only on open/close: callers pass a new onClose on every render, and focus must not move on those.
    useEffect(() => {
        if (!open) return undefined;
        const previous = document.activeElement;
        const root = document.getElementById("root");
        root.inert = true;
        const onKey = (event) => event.key === "Escape" && closeRef.current();
        document.addEventListener("keydown", onKey);
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        requestAnimationFrame(() => panelRef.current?.focus());
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = overflow;
            root.inert = false;
            previous?.focus?.();
        };
    }, [open]);

    const offset = side === "left" ? "-100%" : "100%";

    return createPortal(
        <AnimatePresence>
            {open && (
                <>
                    <Scrim
                        key="scrim"
                        onClick={onClose}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                    />
                    <Panel
                        key="panel"
                        ref={panelRef}
                        tabIndex={-1}
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        $side={side}
                        $width={width}
                        initial={reduce ? { opacity: 0 } : { x: offset }}
                        animate={reduce ? { opacity: 1 } : { x: 0 }}
                        exit={reduce ? { opacity: 0 } : { x: offset }}
                        transition={{ duration: 0.6, ease: EASE }}
                    >
                        <Head>
                            <h2>{title}</h2>
                            <IconButton onClick={onClose} aria-label={t("nav.close")}>
                                <X size={20} />
                            </IconButton>
                        </Head>
                        <Body>{children}</Body>
                        {footer}
                    </Panel>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
};

export { Drawer };
