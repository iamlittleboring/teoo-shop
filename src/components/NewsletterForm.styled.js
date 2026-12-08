import styled from "styled-components";

export const Form = styled.form`
    display: grid;
    gap: 12px;
    max-width: 520px;
    width: 100%;
`;

export const Row = styled.div`
    display: grid;
    gap: 8px;
    @media (min-width: 480px) {
        grid-template-columns: 1fr auto;
    }
`;
