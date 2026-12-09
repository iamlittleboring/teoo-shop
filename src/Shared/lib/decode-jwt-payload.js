// Reads the JWT payload (no verification) to pick up the Google profile the
// backend embedded into the token on first OAuth sign-in.
export const decodeJwtPayload = (token) => {
    try {
        const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(
            atob(base64)
                .split("")
                .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
                .join("")
        );

        return JSON.parse(json);
    } catch {
        return null;
    }
};
