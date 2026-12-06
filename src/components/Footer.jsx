import { InstagramLogo } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import styled from "styled-components";

import { openConsent } from "../lib/analytics";
import { Container } from "../ui/layout";

const Wrap = styled.footer`
    margin-top: 96px;
    border-top: 1px solid ${({ theme }) => theme.color.line};
`;

const Top = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 56px;
    padding-bottom: 40px;
    @media (min-width: 768px) {
        grid-template-columns: 2fr 1fr 1fr;
    }
    p {
        color: ${({ theme }) => theme.color.muted};
        max-width: 32ch;
        margin-top: 12px;
    }
    h3 {
        font-size: 0.875rem;
        font-weight: 560;
        margin-bottom: 14px;
    }
    ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 10px;
    }
    li a,
    li button {
        padding: 0;
        border: 0;
        background: none;
        font: inherit;
        cursor: pointer;
        color: ${({ theme }) => theme.color.muted};
        transition: color 0.3s;
        &:hover {
            color: ${({ theme }) => theme.color.text};
        }
    }
`;

const Mark = styled.div`
    font-size: clamp(5rem, 20vw, 16rem);
    font-weight: 700;
    letter-spacing: -0.08em;
    line-height: 0.75;
    color: ${({ theme }) => theme.color.surface};
    user-select: none;
    overflow: hidden;
    padding-top: 0.05em;
`;

const Bottom = styled(Container)`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 20px;
    padding-bottom: 24px;
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
    a {
        display: inline-flex;
        gap: 8px;
        align-items: center;
    }
`;

const Footer = () => {
    const { t } = useTranslation();
    return (
        <Wrap>
            <Top>
                <div>
                    <strong style={{ fontSize: "1.5rem", letterSpacing: "-0.07em" }}>teoo</strong>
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
