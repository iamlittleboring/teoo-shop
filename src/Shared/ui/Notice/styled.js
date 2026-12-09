import styled from "styled-components";

// Theme colour of the left border for each tone; any other tone uses the accent.
const TONE_COLOR = {
    error: "danger",
    success: "success",
};

const Box = styled.div`
    padding: 14px 16px;
    border-left: 2px solid
        ${({ theme, $tone }) => theme.color[TONE_COLOR[$tone] || "accent"]};
    background: ${({ theme }) => theme.color.surface};
    font-size: 0.9375rem;
    color: ${({ theme }) => theme.color.text};
`;

const Styled = {
    Box,
};

export default Styled;
