import styled from "styled-components";

const Box = styled.div`
    position: relative;
    input {
        padding-right: 52px;
    }
    button {
        position: absolute;
        right: 6px;
        top: 50%;
        transform: translateY(-50%);
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border: 0;
        background: transparent;
        color: ${({ theme }) => theme.color.muted};
    }
`;

const Styled = {
    Box,
};

export default Styled;
