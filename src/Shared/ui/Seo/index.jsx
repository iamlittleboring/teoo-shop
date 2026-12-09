import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

import { LANG, LANGUAGES, localizedPath } from "@shared/config/i18n";
import { trackPageView } from "@shared/lib/analytics";

const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, "");
const DEFAULT_IMAGE = `${SITE_URL}/og.png`;
const DESCRIPTION_LENGTH = 160;

const OG_LOCALES = {
    uk: "uk_UA",
    en: "en_GB",
    pl: "pl_PL",
};

let lastPageKey = null;

// Per-page head tags (React 19 hoists <title>/<meta>/<link> into <head>) plus the
// SPA page_view: pages render it once their title is known, so GA gets the right title.
// Each language has its own URL (see Shared/config/i18n): canonical points at this one, hreflang at all of them.
const Seo = ({ title, description, image = DEFAULT_IMAGE, type = "website", noindex = false, jsonLd }) => {
    const { t } = useTranslation();
    const { pathname, key } = useLocation();
    const fullTitle = title ? `${title} — 16x16` : t("seo.title");
    const shortDescription = (description || t("seo.description"))
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, DESCRIPTION_LENGTH);
    const url = SITE_URL + localizedPath(LANG, pathname);

    useEffect(() => {
        // index.html carries defaults for crawlers without JS; drop them so tags aren't duplicated.
        document.querySelectorAll("[data-static-seo]").forEach((node) => node.remove());
    }, []);

    useEffect(() => {
        if (lastPageKey === key) {
            return;
        }

        lastPageKey = key;
        trackPageView();
    }, [key]);

    return (
        <>
            <title>{fullTitle}</title>
            <meta name="description" content={shortDescription} />
            <link rel="canonical" href={url} />
            {noindex && <meta name="robots" content="noindex" />}
            {!noindex &&
                LANGUAGES.map((language) => (
                    <link
                        key={language.code}
                        rel="alternate"
                        hrefLang={language.code}
                        href={SITE_URL + localizedPath(language.code, pathname)}
                    />
                ))}
            {!noindex && <link rel="alternate" hrefLang="x-default" href={SITE_URL + pathname} />}
            <meta property="og:site_name" content="16x16" />
            <meta property="og:type" content={type} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={shortDescription} />
            <meta property="og:url" content={url} />
            <meta property="og:locale" content={OG_LOCALES[LANG]} />
            <meta property="og:image" content={image} />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={shortDescription} />
            <meta name="twitter:image" content={image} />
            {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
        </>
    );
};

export default Seo;
