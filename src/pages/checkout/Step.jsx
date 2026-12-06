import { Check } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { Button } from "../../ui/Button";
import { Small } from "../../ui/layout";
import { EASE } from "../../ui/motion";

const StepBox = styled.section`
    border-top: 1px solid ${({ theme, $active }) => ($active ? theme.color.text : theme.color.line)};
    transition: border-color 0.4s;
    &:last-child {
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
`;

const StepHead = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 22px 0;
    h2 {
        flex: 1;
        font-size: 1.25rem;
        font-weight: 600;
        letter-spacing: -0.025em;
        color: ${({ theme, $muted }) => ($muted ? theme.color.muted : theme.color.text)};
    }
`;

const Num = styled.span`
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    font-size: 0.8125rem;
    font-weight: 600;
    border: 1px solid ${({ theme, $state }) => ($state === "todo" ? theme.color.line : theme.color.text)};
    background: ${({ theme, $state }) => ($state === "done" ? theme.color.inverse : "transparent")};
    color: ${({ theme, $state }) => ($state === "done" ? theme.color.inverseText : "inherit")};
`;

const StepBody = styled(motion.div)`
    overflow: hidden;
    > div {
        padding: 4px 0 32px;
    }
`;

// One accordion step of the checkout: done steps show a summary and an edit button, only the active one is open.
const Step = ({ index, current, title, summary, onEdit, children }) => {
    const { t } = useTranslation();
    const state = index < current ? "done" : index === current ? "active" : "todo";
    return (
        <StepBox $active={state === "active"} aria-current={state === "active" ? "step" : undefined}>
            <StepHead $muted={state === "todo"}>
                <Num $state={state}>{state === "done" ? <Check size={14} weight="bold" /> : index + 1}</Num>
                <h2>{title}</h2>
                {state === "done" && onEdit && (
                    <Button $variant="ghost" $size="s" onClick={onEdit}>
                        {t("checkout.edit")}
                    </Button>
                )}
            </StepHead>
            {state === "done" && summary && <Small as="div" style={{ display: "block", padding: "0 0 22px 42px" }}>{summary}</Small>}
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
