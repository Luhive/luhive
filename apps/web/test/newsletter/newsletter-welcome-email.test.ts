import { render } from "@react-email/components";
import { expect, it } from "vitest";
import { NewsletterWelcomeEmail } from "~/templates/newsletter-welcome-email";

it.each(["en", "az"] as const)("links to the blog and to unsubscribing (%s)", async (language) => {
  const blogUrl = `https://luhive.com/${language}`;
  const unsubscribeUrl = "https://luhive.com/unsubscribe/newsletter?id=1";
  const html = await render(NewsletterWelcomeEmail({ language, blogUrl, unsubscribeUrl }));
  expect(html).toContain(`lang="${language}"`);
  expect(html).toContain(`href="${blogUrl}"`);
  expect(html).toContain(`href="${unsubscribeUrl}"`);
});
