import styled from "styled-components";
import { motion } from "motion/react";
import { Small } from "../../ui/layout";

export const StepBox = styled.section`
    border-top: 1px solid ${({ theme, $active }) => ($active ? theme.color.text : theme.color.line)};
    transition: border-color 0.4s;
    &:last-child {
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
`;

export const StepHead = styled.div`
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

export const Num = styled.span`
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

export const StepBody = styled(motion.div)`
    overflow: hidden;
    > div {
        padding: 4px 0 32px;
    }
`;

export const Recap = styled(Small)`
    display: block;
    padding: 0 0 22px 42px;
`;
