import styled from "styled-components";

import { Container, Display, Small } from "../../ui/layout";
import { Page } from "../../ui/motion";
import { Seo } from "../../lib/seo";

const Prose = styled.article`
    max-width: 70ch;
    margin-top: 40px;
    display: grid;
    gap: 16px;
    color: ${({ theme }) => theme.color.text};
    h2 {
        margin-top: 24px;
        font-size: 1.25rem;
        font-weight: 600;
        letter-spacing: -0.02em;
    }
    p,
    li {
        color: ${({ theme }) => theme.color.muted};
    }
    strong {
        color: ${({ theme }) => theme.color.text};
    }
    ul,
    ol {
        margin: 0;
        padding-left: 20px;
        display: grid;
        gap: 6px;
    }
    a {
        text-decoration: underline;
        text-underline-offset: 3px;
    }
`;

// Legal texts are Ukrainian-only by design (governed by Ukrainian law).
const LegalPageLayout = ({ title, updatedAt, children }) => (
    <Page>
        <Seo title={title} />
        <Container style={{ paddingTop: 48 }}>
            <Display as="h1" lang="uk" style={{ fontSize: "clamp(2.2rem, 4.6vw, 3.6rem)", maxWidth: "20ch" }}>
                {title}
            </Display>
            {updatedAt && (
                <Small as="p" style={{ marginTop: 16 }}>
                    {updatedAt}
                </Small>
            )}
            <Prose lang="uk">{children}</Prose>
        </Container>
    </Page>
);

export { LegalPageLayout };
