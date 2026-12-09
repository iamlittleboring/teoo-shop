import { CaretDown } from "@phosphor-icons/react";

import Styled from "./styled";

const Select = ({ children, ...props }) => {
    return (
        <Styled.Box>
            <select {...props}>{children}</select>
            <CaretDown size={16} weight="bold" />
        </Styled.Box>
    );
};

export default Select;
