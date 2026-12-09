import { pad } from "./pad";

const SECONDS_IN_DAY = 86400;
const SECONDS_IN_HOUR = 3600;
const SECONDS_IN_MINUTE = 60;

// [value, unit label] pairs for days, hours, minutes and seconds.
export const getCountdownParts = (ms, t) => {
    const seconds = Math.floor(ms / 1000);

    return [
        [pad(Math.floor(seconds / SECONDS_IN_DAY)), t("home.units.d")],
        [pad(Math.floor((seconds % SECONDS_IN_DAY) / SECONDS_IN_HOUR)), t("home.units.h")],
        [pad(Math.floor((seconds % SECONDS_IN_HOUR) / SECONDS_IN_MINUTE)), t("home.units.m")],
        [pad(seconds % SECONDS_IN_MINUTE), t("home.units.s")],
    ];
};
