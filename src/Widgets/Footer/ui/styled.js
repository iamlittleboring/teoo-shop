import styled from "styled-components";
import { Container } from "@shared/styles";

const Box = styled.footer`
    margin-top: 96px;
    border-top: 1px solid ${({ theme }) => theme.color.line};
`;

const Subscribe = styled(Container)`
    display: grid;
    gap: 24px;
    padding-top: 56px;
    @media (min-width: 768px) {
        grid-template-columns: 1fr 1fr;
        align-items: center;
    }
    p {
        color: ${({ theme }) => theme.color.muted};
        margin-top: 8px;
    }
`;

const Top = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 56px;
    padding-bottom: 40px;
    @media (min-width: 768px) {
        grid-template-columns: 2fr 1fr 1fr;
    }
    p {
        color: ${({ theme }) => theme.color.muted};
        max-width: 32ch;
        margin-top: 12px;
    }
    h3 {
        font-size: 0.875rem;
        font-weight: 560;
        margin-bottom: 14px;
    }
    ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 10px;
    }
    li a,
    li button {
        padding: 0;
        border: 0;
        background: none;
        font: inherit;
        cursor: pointer;
        color: ${({ theme }) => theme.color.muted};
        transition: color 0.3s;
        &:hover {
            color: ${({ theme }) => theme.color.text};
        }
    }
`;

const Mark = styled.div`
    font-size: clamp(5rem, 20vw, 16rem);
    font-weight: 700;
    letter-spacing: -0.08em;
    line-height: 0.75;
    color: ${({ theme }) => theme.color.surface};
    user-select: none;
    overflow: hidden;
    padding-top: 0.05em;
`;

const Bottom = styled(Container)`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 20px;
    padding-bottom: 24px;
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
    a {
        display: inline-flex;
        gap: 8px;
        align-items: center;
    }
`;

const Wordmark = styled.strong`
    font-size: 1.5rem;
    letter-spacing: -0.07em;
`;

const Powered = styled(Container)`
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    padding-bottom: 24px;
    font-size: 0.75rem;
    color: ${({ theme }) => theme.color.muted};
    svg {
        width: 18px;
        height: 18px;
        fill: currentColor;
    }
`;

const Styled = {
    Box,
    Subscribe,
    Top,
    Mark,
    Bottom,
    Wordmark,
    Powered,
};

export default Styled;
