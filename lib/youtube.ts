/** Ekstrak ID video YouTube dari bentuk link yang umum, atau null bila bukan link YouTube. */
export function parseYouTubeVideoId(url: string): string | null {
  const value = url.trim();
  if (!value || value.length > 500) return null;

  let parsed: URL;
  try {
    parsed = new URL(value.startsWith("http://") || value.startsWith("https://") ? value : `https://${value}`);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;

  const host = parsed.hostname.replace(/^(www|m|music)\./, "");
  if (host === "youtu.be") return matchVideoId(parsed.pathname.split("/")[1]);
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parsed.pathname === "/watch") return matchVideoId(parsed.searchParams.get("v"));
    const pathMatch = parsed.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?]+)/);
    if (pathMatch) return matchVideoId(pathMatch[1]);
  }
  return null;
}

function matchVideoId(value: string | null | undefined): string | null {
  return value && /^[\w-]{11}$/.test(value) ? value : null;
}
