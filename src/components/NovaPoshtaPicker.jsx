import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { sdk } from "../lib/medusa";
import { useAsync } from "../lib/useAsync";
import { Button } from "../ui/Button";
import { Notice } from "../ui/feedback";
import { Field, Grid2, Hint, Input, Select, Textarea } from "../ui/form";
import { Stack } from "../ui/layout";

import { Combo, Options } from "./NovaPoshtaPicker.styled";

// Identical lookups share one promise; a failure is retried once, then evicted so a later call can try again.
const npCache = new Map();
const npFetch = (path, query) => {
    const key = `${path}?${new URLSearchParams(query)}`;
    if (!npCache.has(key)) {
        const request = () => sdk.client.fetch(path, { query });
        const promise = request().catch(() => new Promise((r) => setTimeout(r, 600)).then(request));
        promise.catch(() => npCache.delete(key));
        npCache.set(key, promise);
    }
    return npCache.get(key);
};

// Debounced lookup shared by the city and street comboboxes. Results belong to the query they
// were fetched for, so "loading" is derived instead of set from the effect.
const useLookup = (query, enabled, fetcher, pick, min = 2) => {
    const q = enabled ? query.trim() : "";
    const [state, setState] = useState({ q: "", results: [], error: false });
    const fetchRef = useRef(fetcher);
    useEffect(() => {
        fetchRef.current = fetcher;
    });
    useEffect(() => {
        if (q.length < min) return undefined;
        let cancelled = false;
        const timer = setTimeout(() => {
            fetchRef
                .current(q)
                .then((res) => !cancelled && setState({ q, results: pick(res) || [], error: false }))
                .catch(() => !cancelled && setState({ q, results: [], error: true }));
        }, 280);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q]);
    if (q.length < min) return { results: [], loading: false, error: false };
    return { results: state.results, loading: state.q !== q, error: state.q === q && state.error };
};

const ComboField = ({ label, value, onChange, placeholder, open, loading, error, results, onPick, render }) => {
    const { t } = useTranslation();
    const info = loading ? t("checkout.np.searching") : error ? t("checkout.np.lookupError") : results.length === 0 ? t("checkout.np.noResults") : t("checkout.np.found", { count: results.length });
    return (
        <Field label={label}>
            {(props) => (
                <Combo>
                    <Input {...props} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" />
                    {open && (
                        <Options aria-label={label}>
                            {results.map((r) => (
                                <li key={r.ref}>
                                    <button type="button" onClick={() => onPick(r)}>
                                        {render(r)}
                                    </button>
                                </li>
                            ))}
                        </Options>
                    )}
                    <Hint role="status">{open && info}</Hint>
                </Combo>
            )}
        </Field>
    );
};

/**
 * City -> branch/postomat, or city -> street + building for courier delivery.
 * Calls onSelect(data | null); `data` is stored on the shipping method.
 */
const NovaPoshtaPicker = ({ locationType = "warehouse", defaultLocation, onSelect, note, onNoteChange }) => {
    const { t } = useTranslation();
    const isCourier = locationType === "courier";
    const [cityQuery, setCityQuery] = useState(defaultLocation?.cityName || "");
    const [city, setCity] = useState(defaultLocation ? { ref: defaultLocation.cityRef, name: defaultLocation.cityName } : null);
    const [warehouseRef, setWarehouseRef] = useState(defaultLocation?.warehouseRef || "");
    const [picked, setPicked] = useState(defaultLocation ? { ref: defaultLocation.warehouseRef, description: defaultLocation.warehouseDescription } : null);
    const [warehouseSearch, setWarehouseSearch] = useState("");
    const [streetQuery, setStreetQuery] = useState("");
    const [street, setStreet] = useState(null);
    const [building, setBuilding] = useState("");

    const cities = useLookup(cityQuery, !city, (q) => npFetch("/store/nova-poshta/cities", { q }), (r) => r.cities);
    const streets = useLookup(
        streetQuery,
        isCourier && !!city && !street,
        (q) => npFetch("/store/nova-poshta/streets", { settlement_ref: city?.settlementRef, q }),
        (r) => r.streets
    );
    const warehouseQuery = useAsync(
        () => (isCourier || !city?.ref ? null : npFetch("/store/nova-poshta/warehouses", { city_ref: city.ref, type: locationType })),
        [city?.ref, isCourier, locationType]
    );
    // Nova Poshta gives up to 200 branches at once; a big city's others are found by number or address.
    const found = useLookup(
        warehouseSearch,
        !isCourier && !!city,
        (q) => npFetch("/store/nova-poshta/warehouses", { city_ref: city.ref, type: locationType, q }),
        (r) => r.warehouses,
        1
    );
    const all = warehouseQuery.data?.warehouses || [];
    const listed = warehouseSearch.trim() && !found.loading ? found.results : all;
    const warehouses = picked && !listed.some((w) => w.ref === picked.ref) ? [picked, ...listed] : listed;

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

    const pickCity = (next) => {
        setCity(next);
        setCityQuery(next.name);
        setWarehouseRef("");
        setPicked(null);
        setWarehouseSearch("");
        setStreet(null);
        setStreetQuery("");
        setBuilding("");
        onSelect(null);
    };

    const pickWarehouse = (ref) => {
        setWarehouseRef(ref);
        const w = warehouses.find((x) => x.ref === ref);
        setPicked(w || null);
        onSelect(
            w
                ? { npCityRef: city.ref, npCityName: city.name, npWarehouseRef: w.ref, npWarehouseDescription: w.description }
                : null
        );
    };

    const emitCourier = (s, b) => {
        if (!s || !b.trim()) return onSelect(null);
        return onSelect({
            npCityRef: city.ref,
            npCityName: city.name,
            npStreetRef: s.ref,
            npStreetName: s.name,
            npBuilding: b.trim(),
            deliveryAddress: `${s.name}, ${b.trim()}, ${city.name}`,
        });
    };

    const courierNote = isCourier && onNoteChange && (
        <Field label={t("checkout.courierNote")}>
            {(p) => <Textarea {...p} value={note || ""} onChange={(e) => onNoteChange(e.target.value)} placeholder={t("checkout.courierNotePlaceholder")} />}
        </Field>
    );

    return (
        <Stack $gap={16}>
            <ComboField
                label={t("checkout.np.city")}
                value={cityQuery}
                onChange={(v) => {
                    setCityQuery(v);
                    if (city) {
                        setCity(null);
                        onSelect(null);
                    }
                }}
                placeholder={t("checkout.np.cityPlaceholder")}
                open={!city && cityQuery.trim().length >= 2}
                loading={cities.loading}
                error={cities.error}
                results={cities.results}
                onPick={pickCity}
                render={(c) => c.name}
            />

            {city && !isCourier && all.length >= 200 && (
                <Field label={t("checkout.np.warehouseSearch")}>
                    {(p) => (
                        <>
                            <Input {...p} value={warehouseSearch} onChange={(e) => setWarehouseSearch(e.target.value)} autoComplete="off" />
                            <Hint role="status">
                                {warehouseSearch.trim() &&
                                    (found.loading
                                        ? t("checkout.np.searching")
                                        : found.error
                                          ? t("checkout.np.lookupError")
                                          : found.results.length === 0
                                            ? t("checkout.np.noResults")
                                            : t("checkout.np.found", { count: found.results.length }))}
                            </Hint>
                        </>
                    )}
                </Field>
            )}

            {city && !isCourier && (
                <Field label={locationType === "postomat" ? t("checkout.np.postomat") : t("checkout.np.warehouse")}>
                    {(p) =>
                        warehouseQuery.isLoading ? (
                            <Hint>{t("checkout.np.searching")}</Hint>
                        ) : warehouseQuery.error ? (
                            <Notice tone="error">
                                {t("checkout.np.loadError")}{" "}
                                <Button $variant="ghost" $size="s" onClick={warehouseQuery.retry}>
                                    {t("commerce.retry")}
                                </Button>
                            </Notice>
                        ) : warehouses.length === 0 ? (
                            <Hint>{t("checkout.np.noWarehouses")}</Hint>
                        ) : (
                            <Select {...p} value={warehouseRef} onChange={(e) => pickWarehouse(e.target.value)}>
                                <option value="">
                                    {locationType === "postomat" ? t("checkout.np.postomatPlaceholder") : t("checkout.np.warehousePlaceholder")}
                                </option>
                                {warehouses.map((w) => (
                                    <option key={w.ref} value={w.ref}>
                                        {w.description}
                                    </option>
                                ))}
                            </Select>
                        )
                    }
                </Field>
            )}

            {city && isCourier && (
                <Grid2>
                    <ComboField
                        label={t("checkout.np.street")}
                        value={streetQuery}
                        onChange={(v) => {
                            setStreetQuery(v);
                            if (street) {
                                setStreet(null);
                                onSelect(null);
                            }
                        }}
                        placeholder={t("checkout.np.streetPlaceholder")}
                        open={!street && streetQuery.trim().length >= 2}
                        loading={streets.loading}
                        error={streets.error}
                        results={streets.results}
                        onPick={(s) => {
                            setStreet(s);
                            setStreetQuery(s.name);
                            emitCourier(s, building);
                        }}
                        render={(s) => s.name}
                    />
                    <Field label={t("checkout.np.building")}>
                        {(p) => (
                            <Input
                                {...p}
                                value={building}
                                placeholder={t("checkout.np.buildingPlaceholder")}
                                onChange={(e) => {
                                    setBuilding(e.target.value);
                                    emitCourier(street, e.target.value);
                                }}
                            />
                        )}
                    </Field>
                </Grid2>
            )}
            {courierNote}
        </Stack>
    );
};

export { NovaPoshtaPicker };
