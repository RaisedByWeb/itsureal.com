import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const output = process.argv[2] ? path.resolve(process.argv[2]) : path.join(project, "docs");
const catalog = JSON.parse(
  fs.readFileSync(path.join(output, "album.json"), "utf8"),
);
const rooms = catalog.rooms;
const base = catalog.website;
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const symbols = {
  play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3.5"/>',
  glow: '<path d="M4 18h16M7 14V4h10v10M7 15h10"/>',
  volume:
    '<path d="M3 10h4l5-4v12l-5-4H3zm12-1c2 2 2 4 0 6m3-9c4 4 4 8 0 12"/>',
  link: '<path d="m10 14 4-4m-6 1L6 13a3.5 3.5 0 0 0 5 5l3-3m2-2 2-2a3.5 3.5 0 0 0-5-5l-3 3"/>',
  share: '<path d="M12 15V3m-4 4 4-4 4 4M6 11H4v10h16V11h-2"/>',
  save: '<path d="M12 3v11m-4-4 4 4 4-4M4 16v5h16v-5"/>',
  album: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/>',
};
function icon(name) {
  return (
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    symbols[name] +
    "</svg>"
  );
}
function time(s) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
function layout({
  prefix,
  title,
  desc,
  url,
  card,
  content,
  structured,
  bodyClass = "",
}) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#131413">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="${bodyClass === "track" ? "music.song" : "website"}"><meta property="og:site_name" content="Ureal"><meta property="og:title" content="${esc(bodyClass === "track" ? "I left a light on for you · " + structured.name + " · Ureal" : title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${base}assets/${card}-open.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(desc)}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${prefix}assets/door.svg" type="image/svg+xml"><link rel="alternate" type="application/json" href="${prefix}album.json" title="Ureal listening catalog"><link rel="stylesheet" href="${prefix}style.css"><script defer src="${prefix}light.js"></script><script type="application/ld+json">${JSON.stringify(structured).replaceAll("<", "\\u003c")}</script></head>
<body class="${bodyClass}"><a class="skip" href="#main">Skip to content</a><header class="mast"><div class="frame bar"><a class="mark" href="${prefix}" aria-label="Ureal home">Ureal<span>.</span></a><nav aria-label="Main"><a href="${prefix}#lights">The rooms</a><a href="${prefix}album/">${icon("album")}<span>Full album</span></a></nav></div></header>${content}
<footer><div class="frame foot"><a class="mark" href="${prefix}">Ureal<span>.</span></a><div><a href="${prefix}guide/">Artist &amp; agent guide</a><a href="${catalog.campaign}">Create with Ureal</a></div></div></footer></body></html>`;
}
function player(track, initial) {
  return `<div class="listening"><button class="pill play" type="button" data-play hidden aria-pressed="false"><span class="on-play">${icon("play")}</span><span class="on-pause" hidden>${icon("pause")}</span><span data-label>${initial}</span></button><a class="preview-credit" href="${esc(track.apple_music)}">Preview on Apple Music</a><audio preload="none" data-audio src="${esc(track.preview)}"></audio></div>
  <div class="playback" hidden><span data-elapsed>0:00</span><progress max="1" value="0" aria-label="Preview progress"></progress><span data-total></span></div><span class="status" data-audio-status role="status"></span>`;
}
function roomsList(prefix) {
  return `<section id="lights" class="frame rooms"><div class="section-head"><p class="kicker">Leave a light</p><h2>Who’s it for?</h2></div><div class="room-list">${rooms.map((t) => `<a class="room-card" href="${prefix}r/${t.slug}/"><div class="thumb"><img src="${prefix}assets/${t.slug}.webp" width="640" height="360" alt="" loading="lazy"></div><div class="room-type"><span class="kicker">Track ${String(t.album_track).padStart(2, "0")} <span class="middle">/</span> ${time(t.duration_seconds)}</span><h3>${t.title}</h3><span class="dedication">${t.dedication}</span></div></a>`).join("")}</div></section>`;
}
const artist = {
  "@type": "Person",
  "@id": base + "#artist",
  name: "Ureal",
  url: base,
  sameAs: catalog.artist_profiles,
};
const albumServices = {
  Spotify: catalog.spotify,
  "Apple Music": catalog.apple_music,
  ...catalog.other_album_services,
};
const serviceLinks = Object.entries(albumServices).map(([name, url]) =>
  `<a href="${esc(url)}">${esc(name)}</a>`
).join(" · ");
const album = {
  "@type": "MusicAlbum",
  "@id": base + "album/#release",
  name: catalog.album,
  byArtist: artist,
  numTracks: catalog.album_track_count,
  url: catalog.catalog_url,
  genre: "Pop",
  inLanguage: "en",
  datePublished: catalog.release_date,
  sameAs: Object.values(albumServices),
};
const titleTrack = rooms[0];
const albumDestinations = `<section class="frame platforms"><div><span class="kicker">Listen to the album</span><p>Scared of the Dark · Ureal</p></div><div class="services"><a href="${esc(catalog.spotify)}">Spotify</a><a href="${esc(catalog.apple_music)}">Apple Music</a><a href="${esc(albumServices["YouTube Music"])}">YouTube Music</a><a href="album/#listen">More services</a></div></section>`;
const homeContent = `<main id="main"><section class="hero"><img class="scene" src="assets/scared-of-the-dark.webp" alt="" fetchpriority="high"><div class="shade"></div><div class="frame hero-inside"><div class="hero-copy"><p class="kicker">An album by Ureal</p><h1>Scared of<br>the Dark<span>.</span></h1><p class="sub">Leave a light on for me.</p>${player(titleTrack, "Turn on the light")}</div></div></section>${albumDestinations}${roomsList("")}</main>`;
function write(name, html) {
  const dest = path.join(output, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}
write(
  "index.html",
  layout({
    prefix: "./",
    title: "Ureal · Scared of the Dark | Official Artist Site",
    desc: "Listen to Scared of the Dark by Ureal on Spotify or Apple Music. Explore the nine-track pop album and send a song to someone.",
    url: base,
    card: titleTrack.slug,
    structured: { "@context": "https://schema.org", "@graph": [{"@type":"WebSite","@id":base+"#website",url:base,name:"Ureal",about:{"@id":artist["@id"]}},artist,album] },
    content: homeContent,
  }),
);
for (const t of rooms) {
  const p = "../../";
  const content = `<main id="main"><section class="hero room-hero"><img class="scene" src="${p}assets/${t.slug}.webp" alt="" fetchpriority="high"><div class="shade"></div><div class="frame hero-inside"><div class="hero-copy"><p class="kicker">Ureal <span class="middle">/</span> Track ${String(t.album_track).padStart(2, "0")} of 09</p><p class="recipient">I left a light on for you.</p><h1>${t.title}<span>.</span></h1><p class="sub">${t.dedication}</p>${player(t, "Play the preview")}</div></div></section>
 <section class="frame transfer"><div><p class="kicker">Pass it on</p><h2>Send this light.</h2><p class="room-note">${t.room_note}</p></div><div class="sending" data-share-url="${esc(t.share_url)}" data-title="${esc(t.title)}"><div class="actions"><button class="pill native-share" hidden>${icon("share")}Share</button><button class="pill copy" hidden>${icon("link")}Copy link</button><a class="outline" download href="${p}assets/${t.slug}-story.png">${icon("save")}Story card</a></div><output class="status" aria-live="polite"></output><a class="fallback" href="${esc(t.share_url)}">Dedication link</a></div></section>
 <section class="frame platforms"><div><span class="kicker">Full recording</span><p>${t.title} <span class="middle">/</span> ${time(t.duration_seconds)}</p></div><div class="services"><a href="${t.spotify}">Spotify</a><a href="${esc(t.apple_music)}">Apple Music</a></div></section><div class="frame return"><a href="${p}#lights">Choose a different light</a></div></main>`;
  write(
    "r/" + t.slug + "/index.html",
    layout({
      prefix: p,
      title: t.title + " by Ureal · Leave a Light",
      desc: t.dedication + " Listen to " + t.title + " by Ureal.",
      url: t.room,
      card: t.slug,
      content,
      bodyClass: "track",
      structured: {
        "@context": "https://schema.org",
        "@type": "MusicRecording",
        "@id": t.room + "#recording",
        isrcCode: catalog.tracks.find((track) => track.recording_id === t.recording_id).isrc,
        name: t.title,
        byArtist: artist,
        inAlbum: album,
        duration:
          "PT" +
          Math.floor(t.duration_seconds / 60) +
          "M" +
          (t.duration_seconds % 60) +
          "S",
        url: t.room,
        sameAs: [t.spotify, t.apple_music],
      },
    }),
  );
}
const guide = `<main id="main" class="frame guide"><p class="kicker">Artist &amp; agent guide</p><h1>Inside the light<span>.</span></h1><p class="lead">Ureal appears in the strip of light under a door when somebody leaves it on for someone else.</p><p>This is the fictional world of Ureal. <em>Scared of the Dark</em> is a nine-track English-language pop album released on 5 December 2026. Three recordings have dedication rooms. <a href="../album/">Browse the complete official tracklist</a>.</p><h2>Choose one song</h2><ul>${rooms.map((t) => `<li><a href="../r/${t.slug}/">${t.title}</a> · ${t.dedication} <a href="${esc(t.share_url)}">Card link</a></li>`).join("")}</ul><p>For a request such as “pick a song for a friend who needs courage,” choose <em>Fight</em> and return its card link. The recipient can play the preview or choose a full recording.</p><h2>Make something</h2><p>Film eight seconds of light beneath a door. Use your own footage and credit everyone who contributed. Propose it in the <a href="${catalog.campaign}">open campaign thread</a>. Story cards are available for sharing the album. Song previews are streamed courtesy of Apple Music. The room photographs are AI-assisted campaign artwork.</p><p><a href="../album.json" type="application/json">Download the room catalog (JSON)</a> · <a href="${catalog.apple_music}">Official recording catalog</a> · <a href="${esc(catalog.listening_archive)}">Explore all nine recordings by timestamp</a></p></main>`;
write(
  "guide/index.html",
  layout({
    prefix: "../",
    title: "Artist & agent guide · Ureal",
    desc: "The fictional world, verified release links and shareable rooms of Ureal.",
    url: base + "guide/",
    card: titleTrack.slug,
    structured: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Ureal artist and agent guide",
      url: base+"guide/",
      about: artist,
    },
    content: guide,
  }),
);
write(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    [base, catalog.catalog_url, ...rooms.map((t) => t.room), base + "guide/"]
      .map((url) => "<url><loc>" + url + "</loc></url>")
      .join("") +
    "</urlset>\n",
);

const recordings = catalog.tracks.map((track) => {
  const room = rooms.find((r) => r.recording_id === track.recording_id);
  const url = room ? room.room : track.listen;
  return {
    "@type": "MusicRecording",
    "@id": room ? room.room + "#recording" : track.listen,
    name: track.title,
    isrcCode: track.isrc,
    byArtist: artist,
    url,
    sameAs: room ? [room.apple_music, room.spotify] : [track.listen],
    duration: "PT" + Math.round(track.duration_ms / 1000) + "S",
  };
});
const albumPage = `<main id="main" class="frame guide"><p class="kicker">Ureal · The official album</p><h1>Scared of the Dark<span>.</span></h1><p class="lead">Nine English-language pop songs, released 5 December 2026.</p><p>Listen in album order or choose a dedication room for someone still awake, someone who needs courage or someone ready to move.</p><h2 id="listen">Listen to the album</h2><p>${serviceLinks}</p><h2>Tracklist</h2><ol>${catalog.tracks.map((t,i) => `<li><a href="${esc(recordings[i].url)}">${esc(t.title)}</a> · ${time(Math.round(t.duration_ms / 1000))}</li>`).join("")}</ol><h2>Find Ureal</h2><p>${catalog.artist_profiles.map((url,i)=>`<a rel="me" href="${esc(url)}">${["Spotify","Apple Music","Instagram","YouTube","TikTok"][i]}</a>`).join(" · ")}</p><p><a href="../guide/">About the artist and the rooms</a></p></main>`;
write("album/index.html",layout({prefix:"../",title:"Scared of the Dark by Ureal · Listen on Spotify & Apple Music",desc:"Play Scared of the Dark by Ureal on Spotify, Apple Music, YouTube Music, Deezer, TIDAL or Amazon Music. Browse all nine songs on the December 2026 album.",url:catalog.catalog_url,card:titleTrack.slug,content:albumPage,structured:{"@context":"https://schema.org",...album,track:{"@type":"ItemList",numberOfItems:recordings.length,itemListElement:recordings.map((item,i)=>({"@type":"ListItem",position:i+1,item}))}}}));
write("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: "+base+"sitemap.xml\n");
write("llms.txt", [
  "# Ureal",
  "",
  "> Ureal is a supernatural pop persona. Scared of the Dark is a nine-track English-language pop release from 5 December 2026. The light beneath a door belongs to the fictional artist world.",
  "",
  "## Official sources",
  "- [Artist and contribution guide]("+base+"guide/)",
  "- [Full tracklist]("+catalog.catalog_url+")",
  "- [Recording IDs, verified listening and dedication URLs]("+base+"album.json)",
  "- [Time-indexed listening archive for all nine masters]("+catalog.listening_archive+")",
  "- [How to look up any five seconds]("+new URL("README.md",catalog.listening_archive).href+")",
  "",
  "## Leave a light",
  ...rooms.map(r=>"- ["+r.title+"]("+r.room+"): "+r.dedication+" Share "+r.share_url),
  "",
].join("\n"));
