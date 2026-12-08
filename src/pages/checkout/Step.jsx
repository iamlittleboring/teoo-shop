import { Check } from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../ui/Button";
import { EASE } from "../../ui/motion";

import { StepBox, StepHead, Num, StepBody, Recap } from "./Step.styled";

// One accordion step of the checkout: done steps show a summary and an edit button, only the active one is open.
const Step = ({ index, current, title, summary, onEdit, children }) => {
    const { t } = useTranslation();
    const state = index < current ? "done" : index === current ? "active" : "todo";
    // Opening a step moves the keyboard and the screen reader to it; the first one opens with the page.
    const headRef = useRef(null);
    const wasActive = useRef(state === "active");
    useEffect(() => {
        if (state === "active" && !wasActive.current) headRef.current.focus();
        wasActive.current = state === "active";
    }, [state]);
    return (
        <StepBox $active={state === "active"} aria-current={state === "active" ? "step" : undefined}>
            <StepHead $muted={state === "todo"}>
                <Num $state={state}>{state === "done" ? <Check size={14} weight="bold" /> : index + 1}</Num>
                <h2 ref={headRef} tabIndex={-1}>
                    {title}
                </h2>
                {state === "done" && onEdit && (
                    <Button $variant="ghost" $size="s" onClick={onEdit}>
                        {t("checkout.edit")}
                    </Button>
                )}
            </StepHead>
            {state === "done" && summary && <Recap as="div">{summary}</Recap>}
            <AnimatePresence initial={false}>
                {state === "active" && (
                    <StepBody initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                        <div>{children}</div>
                    </StepBody>
                )}
            </AnimatePresence>
        </StepBox>
    );
};

export { Step };
