import Privacy from "./legal/Privacy";
import Returns from "./legal/Returns";
import Terms from "./legal/Terms";

const DOCS = { terms: Terms, privacy: Privacy, returns: Returns };

const LegalPage = ({ doc }) => {
    const Doc = DOCS[doc] || Terms;
    return <Doc />;
};

export default LegalPage;
