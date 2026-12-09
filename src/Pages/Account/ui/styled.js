import styled from "styled-components";
import { motion } from "motion/react";
import { Container, Muted, Skeleton, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";

const AuthWrap = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 48px;
    @media (min-width: 1024px) {
        grid-template-columns: 1fr 1fr;
        gap: 96px;
        align-items: start;
    }
`;

const Card = styled(motion.div)`
    display: grid;
    gap: 20px;
    max-width: 480px;
    width: 100%;
`;

const Tabs = styled.div`
    display: flex;
    gap: 4px;
    overflow-x: auto;
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    margin: 32px 0 40px;
    scrollbar-width: none;
    button {
        position: relative;
        flex: none;
        padding: 14px 14px;
        border: 0;
        background: none;
        font-weight: 520;
        color: ${({ theme }) => theme.color.muted};
        &[aria-selected="true"] {
            color: ${({ theme }) => theme.color.text};
        }
    }
    span[data-bar] {
        position: absolute;
        left: 0;
        right: 0;
        bottom: -1px;
        height: 2px;
        background: ${({ theme }) => theme.color.text};
    }
`;

const Shell = styled(Container)`
    padding-top: 48px;
`;

const FlowNotice = styled(Notice)`
    margin-bottom: 24px;
`;

const OrderCard = styled.article`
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

const Pill = styled.span`
    display: inline-block;
    padding: 3px 8px;
    font-size: 0.75rem;
    font-weight: 560;
    border: 1px solid ${({ theme }) => theme.color.line};
`;

const ParcelBox = styled.div`
    display: grid;
    gap: 4px;
    padding: 14px 16px;
    border: 1px solid ${({ theme }) => theme.color.line};
    strong {
        font-weight: 560;
    }
`;

const TrackLink = styled.a`
    text-decoration: underline;
`;

const Pills = styled.div`
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
`;

const MoreButton = styled(Button)`
    justify-self: start;
    margin-top: 16px;
`;

const ProfileForm = styled.form`
    max-width: 560px;
`;

const Narrow = styled(Stack)`
    max-width: 560px;
`;

const Note = styled(Muted)`
    margin-top: 6px;
`;

const Actions = styled.div`
    display: flex;
    gap: 12px;
`;

const SkeletonNarrow = styled(Skeleton)`
    max-width: 560px;
`;

const WrapActions = styled.div`
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
`;

const Divider = styled.div`
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 12px;
    align-items: center;
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
    &::before,
    &::after {
        content: "";
        height: 1px;
        background: ${({ theme }) => theme.color.line};
    }
`;

const Switch = styled.p`
    font-size: 0.9375rem;
    color: ${({ theme }) => theme.color.muted};
    button {
        border: 0;
        background: none;
        padding: 0;
        color: ${({ theme }) => theme.color.text};
        text-decoration: underline;
        text-underline-offset: 3px;
    }
`;

const SwitchButton = styled(Button)`
    justify-self: start;
`;

const Styled = {
    AuthWrap,
    Card,
    Tabs,
    Shell,
    FlowNotice,
    OrderCard,
    Pill,
    ParcelBox,
    TrackLink,
    Pills,
    MoreButton,
    ProfileForm,
    Narrow,
    Note,
    Actions,
    SkeletonNarrow,
    WrapActions,
    Divider,
    Switch,
    SwitchButton,
};

export default Styled;
