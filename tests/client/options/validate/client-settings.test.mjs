import { expect, test } from "@jest/globals";
import validateClientSettings from "../../../../src/client/options/validate/client-settings.mjs";

test("combines client options and injected dependencies", () => {
  expect(validateClientSettings({ clientId: "web-app" })).toMatchObject({
    clientId: "web-app",
    timeoutMs: 5000,
    metadataCacheMs: 300000,
    clockToleranceSeconds: 5,
    maxIdTokenAgeSeconds: 86400,
    fetch: globalThis.fetch,
    now: Date.now,
    logger: undefined,
  });
});
