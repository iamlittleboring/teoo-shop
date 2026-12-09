import { useState } from "react";

const initialState = { busy: false, error: null, ok: null };

// Form submit state: busy while `fn` runs, then `ok` (its result) or `error`.
const useSubmit = () => {
    const [state, setState] = useState(initialState);

    const run = async (fn) => {
        setState({ busy: true, error: null, ok: null });

        try {
            const result = await fn();
            setState({ busy: false, error: null, ok: result ?? true });
            return true;
        } catch (error) {
            setState({ busy: false, error, ok: null });
            return false;
        }
    };

    return [state, run, setState];
};

export { useSubmit };
