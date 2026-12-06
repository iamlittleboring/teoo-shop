import styled from "styled-components";
import { Button } from "../../ui/Button";
import { Stack, Muted } from "../../ui/layout";
import { Skeleton } from "../../ui/feedback";

export const OrderCard = styled.article`
    display: grid;
    gap: 16px;
    padding: 24px 0;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 8px 24px;
    }
    ul {
        display: flex;
        gap: 8px;
        list-style: none;
        margin: 0;
        padding: 0;
        overflow-x: auto;
    }
    img,
    span[data-ph] {
        width: 64px;
        aspect-ratio: 4 / 5;
        object-fit: cover;
        background: ${({ theme }) => theme.color.photo};
        display: block;
    }
`;

export const Pill = styled.span`
    display: inline-block;
    padding: 3px 8px;
    font-size: 0.75rem;
    font-weight: 560;
    border: 1px solid ${({ theme }) => theme.color.line};
`;

export const ParcelBox = styled.div`
    display: grid;
    gap: 4px;
    padding: 14px 16px;
    border: 1px solid ${({ theme }) => theme.color.line};
    strong {
        font-weight: 560;
    }
`;

export const TrackLink = styled.a`
    text-decoration: underline;
`;

export const Pills = styled.div`
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
`;

export const MoreButton = styled(Button)`
    justify-self: start;
    margin-top: 16px;
`;

export const ProfileForm = styled.form`
    max-width: 560px;
`;

export const Narrow = styled(Stack)`
    max-width: 560px;
`;

export const Note = styled(Muted)`
    margin-top: 6px;
`;

export const Actions = styled.div`
    display: flex;
    gap: 12px;
`;

export const SkeletonNarrow = styled(Skeleton)`
    max-width: 560px;
`;

export const WrapActions = styled.div`
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
`;
