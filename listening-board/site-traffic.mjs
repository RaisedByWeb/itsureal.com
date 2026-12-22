import { put } from "@vercel/blob";
import { sources, events } from "./traffic-config.mjs";

// Catalog paths may be reported. Unknown pages are grouped without saving the supplied URL.
const pages = new Set([
  "/midnight/", "/meet/", "/meet/lift/", "/meet/back-seat/", "/meet/bar/",
  "/", "/album/", "/album/notes/", "/board/", "/club/", "/club/rounds/", "/club/guest-set/", "/club/first-train/",
  "/club/pass/crazy-for-you/", "/club/pass/imaginary-lover/", "/guide/", "/join/",
  "/listening-lab/", "/live/", "/live/rider/", "/missed/", "/press/", "/talk/",
  "/two-lights/", "/undertow/", "/undertow/dance/", "/undertow/whisper/", "/undertow/kiss/",
  ...["accelerate", "crazy-for-you", "drama-queen", "fight", "imaginary-lover", "open-up",
      "resurrected", "same-ol-strangers", "scared-of-the-dark"].map(slug => "/r/" + slug + "/"),
  ...["after-i-leave", "last-booth", "choose-me", "cross-the-line", "playback", "rearview-choir", "red-line", "seaside-take", "surface-tension"]
      .map(slug => "/films/" + slug + "/")
]);

export async function recordTraffic({source, page, event}, session) {
  if (!sources.includes(source) || !events.includes(event) || typeof page !== "string") return false;
  const route = pages.has(page) ? (page.slice(1, -1).replaceAll("/", "~") || "home") : "other";
  const day = new Date().toISOString().slice(0, 10);
  const path = ["site-traffic", day, source, event, route, session + ".json"].join("/");
  await put(path, "{}", {access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json"});
  return true;
}
