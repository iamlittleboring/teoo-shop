import { Eye, EyeSlash } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Input } from "@shared/styles";

import Styled from "./styled";

const PasswordInput = (props) => {
    const { t } = useTranslation();
    const [isVisible, setIsVisible] = useState(false);

    const handleOnToggle = () => {
        setIsVisible((visible) => !visible);
    };

    return (
        <Styled.Box>
            <Input {...props} type={isVisible ? "text" : "password"} />
            <button
                type="button"
                onClick={handleOnToggle}
                aria-label={isVisible ? t("account.hidePassword") : t("account.showPassword")}
            >
                {isVisible ? <EyeSlash size={20} /> : <Eye size={20} />}
            </button>
        </Styled.Box>
    );
};

export default PasswordInput;
