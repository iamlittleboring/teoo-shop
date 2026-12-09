import styled from "styled-components";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

const List = styled.ul`
    list-style: none;
    margin: 0;
    padding: 8px 24px;
`;

const Item = styled(motion.li)`
    display: grid;
    grid-template-columns: 88px 1fr;
    gap: 16px;
    padding: 18px 0;
    & + & {
        border-top: 1px solid ${({ theme }) => theme.color.line};
    }
`;

const Thumb = styled(Link)`
    aspect-ratio: 4 / 5;
    background: ${({ theme }) => theme.color.photo};
    overflow: hidden;
    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`;

const Meta = styled.div`
    display: grid;
    gap: 6px;
    align-content: start;
    font-size: 0.9375rem;
    strong {
        font-weight: 540;
    }
    small {
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.8125rem;
    }
`;

const Controls = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 6px;
`;

const Stepper = styled.div`
    display: inline-flex;
    align-items: center;
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    span {
        min-width: 32px;
        text-align: center;
        font-variant-numeric: tabular-nums;
    }
    button {
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        border: 0;
        background: transparent;
        &[aria-disabled="true"] {
            opacity: 0.4;
        }
    }
`;

const Foot = styled.div`
    display: grid;
    gap: 14px;
    padding: 20px 24px 24px;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    p {
        font-size: 0.8125rem;
        color: ${({ theme }) => theme.color.muted};
    }
`;

const Total = styled.div`
    display: flex;
    justify-content: space-between;
    font-size: 1.0625rem;
    font-weight: 560;
`;

const NoticeWrap = styled.div`
    padding: 0 24px;
`;

const Styled = {
    List,
    Item,
    Thumb,
    Meta,
    Controls,
    Stepper,
    Foot,
    Total,
    NoticeWrap,
};

export default Styled;
