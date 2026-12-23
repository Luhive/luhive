/** A JSON response that no browser or proxy may store. For personal data. */
export function privateJson<T>(body: T, init: { status?: number } = {}): Response {
  return Response.json(body, {
    status: init.status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
