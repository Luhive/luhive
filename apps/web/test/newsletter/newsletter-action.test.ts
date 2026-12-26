import { beforeEach, expect, it, vi } from "vitest";
import { saveSubscriber } from "~/modules/newsletter/data/newsletter-repo.server";
import { signUpForNewsletter } from "~/modules/newsletter/server/newsletter-action.server";
import { sendWelcome } from "~/modules/newsletter/server/newsletter-welcome.server";

vi.mock("~/modules/newsletter/data/newsletter-repo.server", () => ({ saveSubscriber: vi.fn() }));
vi.mock("~/modules/newsletter/server/newsletter-welcome.server", () => ({ sendWelcome: vi.fn() }));

function signUp(fields: Record<string, string>, path = "/az/blog/some-post?utm_source=x") {
  const request = new Request(`https://luhive.com${path}`, {
    method: "POST",
    body: new URLSearchParams(fields),
  });
  return signUpForNewsletter({ request, params: {}, context: {} } as never, "az");
}

beforeEach(() => {
  vi.stubEnv("NEWSLETTER_SIGNUP_OPEN", "true");
  vi.mocked(saveSubscriber).mockReset().mockResolvedValue({ isSaved: true, joinedId: "new-row" });
  vi.mocked(sendWelcome).mockReset().mockResolvedValue();
});

it("stores the normalised email with the language and the page", async () => {
  expect(await signUp({ email: "  Someone@Example.com " })).toEqual({ ok: true });
  expect(saveSubscriber).toHaveBeenCalledWith({
    email: "someone@example.com",
    language: "az",
    page: "/az/blog/some-post",
  });
});

it("refuses what is not an email", async () => {
  for (const email of ["", "someone", "a b@example.com", `${"a".repeat(320)}@example.com`]) {
    expect(await signUp({ email })).toEqual({ ok: false, reason: "invalidEmail" });
  }
  expect(saveSubscriber).not.toHaveBeenCalled();
});

it("tells a bot it worked and stores nothing", async () => {
  expect(await signUp({ email: "bot@example.com", company: "Bot" })).toEqual({ ok: true });
  expect(saveSubscriber).not.toHaveBeenCalled();
});

it("says so when the email could not be stored", async () => {
  vi.mocked(saveSubscriber).mockResolvedValue({ isSaved: false });
  expect(await signUp({ email: "a@example.com" })).toEqual({ ok: false, reason: "serverError" });
  expect(sendWelcome).not.toHaveBeenCalled();
});

it("welcomes a new subscriber without waiting for the email", async () => {
  vi.mocked(sendWelcome).mockReturnValue(new Promise(() => {}));
  expect(await signUp({ email: "a@example.com" })).toEqual({ ok: true });
  expect(sendWelcome).toHaveBeenCalledWith({ id: "new-row", email: "a@example.com", language: "az" });
});

it("gives a known email the same answer and no second welcome", async () => {
  vi.mocked(saveSubscriber).mockResolvedValue({ isSaved: true, joinedId: null });
  expect(await signUp({ email: "a@example.com" })).toEqual({ ok: true });
  expect(sendWelcome).not.toHaveBeenCalled();
});

it("takes no signups until it is switched on", async () => {
  vi.stubEnv("NEWSLETTER_SIGNUP_OPEN", "");
  await expect(signUp({ email: "a@example.com" })).rejects.toMatchObject({ status: 404 });
  expect(saveSubscriber).not.toHaveBeenCalled();
});
