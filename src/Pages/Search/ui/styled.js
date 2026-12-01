import styled from "styled-components";

const accent = ({ theme }) => theme.ui.accents.classic;
const border = ({ theme }) => theme.ui.panel.border;
const text = ({ theme }) => theme.colors.text;

const Layout = styled.div`
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    align-items: start;
    gap: 28px;
    margin-top: 8px;

    @media (max-width: 980px) {
        grid-template-columns: 1fr;
        gap: 16px;
    }
`;

// Left column: filters panel with sorting underneath. Sticky on desktop;
// on narrow screens the filters collapse behind a toggle that shares a row
// with the sort control.
const Side = styled.div`
    display: flex; flex-direction: column; gap: 16px;
    position: sticky; top: 12px;

    @media (max-width: 980px) {
        position: static;
        flex-direction: row; flex-wrap: wrap; align-items: flex-end; gap: 10px;
        > aside { order: 3; flex-basis: 100%; }
    }
`;

const FiltersToggle = styled.button`
    display: none;
    align-items: center; gap: 8px;
    height: 52px; padding: 0 18px;
    border: 1px solid ${border}; border-radius: 999px;
    color: ${text}; font-size: 14px; font-weight: 800;
    span {
        display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 6px;
        border-radius: 999px; background: ${accent}; color: #171615; font-size: 12px;
    }
    &[aria-expanded="true"] { border-color: ${text}; }
    @media (max-width: 980px) { display: inline-flex; }
`;

const Sort = styled.div`
    display: flex; flex-direction: column; gap: 8px;
    > label { font-size: 15px; font-weight: 800; color: ${text}; }
    @media (max-width: 980px) {
        flex: 1; min-width: 0;
        > label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    }
`;

const CountRow = styled.div`
    display: flex; align-items: center; gap: 14px;
    margin-bottom: 14px;
`;

const Count = styled.p`
    color: ${text};
    opacity: .6;
    font-size: 14px; font-weight: 700;
`;

const TextButton = styled.button`
    color: ${text}; font-size: 14px; font-weight: 700;
    text-decoration: underline; text-underline-offset: 4px;
    &:hover { opacity: .75; }
`;

const Products = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
    gap: 20px;
    align-items: stretch;
`;

const Empty = styled.div`
    display: grid; justify-items: start; gap: 12px;
    padding: 40px 28px;
    border: 1px dashed ${border}; border-radius: 18px;
    ${TextButton} { font-size: 15px; }
`;

const Styled = {
    Layout,
    Side,
    FiltersToggle,
    Sort,
    CountRow,
    Count,
    TextButton,
    Products,
    Empty,
};

export default Styled;
