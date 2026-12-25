import { expect, test } from "@jest/globals";
import createClientCredentials from "../../../../src/client/protocol/authentication/credentials.mjs";

test("encodes client credentials for HTTP Basic", () => {
  const result = createClientCredentials(
    { clientId: "web app", clientSecret: "secret:with space" },
    "client_secret_basic",
  );
  const decoded = Buffer.from(
    result.headers.authorization.slice("Basic ".length),
    "base64",
  ).toString();
  expect(decoded).toBe("web+app:secret%3Awith+space");
  expect(result.parameters).toEqual({});
});

test("encodes client credentials as form parameters", () => {
  expect(
    createClientCredentials({ clientId: "app", clientSecret: "secret" }, "client_secret_post"),
  ).toEqual({ headers: {}, parameters: { client_id: "app", client_secret: "secret" } });
});

test("encodes public client credentials", () => {
  expect(createClientCredentials({ clientId: "public" }, "none")).toEqual({
    headers: {},
    parameters: { client_id: "public" },
  });
});
