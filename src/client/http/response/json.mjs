import { ElidClientError } from "../../errors/client-error.mjs";
import readError from "../read/error.mjs";
import readOAuthError from "../read/oauth-error.mjs";
import readResponseText from "../read/response/text.mjs";

export default async function readJsonResponse(response, options = {}) {
  if (!response.ok) {
    const oauthError = await readOAuthError(response);
    throw oauthError ?? readError(response);
  }
  if (response.status === 204) {
    if (options.allowEmpty) return undefined;
    throw new ElidClientError(
      "invalid_response",
      "The identity provider returned an empty response.",
    );
  }
  const contentType = response.headers?.get?.("content-type") ?? "";
  const text = await readResponseText(response);
  if (options.allowEmpty && text.length === 0) return undefined;
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new ElidClientError(
      "invalid_response",
      "The identity provider returned a non-JSON response.",
    );
  }
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new ElidClientError("invalid_response", "The identity provider returned malformed JSON.");
  }
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ElidClientError(
      "invalid_response",
      "The identity provider response must be an object.",
    );
  }
  if (typeof value.error === "string") {
    const error = new ElidClientError(
      "oauth_error",
      "The identity provider returned an OAuth error.",
      response.status,
    );
    error.oauthCode = value.error;
    throw error;
  }
  return value;
}
