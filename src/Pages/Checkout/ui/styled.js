import styled from "styled-components";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Container, Small } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";

const Layout = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 32px;
    @media (min-width: 1024px) {
        grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
        gap: 72px;
        align-items: start;
    }
`;

const Recap = styled.dl`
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

const Shell = styled(Container)`
    padding-top: 40px;
`;

const SpacedNotice = styled(Notice)`
    margin-bottom: 20px;
`;

const StepActions = styled.div`
    display: flex;
    gap: 12px;
`;

const StepActionsSpaced = styled.div`
    display: flex;
    gap: 12px;
    margin-top: 12px;
`;

const TermsLink = styled(Link)`
    text-decoration: underline;
`;

const WrapActions = styled.div`
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
`;

const Summary = styled.aside`
    display: grid;
    gap: 20px;
    padding: 24px;
    background: ${({ theme }) => theme.color.elevated};
    @media (min-width: 1024px) {
        position: sticky;
        top: calc(${({ theme }) => theme.layout.header} + 24px);
    }
    ul {
        padding: 0 !important;
    }
`;

const Line = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: ${({ $big }) => ($big ? "1.125rem" : "0.9375rem")};
    font-weight: ${({ $big }) => ($big ? 600 : 400)};
    color: ${({ theme, $muted }) => ($muted ? theme.color.muted : theme.color.text)};
`;

const PromoForm = styled.form`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
`;

const PromoTag = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    padding: 0 10px;
    border: 1px dashed ${({ theme }) => theme.color.lineStrong};
    background: transparent;
    font-size: 0.8125rem;
    font-weight: 560;
`;

const SummaryTitle = styled.h2`
    font-size: 1.125rem;
    font-weight: 600;
`;

const PromoButton = styled(Button)`
    min-height: 52px;
`;

const PromoError = styled(Small)`
    color: inherit;
`;

const PromoCodes = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

const TotalLine = styled(Line)`
    padding-top: 12px;
    border-top: 1px solid currentColor;
    border-color: inherit;
`;

const StepBox = styled.section`
    border-top: 1px solid ${({ theme, $active }) => ($active ? theme.color.text : theme.color.line)};
    transition: border-color 0.4s;
    &:last-child {
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
`;

const StepHead = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 22px 0;
    h2 {
        flex: 1;
        font-size: 1.25rem;
        font-weight: 600;
        letter-spacing: -0.025em;
        color: ${({ theme, $muted }) => ($muted ? theme.color.muted : theme.color.text)};
    }
`;

const Num = styled.span`
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    font-size: 0.8125rem;
    font-weight: 600;
    border: 1px solid ${({ theme, $state }) => ($state === "todo" ? theme.color.line : theme.color.text)};
    background: ${({ theme, $state }) => ($state === "done" ? theme.color.inverse : "transparent")};
    color: ${({ theme, $state }) => ($state === "done" ? theme.color.inverseText : "inherit")};
`;

const StepBody = styled(motion.div)`
    overflow: hidden;
    > div {
        padding: 4px 0 32px;
    }
`;

const StepSummary = styled(Small)`
    display: block;
    padding: 0 0 22px 42px;
`;

const Styled = {
    Layout,
    Recap,
    Shell,
    SpacedNotice,
    StepActions,
    StepActionsSpaced,
    TermsLink,
    WrapActions,
    Summary,
    Line,
    PromoForm,
    PromoTag,
    SummaryTitle,
    PromoButton,
    PromoError,
    PromoCodes,
    TotalLine,
    StepBox,
    StepHead,
    Num,
    StepBody,
    StepSummary,
};

export default Styled;
