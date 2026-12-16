import { ElidClientError } from "../errors/client-error.mjs";
import normalizeTokenResponse from "./normalize-response.mjs";
import validateTokenResponse from "./token-response.mjs";

export default function createTokenResponseCompleter(config, verifyClaims) {
  return async function completeTokenResponse(
    response,
    nonce,
    metadata,
    requireIdToken,
    allowMissingNonce,
    priorIdentity,
  ) {
    validateTokenResponse(response);
    const tokens = normalizeTokenResponse(response);
    if (!config.scopes.includes("openid")) {
      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        tokenType: tokens.tokenType,
        expiresIn: tokens.expiresIn,
        scope: tokens.scope,
      };
    }
    if (!tokens.idToken && requireIdToken) {
      throw new ElidClientError(
        "invalid_token_response",
        "The issuer returned no ID Token for the openid scope.",
      );
    }
    if (!tokens.idToken) return priorIdentity ? { ...tokens, identity: priorIdentity } : tokens;
    const idTokenClaims = await verifyClaims(tokens.idToken, nonce, metadata, allowMissingNonce);
    if (priorIdentity && idTokenClaims.sub !== priorIdentity.subject) {
      throw new ElidClientError("invalid_id_token", "Refreshed ID Token subject does not match.");
    }
    return {
      ...tokens,
      idTokenClaims,
      identity: { issuer: idTokenClaims.iss, subject: idTokenClaims.sub },
    };
  };
}
