import { Container } from "@shared/styles";
import ErrorState from "@shared/ui/ErrorState";

const RouteError = () => {
    const handleOnRetry = () => {
        window.location.reload();
    };

    return (
        <Container as="main">
            <ErrorState onRetry={handleOnRetry} />
        </Container>
    );
};

export default RouteError;
