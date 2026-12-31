import { expect, test } from "@jest/globals";
import { snowflake } from "@eliware/common/snowflake";
import getAccountActions from "../../../src/client/discovery/account-actions.mjs";
import createEliDClient from "../../../src/client/create-client.mjs";

const issuer = "https://issuer.example";
const metadata = {
  issuer,
  authorization_endpoint: `${issuer}/authorize`,
  token_endpoint: `${issuer}/token`,
  jwks_uri: `${issuer}/jwks`,
  response_types_supported: ["code"],
  grant_types_supported: ["authorization_code"],
  code_challenge_methods_supported: ["S256"],
  id_token_signing_alg_values_supported: ["RS256"],
  token_endpoint_auth_methods_supported: ["none"],
  scopes_supported: ["openid", "profile"],
};

function client(discovery) {
  return createEliDClient({
    issuer,
    clientId: "client",
    redirectUri: "https://app.example/callback",
    scopes: ["openid", "profile"],
    fetch: async () =>
      new Response(JSON.stringify(discovery), { headers: { "content-type": "application/json" } }),
    logger: { info: () => {} },
  });
}

test("filters unique supported actions from discovery metadata", () => {
  expect(
    getAccountActions({
      elid_account_actions_supported: ["register", "unknown", "register", "forgot_password"],
    }),
  ).toEqual(["register", "forgot_password"]);
});

test.each([undefined, "register", ["register", 3]])("ignores malformed action lists", (value) => {
  expect(getAccountActions({ elid_account_actions_supported: value })).toEqual([]);
});

test("creates a supported account request with existing PKCE fields", async () => {
  const subject = client({ ...metadata, elid_account_actions_supported: ["register"] });
  expect(await subject.getAccountActions()).toEqual(["register"]);
  const request = await subject.createAccountRequest("register");
  const url = new URL(request.authorizationUrl);
  expect(url.searchParams.getAll("elid_action")).toEqual(["register"]);
  expect(url.searchParams.get("state")).toBe(request.transaction.state);
  expect(url.searchParams.get("nonce")).toBe(request.transaction.nonce);
  expect(url.searchParams.get("redirect_uri")).toBe("https://app.example/callback");
  expect(url.searchParams.get("code_challenge_method")).toBe("S256");
});

test("preserves ordinary sign in for legacy issuers", async () => {
  const subject = client(metadata);
  expect(await subject.getAccountActions()).toEqual([]);
  expect(
    new URL((await subject.createAuthorizationRequest()).authorizationUrl).searchParams.has(
      "elid_action",
    ),
  ).toBe(false);
  await expect(subject.createAccountRequest("register")).rejects.toMatchObject({
    code: "unsupported_provider",
  });
});

test("rejects account discovery from a mismatched issuer", async () => {
  await expect(
    client({ ...metadata, issuer: "https://other.example" }).getAccountActions(),
  ).rejects.toMatchObject({
    code: "issuer_mismatch",
  });
});

function createReplica(shared) {
  return {
    save: (id, value) => shared.set(id, value),
    consume: (id, browser, now, state) => {
      const value = shared.get(id);
      if (
        !value ||
        value.browser !== browser ||
        value.expiresAt <= now ||
        value.used ||
        value.state !== state
      )
        return false;
      shared.set(id, { ...value, used: true });
      return true;
    },
    hasSession: (id, now) => {
      const session = shared.get(id);
      return Boolean(session && !session.revoked && session.expiresAt > now);
    },
  };
}

test("uses exact decimal IDs for shared one-use transactions across replicas", () => {
  const shared = new Map();
  const first = createReplica(shared);
  const second = createReplica(shared);
  const id = snowflake();
  expect(typeof id).toBe("string");
  expect(id).toMatch(/^\d+$/u);
  first.save(id, { browser: "browser-a", state: "random-state", expiresAt: 2000, used: false });
  expect(second.consume(id, "browser-a", 1000, "random-state")).toBe(true);
  expect(first.consume(id, "browser-a", 1000, "random-state")).toBe(false);
  expect(second.consume(id, "browser-b", 1000, "random-state")).toBe(false);
  first.save(id, { browser: "browser-a", state: "cancel-state", expiresAt: 2000, used: false });
  expect(second.consume(id, "browser-a", 1000, "wrong-state")).toBe(false);
  expect(second.consume(id, "browser-a", 1000, "cancel-state")).toBe(true);
  const expiredId = snowflake();
  first.save(expiredId, {
    browser: "browser-a",
    state: "expired-state",
    expiresAt: 999,
    used: false,
  });
  expect(second.consume(expiredId, "browser-a", 1000, "expired-state")).toBe(false);
});

test("checks shared sessions from either replica and honors revocation", () => {
  const shared = new Map();
  const first = createReplica(shared);
  const second = createReplica(shared);
  const sessionId = snowflake();
  first.save(sessionId, { expiresAt: 2000, revoked: false });
  expect(second.hasSession(sessionId, 1000)).toBe(true);
  second.save(sessionId, { expiresAt: 2000, revoked: true });
  expect(first.hasSession(sessionId, 1000)).toBe(false);
});
