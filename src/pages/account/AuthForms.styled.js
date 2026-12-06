import styled from "styled-components";
import { Button } from "../../ui/Button";

export const Divider = styled.div`
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 12px;
    align-items: center;
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
    &::before,
    &::after {
        content: "";
        height: 1px;
        background: ${({ theme }) => theme.color.line};
    }
`;

export const Switch = styled.p`
    font-size: 0.9375rem;
    color: ${({ theme }) => theme.color.muted};
    button {
        border: 0;
        background: none;
        padding: 0;
        color: ${({ theme }) => theme.color.text};
        text-decoration: underline;
        text-underline-offset: 3px;
    }
`;

export const SwitchButton = styled(Button)`
    justify-self: start;
`;
