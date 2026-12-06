import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { sdk } from "../lib/medusa";
import { useAsync } from "../lib/useAsync";
import { Button } from "../ui/Button";
import { Notice } from "../ui/feedback";
import { Field, Grid2, Hint, Input, Select, Textarea } from "../ui/form";
import { Stack } from "../ui/layout";

const Combo = styled.div`
    position: relative;
`;

const Options = styled.ul`
    position: absolute;
    z-index: 5;
    left: 0;
    right: 0;
    top: calc(100% + 4px);
    max-height: 260px;
    overflow-y: auto;
    margin: 0;
    padding: 4px 0;
    list-style: none;
    background: ${({ theme }) => theme.color.elevated};
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    box-shadow: ${({ theme }) => theme.shadow};
    li > button {
        width: 100%;
        text-align: left;
        padding: 10px 16px;
        border: 0;
        background: transparent;
        &:hover,
        &:focus-visible {
            background: ${({ theme }) => theme.color.surface};
            outline: none;
        }
    }
    li[data-info] {
        padding: 10px 16px;
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.875rem;
    }
`;

// [custom] backend proxy to Nova Poshta; `configured: false` means it has no API key and the picker
// falls back to manual entry. Identical lookups share one promise (the proxy answers 502 to bursts of
// identical requests); a failure is retried once, then evicted so a later call can try again.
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
const useLookup = (query, enabled, fetcher, pick) => {
    const q = enabled ? query.trim() : "";
    const [state, setState] = useState({ q: "", results: [], configured: true });
    const fetchRef = useRef(fetcher);
    useEffect(() => {
        fetchRef.current = fetcher;
    });
    useEffect(() => {
        if (q.length < 2) return undefined;
        let cancelled = false;
        const timer = setTimeout(() => {
            fetchRef
                .current(q)
                .then((res) => !cancelled && setState({ q, results: pick(res) || [], configured: res?.configured !== false }))
                .catch(() => !cancelled && setState((s) => ({ ...s, q, results: [] })));
        }, 280);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q]);
    if (q.length < 2) return { results: [], loading: false, configured: state.configured };
    return { results: state.results, loading: state.q !== q, configured: state.configured };
};

const ComboField = ({ label, value, onChange, placeholder, open, loading, results, onPick, render }) => {
    const { t } = useTranslation();
    return (
        <Field label={label}>
            {(props) => (
                <Combo>
                    <Input {...props} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" />
                    {open && (
                        <Options>
                            {loading && <li data-info>{t("checkout.np.searching")}</li>}
                            {!loading && results.length === 0 && <li data-info>{t("checkout.np.noResults")}</li>}
                            {results.map((r) => (
                                <li key={r.ref}>
                                    <button type="button" onClick={() => onPick(r)}>
                                        {render(r)}
                                    </button>
                                </li>
                            ))}
                        </Options>
                    )}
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
    const [streetQuery, setStreetQuery] = useState("");
    const [street, setStreet] = useState(null);
    const [building, setBuilding] = useState("");
    const [manual, setManual] = useState({ city: "", detail: "" });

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
    const warehouses = warehouseQuery.data?.warehouses || [];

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
        setStreet(null);
        setStreetQuery("");
        setBuilding("");
        onSelect(null);
    };

    const pickWarehouse = (ref) => {
        setWarehouseRef(ref);
        const w = warehouses.find((x) => x.ref === ref);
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

    if (!cities.configured) {
        const changeManual = (patch) => {
            const next = { ...manual, ...patch };
            setManual(next);
            onSelect(
                next.city.trim() && next.detail.trim()
                    ? isCourier
                        ? { npCityName: next.city.trim(), deliveryAddress: `${next.detail.trim()}, ${next.city.trim()}` }
                        : { npCityName: next.city.trim(), npWarehouseNumber: next.detail.trim() }
                    : null
            );
        };
        return (
            <Stack $gap={16}>
                <Notice>{t("checkout.np.manualNote")}</Notice>
                <Grid2>
                    <Field label={t("checkout.np.manualCity")}>
                        {(p) => <Input {...p} value={manual.city} onChange={(e) => changeManual({ city: e.target.value })} />}
                    </Field>
                    <Field label={isCourier ? t("checkout.np.manualStreet") : t("checkout.np.manualWarehouse")}>
                        {(p) => <Input {...p} value={manual.detail} onChange={(e) => changeManual({ detail: e.target.value })} />}
                    </Field>
                </Grid2>
                {courierNote}
            </Stack>
        );
    }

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
                results={cities.results}
                onPick={pickCity}
                render={(c) => c.name}
            />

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
