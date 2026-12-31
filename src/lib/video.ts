// Only recognized provider URLs may become iframes. Other sources use <video>.
export function embeddedPlayer(source: string, autoplay = true) {
  const url = new URL(source);
  const host = url.hostname.replace(/^www\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined;
  if (host === "youtu.be") id = parts[0];
  if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
    if (parts[0] === "watch") id = url.searchParams.get("v");
    if (["shorts", "embed", "live"].includes(parts[0])) id = parts[1];
  }
  if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
    return (
      "https://www.youtube-nocookie.com/embed/" +
      id +
      (autoplay ? "?autoplay=1" : "")
    );
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const videoId = parts[0] === "video" ? parts[1] : parts[0];
    if (/^\d+$/.test(videoId)) {
      const player = new URL("https://player.vimeo.com/video/" + videoId);
      const hash = url.searchParams.get("h") ?? parts[1];
      if (hash && !/^\d+$/.test(hash) && /^[a-zA-Z0-9]+$/.test(hash))
        player.searchParams.set("h", hash);
      if (autoplay) player.searchParams.set("autoplay", "1");
      return player.href;
    }
  }
  return null;
}
