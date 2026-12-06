import styled from "styled-components";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Container, Heading } from "../ui/layout";

export const Layout = styled(Container)`
    display: grid;
    gap: 32px;
    padding-top: 24px;
    @media (min-width: 1024px) {
        grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
        gap: 64px;
        align-items: start;
    }
`;

export const Gallery = styled.div`
    display: grid;
    gap: 8px;
    @media (max-width: 1023px) {
        grid-auto-flow: column;
        grid-auto-columns: 86%;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scrollbar-width: none;
        margin: 0 calc(-1 * ${({ theme }) => theme.layout.gutter});
        padding: 0 ${({ theme }) => theme.layout.gutter};
        > * {
            scroll-snap-align: center;
        }
    }
    @media (min-width: 1024px) {
        grid-template-columns: 1fr 1fr;
        > :first-child {
            grid-column: span 2;
        }
    }
`;

export const Shot = styled(motion.div)`
    aspect-ratio: 4 / 5;
    overflow: hidden;
    background: ${({ theme }) => theme.color.photo};
    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`;

export const Panel = styled.div`
    display: grid;
    gap: 28px;
    @media (min-width: 1024px) {
        position: sticky;
        top: calc(${({ theme }) => theme.layout.header} + 24px);
    }
    h1 {
        font-size: clamp(2rem, 3.4vw, 2.75rem);
        line-height: 1.02;
        letter-spacing: -0.04em;
        font-weight: 600;
    }
`;

export const Crumbs = styled.nav`
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
    a:hover {
        color: ${({ theme }) => theme.color.text};
    }
`;

export const OptionGroup = styled.fieldset`
    border: 0;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 10px;
    legend {
        font-size: 0.875rem;
        font-weight: 520;
        margin-bottom: 10px;
        span {
            color: ${({ theme }) => theme.color.muted};
            font-weight: 400;
        }
    }
`;

export const Values = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

export const Value = styled.button`
    min-width: 52px;
    height: 44px;
    padding: 0 16px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.color.text : theme.color.line)};
    background: ${({ theme, $active }) => ($active ? theme.color.inverse : "transparent")};
    color: ${({ theme, $active }) => ($active ? theme.color.inverseText : theme.color.text)};
    font-size: 0.875rem;
    font-weight: 520;
    text-decoration: ${({ $muted }) => ($muted ? "line-through" : "none")};
    opacity: ${({ $muted }) => ($muted ? 0.5 : 1)};
    transition: background-color 0.25s, color 0.25s, border-color 0.25s;
    &:hover {
        border-color: ${({ theme }) => theme.color.text};
    }
`;

export const Qty = styled.div`
    display: inline-flex;
    align-items: center;
    height: 52px;
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    button {
        width: 44px;
        height: 100%;
        border: 0;
        background: transparent;
        display: grid;
        place-items: center;
    }
    span {
        min-width: 28px;
        text-align: center;
        font-variant-numeric: tabular-nums;
    }
`;

export const Buy = styled.div`
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 10px;
`;

export const Details = styled.div`
    border-top: 1px solid ${({ theme }) => theme.color.line};
    details {
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
    summary {
        display: flex;
        justify-content: space-between;
        padding: 18px 0;
        cursor: pointer;
        font-weight: 520;
        list-style: none;
        &::-webkit-details-marker {
            display: none;
        }
        &::after {
            content: "+";
            transition: transform 0.3s;
        }
    }
    details[open] summary::after {
        transform: rotate(45deg);
    }
    p {
        padding-bottom: 20px;
        color: ${({ theme }) => theme.color.muted};
        white-space: pre-line;
    }
    div[data-table] {
        overflow-x: auto;
        padding-bottom: 20px;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.875rem;
        font-variant-numeric: tabular-nums;
    }
    th,
    td {
        padding: 8px 12px 8px 0;
        text-align: left;
        white-space: nowrap;
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
    th {
        font-weight: 560;
    }
    td {
        color: ${({ theme }) => theme.color.muted};
    }
`;

export const PriceLine = styled.div`
    font-size: 1.25rem;
`;

export const AddLabel = styled(motion.span)`
    display: inline-flex;
    gap: 8px;
    align-items: center;
`;

export const ReturnsLink = styled(Link)`
    text-decoration: underline;
`;

export const RelatedHeading = styled(Heading)`
    margin-bottom: 32px;
`;
