// A copy of `params` with `patch` applied: an empty value removes the key, an array sets every item.
export const patchSearchParams = (params, patch) => {
    const nextParams = new URLSearchParams(params);

    Object.entries(patch).forEach(([key, value]) => {
        nextParams.delete(key);

        if (Array.isArray(value)) {
            value.forEach((item) => nextParams.append(key, item));
            return;
        }

        if (value) {
            nextParams.set(key, value);
        }
    });

    return nextParams;
};
