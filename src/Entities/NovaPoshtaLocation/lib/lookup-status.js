// Status line under a Nova Poshta search field.
export const getLookupStatus = (t, { loading, error, results }) => {
    if (loading) {
        return t("checkout.np.searching");
    }

    if (error) {
        return t("checkout.np.lookupError");
    }

    if (results.length === 0) {
        return t("checkout.np.noResults");
    }

    return t("checkout.np.found", { count: results.length });
};
