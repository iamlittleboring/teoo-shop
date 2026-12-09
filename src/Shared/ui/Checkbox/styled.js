import styled from "styled-components";

const Box = styled.label`
    display: inline-flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    font-size: 0.9375rem;
    input {
        position: absolute;
        opacity: 0;
        pointer-events: none;
    }
    span[data-box] {
        width: 20px;
        height: 20px;
        flex: none;
        display: grid;
        place-items: center;
        border: 1px solid ${({ theme }) => theme.color.lineStrong};
        background: ${({ theme }) => theme.color.elevated};
        color: transparent;
        transition: background-color 0.2s, border-color 0.2s, color 0.2s;
    }
    input:checked + span[data-box] {
        background: ${({ theme }) => theme.color.inverse};
        border-color: ${({ theme }) => theme.color.inverse};
        color: ${({ theme }) => theme.color.inverseText};
    }
    input:focus-visible + span[data-box] {
        outline: 2px solid ${({ theme }) => theme.color.accent};
        outline-offset: 2px;
    }
    input:disabled ~ * {
        opacity: 0.5;
    }
`;

const Styled = {
    Box,
};

export default Styled;
