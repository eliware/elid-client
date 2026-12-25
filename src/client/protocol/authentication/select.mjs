import { ElidClientError } from "../../errors/client-error.mjs";

export default function selectClientAuthentication(config, metadata) {
  const methods = metadata.token_endpoint_auth_methods_supported;
  if (config.clientSecret) {
    if (methods.includes("client_secret_basic")) return "client_secret_basic";
    if (methods.includes("client_secret_post")) return "client_secret_post";
    throw new ElidClientError(
      "unsupported_client_authentication",
      "The issuer does not support configured client authentication.",
    );
  }
  if (methods.includes("none")) return "none";
  throw new ElidClientError(
    "client_secret_required",
    "The issuer requires a confidential client secret.",
  );
}
