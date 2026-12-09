import { LOCATION_TYPE } from "@entities/NovaPoshtaLocation";

export const STEP = {
    CONTACT: 0,
    SHIPPING: 1,
    PAYMENT: 2,
    REVIEW: 3,
};

export const MONO_PROVIDER = "pp_plata-by-mono_default";
export const COD_PROVIDER = "pp_cash-on-delivery_default";

// Translation key part for each payment provider.
export const PROVIDER_KEYS = {
    [MONO_PROVIDER]: "mono",
    [COD_PROVIDER]: "cod",
};

// Shipping option `type.code` values and the Nova Poshta location each one needs.
export const NP_OPTION_CODE = {
    WAREHOUSE: "np-warehouse",
    POSTOMAT: "np-postomat",
    COURIER: "np-courier",
};

export const NP_LOCATION_TYPES = {
    [NP_OPTION_CODE.WAREHOUSE]: LOCATION_TYPE.WAREHOUSE,
    [NP_OPTION_CODE.POSTOMAT]: LOCATION_TYPE.POSTOMAT,
    [NP_OPTION_CODE.COURIER]: LOCATION_TYPE.COURIER,
};

// The bank may still be processing the payment; an unpaid invoice gets a few seconds in case its status is late.
export const COMPLETE_RETRY_DELAY = 2500;
export const PAYMENT_PENDING_RETRIES = 15;
export const OTHER_PENDING_RETRIES = 3;
