import validateUrl from "../../options/validate/url.mjs";

export default function validateEndpoints(metadata, { allowLoopbackHttp = false } = {}) {
  for (const key of ["authorization_endpoint", "token_endpoint", "jwks_uri"]) {
    validateUrl(metadata[key], key, { allowLoopbackHttp, allowQuery: true });
  }
  for (const key of ["userinfo_endpoint", "revocation_endpoint"]) {
    if (metadata[key] !== undefined) {
      validateUrl(metadata[key], key, { allowLoopbackHttp, allowQuery: false });
    }
  }
}
