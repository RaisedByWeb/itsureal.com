import { sources } from "./traffic-config.mjs";

const endpoint = "https://ureal-listening-board.vercel.app/api/afterhours";
const sessionKey = "ureal-traffic-session-v1";
const inactivity = 30 * 60 * 1000;

function referral() {
  if (!document.referrer) return null;
  const host = new URL(document.referrer).hostname;
  if (host === location.hostname || host === "www.itsureal.com" || host === "itsureal.com") return null;
  for (const [source, domains] of Object.entries({
    pinterest: ["pinterest.com", "pin.it"], youtube: ["youtube.com", "youtu.be"], instagram: ["instagram.com"],
    tiktok: ["tiktok.com"], facebook: ["facebook.com", "fb.com"],
    github: ["github.com"], whatsapp: ["whatsapp.com", "wa.me"], bing: ["bing.com"],
    google: ["google.com", "google.co.il", "google.co.uk", "google.de", "google.fr"]
  })) {
    if (domains.some(domain => host === domain || host.endsWith("." + domain))) return source;
  }
  return "external";
}

function start() {
  if (!["itsureal.com", "www.itsureal.com"].includes(location.hostname) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  const canonical = document.querySelector('link[rel="canonical"]');
  const page = new URL(canonical?.href || location.href).pathname;
  const query = new URLSearchParams(location.search);
  const tag = query.get("src") || query.get("utm_source");
  const incoming = navigator.webdriver || query.get("qa") === "1" ? "qa" :
    (sources.includes(tag) ? tag : referral());
  let session;
  try { session = JSON.parse(sessionStorage.getItem(sessionKey)); } catch {}
  const seen = new Set();
  function getSession() {
    const now = Date.now();
    if (!session || now - session.last >= inactivity ||
        !sources.includes(session.source) || (incoming && session.source !== incoming)) {
      session = { id: crypto.randomUUID(), source: incoming || "direct" };
      seen.clear();
    }
    session.last = now;
    try { sessionStorage.setItem(sessionKey, JSON.stringify(session)); } catch {}
    return session;
  }
  function send(event) {
    if (seen.has(event)) return;
    seen.add(event);
    const data = { action: "site-event", visitor: session.id, source: session.source, page, event };
    fetch(endpoint, {
      method: "POST", body: JSON.stringify(data), headers: { "Content-Type": "text/plain" },
      keepalive: true, credentials: "omit", referrerPolicy: "no-referrer"
    }).then(response => { if (!response.ok) seen.delete(event); }).catch(() => seen.delete(event));
  }
  function mark(event) {
    getSession();
    send("visit");
    if (event !== "visit") send(event);
  }
  function visible() {
    if (document.visibilityState === "visible") mark("visit");
  }
  visible();
  document.addEventListener("visibilitychange", visible);
  document.addEventListener("playing", event => {
    const media = event.target;
    if (media instanceof HTMLMediaElement && !media.muted && media.volume > 0 && !media.autoplay)
      mark("play");
  }, true);
  document.addEventListener("ureal-player-open", () => mark("player"));
  function outbound(event) {
    if (!event.isTrusted || event.defaultPrevented || (event.type === "auxclick" && event.button !== 1)) return;
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("data-guest-artist")) return;
    const url = new URL(link.href);
    const music = (url.hostname === "open.spotify.com" && /\/(track|album)\//.test(url.pathname)) ||
      (url.hostname === "music.apple.com" && /\/album\//.test(url.pathname)) ||
      (["youtube.com", "www.youtube.com", "music.youtube.com"].includes(url.hostname) &&
        ["/watch", "/playlist"].includes(url.pathname)) || url.hostname === "youtu.be";
    if (music) mark("continue");
  }
  window.addEventListener("click", outbound);
  window.addEventListener("auxclick", outbound);
}
start();
