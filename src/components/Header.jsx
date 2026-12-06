import { List, MagnifyingGlass, Tote, User, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";

import { useCart } from "../lib/cart";
import { IconButton } from "../ui/Button";
import { Container } from "../ui/layout";
import { EASE } from "../ui/motion";
import { Drawer } from "./Drawer";
import { LanguageSwitch, ThemeSwitch } from "./Switchers";

const Bar = styled.header`
    position: sticky;
    top: 0;
    z-index: ${({ theme }) => theme.z.header};
    background: color-mix(in srgb, ${({ theme }) => theme.color.bg} 86%, transparent);
    backdrop-filter: blur(14px) saturate(140%);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
    border-bottom: 1px solid ${({ theme, $scrolled }) => ($scrolled ? theme.color.line : "transparent")};
    transition: border-color 0.4s;
`;

const Inner = styled(Container)`
    height: ${({ theme }) => theme.layout.header};
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 16px;
`;

const Logo = styled(Link)`
    justify-self: center;
    font-size: 1.625rem;
    font-weight: 700;
    letter-spacing: -0.07em;
    line-height: 1;
    @media (min-width: 1024px) {
        justify-self: start;
        grid-column: 1;
        grid-row: 1;
    }
`;

const Nav = styled.nav`
    display: none;
    @media (min-width: 1024px) {
        display: flex;
        gap: 28px;
        grid-column: 2;
        grid-row: 1;
    }
    a {
        position: relative;
        font-size: 0.9375rem;
        font-weight: 500;
        color: ${({ theme }) => theme.color.muted};
        transition: color 0.3s;
        &:hover,
        &.active {
            color: ${({ theme }) => theme.color.text};
        }
    }
`;

const Actions = styled.div`
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    grid-column: 3;
    grid-row: 1;
`;

const Left = styled.div`
    display: flex;
    grid-column: 1;
    grid-row: 1;
    @media (min-width: 1024px) {
        display: none;
    }
`;

const DesktopOnly = styled.div`
    display: none;
    @media (min-width: 1024px) {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-right: 8px;
    }
`;

const Count = styled(motion.span)`
    position: absolute;
    top: 3px;
    right: 1px;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    font-size: 0.6875rem;
    font-weight: 650;
    background: ${({ theme }) => theme.color.accent};
    color: ${({ theme }) => theme.color.accentText};
`;

const SearchPanel = styled(motion.div)`
    overflow: hidden;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    form {
        display: flex;
        align-items: center;
        gap: 12px;
        height: 88px;
    }
    input {
        flex: 1;
        min-width: 0;
        border: 0;
        background: transparent;
        font-size: clamp(1.25rem, 3vw, 2rem);
        font-weight: 500;
        letter-spacing: -0.03em;
        &::placeholder {
            color: ${({ theme }) => theme.color.muted};
        }
        &:focus {
            outline: none;
        }
    }
`;

const MenuList = styled.nav`
    display: grid;
    padding: 12px 24px;
    a {
        padding: 14px 0;
        font-size: 1.75rem;
        font-weight: 600;
        letter-spacing: -0.04em;
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
`;

const MenuFoot = styled.div`
    display: grid;
    gap: 16px;
    padding: 24px;
    span {
        display: block;
        font-size: 0.8125rem;
        color: ${({ theme }) => theme.color.muted};
        margin-bottom: 8px;
    }
`;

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
                    <DesktopOnly as="span" style={{ margin: 0 }}>
                        <IconButton as={Link} to="/account" aria-label={t("nav.account")}>
                            <User size={21} />
                        </IconButton>
                    </DesktopOnly>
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
