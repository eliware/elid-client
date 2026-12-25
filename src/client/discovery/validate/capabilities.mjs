import { ElidClientError } from "../../errors/client-error.mjs";
import validateAlgorithms from "./algorithms.mjs";

export default function validateCapabilities(metadata) {
  if (
    !Array.isArray(metadata.code_challenge_methods_supported) ||
    !metadata.code_challenge_methods_supported.includes("S256")
  ) {
    throw new ElidClientError("unsupported_provider", "The issuer does not support PKCE S256.");
  }
  if (
    metadata.grant_types_supported !== undefined &&
    (!Array.isArray(metadata.grant_types_supported) ||
      !metadata.grant_types_supported.includes("authorization_code"))
  ) {
    throw new ElidClientError(
      "unsupported_provider",
      "The issuer does not support authorization code grants.",
    );
  }
  if (
    metadata.response_types_supported !== undefined &&
    (!Array.isArray(metadata.response_types_supported) ||
      !metadata.response_types_supported.includes("code"))
  ) {
    throw new ElidClientError(
      "unsupported_provider",
      "The issuer does not support code responses.",
    );
  }
  if (
    metadata.scopes_supported !== undefined &&
    (!Array.isArray(metadata.scopes_supported) ||
      metadata.scopes_supported.some((scope) => typeof scope !== "string") ||
      new Set(metadata.scopes_supported).size !== metadata.scopes_supported.length)
  ) {
    throw new ElidClientError(
      "unsupported_provider",
      "The issuer returned invalid supported scopes.",
    );
  }
  return {
    id_token_signing_alg_values_supported: validateAlgorithms(
      metadata.id_token_signing_alg_values_supported,
    ),
    ...(metadata.scopes_supported && {
      scopes_supported: Object.freeze([...metadata.scopes_supported]),
    }),
  };
}
