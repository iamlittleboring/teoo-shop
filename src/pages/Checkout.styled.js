import styled from "styled-components";
import { Link } from "react-router-dom";
import { Container, Display } from "../ui/layout";
import { Notice } from "../ui/feedback";

export const Layout = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 32px;
    @media (min-width: 1024px) {
        grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
        gap: 72px;
        align-items: start;
    }
`;

export const Recap = styled.dl`
    display: grid;
    gap: 16px;
    margin: 0;
    div {
        display: grid;
        grid-template-columns: 120px 1fr;
        gap: 12px;
    }
    dt {
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.875rem;
    }
    dd {
        margin: 0;
    }
`;

export const Shell = styled(Container)`
    padding-top: 40px;
`;

export const CheckoutTitle = styled(Display)`
    font-size: clamp(2.4rem, 5vw, 4rem);
`;

export const SpacedNotice = styled(Notice)`
    margin-bottom: 20px;
`;

export const StepActions = styled.div`
    display: flex;
    gap: 12px;
`;

export const StepActionsSpaced = styled.div`
    display: flex;
    gap: 12px;
    margin-top: 12px;
`;

export const TermsLink = styled(Link)`
    text-decoration: underline;
`;

export const WrapActions = styled.div`
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
`;
