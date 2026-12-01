import Styled from "./styled";

// Category + price filters. On narrow screens the panel is collapsed and the
// page's toolbar toggles it (`expanded`, referenced by `id`).
const SearchFilters = ({
    id,
    expanded = false,
    categoryCounts = {},
    categoryFilter,
    categoryLabels,
    maxPlaceholder,
    maxPrice,
    minPlaceholder,
    minPrice,
    onCategoryChange,
    onMaxPriceChange,
    onMinPriceChange,
    onReset,
    resetLabel,
    showReset = false,
    titleCategory,
    titlePriceRange,
}) => (
    <Styled.Sidebar id={id} $expanded={expanded}>
        {Object.keys(categoryLabels).length > 0 && <Styled.FilterBlock>
            <Styled.FilterTitle>{titleCategory}</Styled.FilterTitle>
            {Object.entries(categoryLabels).map(([key, label]) => (
                <Styled.CheckboxLabel key={key}>
                    <Styled.CheckboxInput
                        type="checkbox"
                        name={key}
                        checked={categoryFilter[key]}
                        onChange={onCategoryChange}
                    />
                    <Styled.CheckboxBox aria-hidden="true" />
                    <Styled.OptionText>{label}</Styled.OptionText>
                    {categoryCounts[key] !== undefined && <Styled.OptionCount>{categoryCounts[key]}</Styled.OptionCount>}
                </Styled.CheckboxLabel>
            ))}
        </Styled.FilterBlock>}

        <Styled.FilterBlock>
            <Styled.FilterTitle>{titlePriceRange}</Styled.FilterTitle>
            <Styled.RangeRow>
                <Styled.RangeField>
                    <span>{minPlaceholder}</span>
                    <Styled.Field type="number" min="0" inputMode="numeric" value={minPrice} onChange={onMinPriceChange} />
                </Styled.RangeField>
                <Styled.RangeField>
                    <span>{maxPlaceholder}</span>
                    <Styled.Field type="number" min="0" inputMode="numeric" value={maxPrice} onChange={onMaxPriceChange} />
                </Styled.RangeField>
            </Styled.RangeRow>
        </Styled.FilterBlock>

        {showReset && <Styled.ResetButton type="button" onClick={onReset} size="xs" appearance="ghost">
            {resetLabel}
        </Styled.ResetButton>}
    </Styled.Sidebar>
);

export default SearchFilters;
