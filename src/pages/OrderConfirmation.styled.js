import styled from "styled-components";
import { motion } from "motion/react";
import { Container, Display } from "../ui/layout";

export const Wrap = styled(Container)`
    display: grid;
    gap: 48px;
    padding-top: 56px;
    max-width: 880px;
`;

export const Mark = styled(motion.div)`
    width: 64px;
    height: 64px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    background: ${({ theme }) => theme.color.accent};
    color: ${({ theme }) => theme.color.accentText};
`;

export const Items = styled.ul`
    list-style: none;
    margin: 0;
    padding: 0;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    li {
        display: grid;
        grid-template-columns: 64px 1fr auto;
        gap: 16px;
        align-items: center;
        padding: 16px 0;
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
    img,
    span[data-ph] {
        width: 64px;
        aspect-ratio: 4 / 5;
        object-fit: cover;
        background: ${({ theme }) => theme.color.photo};
    }
`;

export const ConfirmTitle = styled(Display)`
    font-size: clamp(2.4rem, 5.5vw, 4.4rem);
`;

export const TotalRow = styled.div`
    display: flex;
    justify-content: space-between;
    padding-top: 16px;
    font-weight: 600;
    font-size: 1.125rem;
`;

export const ConfirmActions = styled.div`
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
`;
