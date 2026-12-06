import { expect, test } from "@jest/globals";
import validateClientOptions from "../../../../../src/client/options/validate/settings/client.mjs";

const valid = { clientId: "web-app" };

test("accepts default and valid client settings", () => {
  expect(validateClientOptions(valid)).toMatchObject({
    clientId: "web-app",
    timeoutMs: 5000,
    metadataCacheMs: 300000,
    clockToleranceSeconds: 5,
    maxIdTokenAgeSeconds: 86400,
  });
  expect(
    validateClientOptions({
      ...valid,
      clientSecret: "secret",
      timeoutMs: 10,
      metadataCacheMs: 0,
      clockToleranceSeconds: 0,
      maxIdTokenAgeSeconds: 300,
    }),
  ).toMatchObject({
    clientSecret: "secret",
    timeoutMs: 10,
    metadataCacheMs: 0,
    clockToleranceSeconds: 0,
    maxIdTokenAgeSeconds: 300,
  });
});

test.each([
  [{ clientId: "" }],
  [{ clientId: 1 }],
  [{ ...valid, clientSecret: "" }],
  [{ ...valid, clientSecret: 4 }],
  [{ ...valid, timeoutMs: 0 }],
  [{ ...valid, timeoutMs: 1.5 }],
  [{ ...valid, metadataCacheMs: -1 }],
  [{ ...valid, metadataCacheMs: 0.5 }],
  [{ ...valid, clockToleranceSeconds: -1 }],
  [{ ...valid, clockToleranceSeconds: 0.5 }],
  [{ ...valid, maxIdTokenAgeSeconds: 0 }],
  [{ ...valid, maxIdTokenAgeSeconds: 1.5 }],
])("rejects invalid client settings", (options) => {
  expect(() => validateClientOptions(options)).toThrow();
});
