import { expect, test } from "@jest/globals";
import validateDependencies from "../../../../../src/client/options/validate/settings/dependencies.mjs";

test("accepts default and valid injected dependencies", () => {
  expect(validateDependencies({})).toMatchObject({
    fetch: globalThis.fetch,
    now: Date.now,
    logger: undefined,
  });
  const dependencies = {
    fetch: async () => {},
    now: () => 1,
    logger: { info: () => {}, debug: () => {} },
  };
  expect(validateDependencies(dependencies)).toEqual(dependencies);
});

test.each([
  [{ fetch: 1 }],
  [{ now: 1 }],
  [{ logger: null }],
  [{ logger: {} }],
  [{ logger: { info: () => {}, debug: true } }],
])("rejects invalid injected dependencies", (options) => {
  expect(() => validateDependencies(options)).toThrow();
});
