// Accepts http(s) URLs and bare domains, returning a normalized href (with https:// prefix).
export function toWebUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith("/") || trimmed.startsWith("\\")) {
    return null;
  }

  let url = URL.parse(trimmed);
  if (!url && !trimmed.includes("://")) {
    url = URL.parse(`https://${trimmed}`);
  }

  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
    return null;
  }

  const parts = url.hostname.split(".");
  if (
    !trimmed.includes(".") ||
    parts.length < 2 ||
    parts.some((part) => !part)
  ) {
    return null;
  }

  return url.href;
}
