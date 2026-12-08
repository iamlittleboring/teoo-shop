import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Gallery, Shot, Thumb, Thumbs, Track } from "./ProductGallery.styled";

const zoom = (e) => {
    const img = e.currentTarget.querySelector("img");
    if (!img || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%`;
    img.style.transform = "scale(2)";
};

const unzoom = (e) => {
    const img = e.currentTarget.querySelector("img");
    if (img) img.style.transform = "";
};

const ProductGallery = ({ images, name }) => {
    const { t } = useTranslation();
    const track = useRef(null);
    const [active, setActive] = useState(0);
    const show = (i) => track.current.scrollTo({ left: i * track.current.clientWidth });

    return (
        <Gallery>
            <Track ref={track} onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
                {images.map((src, i) => (
                    <Shot key={src + i} onPointerMove={zoom} onPointerLeave={unzoom}>
                        {src && <img src={src} alt={i === 0 ? name : `${name}, ${t("product.image", { n: i + 1 })}`} loading={i > 1 ? "lazy" : "eager"} />}
                    </Shot>
                ))}
            </Track>
            {images.length > 1 && (
                <Thumbs>
                    {images.map((src, i) => (
                        <Thumb key={src + i} type="button" aria-label={t("product.image", { n: i + 1 })} aria-current={i === active} onMouseEnter={() => show(i)} onClick={() => show(i)}>
                            <img src={src} alt="" loading="lazy" />
                        </Thumb>
                    ))}
                </Thumbs>
            )}
        </Gallery>
    );
};

export { ProductGallery };
