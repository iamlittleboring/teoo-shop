import { Check } from "@phosphor-icons/react";

import Styled from "./styled";

const Checkbox = ({ label, ...props }) => {
    return (
        <Styled.Box>
            <input type="checkbox" {...props} />
            <span data-box aria-hidden="true">
                <Check size={14} weight="bold" />
            </span>
            <span>{label}</span>
        </Styled.Box>
    );
};

export default Checkbox;
