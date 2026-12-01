import styled from "styled-components";
export const Notice = styled.div`
    display: grid; gap: 6px; padding: 16px 18px;
    border: 1px solid ${({ theme }) => theme.ui.accents.classic};
    border-radius: 14px;
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.ui.accents.classic}0d;
    font-size: 14px; line-height: 1.5;
    strong { font-weight: 800; }
    time { font-variant-numeric: tabular-nums; }
`;
export const Calendar = styled.div`
    position: absolute; top: 12px; right: 12px;
    width: 66px; overflow: hidden; text-align: center;
    border-radius: 12px;
    border: 1px solid ${({ theme }) => theme.ui.panel.border};
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.bg};
    pointer-events: none;
    > span { display: block; padding: 5px 3px; font-size: 9px; font-weight: 800; text-transform: uppercase; color: #fff; background: ${({ theme }) => theme.ui.accents.classic}; }
    time { display: grid; padding: 5px; gap: 1px; }
    strong { font-size: 23px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
    small { font-size: 10px; font-weight: 700; text-transform: uppercase; }
`;
