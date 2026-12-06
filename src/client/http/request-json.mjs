import { ElidClientError } from "../errors/client-error.mjs";
import readJsonResponse from "./response/json.mjs";

export default async function requestJson(fetchImplementation, url, options = {}) {
  const method = options.method ?? "GET";
  let response;
  try {
    response = await fetchImplementation(url, {
      method,
      headers: { accept: "application/json", ...options.headers },
      body: options.body,
      redirect: "error",
      signal: AbortSignal.timeout(options.timeoutMs ?? 5000),
    });
  } catch (error) {
    if (error instanceof ElidClientError) throw error;
    const timeout = error?.name === "TimeoutError" || error?.name === "AbortError";
    throw new ElidClientError(
      timeout ? "request_timeout" : "network_error",
      timeout
        ? "The identity provider request timed out."
        : "The identity provider request failed.",
    );
  }
  if (
    !response.ok &&
    method === "GET" &&
    [502, 503, 504].includes(response.status) &&
    options.retry !== false
  ) {
    return requestJson(fetchImplementation, url, { ...options, retry: false });
  }
  return readJsonResponse(response, options);
}
