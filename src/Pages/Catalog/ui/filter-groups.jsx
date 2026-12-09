import { Small } from "@shared/styles";

import Styled from "./styled";

// Chip groups for collections, types and sizes; empty groups are not shown.
const FilterGroups = ({ groups }) => {
    return (
        <Styled.Filters>
            {groups
                .filter((group) => group.values.length > 0)
                .map((group) => (
                    <Styled.FilterGroup key={group.label} role="group" aria-label={group.label}>
                        <Small>{group.label}</Small>
                        <Styled.Chips>
                            {group.values.map((item) => {
                                const isActive = group.isActive(item.value);

                                return (
                                    <Styled.Chip
                                        key={item.value}
                                        type="button"
                                        aria-pressed={isActive}
                                        $active={isActive}
                                        onClick={() => group.toggle(item.value)}
                                    >
                                        {isActive && <span />}
                                        {item.name}
                                    </Styled.Chip>
                                );
                            })}
                        </Styled.Chips>
                    </Styled.FilterGroup>
                ))}
        </Styled.Filters>
    );
};

export default FilterGroups;
