import { ElidClientError } from "../../errors/client-error.mjs";
import getAccountActions from "../account-actions.mjs";

const supportedActions = new Set(["register", "change_password", "forgot_password"]);

export default function validateAccountAction(action, metadata, config) {
  if (!config.scopes.includes("openid")) {
    throw new ElidClientError("unsupported_provider", "Account actions require OpenID Connect.");
  }
  if (!supportedActions.has(action) || !getAccountActions(metadata).includes(action)) {
    throw new ElidClientError(
      "unsupported_provider",
      "The issuer does not support this account action.",
    );
  }
}
