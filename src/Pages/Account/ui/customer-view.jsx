import { AnimatePresence, motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { EASE, TAB_SPRING } from "@shared/config/motion";
import { patchSearchParams } from "@shared/lib";
import { Display } from "@shared/styles";
import MaskLines from "@shared/ui/MaskLines";

import Styled from "./styled";
import TABS from "./tabs";

const CustomerView = ({ customer, flowStatus }) => {
    const { t } = useTranslation();
    const [params, setParams] = useSearchParams();
    const tab = TABS[params.get("tab")] ? params.get("tab") : "orders";
    const Tab = TABS[tab];

    const handleOnTabOpen = (key) => {
        setParams(patchSearchParams(params, { tab: key }), { replace: true });
    };

    return (
        <Styled.Shell>
            {flowStatus && <Styled.FlowNotice tone={flowStatus.tone}>{flowStatus.text}</Styled.FlowNotice>}
            <Display $size="clamp(2.2rem, 5vw, 4rem)">
                <MaskLines lines={[t("account.hello", { name: customer.first_name || customer.email })]} />
            </Display>
            <Styled.Tabs role="tablist">
                {Object.keys(TABS).map((key) => (
                    <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => handleOnTabOpen(key)}>
                        {t(`account.tabs.${key}`)}
                        {tab === key && <motion.span data-bar layoutId="account-tab" transition={TAB_SPRING} />}
                    </button>
                ))}
            </Styled.Tabs>
            <AnimatePresence mode="wait">
                <motion.div
                    key={tab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    role="tabpanel"
                >
                    <Tab />
                </motion.div>
            </AnimatePresence>
        </Styled.Shell>
    );
};

export default CustomerView;
