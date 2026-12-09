import styled from "styled-components";

const Form = styled.form`
    display: grid;
    gap: 12px;
    max-width: 520px;
    width: 100%;
`;

const Row = styled.div`
    display: grid;
    gap: 8px;
    @media (min-width: 480px) {
        grid-template-columns: 1fr auto;
    }
`;

const Styled = {
    Form,
    Row,
};

export default Styled;
