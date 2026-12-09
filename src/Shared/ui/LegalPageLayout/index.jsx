import Page from "@shared/ui/Page";
import Seo from "@shared/ui/Seo";

import Styled from "./styled";

// Legal texts are Ukrainian-only by design (governed by Ukrainian law).
const LegalPageLayout = ({ title, updatedAt, children }) => {
    return (
        <Page>
            <Seo title={title} />
            <Styled.Box>
                <Styled.Title as="h1" lang="uk">
                    {title}
                </Styled.Title>
                {updatedAt && <Styled.Updated as="p">{updatedAt}</Styled.Updated>}
                <Styled.Prose lang="uk">{children}</Styled.Prose>
            </Styled.Box>
        </Page>
    );
};

export default LegalPageLayout;
