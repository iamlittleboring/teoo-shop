import styled from "styled-components";
import { motion } from "motion/react";
import { Container, Display } from "../ui/layout";
import { Notice } from "../ui/feedback";

export const AuthWrap = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 48px;
    @media (min-width: 1024px) {
        grid-template-columns: 1fr 1fr;
        gap: 96px;
        align-items: start;
    }
`;

export const Card = styled(motion.div)`
    display: grid;
    gap: 20px;
    max-width: 480px;
    width: 100%;
`;

export const Tabs = styled.div`
    display: flex;
    gap: 4px;
    overflow-x: auto;
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    margin: 32px 0 40px;
    scrollbar-width: none;
    button {
        position: relative;
        flex: none;
        padding: 14px 14px;
        border: 0;
        background: none;
        font-weight: 520;
        color: ${({ theme }) => theme.color.muted};
        &[aria-selected="true"] {
            color: ${({ theme }) => theme.color.text};
        }
    }
    span[data-bar] {
        position: absolute;
        left: 0;
        right: 0;
        bottom: -1px;
        height: 2px;
        background: ${({ theme }) => theme.color.text};
    }
`;

export const Shell = styled(Container)`
    padding-top: 48px;
`;

export const FlowNotice = styled(Notice)`
    margin-bottom: 24px;
`;

export const AccountTitle = styled(Display)`
    font-size: clamp(2.2rem, 5vw, 4rem);
`;

export const ViewTitle = styled(Display)`
    font-size: clamp(2.6rem, 6vw, 5rem);
`;
