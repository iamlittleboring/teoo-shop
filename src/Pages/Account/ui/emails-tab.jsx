import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAsync, useSubmit } from "@shared/lib";
import { Small } from "@shared/styles";
import Checkbox from "@shared/ui/Checkbox";
import ErrorState from "@shared/ui/ErrorState";
import Notice from "@shared/ui/Notice";

import { getEmailPreferences, setEmailPreference } from "../api";
import { EMAIL_TOPICS } from "../config";
import Styled from "./styled";

const EmailsTab = () => {
    const { t } = useTranslation();
    const { data, error, isLoading, retry } = useAsync(getEmailPreferences, []);
    const [changed, setChanged] = useState(null);
    const [state, run] = useSubmit();
    const preferences = changed || data?.preferences;

    if (error) {
        return <ErrorState message={t("account.emails.loadError")} onRetry={retry} />;
    }

    if (isLoading || !preferences) {
        return <Styled.SkeletonNarrow $h="80px" />;
    }

    const handleOnChange = (topic, value) => {
        run(async () => {
            const response = await setEmailPreference(topic, value);
            setChanged(response.preferences);
            return response;
        });
    };

    return (
        <Styled.Narrow $gap={18}>
            {state.ok && (
                <Notice tone="success">{t(state.ok.pending ? "account.emails.pending" : "account.profile.saved")}</Notice>
            )}
            {state.error && <Notice tone="error">{t("account.profile.error")}</Notice>}
            {EMAIL_TOPICS.map((topic) => (
                <Checkbox
                    key={topic}
                    label={t(`account.emails.${topic}`)}
                    checked={Boolean(preferences[topic])}
                    disabled={state.busy}
                    onChange={(event) => handleOnChange(topic, event.target.checked)}
                />
            ))}
            <Small as="p">{t("account.emails.note")}</Small>
        </Styled.Narrow>
    );
};

export default EmailsTab;
