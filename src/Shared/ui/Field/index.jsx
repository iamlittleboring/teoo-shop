import { useId } from "react";

import { ErrorText, Hint, Label } from "@shared/styles";

import Styled from "./styled";

// `children` may be a function: it gets the props that tie the control to its label and note.
const Field = ({ label, hint, error, children, id }) => {
    const generatedId = useId();
    const fieldId = id || generatedId;
    const noteId = hint || error ? `${fieldId}-note` : undefined;

    let control = children;

    if (typeof children === "function") {
        control = children({
            id: fieldId,
            "aria-invalid": error ? "true" : undefined,
            "aria-describedby": noteId,
        });
    }

    return (
        <Styled.Box>
            {label && <Label htmlFor={fieldId}>{label}</Label>}
            {control}
            {hint && !error && <Hint id={noteId}>{hint}</Hint>}
            {error && (
                <ErrorText id={noteId} role="alert">
                    {error}
                </ErrorText>
            )}
        </Styled.Box>
    );
};

export default Field;
