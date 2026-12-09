import styled from "styled-components";

import { media } from "@shared/config/styles";

const Container = styled.div`
    width: 100%;
    max-width: ${({ theme }) => theme.layout.max};
    margin: 0 auto;
    padding: 0 ${({ theme }) => theme.layout.gutter};
`;

const Section = styled.section`
    padding: ${({ $tight }) => ($tight ? "40px 0" : "72px 0")};
    ${media.md} {
        padding: ${({ $tight }) => ($tight ? "56px 0" : "112px 0")};
    }
`;

// `$size` lets a page pick its own font-size clamp.
const Display = styled.h1`
    font-size: ${({ $size = "clamp(2.6rem, 6.4vw, 5.6rem)" }) => $size};
    line-height: 0.98;
    letter-spacing: -0.045em;
    font-weight: 600;
    text-wrap: balance;
`;

const Heading = styled.h2`
    font-size: clamp(1.75rem, 3.4vw, 2.75rem);
    line-height: 1.05;
    letter-spacing: -0.035em;
    font-weight: 600;
    text-wrap: balance;
`;

const Title = styled.h3`
    font-size: 1.125rem;
    line-height: 1.3;
    letter-spacing: -0.01em;
    font-weight: 560;
`;

const Muted = styled.p`
    color: ${({ theme }) => theme.color.muted};
    max-width: 62ch;
    text-wrap: pretty;
`;

const Small = styled.span`
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
`;

const Stack = styled.div`
    display: grid;
    gap: ${({ $gap = 16 }) => `${$gap}px`};
`;

// Read by screen readers, not shown.
const Hidden = styled.span`
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
`;

export { GlobalStyles } from "./global";
export { Badge, Skeleton } from "./feedback";
export { control, ErrorText, Grid2, Hint, Input, Label, Textarea } from "./form";
export { Group, Option, Pill } from "./segmented";
export { Container, Display, Heading, Hidden, Muted, Section, Small, Stack, Title };
