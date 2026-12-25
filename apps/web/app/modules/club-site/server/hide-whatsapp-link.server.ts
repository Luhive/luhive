/** Only objects written as `{}`. A Response or a Date has to stay what it is. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value))
  );
}

/**
 * The same loader data without any community's WhatsApp group. The shared community and event
 * pages send `social_links` to the browser, also inside promises they stream.
 */
export function hideWhatsappLink<Value>(value: Value): Value;
export function hideWhatsappLink(value: unknown): unknown {
  if (value instanceof Promise) return value.then(hideWhatsappLink);
  if (Array.isArray(value)) return value.map((item) => hideWhatsappLink(item));
  if (!isPlainObject(value)) return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) =>
      key === "social_links" && isPlainObject(entry)
        ? [key, { ...entry, whatsapp: null }]
        : [key, hideWhatsappLink(entry)],
    ),
  );
}
