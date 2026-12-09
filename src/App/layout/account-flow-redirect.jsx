import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// Email links and OAuth land on "/?reset-password=confirm", "/?verify-email=confirm"
// or "/?google_return=1". Those flows live on /account, so forward the params there.
const ACCOUNT_FLOW_PARAMS = [
    ["reset-password", "confirm"],
    ["verify-email", "confirm"],
    ["google_return", "1"],
];

const AccountFlowRedirect = () => {
    const { pathname, search } = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if (pathname === "/account") {
            return;
        }

        const params = new URLSearchParams(search);
        const isAccountFlow = ACCOUNT_FLOW_PARAMS.some(([key, value]) => params.get(key) === value);

        if (isAccountFlow) {
            navigate(`/account${search}`, { replace: true });
        }
    }, [pathname, search, navigate]);

    return null;
};

export default AccountFlowRedirect;
