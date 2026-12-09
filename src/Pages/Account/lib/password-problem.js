import { MIN_PASSWORD_LENGTH } from "../config";

// Returns the i18n key suffix of the problem, or null when the new password is fine.
export const getPasswordProblem = ({ password, repeat }) => {
    if (password.length < MIN_PASSWORD_LENGTH) {
        return "short";
    }

    if (password !== repeat) {
        return "mismatch";
    }

    return null;
};
