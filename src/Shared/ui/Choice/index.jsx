import Styled from "./styled";

// Selectable row used for shipping and payment choices.
const Choice = ({ checked, onChange, name, value, title, detail, aside, children }) => {
    return (
        <Styled.Box $checked={checked}>
            <Styled.Label $checked={checked}>
                <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
                <span data-dot aria-hidden="true" />
                <span>
                    <Styled.Title>{title}</Styled.Title>
                    {detail && <Styled.Detail as="span">{detail}</Styled.Detail>}
                </span>
                {aside && <Styled.Aside>{aside}</Styled.Aside>}
            </Styled.Label>
            {children && checked && <div>{children}</div>}
        </Styled.Box>
    );
};

export default Choice;
