import Styled from "./styled";

const EmptyState = ({ title, text, action }) => {
    return (
        <Styled.Box>
            <h2>{title}</h2>
            {text && <p>{text}</p>}
            {action}
        </Styled.Box>
    );
};

export default EmptyState;
