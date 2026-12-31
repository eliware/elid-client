import { ElidClientError } from "../../errors/client-error.mjs";
import getAccountActions from "../account-actions.mjs";

export default function validateAccountAction(action, metadata, config) {
  if (!config.scopes.includes("openid")) {
    throw new ElidClientError("unsupported_provider", "Account actions require OpenID Connect.");
  }
  if (!getAccountActions(metadata).includes(action)) {
    throw new ElidClientError(
      "unsupported_provider",
      "The issuer does not support this account action.",
    );
  }
}
