import { ErrorState } from "../ui/feedback";
import { Container } from "../ui/layout";

const RouteError = () => (
    <Container as="main">
        <ErrorState onRetry={() => window.location.reload()} />
    </Container>
);

export { RouteError };
