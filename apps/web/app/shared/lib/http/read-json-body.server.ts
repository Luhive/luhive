/** The request's JSON, or null when it is not JSON or is larger than `maxBytes`. */
export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  if (!request.body) return null;

  // Counted while reading: the content-length header can be missing or wrong.
  const chunks: Uint8Array[] = [];
  let byteCount = 0;
  for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
    byteCount += chunk.byteLength;
    // Keep reading but store nothing: stopping here would cut the connection before the reply.
    if (byteCount <= maxBytes) chunks.push(chunk);
  }
  if (byteCount > maxBytes) return null;

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}
