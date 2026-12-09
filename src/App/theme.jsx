import { ThemeProvider } from "styled-components";

import { useTheme } from "@shared/lib";
import { GlobalStyles } from "@shared/styles";

const AppThemeProvider = ({ children }) => {
    const { theme } = useTheme();

    return (
        <ThemeProvider theme={theme}>
            <GlobalStyles />
            {children}
        </ThemeProvider>
    );
};

export { AppThemeProvider };
