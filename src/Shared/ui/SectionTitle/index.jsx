import Styled from "./styled";

const SectionTitle = ({ children, sideText, as, id }) => {
    return (
        <Styled.Wrapper>
            <Styled.Title as={as} id={id}>
                <Styled.TitleText>{children}</Styled.TitleText>
            </Styled.Title>
            {sideText ? <Styled.SideText>{sideText}</Styled.SideText> : null}
        </Styled.Wrapper>
    );
};

export default SectionTitle;
