export const OAUTH_STATE_KEY = "sirs.github.oauthState";

export function isWebOrigin(origin: string) {
    try {
        const url = new URL(origin);
        return url.protocol === "https:" || (
            url.protocol === "http:" &&
            ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
        );
    } catch {
        return false;
    }
}
