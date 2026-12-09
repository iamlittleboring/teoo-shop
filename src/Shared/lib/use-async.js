import { useCallback, useEffect, useState } from "react";

// Minimal data hook: runs `fn` whenever deps change and ignores stale results.
// The pending flag is derived from which request the data belongs to, so the effect never sets state synchronously.
const useAsync = (fn, deps) => {
    const [attempt, setAttempt] = useState(0);
    const key = JSON.stringify([...deps, attempt]);
    const [state, setState] = useState({ key: null, data: undefined, error: null });

    useEffect(() => {
        let isMounted = true;

        Promise.resolve()
            .then(fn)
            .then((data) => {
                if (isMounted) {
                    setState({ key, data, error: null });
                }
            })
            .catch((error) => {
                if (isMounted) {
                    setState({ key, data: undefined, error });
                }
            });

        return () => {
            isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const retry = useCallback(() => {
        setAttempt((count) => count + 1);
    }, []);

    const isLoading = state.key !== key;

    // Keep the previous data while reloading (e.g. "load more"), but not a previous error.
    return {
        data: state.data,
        error: isLoading ? null : state.error,
        isLoading,
        retry,
    };
};

export { useAsync };
