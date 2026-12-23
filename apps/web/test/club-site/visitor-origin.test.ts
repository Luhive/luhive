import { afterEach, describe, expect, it, vi } from "vitest";
import { visitorOrigin } from "~/modules/club-site/server/club-site-context.server";

afterEach(() => vi.unstubAllEnvs());

describe("visitorOrigin", () => {
  it("is the public address on luhive.com, although the app sees http", () => {
    vi.stubEnv("APP_URL", "https://luhive.com");
    expect(visitorOrigin(new Request("http://luhive.com/login"), null)).toBe("https://luhive.com");
  });

  it("is https on a club address, although the app sees http", () => {
    vi.stubEnv("APP_URL", "https://luhive.com");
    const request = new Request("http://club.example.com/login");
    expect(visitorOrigin(request, { hostname: "club.example.com" })).toBe(
      "https://club.example.com",
    );
  });

  it("keeps the port and http on a local club address", () => {
    vi.stubEnv("APP_URL", "http://localhost:5180");
    const request = new Request("http://club.localhost:5180/login");
    expect(visitorOrigin(request, { hostname: "club.localhost" })).toBe(
      "http://club.localhost:5180",
    );
  });
});
