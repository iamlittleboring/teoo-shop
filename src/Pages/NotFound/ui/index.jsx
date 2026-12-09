import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Display, Muted } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import MaskLines from "@shared/ui/MaskLines";
import Page from "@shared/ui/Page";
import Seo from "@shared/ui/Seo";

import Styled from "./styled";

const NotFoundPage = () => {
    const { t } = useTranslation();

    return (
        <Page>
            <Seo title={t("notFound.title")} noindex />
            <Styled.Box>
                <Styled.Content $gap={24}>
                    <Display>
                        <MaskLines lines={["404", t("notFound.title")]} />
                    </Display>
                    <Muted>{t("notFound.text")}</Muted>
                    <Button as={Link} to="/">
                        {t("notFound.cta")}
                    </Button>
                </Styled.Content>
            </Styled.Box>
        </Page>
    );
};

export default NotFoundPage;
