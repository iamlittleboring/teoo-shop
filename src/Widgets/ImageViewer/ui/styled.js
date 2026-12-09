import styled from "styled-components";

const Box = styled.div`
    display: grid;
    gap: 8px;
    min-width: 0;
    @media (min-width: 1024px) {
        position: sticky;
        top: calc(${({ theme }) => theme.layout.header} + 24px);
        display: flex;
        flex-direction: row-reverse;
        height: min(calc(100dvh - ${({ theme }) => theme.layout.header} - 48px), 900px);
    }
`;

const Track = styled.div`
    display: flex;
    flex: 1;
    min-width: 0;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    &::-webkit-scrollbar {
        display: none;
    }
`;

const Shot = styled.div`
    flex: 0 0 100%;
    aspect-ratio: 4 / 5;
    overflow: hidden;
    scroll-snap-align: start;
    background: ${({ theme }) => theme.color.photo};
    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.2s;
    }
    @media (min-width: 1024px) {
        aspect-ratio: auto;
        img {
            object-fit: contain;
        }
    }
    @media (hover: hover) {
        cursor: zoom-in;
    }
`;

const Thumbs = styled.div`
    display: flex;
    gap: 8px;
    overflow: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar {
        display: none;
    }
    @media (min-width: 1024px) {
        flex-direction: column;
    }
`;

const Thumb = styled.button`
    flex: none;
    width: 72px;
    aspect-ratio: 4 / 5;
    padding: 0;
    border: 0;
    background: ${({ theme }) => theme.color.photo};
    opacity: 0.5;
    cursor: pointer;
    transition: opacity 0.2s;
    &[aria-current="true"],
    &:hover {
        opacity: 1;
    }
    &:focus-visible {
        opacity: 1;
        outline-offset: -2px;
    }
    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`;

const Styled = {
    Box,
    Track,
    Shot,
    Thumbs,
    Thumb,
};

export default Styled;
