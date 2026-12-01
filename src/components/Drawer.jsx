import { X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { IconButton } from "../ui/Button";
import { EASE } from "../ui/motion";

const Scrim = styled(motion.div)`
    position: fixed;
    inset: 0;
    z-index: ${({ theme }) => theme.z.drawer};
    background: ${({ theme }) => theme.color.scrim};
`;

const Panel = styled(motion.aside)`
    position: fixed;
    top: 0;
    bottom: 0;
    ${({ $side }) => ($side === "left" ? "left: 0;" : "right: 0;")}
    z-index: ${({ theme }) => theme.z.drawer + 1};
    width: min(${({ $width }) => $width}, 100vw);
    display: flex;
    flex-direction: column;
    background: ${({ theme }) => theme.color.bg};
    box-shadow: ${({ theme }) => theme.shadow};
`;

const Head = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: ${({ theme }) => theme.layout.header};
    padding: 0 20px 0 24px;
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    h2 {
        font-size: 1.125rem;
        font-weight: 600;
        letter-spacing: -0.02em;
    }
`;

const Body = styled.div`
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
`;

const Drawer = ({ open, onClose, title, side = "right", width = "440px", footer, children }) => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const panelRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const previous = document.activeElement;
        const onKey = (event) => event.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        requestAnimationFrame(() => panelRef.current?.focus());
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = overflow;
            previous?.focus?.();
        };
    }, [open, onClose]);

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
