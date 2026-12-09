import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { getRelated } from "@entities/ProductCard";
import { useAsync, useProductPreorders } from "@shared/lib";
import { Container, Section } from "@shared/styles";
import Reveal from "@shared/ui/Reveal";
import { ProductGrid } from "@widgets/ProductGrid";

import Styled from "./styled";

const RelatedProducts = ({ product }) => {
    const { t } = useTranslation();
    const related = useAsync(() => getRelated(product), [product.id]);
    const products = useMemo(() => related.data || [], [related.data]);
    const preorders = useProductPreorders(products);

    if (!products.length) {
        return null;
    }

    return (
        <Section>
            <Container>
                <Reveal>
                    <Styled.RelatedHeading>{t("product.related")}</Styled.RelatedHeading>
                </Reveal>
                <ProductGrid products={products} preorders={preorders} listName="related" />
            </Container>
        </Section>
    );
};

export default RelatedProducts;
