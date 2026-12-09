import styled from "styled-components";
import { Container, Grid2, Stack } from "@shared/styles";

const Head = styled(Container)`
    display: grid;
    gap: 28px;
    padding-top: 40px;
    padding-bottom: 32px;
`;

const SearchForm = styled.form`
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: 720px;
    border-bottom: 1px solid ${({ theme }) => theme.color.lineStrong};
    input {
        flex: 1;
        min-width: 0;
        height: 56px;
        border: 0;
        background: transparent;
        font-size: 1.25rem;
        letter-spacing: -0.02em;
        &:focus {
            outline: none;
        }
        &::placeholder {
            color: ${({ theme }) => theme.color.muted};
        }
    }
    &:focus-within {
        border-color: ${({ theme }) => theme.color.accent};
        box-shadow: 0 1px 0 ${({ theme }) => theme.color.accent};
    }
`;

const Toolbar = styled(Container)`
    position: sticky;
    top: ${({ theme }) => theme.layout.header};
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 12px;
    padding-top: 12px;
    padding-bottom: 12px;
    margin-bottom: 32px;
    background: ${({ theme }) => theme.color.bg};
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
`;

const Chips = styled.div`
    flex: 1;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar {
        display: none;
    }
`;

const Chip = styled.button`
    position: relative;
    flex: none;
    height: 36px;
    padding: 0 14px;
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    border-radius: 999px;
    background: transparent;
    font-size: 0.875rem;
    color: ${({ theme, $active }) => ($active ? theme.color.inverseText : theme.color.text)};
    isolation: isolate;
    transition: color 0.3s;
    span {
        position: absolute;
        inset: -1px;
        z-index: -1;
        border-radius: 999px;
        background: ${({ theme }) => theme.color.inverse};
    }
`;

const SortSelect = styled.div`
    display: none;
    width: 220px;
    select {
        min-height: 40px;
    }
    @media (min-width: 768px) {
        display: block;
    }
`;

const Active = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    button {
        display: inline-flex;
        gap: 6px;
        align-items: center;
        height: 30px;
        padding: 0 10px;
        border: 1px solid ${({ theme }) => theme.color.line};
        background: ${({ theme }) => theme.color.elevated};
        font-size: 0.8125rem;
    }
`;

const FilterFoot = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    padding: 24px;
`;

const FilterBody = styled(Stack)`
    padding: 24px;
`;

const FilterLabel = styled.p`
    font-size: 0.875rem;
    font-weight: 520;
    margin-bottom: 8px;
`;

const PriceRange = styled(Grid2)`
    grid-template-columns: 1fr 1fr;
`;

const Filters = styled.div`
    display: grid;
    gap: 12px;
    &:empty {
        display: none;
    }
`;

const FilterGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    > span {
        flex: none;
        width: 72px;
    }
    > div {
        min-width: 0;
    }
`;

const Styled = {
    Head,
    SearchForm,
    Toolbar,
    Chips,
    Chip,
    SortSelect,
    Active,
    FilterFoot,
    FilterBody,
    FilterLabel,
    PriceRange,
    Filters,
    FilterGroup,
};

export default Styled;
