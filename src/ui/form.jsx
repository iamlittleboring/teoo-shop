import { CaretDown, Check, Eye, EyeSlash } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { formatPhone } from "../lib/format";
import { Input, Textarea, FieldWrap, Label, Hint, ErrorText, Grid2, SelectWrap, PasswordWrap, CheckLabel, ChoiceLabel, ChoiceBox, ChoiceTitle, ChoiceDetail, ChoiceAside } from "./form.styled";

const Field = ({ label, hint, error, children, id: idProp }) => {
    const auto = useId();
    const id = idProp || auto;
    const noteId = hint || error ? `${id}-note` : undefined;
    const child = typeof children === "function" ? children({ id, "aria-invalid": error ? "true" : undefined, "aria-describedby": noteId }) : children;
    return (
        <FieldWrap>
            {label && <Label htmlFor={id}>{label}</Label>}
            {child}
            {hint && !error && <Hint id={noteId}>{hint}</Hint>}
            {error && <ErrorText id={noteId} role="alert">{error}</ErrorText>}
        </FieldWrap>
    );
};

const Select = ({ children, ...props }) => (
    <SelectWrap>
        <select {...props}>{children}</select>
        <CaretDown size={16} weight="bold" />
    </SelectWrap>
);

// Ukrainian mobile numbers only; the value passed on has no spaces: "+380671234567".
const PhoneInput = ({ value, onChange, ...props }) => {
    const shown = formatPhone(value) || value;
    const change = ({ target }) => {
        // An edit that breaks the "+380" prefix is ignored.
        if (shown.startsWith("+380") && /^\+(?!380)/.test(target.value)) return;
        const digitsAfter = target.value.slice(target.selectionStart).replace(/\D/g, "").length;
        onChange(formatPhone(target.value).replace(/ /g, ""));
        // React moves the caret to the end when the text is reformatted.
        requestAnimationFrame(() => {
            let at = target.value.length;
            for (let left = digitsAfter; at > 0 && left > 0; at--) if (/\d/.test(target.value[at - 1])) left--;
            target.setSelectionRange(at, at);
        });
    };
    return <Input {...props} type="tel" placeholder="+380 67 123 45 67" pattern="\+380 [3-9]\d \d{3} \d{2} \d{2}" title="+380 67 123 45 67" value={shown} onChange={change} />;
};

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

export { Checkbox, Choice, Field, Grid2, Hint, Input, Label, PasswordInput, PhoneInput, Select, Textarea };
