/** Public profiles of the people who write recaps, by the `author` of a post. */
const AUTHOR_PROFILES: Record<string, string> = {
  "Ali Aliyev": "https://www.linkedin.com/in/alyaliyev/",
};

export function findAuthorProfile(author: string): string | null {
  return AUTHOR_PROFILES[author] ?? null;
}
