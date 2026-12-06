import { InstagramLogo } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { openConsent } from "../lib/analytics";
import { Container } from "../ui/layout";

import { Wrap, Top, Mark, Bottom, Wordmark } from "./Footer.styled";

const Footer = () => {
    const { t } = useTranslation();
    return (
        <Wrap>
            <Top>
                <div>
                    <Wordmark>teoo</Wordmark>
                    <p>{t("footer.about")}</p>
                </div>
                <div>
                    <h3>{t("footer.shop")}</h3>
                    <ul>
                        <li>
                            <Link to="/shop">{t("nav.shop")}</Link>
                        </li>
                        <li>
                            <Link to="/shop?sort=new">{t("nav.newIn")}</Link>
                        </li>
                        <li>
                            <Link to="/account">{t("nav.account")}</Link>
                        </li>
                    </ul>
                </div>
                <div>
                    <h3>{t("footer.help")}</h3>
                    <ul>
                        <li>
                            <Link to="/returns">{t("footer.returns")}</Link>
                        </li>
                        <li>
                            <Link to="/terms">{t("footer.terms")}</Link>
                        </li>
                        <li>
                            <Link to="/privacy">{t("footer.privacy")}</Link>
                        </li>
                        <li>
                            <button type="button" onClick={openConsent}>
                                {t("footer.cookies")}
                            </button>
                        </li>
                    </ul>
                </div>
            </Top>
            <Container>
                <Mark aria-hidden="true">teoo</Mark>
            </Container>
            <Bottom>
                <span>{t("footer.rights", { year: new Date().getFullYear() })}</span>
                <a href="https://www.instagram.com/teoo.shop" target="_blank" rel="noreferrer">
                    <InstagramLogo size={18} /> Instagram
                </a>
            </Bottom>
        </Wrap>
    );
};

export { Footer };
