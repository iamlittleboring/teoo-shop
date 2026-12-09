import { List, MagnifyingGlass, Tote, User, X } from "@phosphor-icons/react";
import { AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router-dom";

import { ToggleLanguage } from "@features/ToggleLanguage";
import { ToggleTheme } from "@features/ToggleTheme";
import { useCart } from "@shared/lib";
import { IconButton } from "@shared/ui/Button";
import Drawer from "@shared/ui/Drawer";

import SearchPanel from "./search-panel";
import Styled from "./styled";

const SCROLLED_OFFSET = 8;
const COUNT_SPRING = { type: "spring", stiffness: 500, damping: 26 };

const Header = () => {
    const { t } = useTranslation();
    const { itemCount, open: openCart } = useCart();
    const location = useLocation();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const { scrollY } = useScroll();

    useMotionValueEvent(scrollY, "change", (y) => {
        const nextIsScrolled = y > SCROLLED_OFFSET;

        if (nextIsScrolled !== isScrolled) {
            setIsScrolled(nextIsScrolled);
        }
    });

    // Close the menu and search on navigation (state adjusted during render, not in an effect).
    const route = location.pathname + location.search;
    const [lastRoute, setLastRoute] = useState(route);

    if (lastRoute !== route) {
        setLastRoute(route);
        setIsMenuOpen(false);
        setIsSearchOpen(false);
    }

    const handleOnMenuOpen = () => {
        setIsMenuOpen(true);
    };

    const handleOnMenuClose = () => {
        setIsMenuOpen(false);
    };

    const handleOnSearchToggle = () => {
        setIsSearchOpen((isOpen) => !isOpen);
    };

    const handleOnSearchClose = () => {
        setIsSearchOpen(false);
    };

    return (
        <Styled.Box $scrolled={isScrolled || isSearchOpen}>
            <Styled.Inner>
                <Styled.Left>
                    <IconButton onClick={handleOnMenuOpen} aria-label={t("nav.menu")}>
                        <List size={22} />
                    </IconButton>
                </Styled.Left>
                <Styled.Logo to="/">16x16</Styled.Logo>
                <Styled.Nav aria-label={t("nav.menu")}>
                    <NavLink to="/shop" end>
                        {t("nav.shop")}
                    </NavLink>
                    <Link to="/shop?sort=new">{t("nav.newIn")}</Link>
                </Styled.Nav>
                <Styled.Actions>
                    <Styled.DesktopOnly>
                        <ToggleLanguage id="head-lang" />
                        <ToggleTheme id="head-theme" />
                    </Styled.DesktopOnly>
                    <IconButton onClick={handleOnSearchToggle} aria-label={t("nav.search")} aria-expanded={isSearchOpen}>
                        {isSearchOpen ? <X size={21} /> : <MagnifyingGlass size={21} />}
                    </IconButton>
                    <Styled.DesktopInline as="span">
                        <IconButton as={Link} to="/account" aria-label={t("nav.account")}>
                            <User size={21} />
                        </IconButton>
                    </Styled.DesktopInline>
                    <IconButton onClick={openCart} aria-label={`${t("nav.cart")} (${itemCount})`}>
                        <Tote size={21} />
                        <AnimatePresence>
                            {itemCount > 0 && (
                                <Styled.Count
                                    key={itemCount}
                                    initial={{ scale: 0.4, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.4, opacity: 0 }}
                                    transition={COUNT_SPRING}
                                >
                                    {itemCount}
                                </Styled.Count>
                            )}
                        </AnimatePresence>
                    </IconButton>
                </Styled.Actions>
            </Styled.Inner>

            <AnimatePresence initial={false}>
                {isSearchOpen && <SearchPanel query={searchQuery} onQueryChange={setSearchQuery} onClose={handleOnSearchClose} />}
            </AnimatePresence>

            <Drawer open={isMenuOpen} onClose={handleOnMenuClose} title={t("nav.menu")} side="left" width="380px">
                <Styled.MenuList>
                    <Link to="/">{t("nav.home")}</Link>
                    <Link to="/shop">{t("nav.shop")}</Link>
                    <Link to="/shop?sort=new">{t("nav.newIn")}</Link>
                    <Link to="/account">{t("nav.account")}</Link>
                </Styled.MenuList>
                <Styled.MenuFoot>
                    <div>
                        <span>{t("nav.language")}</span>
                        <ToggleLanguage id="menu-lang" />
                    </div>
                    <div>
                        <span>{t("nav.theme")}</span>
                        <ToggleTheme id="menu-theme" />
                    </div>
                </Styled.MenuFoot>
            </Drawer>
        </Styled.Box>
    );
};

export default Header;
