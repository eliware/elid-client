import { expect, test } from "@jest/globals";
import validateEndpoints from "../../../../src/client/discovery/validate/endpoints.mjs";

const issuer = "https://issuer.example";
const endpoints = (overrides = {}) => ({
  authorization_endpoint: `${issuer}/authorize`,
  token_endpoint: `${issuer}/token`,
  jwks_uri: `${issuer}/jwks`,
  userinfo_endpoint: `${issuer}/userinfo`,
  revocation_endpoint: `${issuer}/revoke`,
  ...overrides,
});

test("accepts required endpoints and omits optional endpoints", () => {
  expect(() => validateEndpoints(endpoints())).not.toThrow();
  expect(() =>
    validateEndpoints(endpoints({ userinfo_endpoint: undefined, revocation_endpoint: undefined })),
  ).not.toThrow();
});

test("allows HTTP loopback endpoints only when the issuer is local", () => {
  const local = {
    authorization_endpoint: "http://127.0.0.1:3000/authorize",
    token_endpoint: "http://127.0.0.1:3000/token",
    jwks_uri: "http://127.0.0.1:3000/jwks",
    userinfo_endpoint: "http://127.0.0.1:3000/userinfo",
    revocation_endpoint: "http://127.0.0.1:3000/revoke",
  };
  expect(() => validateEndpoints(local)).toThrow("authorization_endpoint must use HTTPS.");
  expect(() => validateEndpoints(local, { allowLoopbackHttp: true })).not.toThrow();
});

test.each([
  [{ authorization_endpoint: "https://@issuer.example/authorize" }],
  [{ token_endpoint: "http://attacker.example/token" }],
  [{ jwks_uri: "not a URL" }],
  [{ userinfo_endpoint: "https://issuer.example/userinfo?token=leak" }],
  [{ revocation_endpoint: "https://issuer.example/revoke?token=leak" }],
  [{ revocation_endpoint: "http://attacker.example/revoke" }],
])("rejects unsafe endpoint URLs", (overrides) => {
  expect(() => validateEndpoints(endpoints(overrides))).toThrow();
});
