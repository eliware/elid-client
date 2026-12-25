import { expect, test } from "@jest/globals";
import validateAlgorithms from "../../../../src/client/discovery/validate/algorithms.mjs";

test("keeps supported signing algorithms and freezes the result", () => {
  const result = validateAlgorithms(["none", "RS256"]);
  expect(result).toEqual(["RS256"]);
  expect(Object.isFrozen(result)).toBe(true);
});

test.each([
  { algorithms: ["HS256"] },
  { algorithms: undefined },
  { algorithms: ["none", "HS256"] },
])("rejects missing or unsupported signing algorithms", ({ algorithms }) => {
  expect(() => validateAlgorithms(algorithms)).toThrow(
    expect.objectContaining({ code: "unsupported_provider" }),
  );
});
