import styled from "styled-components";
import { Container, Display, Small } from "@shared/styles";

const Prose = styled.article`
    max-width: 70ch;
    margin-top: 40px;
    display: grid;
    gap: 16px;
    color: ${({ theme }) => theme.color.text};
    h2 {
        margin-top: 24px;
        font-size: 1.25rem;
        font-weight: 600;
        letter-spacing: -0.02em;
    }
    p,
    li {
        color: ${({ theme }) => theme.color.muted};
    }
    strong {
        color: ${({ theme }) => theme.color.text};
    }
    ul,
    ol {
        margin: 0;
        padding-left: 20px;
        display: grid;
        gap: 6px;
    }
    a {
        text-decoration: underline;
        text-underline-offset: 3px;
    }
`;

const Box = styled(Container)`
    padding-top: 48px;
`;

const Title = styled(Display)`
    font-size: clamp(2.2rem, 4.6vw, 3.6rem);
    max-width: 20ch;
`;

const Updated = styled(Small)`
    margin-top: 16px;
`;

const Styled = {
    Prose,
    Box,
    Title,
    Updated,
};

export default Styled;
