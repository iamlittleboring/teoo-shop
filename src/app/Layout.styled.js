import styled from "styled-components";
import { Container } from "../ui/layout";

export const SkipLink = styled.a`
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

export const Shell = styled.div`
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    > main {
        flex: 1;
    }
`;

export const Fallback = styled(Container)`
    padding: 48px 0;
    display: grid;
    gap: 16px;
`;
