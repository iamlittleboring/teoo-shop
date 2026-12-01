import { CaretDown, Check, Eye, EyeSlash } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import styled, { css } from "styled-components";

const control = css`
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

const Input = styled.input`
    ${control}
`;

const Textarea = styled.textarea`
    ${control}
    min-height: 96px;
    padding: 14px 16px;
    resize: vertical;
`;

const FieldWrap = styled.div`
    display: grid;
    gap: 8px;
    min-width: 0;
`;

const Label = styled.label`
    font-size: 0.875rem;
    font-weight: 520;
`;

const Hint = styled.p`
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
`;

const ErrorText = styled.p`
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.danger};
`;

const Grid2 = styled.div`
    display: grid;
    gap: 16px;
    @media (min-width: 640px) {
        grid-template-columns: 1fr 1fr;
    }
`;

const Field = ({ label, hint, error, children, id: idProp }) => {
    const auto = useId();
    const id = idProp || auto;
    const child = typeof children === "function" ? children({ id, "aria-invalid": error ? "true" : undefined }) : children;
    return (
        <FieldWrap>
            {label && <Label htmlFor={id}>{label}</Label>}
            {child}
            {hint && !error && <Hint>{hint}</Hint>}
            {error && <ErrorText role="alert">{error}</ErrorText>}
        </FieldWrap>
    );
};

const SelectWrap = styled.div`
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

const Select = ({ children, ...props }) => (
    <SelectWrap>
        <select {...props}>{children}</select>
        <CaretDown size={16} weight="bold" />
    </SelectWrap>
);

const PasswordWrap = styled.div`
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

const PasswordInput = (props) => {
    const { t } = useTranslation();
    const [show, setShow] = useState(false);
    return (
        <PasswordWrap>
            <Input {...props} type={show ? "text" : "password"} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t("account.hidePassword") : t("account.showPassword")}>
                {show ? <EyeSlash size={20} /> : <Eye size={20} />}
            </button>
        </PasswordWrap>
    );
};

const CheckLabel = styled.label`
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

const Checkbox = ({ label, ...props }) => (
    <CheckLabel>
        <input type="checkbox" {...props} />
        <span data-box aria-hidden="true">
            <Check size={14} weight="bold" />
        </span>
        <span>{label}</span>
    </CheckLabel>
);

// Selectable row used for shipping and payment choices.
const ChoiceLabel = styled.label`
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

const ChoiceBox = styled.div`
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

const Choice = ({ checked, onChange, name, value, title, detail, aside, children }) => (
    <ChoiceBox $checked={checked}>
        <ChoiceLabel $checked={checked}>
            <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
            <span data-dot aria-hidden="true" />
            <span>
                <span style={{ display: "block", fontWeight: 540 }}>{title}</span>
                {detail && <Hint as="span" style={{ display: "block", marginTop: 4 }}>{detail}</Hint>}
            </span>
            {aside && <span style={{ fontWeight: 540, whiteSpace: "nowrap" }}>{aside}</span>}
        </ChoiceLabel>
        {children && checked && <div>{children}</div>}
    </ChoiceBox>
);

export { Checkbox, Choice, ErrorText, Field, Grid2, Hint, Input, Label, PasswordInput, Select, Textarea };
