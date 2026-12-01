import styled from "styled-components";
import { Link } from "react-router-dom";

const iconFilter = ({ theme }) => theme.mode === "dark" ? "invert(1)" : "none";

const Page = styled.div`
    padding: 12px 0 56px;
    color: ${({ theme }) => theme.colors.text};
`;
const Block = styled.section`
    margin-top: 64px;
    @media (max-width: 640px) { margin-top: 44px; }
`;
const Products = styled.div`
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px;
    @media (max-width: 1000px) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    @media (max-width: 640px) {
        display: flex; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px;
        margin-inline: -10px; padding-inline: 10px; scroll-padding-inline: 10px;
        > article { flex: 0 0 84%; scroll-snap-align: start; }
    }
`;
const More = styled(Link)`
    display: inline-flex; align-items: center; gap: 10px; margin-top: 24px;
    font-size: 15px; font-weight: 800;
    img { width: 18px; height: 18px; filter: ${iconFilter}; }
    &:hover { text-decoration: underline; text-underline-offset: 5px; }
`;
const Empty = styled.div`
    display: grid; justify-items: start; gap: 12px; margin-top: 48px;
    a { font-weight: 800; text-decoration: underline; text-underline-offset: 5px; }
`;
export default { Page, Block, Products, More, Empty };
