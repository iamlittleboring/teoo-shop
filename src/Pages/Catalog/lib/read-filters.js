import { DEFAULT_SORT, SORTS } from "../config";

// Filters live in the URL; collection and category pages take theirs from the path.
export const readFilters = (params, { slug, categorySlug }) => {
    const sort = params.get("sort");

    return {
        q: params.get("q") || "",
        category: categorySlug || params.get("category") || "",
        collection: slug || params.get("collection") || "",
        type: params.get("type") || "",
        sizes: params.getAll("size"),
        min: params.get("min") || "",
        max: params.get("max") || "",
        stock: params.get("stock") === "1",
        presale: params.get("presale") === "1",
        sort: SORTS.includes(sort) ? sort : DEFAULT_SORT,
    };
};
