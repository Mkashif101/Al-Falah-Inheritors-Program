/** Reads a URL query parameter from ?a=b, or from a hash route like #/page?a=b (used by the single-file demo). */
export function getQueryParam(name: string): string | null {
  const fromSearch = new URLSearchParams(window.location.search).get(name);
  if (fromSearch !== null) return fromSearch;
  const hash = window.location.hash;
  const i = hash.indexOf("?");
  return i === -1 ? null : new URLSearchParams(hash.slice(i + 1)).get(name);
}
