import styled from "styled-components";

const Box = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px 12px;
    @media (min-width: 1024px) {
        grid-template-columns: repeat(${({ $cols = 4 }) => $cols}, minmax(0, 1fr));
        gap: 56px 20px;
    }
`;

const SkeletonCard = styled.div`
    display: grid;
    gap: 14px;
`;

const Styled = {
    Box,
    SkeletonCard,
};

export default Styled;
