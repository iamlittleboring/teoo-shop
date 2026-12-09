import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAsync } from "@shared/lib";
import { Grid2, Hint, Input, Stack, Textarea } from "@shared/styles";
import Field from "@shared/ui/Field";

import { getCities, getStreets, getWarehouses } from "../api";
import { LOCATION_TYPE, MIN_QUERY_LENGTH, WAREHOUSE_LIST_LIMIT } from "../config";
import { getLookupStatus } from "../lib/lookup-status";
import { useLookup } from "../lib/use-lookup";
import ComboField from "./combo-field";
import WarehouseSelect from "./warehouse-select";

const getDefaultCity = (location) => {
    if (!location) {
        return null;
    }

    return { ref: location.cityRef, name: location.cityName };
};

const getDefaultWarehouse = (location) => {
    if (!location) {
        return null;
    }

    return { ref: location.warehouseRef, description: location.warehouseDescription };
};

/**
 * City -> branch/postomat, or city -> street + building for courier delivery.
 * Calls onSelect(data | null); `data` is stored on the shipping method.
 */
const NovaPoshtaLocation = ({ locationType = LOCATION_TYPE.WAREHOUSE, defaultLocation, onSelect, note, onNoteChange }) => {
    const { t } = useTranslation();
    const isCourier = locationType === LOCATION_TYPE.COURIER;
    const [cityQuery, setCityQuery] = useState(defaultLocation?.cityName || "");
    const [city, setCity] = useState(() => getDefaultCity(defaultLocation));
    const [warehouseRef, setWarehouseRef] = useState(defaultLocation?.warehouseRef || "");
    const [pickedWarehouse, setPickedWarehouse] = useState(() => getDefaultWarehouse(defaultLocation));
    const [warehouseSearch, setWarehouseSearch] = useState("");
    const [streetQuery, setStreetQuery] = useState("");
    const [street, setStreet] = useState(null);
    const [building, setBuilding] = useState("");

    const cities = useLookup(cityQuery, !city, getCities, (response) => response.cities);

    const streets = useLookup(
        streetQuery,
        isCourier && Boolean(city) && !street,
        (query) => getStreets(city?.settlementRef, query),
        (response) => response.streets
    );

    const warehouseQuery = useAsync(() => {
        if (isCourier || !city?.ref) {
            return null;
        }

        return getWarehouses({ city_ref: city.ref, type: locationType });
    }, [city?.ref, isCourier, locationType]);

    const foundWarehouses = useLookup(
        warehouseSearch,
        !isCourier && Boolean(city),
        (query) => getWarehouses({ city_ref: city.ref, type: locationType, q: query }),
        (response) => response.warehouses,
        1
    );

    const allWarehouses = warehouseQuery.data?.warehouses || [];
    const isSearchingWarehouses = Boolean(warehouseSearch.trim()) && !foundWarehouses.loading;
    const listedWarehouses = isSearchingWarehouses ? foundWarehouses.results : allWarehouses;
    const isPickedListed = pickedWarehouse && listedWarehouses.some((warehouse) => warehouse.ref === pickedWarehouse.ref);
    const warehouses = pickedWarehouse && !isPickedListed ? [pickedWarehouse, ...listedWarehouses] : listedWarehouses;

    // Report a prefilled favourite branch once so the step can continue right away.
    useEffect(() => {
        if (defaultLocation && !isCourier) {
            onSelect({
                npCityRef: defaultLocation.cityRef,
                npCityName: defaultLocation.cityName,
                npWarehouseRef: defaultLocation.warehouseRef,
                npWarehouseDescription: defaultLocation.warehouseDescription,
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleOnCityChange = (value) => {
        setCityQuery(value);

        if (city) {
            setCity(null);
            onSelect(null);
        }
    };

    const handleOnCityPick = (nextCity) => {
        setCity(nextCity);
        setCityQuery(nextCity.name);
        setWarehouseRef("");
        setPickedWarehouse(null);
        setWarehouseSearch("");
        setStreet(null);
        setStreetQuery("");
        setBuilding("");
        onSelect(null);
    };

    const handleOnWarehousePick = (ref) => {
        const warehouse = warehouses.find((item) => item.ref === ref);

        setWarehouseRef(ref);
        setPickedWarehouse(warehouse || null);

        if (!warehouse) {
            onSelect(null);
            return;
        }

        onSelect({
            npCityRef: city.ref,
            npCityName: city.name,
            npWarehouseRef: warehouse.ref,
            npWarehouseDescription: warehouse.description,
        });
    };

    const handleOnCourierAddressSelect = (nextStreet, nextBuilding) => {
        const buildingNumber = nextBuilding.trim();

        if (!nextStreet || !buildingNumber) {
            onSelect(null);
            return;
        }

        onSelect({
            npCityRef: city.ref,
            npCityName: city.name,
            npStreetRef: nextStreet.ref,
            npStreetName: nextStreet.name,
            npBuilding: buildingNumber,
            deliveryAddress: `${nextStreet.name}, ${buildingNumber}, ${city.name}`,
        });
    };

    const handleOnStreetChange = (value) => {
        setStreetQuery(value);

        if (street) {
            setStreet(null);
            onSelect(null);
        }
    };

    const handleOnStreetPick = (nextStreet) => {
        setStreet(nextStreet);
        setStreetQuery(nextStreet.name);
        handleOnCourierAddressSelect(nextStreet, building);
    };

    const handleOnBuildingChange = (event) => {
        setBuilding(event.target.value);
        handleOnCourierAddressSelect(street, event.target.value);
    };

    const handleOnNoteChange = (event) => {
        onNoteChange(event.target.value);
    };

    const isWarehouseSearchShown = city && !isCourier && allWarehouses.length >= WAREHOUSE_LIST_LIMIT;
    const warehouseLabel = locationType === LOCATION_TYPE.POSTOMAT ? t("checkout.np.postomat") : t("checkout.np.warehouse");

    return (
        <Stack $gap={16}>
            <ComboField
                label={t("checkout.np.city")}
                value={cityQuery}
                onChange={handleOnCityChange}
                placeholder={t("checkout.np.cityPlaceholder")}
                open={!city && cityQuery.trim().length >= MIN_QUERY_LENGTH}
                loading={cities.loading}
                error={cities.error}
                results={cities.results}
                onPick={handleOnCityPick}
                render={(item) => item.name}
            />

            {isWarehouseSearchShown && (
                <Field label={t("checkout.np.warehouseSearch")}>
                    {(fieldProps) => (
                        <>
                            <Input
                                {...fieldProps}
                                value={warehouseSearch}
                                onChange={(event) => setWarehouseSearch(event.target.value)}
                                autoComplete="off"
                            />
                            <Hint role="status">{warehouseSearch.trim() && getLookupStatus(t, foundWarehouses)}</Hint>
                        </>
                    )}
                </Field>
            )}

            {city && !isCourier && (
                <Field label={warehouseLabel}>
                    {(fieldProps) => (
                        <WarehouseSelect
                            fieldProps={fieldProps}
                            locationType={locationType}
                            query={warehouseQuery}
                            warehouses={warehouses}
                            value={warehouseRef}
                            onChange={handleOnWarehousePick}
                        />
                    )}
                </Field>
            )}

            {city && isCourier && (
                <Grid2>
                    <ComboField
                        label={t("checkout.np.street")}
                        value={streetQuery}
                        onChange={handleOnStreetChange}
                        placeholder={t("checkout.np.streetPlaceholder")}
                        open={!street && streetQuery.trim().length >= MIN_QUERY_LENGTH}
                        loading={streets.loading}
                        error={streets.error}
                        results={streets.results}
                        onPick={handleOnStreetPick}
                        render={(item) => item.name}
                    />
                    <Field label={t("checkout.np.building")}>
                        {(fieldProps) => (
                            <Input
                                {...fieldProps}
                                value={building}
                                placeholder={t("checkout.np.buildingPlaceholder")}
                                onChange={handleOnBuildingChange}
                            />
                        )}
                    </Field>
                </Grid2>
            )}

            {isCourier && onNoteChange && (
                <Field label={t("checkout.courierNote")}>
                    {(fieldProps) => (
                        <Textarea
                            {...fieldProps}
                            value={note || ""}
                            onChange={handleOnNoteChange}
                            placeholder={t("checkout.courierNotePlaceholder")}
                        />
                    )}
                </Field>
            )}
        </Stack>
    );
};

export default NovaPoshtaLocation;
