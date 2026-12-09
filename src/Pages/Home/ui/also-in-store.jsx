import { ArrowRight } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Container, Heading, Section } from "@shared/styles";
import { TextLink } from "@shared/ui/Button";
import Reveal from "@shared/ui/Reveal";
import { ProductGrid } from "@widgets/ProductGrid";

import Styled from "./styled";

// Everything that is not in the hero.
const AlsoInStore = ({ products, preorders }) => {
    const { t } = useTranslation();

    return (
        <Section>
            <Container>
                <Styled.AlsoHead>
                    <Reveal>
                        <Heading>{t("home.alsoTitle")}</Heading>
                    </Reveal>
                    <TextLink as={Link} to="/shop">
                        {t("home.viewAll")} <ArrowRight size={16} />
                    </TextLink>
                </Styled.AlsoHead>
                <ProductGrid products={products} preorders={preorders} listName="home" />
            </Container>
        </Section>
    );
};

export default AlsoInStore;
