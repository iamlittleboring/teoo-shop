import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ProductCard } from "@entities/ProductCard";
import { useProductsList } from "@shared/lib";
import { useProductPreorders } from "@shared/lib/use-preorders";
import { Container, Text } from "@shared/styles";
import LoadingState from "@shared/ui/LoadingState";
import SectionTitle from "@shared/ui/SectionTitle";
import arrowIcon from "@shared/assets/images/arrow-right.svg";
import { HomeIntro } from "@widgets/HomeIntro";
import Styled from "./styled";

const IN_STOCK_LIMIT = 6;

const Home = () => {
    const { t } = useTranslation();
    const { data: products, isLoading, error } = useProductsList();
    const preorderState = useProductPreorders(products);

    if (isLoading || preorderState.isLoading) {
        return <Styled.Page><Container><LoadingState message={t("common.loadingProducts")} fullPage /></Container></Styled.Page>;
    }
    if (error) {
        return <Styled.Page><Container><Text role="alert">{t(error)}</Text></Container></Styled.Page>;
    }

    const { preorderByProduct } = preorderState;
    const presales = products
        .filter(product => preorderByProduct.has(product.id))
        .sort((a, b) => new Date(preorderByProduct.get(a.id).available_date) - new Date(preorderByProduct.get(b.id).available_date));
    const heroProduct = presales.find(product => product.image);
    const heroPresale = heroProduct ? { product: heroProduct, preorder: preorderByProduct.get(heroProduct.id) } : null;
    const morePresales = presales.filter(product => product.id !== heroProduct?.id);
    const inStock = products.filter(product => !preorderByProduct.has(product.id));

    return <Styled.Page>
        <Container>
            <HomeIntro products={products} presale={heroPresale} />

            {morePresales.length > 0 && <Styled.Block aria-labelledby="home-presales">
                <SectionTitle as="h2" id="home-presales">{t("home.presales")}</SectionTitle>
                <Styled.Products>{morePresales.map(product => <ProductCard
                    key={product.id} product={product} variant={product.cardVariant}
                    preorder={preorderByProduct.get(product.id)} purchaseLink
                />)}</Styled.Products>
            </Styled.Block>}

            {inStock.length > 0 && <Styled.Block aria-labelledby="home-in-stock">
                <SectionTitle as="h2" id="home-in-stock">{t("home.inStock")}</SectionTitle>
                <Styled.Products>{inStock.slice(0, IN_STOCK_LIMIT).map(product => <ProductCard
                    key={product.id} product={product} variant={product.cardVariant}
                />)}</Styled.Products>
                {inStock.length > IN_STOCK_LIMIT && <Styled.More to="/search">
                    {t("home.shop")}<img src={arrowIcon} alt="" aria-hidden="true" />
                </Styled.More>}
            </Styled.Block>}

            {products.length === 0 && <Styled.Empty>
                <Text>{t("searchPage.empty")}</Text>
                <Link to="/search">{t("home.shop")}</Link>
            </Styled.Empty>}
        </Container>
    </Styled.Page>;
};
export default Home;
