import { useTranslation } from "react-i18next";

import { Hint, Input } from "@shared/styles";
import Field from "@shared/ui/Field";

import { getLookupStatus } from "../lib/lookup-status";
import Styled from "./styled";

const ComboField = ({ label, value, onChange, placeholder, open, loading, error, results, onPick, render }) => {
    const { t } = useTranslation();
    const status = getLookupStatus(t, { loading, error, results });

    const handleOnChange = (event) => {
        onChange(event.target.value);
    };

    return (
        <Field label={label}>
            {(props) => (
                <Styled.Combo>
                    <Input
                        {...props}
                        value={value}
                        onChange={handleOnChange}
                        placeholder={placeholder}
                        autoComplete="off"
                    />
                    {open && (
                        <Styled.Options aria-label={label}>
                            {results.map((result) => (
                                <li key={result.ref}>
                                    <button type="button" onClick={() => onPick(result)}>
                                        {render(result)}
                                    </button>
                                </li>
                            ))}
                        </Styled.Options>
                    )}
                    <Hint role="status">{open && status}</Hint>
                </Styled.Combo>
            )}
        </Field>
    );
};

export default ComboField;
