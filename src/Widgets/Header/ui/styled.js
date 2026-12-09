import styled from "styled-components";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Container } from "@shared/styles";

const Box = styled.header`
    position: sticky;
    top: 0;
    z-index: ${({ theme }) => theme.z.header};
    background: color-mix(in srgb, ${({ theme }) => theme.color.bg} 86%, transparent);
    backdrop-filter: blur(14px) saturate(140%);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
    border-bottom: 1px solid ${({ theme, $scrolled }) => ($scrolled ? theme.color.line : "transparent")};
    transition: border-color 0.4s;
`;

const Inner = styled(Container)`
    height: ${({ theme }) => theme.layout.header};
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 16px;
`;

const Logo = styled(Link)`
    justify-self: center;
    font-size: 1.625rem;
    font-weight: 700;
    letter-spacing: -0.07em;
    line-height: 1;
    @media (min-width: 1024px) {
        justify-self: start;
        grid-column: 1;
        grid-row: 1;
    }
`;

const Nav = styled.nav`
    display: none;
    @media (min-width: 1024px) {
        display: flex;
        gap: 28px;
        grid-column: 2;
        grid-row: 1;
    }
    a {
        position: relative;
        font-size: 0.9375rem;
        font-weight: 500;
        color: ${({ theme }) => theme.color.muted};
        transition: color 0.3s;
        &:hover,
        &.active {
            color: ${({ theme }) => theme.color.text};
        }
    }
`;

const Actions = styled.div`
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    grid-column: 3;
    grid-row: 1;
`;

const Left = styled.div`
    display: flex;
    grid-column: 1;
    grid-row: 1;
    @media (min-width: 1024px) {
        display: none;
    }
`;

const DesktopOnly = styled.div`
    display: none;
    @media (min-width: 1024px) {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-right: 8px;
    }
`;

const Count = styled(motion.span)`
    position: absolute;
    top: 3px;
    right: 1px;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    font-size: 0.6875rem;
    font-weight: 650;
    background: ${({ theme }) => theme.color.accent};
    color: ${({ theme }) => theme.color.accentText};
`;

const SearchPanel = styled(motion.div)`
    overflow: hidden;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    form {
        display: flex;
        align-items: center;
        gap: 12px;
        height: 88px;
    }
    input {
        flex: 1;
        min-width: 0;
        border: 0;
        background: transparent;
        font-size: clamp(1.25rem, 3vw, 2rem);
        font-weight: 500;
        letter-spacing: -0.03em;
        &::placeholder {
            color: ${({ theme }) => theme.color.muted};
        }
        &:focus {
            outline: none;
        }
    }
    form:focus-within {
        box-shadow: inset 0 -2px ${({ theme }) => theme.color.accent};
    }
`;

const MenuList = styled.nav`
    display: grid;
    padding: 12px 24px;
    a {
        padding: 14px 0;
        font-size: 1.75rem;
        font-weight: 600;
        letter-spacing: -0.04em;
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
`;

const MenuFoot = styled.div`
    display: grid;
    gap: 16px;
    padding: 24px;
    span {
        display: block;
        font-size: 0.8125rem;
        color: ${({ theme }) => theme.color.muted};
        margin-bottom: 8px;
    }
`;

const DesktopInline = styled(DesktopOnly)`
    margin: 0;
`;

const Styled = {
    Box,
    Inner,
    Logo,
    Nav,
    Actions,
    Left,
    DesktopOnly,
    Count,
    SearchPanel,
    MenuList,
    MenuFoot,
    DesktopInline,
};

export default Styled;
