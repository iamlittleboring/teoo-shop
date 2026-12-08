import { InstagramLogo } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { openConsent } from "../lib/analytics";
import { Container, Heading } from "../ui/layout";
import { NewsletterForm } from "./NewsletterForm";

import { Wrap, Subscribe, Top, Mark, Bottom, Wordmark, Powered } from "./Footer.styled";

const Footer = () => {
    const { t } = useTranslation();
    return (
        <Wrap>
            <Subscribe>
                <div>
                    <Heading>{t("footer.newsletter.title")}</Heading>
                    <p>{t("footer.newsletter.text")}</p>
                </div>
                <NewsletterForm />
            </Subscribe>
            <Top>
                <div>
                    <Wordmark>16x16</Wordmark>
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
                <Mark aria-hidden="true">16x16</Mark>
            </Container>
            <Bottom>
                <span>{t("footer.rights", { year: new Date().getFullYear() })}</span>
                <a href="https://www.instagram.com/teoo.shop" target="_blank" rel="noreferrer">
                    <InstagramLogo size={18} /> Instagram
                </a>
            </Bottom>
            <Powered>
                powered by
                <svg viewBox="0 0 256 256" role="img" aria-label="TP">
                    <path d="M179.423 108.743C190.295 108.743 199.109 99.9293 199.109 89.0572C199.109 78.1892 190.302 69.3782 179.435 69.3715L179.423 69.3715L126.665 69.3715V226.857H87.2935V69.3715L18 69.3715V30H179.423C212.039 30 238.48 56.4408 238.48 89.0572C238.48 121.674 212.039 148.114 179.423 148.114L179.423 226.857H140.052V108.743L179.423 108.743Z" />
                </svg>
            </Powered>
        </Wrap>
    );
};

export { Footer };
