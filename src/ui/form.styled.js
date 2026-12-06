import styled, { css } from "styled-components";

export const control = css`
    width: 100%;
    min-height: 52px;
    padding: 0 16px;
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    border-radius: 0;
    background: ${({ theme }) => theme.color.elevated};
    color: ${({ theme }) => theme.color.text};
    font-size: 1rem;
    transition: border-color 0.25s ${({ theme }) => theme.ease}, box-shadow 0.25s ${({ theme }) => theme.ease};
    &::placeholder {
        color: ${({ theme }) => theme.color.muted};
        opacity: 0.85;
    }
    &:hover {
        border-color: ${({ theme }) => theme.color.muted};
    }
    &:focus {
        outline: none;
        border-color: ${({ theme }) => theme.color.text};
        box-shadow: 0 0 0 1px ${({ theme }) => theme.color.text};
    }
    &:disabled {
        opacity: 0.55;
    }
    &[aria-invalid="true"] {
        border-color: ${({ theme }) => theme.color.danger};
    }
`;

export const Input = styled.input`
    ${control}
`;

export const Textarea = styled.textarea`
    ${control}
    min-height: 96px;
    padding: 14px 16px;
    resize: vertical;
`;

export const FieldWrap = styled.div`
    display: grid;
    gap: 8px;
    min-width: 0;
`;

export const Label = styled.label`
    font-size: 0.875rem;
    font-weight: 520;
`;

export const Hint = styled.p`
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
`;

export const ErrorText = styled.p`
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.danger};
`;

export const Grid2 = styled.div`
    display: grid;
    gap: 16px;
    @media (min-width: 640px) {
        grid-template-columns: 1fr 1fr;
    }
`;

export const SelectWrap = styled.div`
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

export const PasswordWrap = styled.div`
    position: relative;
    input {
        padding-right: 52px;
    }
    button {
        position: absolute;
        right: 6px;
        top: 50%;
        transform: translateY(-50%);
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border: 0;
        background: transparent;
        color: ${({ theme }) => theme.color.muted};
    }
`;

export const CheckLabel = styled.label`
    display: inline-flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    font-size: 0.9375rem;
    input {
        position: absolute;
        opacity: 0;
        pointer-events: none;
    }
    span[data-box] {
        width: 20px;
        height: 20px;
        flex: none;
        display: grid;
        place-items: center;
        border: 1px solid ${({ theme }) => theme.color.lineStrong};
        background: ${({ theme }) => theme.color.elevated};
        color: transparent;
        transition: background-color 0.2s, border-color 0.2s, color 0.2s;
    }
    input:checked + span[data-box] {
        background: ${({ theme }) => theme.color.inverse};
        border-color: ${({ theme }) => theme.color.inverse};
        color: ${({ theme }) => theme.color.inverseText};
    }
    input:focus-visible + span[data-box] {
        outline: 2px solid ${({ theme }) => theme.color.accent};
        outline-offset: 2px;
    }
    input:disabled ~ * {
        opacity: 0.5;
    }
`;

export const ChoiceLabel = styled.label`
    position: relative;
    display: grid;
    grid-template-columns: 20px 1fr auto;
    gap: 14px;
    align-items: start;
    padding: 18px;
    cursor: pointer;
    input {
        position: absolute;
        opacity: 0;
    }
    span[data-dot] {
        width: 20px;
        height: 20px;
        margin-top: 1px;
        border-radius: 999px;
        border: 1px solid ${({ theme, $checked }) => ($checked ? theme.color.text : theme.color.lineStrong)};
        box-shadow: inset 0 0 0 ${({ $checked }) => ($checked ? "5px" : "0")} ${({ theme }) => theme.color.elevated};
        background: ${({ theme, $checked }) => ($checked ? theme.color.text : "transparent")};
        transition: box-shadow 0.25s, background-color 0.25s;
    }
    input:focus-visible ~ span[data-dot] {
        outline: 2px solid ${({ theme }) => theme.color.accent};
        outline-offset: 2px;
    }
`;

export const ChoiceBox = styled.div`
    border: 1px solid ${({ theme, $checked }) => ($checked ? theme.color.text : theme.color.line)};
    background: ${({ theme, $checked }) => ($checked ? theme.color.elevated : "transparent")};
    transition: border-color 0.25s, background-color 0.25s;
    &:hover {
        border-color: ${({ theme, $checked }) => ($checked ? theme.color.text : theme.color.lineStrong)};
    }
    > div {
        padding: 0 18px 18px 52px;
        @media (max-width: 639px) {
            padding-left: 18px;
        }
    }
`;

export const ChoiceTitle = styled.span`
    display: block;
    font-weight: 540;
`;

export const ChoiceDetail = styled(Hint)`
    display: block;
    margin-top: 4px;
`;

export const ChoiceAside = styled.span`
    font-weight: 540;
    white-space: nowrap;
`;
