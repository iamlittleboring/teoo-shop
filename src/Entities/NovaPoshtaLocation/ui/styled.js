import styled from "styled-components";

const Combo = styled.div`
    p:not(:empty) {
        margin-top: 6px;
    }
`;

const Options = styled.ul`
    max-height: 260px;
    overflow-y: auto;
    margin: 4px 0 0;
    padding: 4px 0;
    list-style: none;
    background: ${({ theme }) => theme.color.elevated};
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    box-shadow: ${({ theme }) => theme.shadow};
    li > button {
        width: 100%;
        text-align: left;
        padding: 10px 16px;
        border: 0;
        background: transparent;
        &:hover,
        &:focus-visible {
            background: ${({ theme }) => theme.color.surface};
            outline-offset: -2px;
        }
    }
`;

const Styled = {
    Combo,
    Options,
};

export default Styled;
