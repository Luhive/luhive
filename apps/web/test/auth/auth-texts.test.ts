import { describe, expect, it } from "vitest";
import { AUTH_TEXTS, authPageMeta, translateAuthError } from "~/modules/auth/model/auth-texts";
import { registerSchema, resetPasswordSchema } from "~/modules/auth/model/auth-schema";

/** Every text as "path: value", with functions filled in. */
function flatten(value: unknown, path = ""): [string, string][] {
  if (typeof value === "function") return flatten((value as (arg: string) => unknown)("7"), path);
  if (Array.isArray(value) && path.match(/(loginWelcome|joinNotice)$/)) {
    return [[path, value.join("")]];
  }
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => flatten(child, `${path}.${key}`));
  }
  return [[path, String(value)]];
}

describe("AUTH_TEXTS", () => {
  const english = flatten(AUTH_TEXTS.en).map(([path]) => path);

  it.each(["en", "az", "ru"] as const)("%s has every text", (language) => {
    const texts = new Map(flatten(AUTH_TEXTS[language]));
    expect([...texts.keys()]).toEqual(english);

    for (const [path, text] of texts) {
      // A sentence may start or end with the highlighted part.
      const pair = path.match(/^(.*)(Before|After)$/);
      const whole = pair ? `${texts.get(`${pair[1]}Before`)}${texts.get(`${pair[1]}After`)}` : text;
      expect(whole.trim(), path).not.toBe("");
    }
  });
});

describe("translateAuthError", () => {
  it("leaves English unchanged", () => {
    expect(translateAuthError("Invalid login credentials", "en")).toBe("Invalid login credentials");
  });

  it("translates known messages", () => {
    expect(translateAuthError("Invalid login credentials", "az")).toBe(
      AUTH_TEXTS.az.errors.invalidCredentials,
    );
    expect(translateAuthError("User already registered", "ru")).toBe(
      AUTH_TEXTS.ru.errors.emailTaken,
    );
    expect(translateAuthError("email rate limit exceeded", "ru")).toBe(
      AUTH_TEXTS.ru.errors.emailRateLimit,
    );
  });

  it("keeps the number of seconds", () => {
    const message = "For security purposes, you can only request this after 42 seconds.";
    expect(translateAuthError(message, "az")).toBe(AUTH_TEXTS.az.waitSeconds(42));
  });

  it("shows unknown messages as they are", () => {
    expect(translateAuthError("Something new happened", "az")).toBe("Something new happened");
  });

  it("knows every message of the form schemas", () => {
    const messages = [
      registerSchema.safeParse({ name: "", surname: "", email: "", password: "" }),
      registerSchema.safeParse({ name: null, surname: "a".repeat(51), email: "a", password: "a" }),
      resetPasswordSchema.safeParse({ password: "a".repeat(73), confirmPassword: "" }),
      resetPasswordSchema.safeParse({ password: "Abcdefg1", confirmPassword: "x" }),
    ].flatMap((result) => result.error?.issues.map((issue) => issue.message) ?? []);

    expect(messages.length).toBeGreaterThan(10);
    for (const message of messages) {
      expect(translateAuthError(message, "az"), message).not.toBe(message);
    }
  });
});

describe("authPageMeta", () => {
  const matches = (language: string) => [
    { id: "root", loaderData: { clubBrand: { language, displayName: "Test Club" } } },
  ];

  it("keeps Luhive's title in English", () => {
    expect(authPageMeta(matches("en"), "signup")[0]).toEqual({ title: "Sign Up - Luhive" });
    expect(authPageMeta(undefined, "login")[0]).toEqual({ title: "Sign In Page - Luhive" });
  });

  it("uses the club's name in another language", () => {
    expect(authPageMeta(matches("az"), "login")[0]).toEqual({ title: "Daxil ol - Test Club" });
  });
});
