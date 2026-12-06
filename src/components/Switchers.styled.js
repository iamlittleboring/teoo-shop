import styled from "styled-components";
import { motion } from "motion/react";

export const Group = styled.div`
    position: relative;
    display: inline-flex;
    padding: 3px;
    border: 1px solid ${({ theme }) => theme.color.line};
    border-radius: 999px;
`;

export const Opt = styled.button`
    position: relative;
    z-index: 1;
    display: inline-grid;
    place-items: center;
    min-width: 34px;
    height: 30px;
    padding: 0 8px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: ${({ theme, $active }) => ($active ? theme.color.inverseText : theme.color.muted)};
    transition: color 0.3s;
    &:hover {
        color: ${({ theme, $active }) => ($active ? theme.color.inverseText : theme.color.text)};
    }
`;

export const Pill = styled(motion.span)`
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: 999px;
    background: ${({ theme }) => theme.color.inverse};
`;
