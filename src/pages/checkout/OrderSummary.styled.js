import styled from "styled-components";
import { Button } from "../../ui/Button";
import { Small } from "../../ui/layout";

export const Summary = styled.aside`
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

export const Line = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: ${({ $big }) => ($big ? "1.125rem" : "0.9375rem")};
    font-weight: ${({ $big }) => ($big ? 600 : 400)};
    color: ${({ theme, $muted }) => ($muted ? theme.color.muted : theme.color.text)};
`;

export const PromoForm = styled.form`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
`;

export const PromoTag = styled.button`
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

export const SummaryTitle = styled.h2`
    font-size: 1.125rem;
    font-weight: 600;
`;

export const PromoButton = styled(Button)`
    min-height: 52px;
`;

export const PromoError = styled(Small)`
    color: inherit;
`;

export const PromoCodes = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

export const TotalLine = styled(Line)`
    padding-top: 12px;
    border-top: 1px solid currentColor;
    border-color: inherit;
`;
