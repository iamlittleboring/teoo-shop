import { Check } from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { EASE } from "@shared/config/motion";
import { Button } from "@shared/ui/Button";

import Styled from "./styled";

const getStepState = (index, current) => {
    if (index < current) {
        return "done";
    }

    if (index === current) {
        return "active";
    }

    return "todo";
};

// One accordion step of the checkout: done steps show a summary and an edit button, only the active one is open.
const Step = ({ index, current, title, summary, onEdit, children }) => {
    const { t } = useTranslation();
    const state = getStepState(index, current);
    const isActive = state === "active";
    const isDone = state === "done";

    // Opening a step moves the keyboard and the screen reader to it; the first one opens with the page.
    const headRef = useRef(null);
    const wasActiveRef = useRef(isActive);

    useEffect(() => {
        if (isActive && !wasActiveRef.current) {
            headRef.current.focus();
        }

        wasActiveRef.current = isActive;
    }, [isActive]);

    return (
        <Styled.StepBox $active={isActive} aria-current={isActive ? "step" : undefined}>
            <Styled.StepHead $muted={state === "todo"}>
                <Styled.Num $state={state}>{isDone ? <Check size={14} weight="bold" /> : index + 1}</Styled.Num>
                <h2 ref={headRef} tabIndex={-1}>
                    {title}
                </h2>
                {isDone && onEdit && (
                    <Button $variant="ghost" $size="s" onClick={onEdit}>
                        {t("checkout.edit")}
                    </Button>
                )}
            </Styled.StepHead>
            {isDone && summary && <Styled.StepSummary as="div">{summary}</Styled.StepSummary>}
            <AnimatePresence initial={false}>
                {isActive && (
                    <Styled.StepBody
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                    >
                        <div>{children}</div>
                    </Styled.StepBody>
                )}
            </AnimatePresence>
        </Styled.StepBox>
    );
};

export default Step;
