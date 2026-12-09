import { useTranslation } from "react-i18next";

import { SORTS } from "../config";

const SortOptions = () => {
    const { t } = useTranslation();

    return SORTS.map((sort) => (
        <option key={sort} value={sort}>
            {t(`catalog.sorts.${sort}`)}
        </option>
    ));
};

export default SortOptions;
