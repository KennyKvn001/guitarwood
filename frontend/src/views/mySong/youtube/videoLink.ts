// Copyright 2026 Earwood
export interface VideoLink {
  id: string;
  start: number;
  autoAnalyze?: boolean;
}
export const videoPage = "https://www.youtube.com/watch?v=";
export function watchAt(link: VideoLink, time = link.start) {
  return videoPage + link.id + (time > 0 ? "&t=" + Math.floor(time) + "s" : "");
}
const youtubeHosts = new Set([
  "youtube.com",
  "www.youtube.com",
  "music.youtube.com",
  "m.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);
const shortHosts = new Set(["youtu.be", "www.youtu.be"]);
const videoId = /^[a-zA-Z0-9_-]{11}$/;
function timestamp(value: string) {
  if (/^\d+(?:\.\d+)?$/.test(value)) {
    return Number(value);
  }
  const parts = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i.exec(value);
  if (!parts) {
    return 0;
  }
  return (
    Number(parts[1] ?? 0) * 3600 +
    Number(parts[2] ?? 0) * 60 +
    Number(parts[3] ?? 0)
  );
}
export function parseVideoLink(text: string): VideoLink | null {
  // Read only a quoted src. Pasted markup must never execute or fetch resources.
  const input = text.trim();
  const frame = /^<iframe\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/i.exec(input);
  const raw = frame?.[1].replaceAll("&amp;", "&") ?? input;
  try {
    const url = new URL(
      raw.startsWith("//")
        ? "https:" + raw
        : /^https?:\/\//i.test(raw)
          ? raw
          : "https://" + raw,
    );
    if (
      !["https:", "http:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.port
    ) {
      return null;
    }
    const [route, segment] = url.pathname.slice(1).split("/");
    let id: string | null | undefined;
    if (shortHosts.has(url.hostname)) {
      id = route;
    }
    if (youtubeHosts.has(url.hostname)) {
      if (route === "watch") {
        id = url.searchParams.get("v");
      }
      if (["embed", "live", "shorts", "v"].includes(route)) {
        id = segment;
      }
    }
    if (!id || !videoId.test(id)) {
      return null;
    }
    const time = timestamp(
      url.searchParams.get("start") ??
        url.searchParams.get("t") ??
        new URLSearchParams(url.hash.slice(1)).get("t") ??
        "",
    );
    return { id, start: Number.isFinite(time) ? time : 0 };
  } catch {
    return null;
  }
}
