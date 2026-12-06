import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Button } from "../ui/Button";
import { Container, Display, Muted, Stack } from "../ui/layout";
import { MaskLines, Page } from "../ui/motion";
import { Seo } from "../lib/seo";

const NotFoundPage = () => {
    const { t } = useTranslation();
    return (
        <Page>
            <Seo title={t("notFound.title")} noindex />
            <Container style={{ paddingTop: 80 }}>
                <Stack $gap={24} style={{ justifyItems: "start" }}>
                    <Display>
                        <MaskLines lines={["404", t("notFound.title")]} />
                    </Display>
                    <Muted>{t("notFound.text")}</Muted>
                    <Button as={Link} to="/">
                        {t("notFound.cta")}
                    </Button>
                </Stack>
            </Container>
        </Page>
    );
};

export default NotFoundPage;
