import { useTranslation } from "react-i18next";
import { Notice, Calendar } from "./styled";

export default function PreorderNotice({ preorder, compact = false }) {
    const { t, i18n } = useTranslation();
    if (!preorder) return null;
    const available = new Date(preorder.available_date);
    const validDate = Number.isFinite(available.getTime());
    const date = validDate ? available.toLocaleDateString(i18n.language, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }) : "";
    const label = t("commerce.preorder");
    if (compact) return validDate && <Calendar aria-label={label + ". " + t("commerce.expectedShipping", { date })} title={label + ": " + date}>
        <span>{t("home.presaleBadge")}</span>
        <time dateTime={available.toISOString()}>
            <strong>{available.toLocaleDateString(i18n.language, { timeZone: "UTC", day: "numeric" })}</strong>
            <small>{available.toLocaleDateString(i18n.language, { timeZone: "UTC", month: "short" })}</small>
        </time>
    </Calendar>;
    return <Notice>
        <strong>{label}</strong>
        {validDate && <time dateTime={available.toISOString()}>{t("commerce.expectedShipping", { date })}</time>}
    </Notice>;
}
