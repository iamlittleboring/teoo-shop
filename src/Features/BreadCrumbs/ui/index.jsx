import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import Styled from "./styled";

const BreadCrumbs = ({ items = [] }) => {
    const { t } = useTranslation();

    return (
        <Styled.Box>
            <Styled.Item>
                <Link to="/">{t("common.home")}</Link>
            </Styled.Item>
            {items.map((item) => (
                <Styled.Item key={`${item.label}-${item.to || "current"}`}>
                    {item.to ? <Link to={item.to}>{item.label}</Link> : item.label}
                </Styled.Item>
            ))}
        </Styled.Box>
    );
};

export default BreadCrumbs;
