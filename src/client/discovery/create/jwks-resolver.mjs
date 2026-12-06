import { createRemoteJWKSet, customFetch } from "jose";

export default function createJwksResolver(fetchImplementation, metadata, timeoutMs) {
  return createRemoteJWKSet(new URL(metadata.jwks_uri), {
    timeoutDuration: timeoutMs,
    [customFetch]: (url, options) => fetchImplementation(url, { ...options, redirect: "error" }),
  });
}
