import { List, MagnifyingGlass, Tote, User, X } from "@phosphor-icons/react";
import { AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import { useCart } from "../lib/cart";
import { IconButton } from "../ui/Button";
import { Container } from "../ui/layout";
import { EASE } from "../ui/motion";
import { Drawer } from "./Drawer";
import { LanguageSwitch, ThemeSwitch } from "./Switchers";

import { Bar, Inner, Logo, Nav, Actions, Left, DesktopOnly, Count, SearchPanel, MenuList, MenuFoot, DesktopInline } from "./Header.styled";

const Header = () => {
    const { t } = useTranslation();
    const { itemCount, open: openCart } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState("");
    const inputRef = useRef(null);
    const { scrollY } = useScroll();

    useMotionValueEvent(scrollY, "change", (y) => {
        const next = y > 8;
        if (next !== scrolled) setScrolled(next);
    });

    // Close the menu and search on navigation (state adjusted during render, not in an effect).
    const route = location.pathname + location.search;
    const [lastRoute, setLastRoute] = useState(route);
    if (lastRoute !== route) {
        setLastRoute(route);
        setMenuOpen(false);
        setSearchOpen(false);
    }

    useEffect(() => {
        if (searchOpen) inputRef.current?.focus();
    }, [searchOpen]);

    const submitSearch = (event) => {
        event.preventDefault();
        const q = query.trim();
        navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
        setQuery("");
    };

    return (
        <Bar $scrolled={scrolled || searchOpen}>
            <Inner>
                <Left>
                    <IconButton onClick={() => setMenuOpen(true)} aria-label={t("nav.menu")}>
                        <List size={22} />
                    </IconButton>
                </Left>
                <Logo to="/" aria-label="teoo">
                    teoo
                </Logo>
                <Nav aria-label="Main">
                    <NavLink to="/shop" end>
                        {t("nav.shop")}
                    </NavLink>
                    <Link to="/shop?sort=new">{t("nav.newIn")}</Link>
                </Nav>
                <Actions>
                    <DesktopOnly>
                        <LanguageSwitch id="head-lang" />
                        <ThemeSwitch id="head-theme" />
                    </DesktopOnly>
                    <IconButton
                        onClick={() => setSearchOpen((s) => !s)}
                        aria-label={t("nav.search")}
                        aria-expanded={searchOpen}
                    >
                        {searchOpen ? <X size={21} /> : <MagnifyingGlass size={21} />}
                    </IconButton>
                    <DesktopInline as="span">
                        <IconButton as={Link} to="/account" aria-label={t("nav.account")}>
                            <User size={21} />
                        </IconButton>
                    </DesktopInline>
                    <IconButton onClick={openCart} aria-label={`${t("nav.cart")} (${itemCount})`}>
                        <Tote size={21} />
                        <AnimatePresence>
                            {itemCount > 0 && (
                                <Count
                                    key={itemCount}
                                    initial={{ scale: 0.4, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.4, opacity: 0 }}
                                    transition={{ type: "spring", stiffness: 500, damping: 26 }}
                                >
                                    {itemCount}
                                </Count>
                            )}
                        </AnimatePresence>
                    </IconButton>
                </Actions>
            </Inner>
            <AnimatePresence initial={false}>
                {searchOpen && (
                    <SearchPanel
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <Container>
                            <form onSubmit={submitSearch} role="search">
                                <MagnifyingGlass size={24} />
                                <input
                                    ref={inputRef}
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder={t("catalog.searchPlaceholder")}
                                    aria-label={t("nav.search")}
                                    onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
                                />
                            </form>
                        </Container>
                    </SearchPanel>
                )}
            </AnimatePresence>

            <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} title={t("nav.menu")} side="left" width="380px">
                <MenuList>
                    <Link to="/">{t("nav.home")}</Link>
                    <Link to="/shop">{t("nav.shop")}</Link>
                    <Link to="/shop?sort=new">{t("nav.newIn")}</Link>
                    <Link to="/account">{t("nav.account")}</Link>
                </MenuList>
                <MenuFoot>
                    <div>
                        <span>{t("nav.language")}</span>
                        <LanguageSwitch id="menu-lang" />
                    </div>
                    <div>
                        <span>{t("nav.theme")}</span>
                        <ThemeSwitch id="menu-theme" />
                    </div>
                </MenuFoot>
            </Drawer>
        </Bar>
    );
};

export { Header };
