import { describe, expect, it } from "vitest";
import { readJsonBody } from "~/shared/lib/http/read-json-body.server";

function post(body: string, contentType = "application/json") {
  return new Request("https://example.com", {
    method: "POST",
    body,
    headers: { "Content-Type": contentType },
  });
}

describe("readJsonBody", () => {
  it("reads JSON up to the limit", async () => {
    expect(await readJsonBody(post('{"a":"ə"}'), 10)).toEqual({ a: "ə" });
  });

  it("counts bytes, not characters", async () => {
    expect(await readJsonBody(post('{"a":"ə"}'), 9)).toBeNull();
  });

  it("returns null for broken JSON and other content types", async () => {
    expect(await readJsonBody(post("{"), 100)).toBeNull();
    expect(await readJsonBody(post("{}", "text/plain"), 100)).toBeNull();
  });
});
