import { expect, test } from "@jest/globals";
import readJsonResponse from "../../../../src/client/http/response/json.mjs";

function response(text, { status = 200, contentType = "application/json" } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => contentType },
    text: async () => text,
  };
}

test("parses successful JSON objects", async () => {
  await expect(readJsonResponse(response('{"value":true}'))).resolves.toEqual({ value: true });
});

test("accepts empty responses only when requested", async () => {
  await expect(readJsonResponse(response("", { status: 204 }), { allowEmpty: true })).resolves.toBe(
    undefined,
  );
  await expect(readJsonResponse(response("", { status: 204 }))).rejects.toMatchObject({
    code: "invalid_response",
  });
  await expect(readJsonResponse(response(""), { allowEmpty: true })).resolves.toBeUndefined();
});

test("rejects non-JSON, oversized, malformed, and non-object responses", async () => {
  for (const result of [
    response("{}", { contentType: "text/plain" }),
    response("x".repeat(1000001)),
    response("{"),
    response("null"),
    response("[]"),
    response('"text"'),
    { ok: true, status: 200, text: async () => "{}" },
  ]) {
    await expect(readJsonResponse(result)).rejects.toMatchObject({ code: "invalid_response" });
  }
});

test("maps failed HTTP responses to OAuth or HTTP errors", async () => {
  await expect(
    readJsonResponse(
      response('{"error":"invalid_grant","error_description":"secret"}', {
        status: 400,
      }),
    ),
  ).rejects.toMatchObject({ code: "oauth_error", oauthCode: "invalid_grant", status: 400 });
  await expect(readJsonResponse(response("{}", { status: 400 }))).rejects.toMatchObject({
    code: "http_error",
    status: 400,
  });
});

test("maps OAuth error objects returned with a successful status", async () => {
  await expect(readJsonResponse(response('{"error":"invalid_grant"}'))).rejects.toMatchObject({
    code: "oauth_error",
    oauthCode: "invalid_grant",
  });
});
