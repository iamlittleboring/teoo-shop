import styled from "styled-components";

import { control } from "@shared/styles/form";

const Box = styled.div`
    position: relative;
    select {
        ${control}
        appearance: none;
        padding-right: 44px;
        cursor: pointer;
    }
    svg {
        position: absolute;
        right: 16px;
        top: 50%;
        transform: translateY(-50%);
        pointer-events: none;
    }
`;

const Styled = {
    Box,
};

export default Styled;
