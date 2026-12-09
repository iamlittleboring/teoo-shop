import styled from "styled-components";

import { Hint } from "@shared/styles/form";

const Label = styled.label`
    position: relative;
    display: grid;
    grid-template-columns: 20px 1fr auto;
    gap: 14px;
    align-items: start;
    padding: 18px;
    cursor: pointer;
    input {
        position: absolute;
        opacity: 0;
    }
    span[data-dot] {
        width: 20px;
        height: 20px;
        margin-top: 1px;
        border-radius: 999px;
        border: 1px solid ${({ theme, $checked }) => ($checked ? theme.color.text : theme.color.lineStrong)};
        box-shadow: inset 0 0 0 ${({ $checked }) => ($checked ? "5px" : "0")} ${({ theme }) => theme.color.elevated};
        background: ${({ theme, $checked }) => ($checked ? theme.color.text : "transparent")};
        transition: box-shadow 0.25s, background-color 0.25s;
    }
    input:focus-visible ~ span[data-dot] {
        outline: 2px solid ${({ theme }) => theme.color.accent};
        outline-offset: 2px;
    }
`;

const Box = styled.div`
    border: 1px solid ${({ theme, $checked }) => ($checked ? theme.color.text : theme.color.line)};
    background: ${({ theme, $checked }) => ($checked ? theme.color.elevated : "transparent")};
    transition: border-color 0.25s, background-color 0.25s;
    &:hover {
        border-color: ${({ theme, $checked }) => ($checked ? theme.color.text : theme.color.lineStrong)};
    }
    > div {
        padding: 0 18px 18px 52px;
        @media (max-width: 639px) {
            padding-left: 18px;
        }
    }
`;

const Title = styled.span`
    display: block;
    font-weight: 540;
`;

const Detail = styled(Hint)`
    display: block;
    margin-top: 4px;
`;

const Aside = styled.span`
    font-weight: 540;
    white-space: nowrap;
`;

const Styled = {
    Label,
    Box,
    Title,
    Detail,
    Aside,
};

export default Styled;
