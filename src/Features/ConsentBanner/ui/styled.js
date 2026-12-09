import styled from "styled-components";

const Box = styled.section`
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: 12px;
    z-index: ${({ theme }) => theme.z.toast};
    max-width: 560px;
    display: grid;
    gap: 16px;
    padding: 20px;
    background: ${({ theme }) => theme.color.elevated};
    color: ${({ theme }) => theme.color.text};
    border: 1px solid ${({ theme }) => theme.color.line};
    box-shadow: ${({ theme }) => theme.shadow};
    font-size: 0.875rem;
    p {
        color: ${({ theme }) => theme.color.muted};
    }
    a {
        text-decoration: underline;
        text-underline-offset: 3px;
    }
    div {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }
`;

const Styled = {
    Box,
};

export default Styled;
