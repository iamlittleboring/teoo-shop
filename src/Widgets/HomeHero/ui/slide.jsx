import { ArrowUpRight } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { formatDate } from "@shared/lib";
import Price from "@shared/ui/Price";

import Countdown from "./countdown";
import Styled from "./styled";

const DAY_FORMAT = { day: "numeric", month: "long" };
const START_FORMAT = { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" };

// Ink-coloured button so it reads on every slide palette.
const Cta = ({ to, children }) => {
    return (
        <Styled.HeroButton as={Link} to={to}>
            {children}
            <Styled.CtaIcon aria-hidden="true">
                <ArrowUpRight size={16} />
            </Styled.CtaIcon>
        </Styled.HeroButton>
    );
};

const ProductSlide = ({ slide }) => {
    const { t } = useTranslation();

    return (
        <>
            <Styled.BigName>{slide.name}</Styled.BigName>
            {slide.look.text && <Styled.Lead>{slide.look.text}</Styled.Lead>}
            {slide.productId && (
                <Styled.Meta>
                    <strong>
                        <Price amount={slide.price} original={slide.originalPrice} />
                    </strong>
                    {slide.label && <span>{slide.label}</span>}
                </Styled.Meta>
            )}
            <Cta to={slide.to}>{t("home.viewProduct")}</Cta>
        </>
    );
};

// A presale slide is built around its countdown.
const PresaleSlide = ({ slide, index, onExpire }) => {
    const { t, i18n } = useTranslation();
    const { presale } = slide;
    const isUpcoming = presale.phase === "upcoming";

    return (
        <>
            <Styled.Label>{isUpcoming ? t("home.presaleStartsIn") : t("home.presaleEndsIn")}</Styled.Label>
            <Countdown key={`${index}-${presale.target}`} target={presale.target} onDone={onExpire} />
            <Styled.NameBlock>
                <Styled.Name>{slide.name}</Styled.Name>
                {slide.look.text && <Styled.Lead>{slide.look.text}</Styled.Lead>}
                <Styled.Meta>
                    <strong>
                        <Price amount={slide.price} original={slide.originalPrice} />
                    </strong>
                    {isUpcoming && (
                        <span>
                            {t("home.startsOn", { date: formatDate(presale.startsAt, i18n.language, START_FORMAT) })}
                        </span>
                    )}
                    <span>
                        {t("commerce.shipsOn", { date: formatDate(presale.endsAt, i18n.language, DAY_FORMAT) })}
                    </span>
                </Styled.Meta>
            </Styled.NameBlock>
            <Cta to={slide.to}>{isUpcoming ? t("home.details") : t("product.preorder")}</Cta>
        </>
    );
};

const Slide = ({ slide, index, onExpire }) => {
    if (!slide.presale) {
        return <ProductSlide slide={slide} />;
    }

    return <PresaleSlide slide={slide} index={index} onExpire={onExpire} />;
};

export default Slide;
