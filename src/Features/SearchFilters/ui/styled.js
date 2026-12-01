import styled from "styled-components";

import { CheckboxBox, CheckboxInput, CheckboxLabel as BaseCheckboxLabel } from "@shared/styles/form";
import Button from "@shared/ui/Button";

const border = ({ theme }) => theme.ui.panel.border;

const Sidebar = styled.aside`
    display: flex; flex-direction: column; gap: 24px;
    height: fit-content;
    padding: 22px;
    border: 1px solid ${border};
    border-radius: 18px;
    background: ${({ theme }) => theme.mode === "light" ? theme.ui.panel.bgLight : theme.ui.panel.bgDark};

    @media (max-width: 980px) {
        display: ${({ $expanded }) => $expanded ? "flex" : "none"};
        padding: 18px;
    }
`;

const FilterBlock = styled.div`
    display: flex; flex-direction: column; gap: 12px;
    & + & { border-top: 1px solid ${border}; padding-top: 22px; }
`;

const FilterTitle = styled.h2`
    font-size: 15px; font-weight: 800;
    color: ${({ theme }) => theme.colors.text};
`;

const CheckboxLabel = styled(BaseCheckboxLabel)`
    display: flex; width: 100%;
`;

const OptionText = styled.span` flex: 1; min-width: 0; `;

const OptionCount = styled.span`
    font-size: 13px; font-weight: 700; opacity: .5;
    font-variant-numeric: tabular-nums;
`;

const RangeRow = styled.div`
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
`;

const RangeField = styled.label`
    display: flex; flex-direction: column; gap: 6px; min-width: 0;
    > span { font-size: 12px; font-weight: 700; opacity: .7; color: ${({ theme }) => theme.colors.text}; }
`;

const Field = styled.input`
    border: 1px solid ${({ theme }) => theme.mode === "light" ? theme.ui.iconButton.borderLight : theme.ui.iconButton.borderDark};
    border-radius: 10px;
    padding: 10px 12px;
    min-width: 0;
    background-color: ${({ theme }) => theme.mode === "light" ? theme.ui.iconButton.bgLight : theme.ui.iconButton.bgDark};
    color: ${({ theme }) => theme.colors.text};
    font-weight: 700; font-size: 14px;
    transition: border-color .2s ease;
    &:focus { outline: none; border-color: ${({ theme }) => theme.ui.accents.classic}; }
    -moz-appearance: textfield;
    &::-webkit-outer-spin-button, &::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
`;

const ResetButton = styled(Button)`
    justify-content: center;
    align-self: flex-start;
    padding-inline: 0;
    text-decoration: underline;
    text-underline-offset: 4px;
`;

const Styled = {
    Sidebar,
    FilterBlock,
    FilterTitle,
    CheckboxLabel,
    CheckboxInput,
    CheckboxBox,
    OptionText,
    OptionCount,
    RangeRow,
    RangeField,
    Field,
    ResetButton,
};

export default Styled;
