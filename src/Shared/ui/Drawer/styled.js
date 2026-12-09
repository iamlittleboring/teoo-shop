import styled from "styled-components";
import { motion } from "motion/react";

const Scrim = styled(motion.div)`
    position: fixed;
    inset: 0;
    z-index: ${({ theme }) => theme.z.drawer};
    background: ${({ theme }) => theme.color.scrim};
`;

const Panel = styled(motion.aside)`
    position: fixed;
    top: 0;
    bottom: 0;
    ${({ $side }) => ($side === "left" ? "left: 0;" : "right: 0;")}
    z-index: ${({ theme }) => theme.z.drawer + 1};
    width: min(${({ $width }) => $width}, 100vw);
    display: flex;
    flex-direction: column;
    background: ${({ theme }) => theme.color.bg};
    box-shadow: ${({ theme }) => theme.shadow};
    &:focus {
        outline: none;
    }
    @media (max-height: 480px) {
        overflow-y: auto;
        > * {
            flex: none;
        }
    }
`;

const Head = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: ${({ theme }) => theme.layout.header};
    padding: 0 20px 0 24px;
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    h2 {
        font-size: 1.125rem;
        font-weight: 600;
        letter-spacing: -0.02em;
    }
`;

const Body = styled.div`
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
`;

const Styled = {
    Scrim,
    Panel,
    Head,
    Body,
};

export default Styled;
