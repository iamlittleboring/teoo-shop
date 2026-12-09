import styled from "styled-components";
import { Container } from "@shared/styles";

const SkipLink = styled.a`
    position: absolute;
    left: 12px;
    top: -60px;
    z-index: 100;
    padding: 10px 14px;
    background: ${({ theme }) => theme.color.inverse};
    color: ${({ theme }) => theme.color.inverseText};
    &:focus {
        top: 12px;
    }
`;

const Shell = styled.div`
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    > main {
        flex: 1 0 auto;
        min-height: 100dvh;
    }
`;

const Fallback = styled(Container)`
    padding-top: 48px;
    padding-bottom: 48px;
    min-height: 100dvh;
    align-content: start;
    display: grid;
    gap: 16px;
`;

const Styled = {
    SkipLink,
    Shell,
    Fallback,
};

export default Styled;
