import { expect, test } from "@jest/globals";
import validateOptions from "../../../../src/client/options/validate/options.mjs";

const validOptions = {
  issuer: "https://issuer.example",
  clientId: "web-app",
  redirectUri: "https://app.example/callback",
  scopes: ["openid", "profile"],
};

test("validates and defaults client configuration", () => {
  expect(validateOptions(validOptions)).toMatchObject({
    issuer: validOptions.issuer,
    clientId: "web-app",
    redirectUri: validOptions.redirectUri,
    scopes: ["openid", "profile"],
    timeoutMs: 5000,
    metadataCacheMs: 300000,
    fetch: globalThis.fetch,
    now: Date.now,
  });
});

test("accepts optional settings and loopback HTTP issuers", () => {
  const options = {
    ...validOptions,
    issuer: "http://localhost:18443",
    clientSecret: "secret",
    resource: "https://api.example/v1?tenant=a",
    timeoutMs: 1000,
    metadataCacheMs: 0,
    fetch: async () => {},
    now: () => 1,
    logger: { info: () => {} },
  };
  expect(validateOptions(options)).toMatchObject({
    ...options,
    issuerUrl: new URL(options.issuer),
  });
});

test("rejects invalid client settings", () => {
  expect(() => validateOptions()).toThrow();
  for (const options of [
    { ...validOptions, redirectUri: "https://app.example/callback?next=1" },
    { ...validOptions, redirectUri: "https://app.example/callback#part" },
    { ...validOptions, resource: "http://api.example" },
    { ...validOptions, scopes: [] },
  ]) {
    expect(() => validateOptions(options)).toThrow();
  }
});

test("allows HTTP callbacks only on the supported loopback hosts", () => {
  for (const redirectUri of ["http://localhost:3000", "http://127.0.0.1:8080/callback"]) {
    expect(validateOptions({ ...validOptions, redirectUri }).redirectUri).toBe(redirectUri);
  }
  for (const redirectUri of [
    "http://localhost.example/cb",
    "http://127.0.0.1@remote.example/cb",
    "http://localhost:3000/cb?q=1",
    "http://127.0.0.1/cb#fragment",
    "http://192.168.1.1/cb",
  ]) {
    expect(() => validateOptions({ ...validOptions, redirectUri })).toThrow();
  }
});
