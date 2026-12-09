import styled from "styled-components";
import { Container, Stack } from "@shared/styles";

const Box = styled(Container)`
    padding-top: 80px;
`;

const Content = styled(Stack)`
    justify-items: start;
`;

const Styled = {
    Box,
    Content,
};

export default Styled;
