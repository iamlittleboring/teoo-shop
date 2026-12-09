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

export { control, Input, Textarea, Label, Hint, ErrorText, Grid2 };
