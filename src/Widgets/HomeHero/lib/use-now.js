import { useEffect, useState } from "react";

const TICK = 1000;

// Current time, refreshed every second while enabled.
export const useNow = (enabled = true) => {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!enabled) {
            return undefined;
        }

        const timer = setInterval(() => setNow(Date.now()), TICK);

        return () => {
            clearInterval(timer);
        };
    }, [enabled]);

    return now;
};
