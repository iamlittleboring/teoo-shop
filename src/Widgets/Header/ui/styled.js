import styled from "styled-components";

const Header = styled.header`
    position: relative;

    // One continuous surface for the whole mobile nav — the icon row and the
    // dropdown panel below it share this exact background/border so they
    // read as a single bar, not a plain row with an unrelated card stuck
    // under it.
    @media (max-width: 1000px) {
        padding-block: 10px;
        z-index: 20;
        background: ${({ theme }) =>
            theme.mode === "light" ? theme.ui.modal.bgLight : theme.ui.modal.bgDark};
        border-bottom: 1px solid ${({ theme }) => theme.ui.panel.border};
    }
`;

const Box = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    @media (max-width: 1000px) { min-height: 64px; }
`;

const Logo = styled.img`
    @media (max-width: 1000px) {
        width: 180px;
        flex-shrink: 0;
        display: ${({ $hidden }) => ($hidden ? "none" : "block")};
    }
`;

const Quick = styled.div`
    display: flex;
    gap: 10px;

    @media (max-width: 1000px) {
        display: none;
    }
`;

const MobileQuick = styled.div`
    display: none;
    align-items: center;
    gap: 10px;

    @media (max-width: 1000px) {
        display: flex;
        flex: 1;
        min-width: 0;
    }

    // The menu button is always the last child here, whether or not the
    // icon row next to it is rendered (it only shows once the menu is
    // open) — margin-left: auto pins it to the right in both cases,
    // where justify-content: space-between would collapse to the left
    // with just one child.
    & > *:last-child {
        margin-left: auto;
    }
`;

const MobileIcons = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: nowrap;
`;

const MobileMenuPanel = styled.div`
    display: none;

    @media (max-width: 1000px) {
        display: flex;
        flex-direction: column;
        gap: 14px;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        z-index: 900;
        padding: 0 10px 12px;
        border-radius: 0 0 16px 16px;
        border-bottom: 1px solid ${({ theme }) => theme.ui.panel.border};
        background: ${({ theme }) =>
            theme.mode === "light" ? theme.ui.modal.bgLight : theme.ui.modal.bgDark};
        box-shadow: 0 10px 18px rgba(0, 0, 0, 0.08);

        form { box-shadow: none; background: ${({ theme }) => theme.mode === "light" ? "#f6f6f7" : "#242527"}; }
        form:hover { transform: none; box-shadow: none; }
    }
`;


const Styled = {
    Header,
    Box,
    Logo,
    Quick,
    MobileQuick,
    MobileIcons,
    MobileMenuPanel,
};

export default Styled;
