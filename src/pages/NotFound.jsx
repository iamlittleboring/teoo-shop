import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Button } from "../ui/Button";
import { Display, Muted } from "../ui/layout";
import { MaskLines, Page } from "../ui/motion";
import { Seo } from "../lib/seo";

import { Shell, NotFoundContent } from "./NotFound.styled";
const NotFoundPage = () => {
    const { t } = useTranslation();
    return (
        <Page>
            <Seo title={t("notFound.title")} noindex />
            <Shell>
                <NotFoundContent $gap={24}>
                    <Display>
                        <MaskLines lines={["404", t("notFound.title")]} />
                    </Display>
                    <Muted>{t("notFound.text")}</Muted>
                    <Button as={Link} to="/">
                        {t("notFound.cta")}
                    </Button>
                </NotFoundContent>
            </Shell>
        </Page>
    );
};

export default NotFoundPage;
