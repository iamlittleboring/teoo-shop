import styled from "styled-components";
import { Link } from "react-router-dom";

export const Card = styled(Link)`
    display: grid;
    gap: 14px;
    color: inherit;
`;

export const Media = styled.div`
    position: relative;
    aspect-ratio: ${({ $ratio }) => $ratio || "4 / 5"};
    overflow: hidden;
    background: ${({ theme }) => theme.color.photo};

    img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: opacity 0.7s ${({ theme }) => theme.ease}, transform 1.2s ${({ theme }) => theme.ease};
    }
    img + img {
        opacity: 0;
    }
    @media (hover: hover) {
        ${Card}:hover & img:first-child {
            transform: scale(1.04);
        }
        ${Card}:hover & img + img {
            opacity: 1;
            transform: scale(1.04);
        }
    }
`;

export const Badges = styled.div`
    position: absolute;
    left: 12px;
    top: 12px;
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
`;

export const Placeholder = styled.div`
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 2rem;
    font-weight: 600;
    letter-spacing: -0.04em;
    color: rgba(18, 18, 20, 0.16);
`;

export const Info = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: baseline;
    font-size: 0.9375rem;
    h3 {
        font-size: inherit;
        font-weight: 520;
        letter-spacing: -0.01em;
    }
    small {
        display: block;
        margin-top: 2px;
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.8125rem;
    }
`;

export const Grid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px 12px;
    @media (min-width: 1024px) {
        grid-template-columns: repeat(${({ $cols = 4 }) => $cols}, minmax(0, 1fr));
        gap: 56px 20px;
    }
`;

export const SkeletonCard = styled.div`
    display: grid;
    gap: 14px;
`;
