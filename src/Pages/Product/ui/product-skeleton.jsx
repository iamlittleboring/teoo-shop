import { Skeleton, Stack } from "@shared/styles";

import Styled from "./styled";

const ProductSkeleton = () => {
    return (
        <Styled.Layout>
            <Skeleton $ratio="4 / 5" $h="auto" />
            <Stack $gap={20}>
                <Skeleton $w="70%" $h="44px" />
                <Skeleton $w="30%" $h="20px" />
                <Skeleton $h="44px" />
                <Skeleton $h="52px" />
            </Stack>
        </Styled.Layout>
    );
};

export default ProductSkeleton;
