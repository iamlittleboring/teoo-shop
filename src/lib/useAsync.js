import { useCallback, useEffect, useState } from "react";

// Minimal data hook: runs `fn` whenever deps change and ignores stale results.
const useAsync = (fn, deps) => {
    const [state, setState] = useState({ data: undefined, error: null, isLoading: true });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let alive = true;
        setState((s) => ({ ...s, isLoading: true, error: null }));
        Promise.resolve()
            .then(fn)
            .then((data) => alive && setState({ data, error: null, isLoading: false }))
            .catch((error) => alive && setState({ data: undefined, error, isLoading: false }));
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, attempt]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);
    return { ...state, retry };
};

export { useAsync };
