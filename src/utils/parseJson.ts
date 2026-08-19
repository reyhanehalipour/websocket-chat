/**
 * Attempts to parse `raw` as JSON.
 *
 * This is deliberately a plain function (no React, no side effects) so it
 * can be unit tested in isolation and reused by both the "did the user
 * type valid JSON?" check and the "did the server send us JSON?" check.
 */
export function tryParseJson(raw: string): { ok: true; value: unknown } | { ok: false } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false };

  // Cheap pre-check: only attempt JSON.parse for strings that could
  // plausibly be JSON. This avoids treating plain sentences like
  // "ok thanks" as invalid-JSON-attempts when the user never intended
  // to send JSON in the first place.
  const looksLikeJson = /^[{[]/.test(trimmed);
  if (!looksLikeJson) return { ok: false };

  try {
    return { ok: true, value: JSON.parse(trimmed) };
  } catch {
    return { ok: false };
  }
}
