import { expect, test } from "@jest/globals";
import validateAccountAction from "../../../../src/client/discovery/account-actions/validate.mjs";

test("rejects disabled actions and clients without OpenID Connect", () => {
  expect(() =>
    validateAccountAction(
      "register",
      { elid_account_actions_supported: [] },
      { scopes: ["openid"] },
    ),
  ).toThrow(expect.objectContaining({ code: "unsupported_provider" }));
  expect(() =>
    validateAccountAction(
      "register",
      { elid_account_actions_supported: ["register"] },
      { scopes: ["profile"] },
    ),
  ).toThrow(expect.objectContaining({ code: "unsupported_provider" }));
});
