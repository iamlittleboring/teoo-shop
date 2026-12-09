import { useEffect, useRef, useState } from "react";

import { LOOKUP_DELAY, MIN_QUERY_LENGTH } from "../config";

const IDLE = { results: [], loading: false, error: false };

// Debounced lookup shared by the city, street and branch searches. Results belong to the query they
// were fetched for, so "loading" is derived instead of set from the effect.
const useLookup = (query, enabled, fetcher, pickResults, minLength = MIN_QUERY_LENGTH) => {
    const trimmedQuery = enabled ? query.trim() : "";
    const [state, setState] = useState({ query: "", results: [], error: false });
    const fetcherRef = useRef(fetcher);

    useEffect(() => {
        fetcherRef.current = fetcher;
    });

    useEffect(() => {
        if (trimmedQuery.length < minLength) {
            return undefined;
        }

        let isCancelled = false;

        const timer = setTimeout(() => {
            fetcherRef
                .current(trimmedQuery)
                .then((response) => {
                    if (!isCancelled) {
                        setState({ query: trimmedQuery, results: pickResults(response) || [], error: false });
                    }
                })
                .catch(() => {
                    if (!isCancelled) {
                        setState({ query: trimmedQuery, results: [], error: true });
                    }
                });
        }, LOOKUP_DELAY);

        return () => {
            isCancelled = true;
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [trimmedQuery]);

    if (trimmedQuery.length < minLength) {
        return IDLE;
    }

    const isCurrent = state.query === trimmedQuery;

    return {
        results: state.results,
        loading: !isCurrent,
        error: isCurrent && state.error,
    };
};

export { useLookup };
