import { expect, test } from "@jest/globals";
import createClientAuthentication from "../../../src/client/protocol/create-authentication.mjs";

test("combines authentication selection with credential encoding", () => {
  expect(
    createClientAuthentication(
      { clientId: "app", clientSecret: "secret" },
      { token_endpoint_auth_methods_supported: ["client_secret_post"] },
    ),
  ).toEqual({ headers: {}, parameters: { client_id: "app", client_secret: "secret" } });
});
