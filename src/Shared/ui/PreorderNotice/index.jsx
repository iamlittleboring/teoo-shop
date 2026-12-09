import { useTranslation } from "react-i18next";

import { formatDate } from "@shared/lib/format-date";
import Notice from "@shared/ui/Notice";

const PreorderNotice = ({ preorder }) => {
    const { t, i18n } = useTranslation();

    if (!preorder) {
        return null;
    }

    const date = formatDate(preorder.available_date, i18n.language);

    return (
        <Notice tone="info">
            <strong>{t("commerce.preorder")}</strong>
            {date && <span>. {t("commerce.shipsOn", { date })}</span>}
        </Notice>
    );
};

export default PreorderNotice;
