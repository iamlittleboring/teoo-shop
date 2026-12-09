import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { zoomIn, zoomOut } from "../lib/zoom-position";
import Styled from "./styled";

const ImageViewer = ({ images, name }) => {
    const { t } = useTranslation();
    const trackRef = useRef(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const showImage = (index) => {
        trackRef.current.scrollTo({ left: index * trackRef.current.clientWidth });
    };

    const handleOnScroll = (event) => {
        const { scrollLeft, clientWidth } = event.currentTarget;
        setActiveIndex(Math.round(scrollLeft / clientWidth));
    };

    const getAlt = (index) => {
        if (index === 0) {
            return name;
        }

        return `${name}, ${t("product.image", { n: index + 1 })}`;
    };

    return (
        <Styled.Box>
            <Styled.Track ref={trackRef} onScroll={handleOnScroll}>
                {images.map((src, index) => (
                    <Styled.Shot key={src + index} onPointerMove={zoomIn} onPointerLeave={zoomOut}>
                        {src && <img src={src} alt={getAlt(index)} loading={index > 1 ? "lazy" : "eager"} />}
                    </Styled.Shot>
                ))}
            </Styled.Track>
            {images.length > 1 && (
                <Styled.Thumbs>
                    {images.map((src, index) => (
                        <Styled.Thumb
                            key={src + index}
                            type="button"
                            aria-label={t("product.image", { n: index + 1 })}
                            aria-current={index === activeIndex}
                            onMouseEnter={() => showImage(index)}
                            onClick={() => showImage(index)}
                        >
                            <img src={src} alt="" loading="lazy" />
                        </Styled.Thumb>
                    ))}
                </Styled.Thumbs>
            )}
        </Styled.Box>
    );
};

export default ImageViewer;
