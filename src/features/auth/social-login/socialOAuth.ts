import { OidcClient, WebStorageStateStore } from "oidc-client-ts";
import { ROUTES } from "../../../routers/routePaths";
import { completeOAuthLogin } from "../../../services/authService";

export type SocialProvider = "google" | "facebook";

const issuer = (import.meta.env.VITE_AUTH_OIDC_ISSUER as string | undefined)?.trim();
const clientId = (import.meta.env.VITE_AUTH_OIDC_CLIENT_ID as string | undefined)?.trim();

export const socialLoginConfigured = Boolean(issuer && clientId);

function createClient() {
    if (!issuer || !clientId) {
        throw new Error("Môi trường này chưa cấu hình đăng nhập Google/Facebook.");
    }
    return new OidcClient({
        authority: issuer,
        client_id: clientId,
        redirect_uri: window.location.origin + ROUTES.AUTH_OAUTH_CALLBACK,
        response_type: "code",
        response_mode: "query",
        scope: "openid profile email",
        stateStore: new WebStorageStateStore({ store: sessionStorage, prefix: "sirs.social." }),
        requestTimeoutInSeconds: 15,
    });
}

export async function startSocialLogin(provider: SocialProvider) {
    const request = await createClient().createSigninRequest({
        nonce: crypto.randomUUID(),
        prompt: "login",
        extraQueryParams: { kc_idp_hint: provider },
    });
    window.location.assign(request.url);
}

export async function finishSocialLogin(callbackUrl: string) {
    const token = await createClient().processSigninResponse(callbackUrl);
    if (!token.access_token) throw new Error("Phản hồi xác thực thiếu token.");
    return completeOAuthLogin(token.access_token);
}
