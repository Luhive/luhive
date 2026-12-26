/** Not a secret: search engines read it at `/<key>.txt` on every address (`public/`). */
const KEY = "0c539ab59305bc223d7dfc6658682055";
const TIMEOUT_MS = 10_000;

/** Tells Bing, Yandex and the other IndexNow search engines that pages of one site changed. */
export async function submitToIndexNow(hostname: string, urls: string[]) {
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: hostname,
      key: KEY,
      keyLocation: `https://${hostname}/${KEY}.txt`,
      urlList: urls,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`IndexNow answered ${response.status}: ${await response.text()}`);
  return response.status;
}
