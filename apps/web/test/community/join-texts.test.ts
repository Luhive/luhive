import { describe, expect, it } from "vitest";
import { JOIN_TEXTS, translateJoinMessage } from "~/modules/community/model/join-texts";
import { guestJoinSchema } from "~/modules/community/model/registration-schema";
import { PROFILE_MENU_TEXTS } from "~/modules/hub/model/profile-menu-texts";

/** Every text under its path, with sentences filled in. */
function flatten(texts: object, prefix = ""): [string, string][] {
  return Object.entries(texts).flatMap(([key, value]): [string, string][] => {
    const path = `${prefix}${key}`;
    if (typeof value === "string") return [[path, value]];
    if (typeof value === "function") return [[path, value("Community")]];
    return flatten(value, `${path}.`);
  });
}

describe.each([
  ["join form", JOIN_TEXTS],
  ["account menu", PROFILE_MENU_TEXTS],
])("%s texts", (_, texts) => {
  const keys = flatten(texts.en).map(([key]) => key);

  it.each(["en", "az", "ru"] as const)("are complete in %s", (language) => {
    const entries = flatten(texts[language]);
    expect(entries.map(([key]) => key)).toEqual(keys);
    for (const [, text] of entries) expect(text.trim()).not.toBe("");
  });
});

describe("community name", () => {
  it.each(["en", "az", "ru"] as const)("is in every sentence that needs it in %s", (language) => {
    const { joinTitle, leaveTitle, consent, welcome, leaveQuestion } = JOIN_TEXTS[language];
    for (const sentence of [joinTitle, leaveTitle, consent, welcome, leaveQuestion]) {
      expect(sentence("Community")).toContain("Community");
    }
  });
});

describe("translateJoinMessage", () => {
  it("translates a known server message", () => {
    const message = "An account with this email already exists";
    expect(translateJoinMessage(message, "az")).toBe(JOIN_TEXTS.az.serverMessages[message]);
    expect(translateJoinMessage(message, "ru")).toBe(JOIN_TEXTS.ru.serverMessages[message]);
  });

  it("leaves English and unknown messages unchanged", () => {
    expect(translateJoinMessage("Failed to join community", "en")).toBe("Failed to join community");
    expect(translateJoinMessage("Something new", "az")).toBe("Something new");
    expect(translateJoinMessage("toString", "ru")).toBe("toString");
  });
});

describe("guestJoinSchema", () => {
  it("still answers in English", () => {
    const result = guestJoinSchema.safeParse({
      name: "a",
      surname: "Surname",
      email: "person@example.com",
      password: "Password1",
      communityId: "id",
    });
    expect(result.error?.issues[0]?.message).toBe("Name must be at least 2 characters");
  });
});
