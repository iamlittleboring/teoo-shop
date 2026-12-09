import { MagnifyingGlass } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import Styled from "./styled";

const SearchForm = ({ query, onSearch }) => {
    const { t } = useTranslation();
    const [draftQuery, setDraftQuery] = useState(query);
    const [lastQuery, setLastQuery] = useState(query);

    // The search box follows the URL query when it changes (e.g. back/forward).
    if (lastQuery !== query) {
        setLastQuery(query);
        setDraftQuery(query);
    }

    const handleOnSubmit = (event) => {
        event.preventDefault();
        onSearch(draftQuery.trim());
    };

    return (
        <Styled.SearchForm role="search" onSubmit={handleOnSubmit}>
            <MagnifyingGlass size={22} />
            <input
                value={draftQuery}
                onChange={(event) => setDraftQuery(event.target.value)}
                placeholder={t("catalog.searchPlaceholder")}
                aria-label={t("nav.search")}
                type="search"
            />
        </Styled.SearchForm>
    );
};

export default SearchForm;
