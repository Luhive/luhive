import { beforeEach, describe, expect, it, vi } from "vitest";
import { resubscribe, unsubscribe } from "~/modules/newsletter/data/newsletter-repo.server";
import {
  action,
  loadUnsubscribe,
} from "~/modules/newsletter/server/newsletter-unsubscribe.server";
import { buildNewsletterUnsubscribeUrl } from "~/modules/newsletter/server/newsletter-unsubscribe-link.server";
import { buildUnsubscribeUrl } from "~/shared/lib/email/unsubscribe-token.server";

vi.mock("~/modules/newsletter/data/newsletter-repo.server", () => ({
  resubscribe: vi.fn(),
  unsubscribe: vi.fn(),
}));

const ID = "0b9f6a54-3a55-4a0e-9a43-5a1d3f0f7c11";
const OTHER_ID = "7d1c2c52-6c7e-4f3b-8d0e-2f5b8f7a9e22";
const INVALID = { status: "invalid", hasFailed: false };

const buildLink = () =>
  buildNewsletterUnsubscribeUrl("https://luhive.com", { id: ID, language: "en" });

const open = (url: string) =>
  loadUnsubscribe({ request: new Request(url) } as never, "en").state;

const post = (url: string, fields: Record<string, string>) =>
  action({ request: new Request(url, { method: "POST", body: new URLSearchParams(fields) }) } as never);

beforeEach(() => {
  vi.stubEnv("UNSUBSCRIBE_SECRET", "test-secret");
  vi.mocked(unsubscribe).mockReset().mockResolvedValue(true);
  vi.mocked(resubscribe).mockReset().mockResolvedValue(true);
});

describe("the link", () => {
  it("opens the page in the subscriber's language", () => {
    expect(new URL(buildLink()).pathname).toBe("/unsubscribe/newsletter");
    const az = buildNewsletterUnsubscribeUrl("https://luhive.com", { id: ID, language: "az" });
    expect(new URL(az).pathname).toBe("/az/unsubscribe/newsletter");
  });

  it("changes nothing when it is only opened", () => {
    expect(open(buildLink())).toEqual({ status: "ready", hasFailed: false });
    expect(unsubscribe).not.toHaveBeenCalled();
  });

  it("works only for the person it was made for", async () => {
    const communityLink = new URL(buildUnsubscribeUrl("https://luhive.com", OTHER_ID, ID));
    const sig = communityLink.searchParams.get("sig");
    const wrongLinks = [
      "https://luhive.com/unsubscribe/newsletter",
      buildLink().replace(ID, OTHER_ID),
      buildLink().slice(0, -2),
      `https://luhive.com/unsubscribe/newsletter?id=${ID}&sig=${sig}`,
    ];
    for (const link of wrongLinks) {
      expect(open(link)).toEqual(INVALID);
      expect(await post(link, {})).toEqual(INVALID);
    }
    expect(unsubscribe).not.toHaveBeenCalled();
  });
});

describe("the buttons", () => {
  it("unsubscribes, also from the one-click button of a mail program", async () => {
    const unsubscribed = { status: "unsubscribed", hasFailed: false };
    expect(await post(buildLink(), {})).toEqual(unsubscribed);
    expect(await post(buildLink(), { "List-Unsubscribe": "One-Click" })).toEqual(unsubscribed);
    expect(unsubscribe).toHaveBeenCalledTimes(2);
    expect(unsubscribe).toHaveBeenCalledWith(ID);
  });

  it("signs up again", async () => {
    const result = await post(buildLink(), { intent: "subscribe" });
    expect(result).toEqual({ status: "subscribed", hasFailed: false });
    expect(resubscribe).toHaveBeenCalledWith(ID);
    expect(unsubscribe).not.toHaveBeenCalled();
  });

  it("never says it worked when it was not saved", async () => {
    vi.mocked(unsubscribe).mockResolvedValue(false);
    vi.mocked(resubscribe).mockResolvedValue(false);
    expect(await post(buildLink(), {})).toEqual({ status: "ready", hasFailed: true });
    expect(await post(buildLink(), { intent: "subscribe" })).toEqual({
      status: "unsubscribed",
      hasFailed: true,
    });
  });
});
