import { NP_LOCATION_TYPES, NP_OPTION_CODE } from "../config";

const getLocationType = (option) => NP_LOCATION_TYPES[option?.type?.code];

// The option to preselect: the one already chosen or saved on the cart, else the favourite branch's, else the first.
const pickShippingOptionId = (options, { currentId, savedId, favorite }) => {
    const isOffered = (id) => options.some((option) => option.id === id);
    const known = [currentId, savedId].find(isOffered);

    if (known) {
        return known;
    }

    if (favorite) {
        const warehouseOption = options.find((option) => option.type?.code === NP_OPTION_CODE.WAREHOUSE);

        if (warehouseOption) {
            return warehouseOption.id;
        }
    }

    return options[0]?.id || "";
};

// Data stored on the shipping method: the Nova Poshta location, plus the courier note if any.
const buildShippingData = (option, npData, courierNote) => {
    if (!getLocationType(option)) {
        return undefined;
    }

    const note = courierNote.trim();

    if (option.type.code === NP_OPTION_CODE.COURIER && note) {
        return { ...npData, courierNote: note };
    }

    return { ...npData };
};

// A branch chosen earlier, in the shape the picker takes as its default.
const getPickedBranch = (npData) => {
    if (!npData?.npWarehouseRef) {
        return null;
    }

    return {
        cityRef: npData.npCityRef,
        cityName: npData.npCityName,
        warehouseRef: npData.npWarehouseRef,
        warehouseDescription: npData.npWarehouseDescription,
    };
};

export { buildShippingData, getLocationType, getPickedBranch, pickShippingOptionId };
