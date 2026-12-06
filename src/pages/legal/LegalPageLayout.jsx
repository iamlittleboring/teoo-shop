
import { Page } from "../../ui/motion";
import { Seo } from "../../lib/seo";

import { Prose, LegalPage, LegalTitle, Updated } from "./LegalPageLayout.styled";

// Legal texts are Ukrainian-only by design (governed by Ukrainian law).
const LegalPageLayout = ({ title, updatedAt, children }) => (
    <Page>
        <Seo title={title} />
        <LegalPage>
            <LegalTitle as="h1" lang="uk">
                {title}
            </LegalTitle>
            {updatedAt && (
                <Updated as="p">
                    {updatedAt}
                </Updated>
            )}
            <Prose lang="uk">{children}</Prose>
        </LegalPage>
    </Page>
);

export { LegalPageLayout };
