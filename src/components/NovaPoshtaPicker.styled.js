import styled from "styled-components";

export const Combo = styled.div`
    position: relative;
`;

export const Options = styled.ul`
    position: absolute;
    z-index: 5;
    left: 0;
    right: 0;
    top: calc(100% + 4px);
    max-height: 260px;
    overflow-y: auto;
    margin: 0;
    padding: 4px 0;
    list-style: none;
    background: ${({ theme }) => theme.color.elevated};
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    box-shadow: ${({ theme }) => theme.shadow};
    li > button {
        width: 100%;
        text-align: left;
        padding: 10px 16px;
        border: 0;
        background: transparent;
        &:hover,
        &:focus-visible {
            background: ${({ theme }) => theme.color.surface};
            outline: none;
        }
    }
    li[data-info] {
        padding: 10px 16px;
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.875rem;
    }
`;
