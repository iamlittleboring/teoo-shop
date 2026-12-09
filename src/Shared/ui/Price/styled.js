import styled from "styled-components";

const Box = styled.span`
    position: relative;
    display: inline-flex;
    gap: 10px;
    align-items: baseline;
    font-variant-numeric: tabular-nums;
    s {
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.875em;
    }
    ins {
        text-decoration: none;
        color: ${({ $sale, theme }) => ($sale ? theme.color.accent : "inherit")};
    }
`;

const Styled = {
    Box,
};

export default Styled;
