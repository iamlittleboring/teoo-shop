export const MIN_QUERY_LENGTH = 2;
export const LOOKUP_DELAY = 280;

// Nova Poshta gives up to 200 branches at once; a big city's others are found by number or address.
export const WAREHOUSE_LIST_LIMIT = 200;

// Where the parcel goes: a branch, a parcel locker or the door.
export const LOCATION_TYPE = {
    WAREHOUSE: "warehouse",
    POSTOMAT: "postomat",
    COURIER: "courier",
};
