import styled from "styled-components";

const Box = styled.div`
    display: grid;
    gap: 16px;
    justify-items: start;
    padding: 56px 0;
    h2 {
        font-size: 1.5rem;
        letter-spacing: -0.03em;
        font-weight: 600;
    }
    p {
        color: ${({ theme }) => theme.color.muted};
        max-width: 48ch;
    }
`;

const Styled = {
    Box,
};

export default Styled;
