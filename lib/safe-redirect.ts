const FALLBACK = "/";

export function safeRedirectPath(raw: string | null | undefined): string {
  if (!raw) return FALLBACK;
  if (!raw.startsWith("/")) return FALLBACK;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return FALLBACK;
  if (/[\u0000-\u001f]/.test(raw)) return FALLBACK;
  if (raw.startsWith("/login")) return FALLBACK;
  return raw;
}
