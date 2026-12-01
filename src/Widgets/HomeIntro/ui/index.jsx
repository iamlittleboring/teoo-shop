import { useTranslation } from "react-i18next";
import arrow from "@shared/assets/images/arrow-right.svg";
import mascot from "@shared/assets/images/small-logo.png";
import Styled from "./styled";

const formatDate = (value, language) => {
    const date = new Date(value);
    return Number.isFinite(date.getTime())
        ? date.toLocaleDateString(language, { timeZone: "UTC", day: "numeric", month: "long" })
        : "";
};

// One hero for the home page. With an active presale it sells that drop
// (product, dispatch date, pre-order CTA); otherwise it is the brand hero.
const HomeIntro = ({ products, presale = null }) => {
    const { t, i18n } = useTranslation();
    const photographed = products.filter(product => product.image);
    const primary = presale?.product || photographed[0];
    if (!primary) return null;

    const pool = presale ? [primary, ...photographed.filter(product => product.id !== primary.id)] : photographed;
    const photos = [
        ...pool.map(product => ({ ...product, photo: product.image })),
        ...(primary.images || []).filter(image => image !== primary.image).map(image => ({ ...primary, photo: image })),
    ].slice(0, 3);
    const date = presale && formatDate(presale.preorder.available_date, i18n.resolvedLanguage);

    return <Styled.Section aria-labelledby="home-hero-title">
        <Styled.Layout>
            <Styled.Copy>
                <Styled.Title id="home-hero-title">
                    {presale
                        ? <>{t("home.hero.presaleLead")}<span>{t("home.hero.presaleAccent")}</span></>
                        : <>TEOO<span>SHOP.</span></>}
                </Styled.Title>
                <Styled.Lead>
                    {presale ? <><strong>{primary.name}</strong>{date && ` ${t("home.hero.shipsOn", { date })}`}</> : t("home.intro")}
                </Styled.Lead>
                <Styled.Cta to={presale ? `/product/${primary.id}` : "/search"}>
                    {presale ? t("home.hero.preorderCta") : t("home.shop")}
                    <img src={arrow} alt="" aria-hidden="true" />
                </Styled.Cta>
            </Styled.Copy>
            <Styled.Collage>
                {photos.map((product, index) => <Styled.Photo
                    key={product.id + product.photo} $position={index}
                    to={`/product/${product.id}`} aria-label={product.name}
                >
                    <Styled.PhotoImage src={product.photo} alt="" loading={index === 0 ? "eager" : "lazy"} />
                </Styled.Photo>)}
                <Styled.Mascot src={mascot} alt="" aria-hidden="true" />
            </Styled.Collage>
        </Styled.Layout>
    </Styled.Section>;
};
export default HomeIntro;
