import { useIsPresent } from "motion/react";
import { Fragment, useEffect } from "react";
import { useTranslation } from "react-i18next";

import { EASE } from "@shared/config/motion";

import { getCountdownParts } from "../lib/countdown-parts";
import { useNow } from "../lib/use-now";
import Styled from "./styled";

// Enter-only roll: each new value drops in from above; nothing lingers in the DOM.
const Digits = ({ value }) => {
    return (
        <span>
            <Styled.DigitRoll
                key={value}
                initial={{ y: "-70%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, ease: EASE }}
            >
                {value}
            </Styled.DigitRoll>
        </span>
    );
};

// One font-size drives the whole clock so it scales as a unit and never clips its digits.
const Countdown = ({ target, onDone }) => {
    const { t } = useTranslation();
    // Freeze while the slide animates out: a digit mounted inside an exiting tree would block its exit forever.
    const now = useNow(useIsPresent());
    const msLeft = Math.max(0, target - now);

    useEffect(() => {
        if (msLeft === 0) {
            onDone?.();
        }
    }, [msLeft, onDone]);

    const parts = getCountdownParts(msLeft, t);
    const label = parts.map(([value, unit]) => `${value} ${unit}`).join(" ");

    return (
        <Styled.Clock role="timer" aria-label={label}>
            {parts.map(([value, unit], index) => (
                <Fragment key={unit}>
                    {index > 0 && <Styled.Colon aria-hidden="true">:</Styled.Colon>}
                    <Styled.Unit aria-hidden="true">
                        <Digits value={value} />
                        <small>{unit}</small>
                    </Styled.Unit>
                </Fragment>
            ))}
        </Styled.Clock>
    );
};

export default Countdown;
