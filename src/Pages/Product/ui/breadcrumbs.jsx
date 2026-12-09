import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import Styled from "./styled";

const Breadcrumbs = ({ category }) => {
    const { t } = useTranslation();

    return (
        <Styled.Crumbs aria-label="Breadcrumb">
            <Link to="/shop">{t("nav.shop")}</Link>
            {category && (
                <>
                    {" / "}
                    <Link to={`/category/${encodeURIComponent(category.handle)}`}>{category.name}</Link>
                </>
            )}
        </Styled.Crumbs>
    );
};

export default Breadcrumbs;
