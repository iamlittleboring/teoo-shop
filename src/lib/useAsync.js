import { useCallback, useEffect, useState } from "react";

// Minimal data hook: runs `fn` whenever deps change and ignores stale results.
// The pending flag is derived from which request the data belongs to, so the effect never sets state synchronously.
const useAsync = (fn, deps) => {
    const [attempt, setAttempt] = useState(0);
    const key = JSON.stringify([...deps, attempt]);
    const [state, setState] = useState({ key: null, data: undefined, error: null });

    useEffect(() => {
        let alive = true;
        Promise.resolve()
            .then(fn)
            .then((data) => alive && setState({ key, data, error: null }))
            .catch((error) => alive && setState({ key, data: undefined, error }));
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);
    const isLoading = state.key !== key;
    // Keep the previous data while reloading (e.g. "load more"), but not a previous error.
    return { data: state.data, error: isLoading ? null : state.error, isLoading, retry };
};

// Form submit state: busy while `fn` runs, then `ok` (its result) or `error`.
const useSubmit = () => {
    const [state, setState] = useState({ busy: false, error: null, ok: null });
    const run = async (fn) => {
        setState({ busy: true, error: null, ok: null });
        try {
            const ok = await fn();
            setState({ busy: false, error: null, ok: ok ?? true });
            return true;
        } catch (error) {
            setState({ busy: false, error, ok: null });
            return false;
        }
    };
    return [state, run, setState];
};

export { useAsync, useSubmit };
