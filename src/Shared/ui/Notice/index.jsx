import Styled from "./styled";

const Notice = ({ tone = "info", children, ...props }) => {
    const role = tone === "error" ? "alert" : "status";

    return (
        <Styled.Box $tone={tone} role={role} {...props}>
            {children}
        </Styled.Box>
    );
};

export default Notice;
