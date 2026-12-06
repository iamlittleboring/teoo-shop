import { CaretDown, Check, Eye, EyeSlash } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { Input, Textarea, FieldWrap, Label, Hint, ErrorText, Grid2, SelectWrap, PasswordWrap, CheckLabel, ChoiceLabel, ChoiceBox, ChoiceTitle, ChoiceDetail, ChoiceAside } from "./form.styled";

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

const Select = ({ children, ...props }) => (
    <SelectWrap>
        <select {...props}>{children}</select>
        <CaretDown size={16} weight="bold" />
    </SelectWrap>
);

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
const Choice = ({ checked, onChange, name, value, title, detail, aside, children }) => (
    <ChoiceBox $checked={checked}>
        <ChoiceLabel $checked={checked}>
            <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
            <span data-dot aria-hidden="true" />
            <span>
                <ChoiceTitle>{title}</ChoiceTitle>
                {detail && <ChoiceDetail as="span">{detail}</ChoiceDetail>}
            </span>
            {aside && <ChoiceAside>{aside}</ChoiceAside>}
        </ChoiceLabel>
        {children && checked && <div>{children}</div>}
    </ChoiceBox>
);

export { Checkbox, Choice, Field, Grid2, Hint, Input, Label, PasswordInput, Select, Textarea };
