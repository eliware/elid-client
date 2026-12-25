import { expect, test } from "@jest/globals";
import selectClientAuthentication from "../../../../src/client/protocol/authentication/select.mjs";

test("prefers HTTP Basic for a confidential client", () => {
  expect(
    selectClientAuthentication(
      { clientSecret: "secret" },
      { token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post"] },
    ),
  ).toBe("client_secret_basic");
});

test("selects form credentials when the issuer supports post authentication", () => {
  expect(
    selectClientAuthentication(
      { clientSecret: "secret" },
      { token_endpoint_auth_methods_supported: ["client_secret_post"] },
    ),
  ).toBe("client_secret_post");
});

test("selects none for a public client", () => {
  expect(selectClientAuthentication({}, { token_endpoint_auth_methods_supported: ["none"] })).toBe(
    "none",
  );
});

test("rejects unsupported or missing client authentication", () => {
  expect(() =>
    selectClientAuthentication(
      { clientSecret: "secret" },
      { token_endpoint_auth_methods_supported: ["private_key_jwt"] },
    ),
  ).toThrow("The issuer does not support configured client authentication.");
  expect(() =>
    selectClientAuthentication(
      {},
      { token_endpoint_auth_methods_supported: ["client_secret_basic"] },
    ),
  ).toThrow("The issuer requires a confidential client secret.");
});
