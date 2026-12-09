import { MagnifyingGlass } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { EASE } from "@shared/config/motion";
import { Container } from "@shared/styles";

import Styled from "./styled";

// The query lives in Header, so it survives closing and reopening the panel.
const SearchPanel = ({ query, onQueryChange, onClose }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleOnSubmit = (event) => {
        event.preventDefault();

        const trimmedQuery = query.trim();

        if (trimmedQuery) {
            navigate(`/shop?q=${encodeURIComponent(trimmedQuery)}`);
        } else {
            navigate("/shop");
        }

        onQueryChange("");
    };

    const handleOnKeyDown = (event) => {
        if (event.key === "Escape") {
            onClose();
        }
    };

    return (
        <Styled.SearchPanel
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
        >
            <Container>
                <form onSubmit={handleOnSubmit} role="search">
                    <MagnifyingGlass size={24} />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        placeholder={t("catalog.searchPlaceholder")}
                        aria-label={t("nav.search")}
                        onKeyDown={handleOnKeyDown}
                    />
                </form>
            </Container>
        </Styled.SearchPanel>
    );
};

export default SearchPanel;
