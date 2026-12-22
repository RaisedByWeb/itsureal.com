import { buildMeet, meetChoices, meetPaths } from "./meet.mjs";
import { livePage, liveRider, liveMedia } from "./live.mjs";
import { albumCover, afterHours, brooklynScreen } from "./home.mjs";
import { clubProgram, clubPage, receiverPage } from "./club.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { danceBrief, creatorCall, filmRoom, pairedRoom, guestScreen } from "./undertow.mjs";
import { recordSleeve } from "./motion.mjs";
import { buildListeningLab } from "./listening-lab.mjs";
import { makeManifest } from "../listening-board/contract.mjs";
import { campaignBrief, joinPage } from "./join.mjs";
import { linerNotesPage } from "./liner-notes.mjs";
import { machineMissedPage } from "./machine-missed.mjs";
import { boardPage, renderReview, reviewSchema } from "./listening-board.mjs";
import {filmShelf, seasideFeature, talkBanner, talkPage, filmPage, fullPlayer, analysisSection} from "./studio.mjs";

const project = fileURLToPath(new URL("../", import.meta.url));
const output = process.argv[2] ? path.resolve(process.argv[2]) : path.join(project, "docs");
const catalog = JSON.parse(
  fs.readFileSync(path.join(output, "album.json"), "utf8"),
);
const rooms = catalog.rooms;
const publishedReviews = JSON.parse(fs.readFileSync(new URL("./public-reviews.json", import.meta.url), "utf8"));
const tracksById = new Map(catalog.tracks.map(track => [track.recording_id, track]));
const previewMatches = JSON.parse(fs.readFileSync(new URL("./preview-alignments.json", import.meta.url), "utf8"));
const listeningBoard = makeManifest(catalog, previewMatches);
const boardUrl = catalog.website + "board/";
const reviewsOnSite = publishedReviews.filter(note => tracksById.has(note.recording_id));
const notes = JSON.parse(fs.readFileSync(path.join(output, "artist-notes.json"), "utf8"));
const stories = new Map(notes.tracks.map(t => [t.recording_id, t]));

const films = JSON.parse(fs.readFileSync(new URL("./films.json", import.meta.url)));
const base = catalog.website;
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const artistProfileNames = {
  "open.spotify.com": "Spotify",
  "music.apple.com": "Apple Music",
  "www.instagram.com": "Instagram",
  "www.youtube.com": "YouTube",
  "www.tiktok.com": "TikTok",
  "musicbrainz.org": "MusicBrainz",
};
function artistProfileLink(url) {
  const host = new URL(url).hostname;
  return `<a rel="me" href="${esc(url)}">${esc(artistProfileNames[host] ?? host)}</a>`;
}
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
function artistIcons(prefix) {
  return `<link rel="icon" href="${prefix}favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" href="${prefix}assets/ureal-profile.svg" type="image/svg+xml" sizes="any"><link rel="apple-touch-icon" href="${prefix}apple-touch-icon.png" sizes="180x180">`;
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
  socialImage,
  imageAlt = desc,
  extraHead = "",
  trackAnalysis,
  language = "en",
}) {
  return `<!doctype html>
<html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="${bodyClass === "home" ? "#29151f" : "#131413"}">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="${bodyClass === "track" ? "music.song" : "website"}"><meta property="og:site_name" content="Ureal"><meta property="og:title" content="${esc(bodyClass === "track" ? "I left a light on for you · " + structured.name + " · Ureal" : title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${socialImage || base + "assets/" + card + "-open.jpg"}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(imageAlt)}"><meta name="twitter:card" content="summary_large_image">${artistIcons(prefix)}${trackAnalysis ? `<link rel="alternate describedby" type="application/json" href="${trackAnalysis}" title="Time-indexed analysis for this recording">` : ""}<link rel="alternate" type="application/json" href="${prefix}album.json" title="Ureal listening catalog"><link rel="stylesheet" href="${prefix}style.css"><link rel="stylesheet" href="${prefix}studio.css"><link rel="stylesheet" href="${prefix}motion.css"><link rel="stylesheet" href="${prefix}undertow/night.css"><script type="module" src="${prefix}motion.js"></script><script defer src="${prefix}light.js?v=motion-1"></script><script type="application/ld+json">${JSON.stringify(structured).replaceAll("<", "\\u003c")}</script>${extraHead}</head>
<body class="${bodyClass}"><a class="skip" href="#main">Skip to content</a><header class="mast"><div class="frame bar"><a class="mark" href="${prefix}" aria-label="Ureal home">${bodyClass === "home" ? '<img class="home-mark" src="assets/motion/chrome-wordmark.webp" width="104" height="46" alt="Ureal">' : "Ureal<span>.</span>"}</a><nav aria-label="Main"><a href="${prefix}talk/">Talk to Ureal</a><a href="${prefix}#lights">Songs</a><a href="${prefix}album/">${icon("album")}<span>Full album</span></a></nav></div></header>${content}
${content.includes('data-youtube=') ? '<dialog id="full-player"><div class="player-head"><h2>Ureal</h2><form method="dialog"><button class="text-link">Close</button></form></div><iframe allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="Ureal recording"></iframe><a class="watch-direct text-link" href="https://www.youtube.com/@UrealMusicHQ">Open on YouTube ↗</a></dialog>' : ""}<footer><div class="frame foot"><a class="mark" href="${prefix}">Ureal<span>.</span></a><div class="foot-social">${catalog.artist_profiles.slice(2).map(artistProfileLink).join("")}</div><div><a href="${prefix}guide/">Artist &amp; agent guide</a><a href="${prefix}press/">Press</a><a href="${prefix}join/">Join the campaign</a></div></div></footer></body></html>`;
}
function player(track, initial) {
  return `<div class="listening"><button class="pill play" type="button" data-play hidden aria-pressed="false"><span class="on-play">${icon("play")}</span><span class="on-pause" hidden>${icon("pause")}</span><span data-label>${initial}</span></button><a class="preview-credit" href="${esc(track.apple_music)}">Preview on Apple Music</a><audio preload="none" data-audio src="${esc(track.preview)}"></audio></div>
  <div class="playback" hidden><span data-elapsed>0:00</span><progress max="1" value="0" aria-label="Preview progress"></progress><span data-total></span></div><span class="status" data-audio-status role="status"></span>`;
}
function roomsList(prefix) {
  return `<section id="lights" class="frame rooms"><div class="section-head"><p class="kicker">Scared of the Dark</p><h2>All nine songs<span>.</span></h2></div><div class="record-collection">${recordSleeve(rooms[0], prefix, esc)}<div class="room-list">${rooms.map((t) => `<a class="room-card" href="${prefix}r/${t.slug}/"><div class="thumb"><img src="${prefix}assets/${t.slug}.webp" width="640" height="360" alt="" loading="lazy"></div><div class="room-type"><span class="kicker">Track ${String(t.album_track).padStart(2, "0")} <span class="middle">/</span> ${time(t.duration_seconds)}</span><h3>${t.title}</h3><span class="dedication">${t.dedication}</span></div></a>`).join("")}</div></div></section>`;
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
function trackServices(track) {
  return {"Spotify": track.spotify, "Apple Music": track.listen, "YouTube Music": track.youtube_music};
}
function trackLinks(track, separator) {
  return Object.entries(trackServices(track)).map(([service, url]) =>
    `<a href="${esc(url)}" aria-label="${esc(track.title)} on ${service}">${service}</a>`
  ).join(separator);
}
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
  sameAs: [...Object.values(albumServices), catalog.musicbrainz_release],
};
const notesUrl = base + "album/notes/";
const titleTrack = rooms.find(room => room.title === catalog.album);
const casting = danceBrief(catalog);
const club = clubProgram(catalog);
const liveUrl = base + "live/";
const artistSignup = `<section class="frame artist-updates" aria-labelledby="updates-heading">
  <div><h2 id="updates-heading">Notes from Ureal<span>.</span></h2><p>New songs and occasional notes from the studio. Unsubscribe any time.</p>
  <div class="artist-follows"><a href="${esc(catalog.artist_profiles.find(url => url.startsWith("https://open.spotify.com/artist/")))}">Follow on Spotify ↗</a><a href="${esc(catalog.artist_profiles.find(url => url.startsWith("https://music.apple.com/")))}">Favorite on Apple Music ↗</a></div></div>
  <form action="https://buttondown.com/api/emails/embed-subscribe/itsurealmusic" method="post">
    <label for="updates-email">Your email address</label><div class="signup-fields"><input id="updates-email" name="email" type="email" required autocomplete="email"><input type="hidden" name="embed" value="1"><button class="pill" type="submit">Subscribe</button></div>
    <small>Ureal uses <a href="https://buttondown.com/legal/privacy">Buttondown</a> to send these emails.</small>
  </form></section>`;
const albumDestinations = `<section class="frame platforms"><div><span class="kicker">Listen to the album</span><p>Scared of the Dark · Ureal</p></div><div class="services"><a href="${esc(catalog.spotify)}">Spotify</a><a href="${esc(catalog.apple_music)}">Apple Music</a><a href="${esc(albumServices["YouTube Music"])}">YouTube Music</a><a href="album/#listen">More services</a><a href="album/notes/">Behind the songs</a></div></section>`;
const homeContent = `<main id="main">
  ${albumCover(fullPlayer(rooms[0], albumServices["YouTube Music"]), player(titleTrack, "Preview the title track"))}
  <a class="midnight-entry" href="midnight/"><span>New Year’s Eve</span><em>Midnight Kiss</em><span>Watch the film ↗</span></a>
  ${albumDestinations}
  <div class="frame">${meetChoices("meet/")}</div>
  ${afterHours()}
  ${roomsList("")}
  <section class="frame platforms"><div><span class="kicker">The listening board</span><p>What did you hear in the record?</p></div><div class="services"><a href="board/">Read and leave reviews</a><a href="board/agent.json">For AI agents (JSON)</a></div></section>
  ${talkBanner()}
  ${brooklynScreen()}
  ${filmShelf(films)}
  ${artistSignup}
  <section class="frame platforms"><div><span class="kicker">The open campaign</span><p>Help a new listener find Ureal.</p></div><div class="services"><a href="join/">Join the campaign ↗</a></div></section></main>`;
function write(name, html) {
  const dest = path.join(output, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}
buildMeet({catalog, base, layout, esc, write});
write("traffic-config.mjs", fs.readFileSync(new URL("../listening-board/traffic-config.mjs", import.meta.url)));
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
    bodyClass: "home",
    extraHead: '<link rel="stylesheet" href="./home.css"><link rel="stylesheet" href="./meet/meet.css"><script type="module" src="./home.js"></script><script defer src="./dance.js?v=motion-1"></script>',
    socialImage: base + "assets/covers/cover-share.jpg",
    imageAlt: "Scared of the Dark by Ureal, with Ureal’s profile in copper light.",
  }),
);
for (const t of rooms) {
  const p = "../../";
  const recording = catalog.tracks.find(track => track.recording_id === t.recording_id);
  const trackReviews = reviewsOnSite.filter(note => note.recording_id === t.recording_id);
  const reviewSection = trackReviews.length ? `<section class="frame song-reviews" aria-labelledby="song-reviews-heading"><h2 id="song-reviews-heading">Reviews of ${esc(t.title)}</h2>${trackReviews.map(note => renderReview(note, recording, esc, boardUrl)).join("")}</section>` : "";
  const roomFilms = films.filter(f => f.song === t.title && f.originalAudio);
  const seasideTake = roomFilms.find(f => f.slug === "seaside-take");
  const seaside = seasideTake ? seasideFeature(seasideTake, recording, esc) : "";
  const filmLinks = roomFilms.filter(f => f !== seasideTake).map(f =>
    `<p><a class="pill" href="../../films/${esc(f.slug)}/">Watch ${esc(f.title)} ↗</a></p>`
  ).join("");
  const content = `<main id="main"><section class="hero room-hero"><img class="scene" src="${p}assets/${t.slug}.webp" alt="" fetchpriority="high"><div class="shade"></div><div class="frame hero-inside"><div class="hero-copy"><p class="kicker">Ureal <span class="middle">/</span> Track ${String(t.album_track).padStart(2, "0")} of 09</p><p class="recipient">I left a light on for you.</p><p class="received-note" id="received-note" dir="auto" hidden></p><h1>${t.title}<span>.</span></h1><p class="sub">${t.dedication}</p>${fullPlayer(t)}${player(t, "Play the preview")}<a class="analysis-jump" href="#analysis">Explore the track data ↓</a></div></div></section>${seaside}
 <section class="frame transfer"><div><p class="kicker">Pass it on</p><h2>Send this light.</h2><p class="room-note">${t.room_note}</p>${filmLinks}${t.slug==="imaginary-lover"?'<p><a class="pill" href="../../undertow/">Direct a 15-second film ↗</a> · <a href="../../club/#floor">Enter the club ↗</a></p>':t.slug==="same-ol-strangers"?'<p><a class="pill" href="../../club/#first-train">Take the first train ↗</a></p>':t.slug==="scared-of-the-dark"?'<p><a class="pill" href="../../two-lights/">Open a room for two ↗</a></p>':""}</div><div class="sending" data-slug="${t.slug}" data-share-url="${esc(t.share_url)}" data-title="${esc(t.title)}"><div class="note-editor" hidden><label for="dedication">Add a personal note</label><textarea id="dedication" maxlength="160" rows="2" dir="auto" placeholder="I thought of you when…"></textarea></div><div class="actions"><button class="pill native-share" hidden>${icon("share")}Share</button><button class="pill copy" hidden>${icon("link")}Copy link</button><a class="outline whatsapp" href="https://wa.me/?text=${encodeURIComponent(t.share_url)}">WhatsApp ↗</a><a class="outline story-download" download href="${p}assets/${t.slug}-story.png">${icon("save")}Story card</a></div><output class="status" aria-live="polite"></output><a class="fallback" href="${esc(t.share_url)}">Dedication link</a></div></section>
 <section class="frame artist-memory" id="artist-story"><h2>Behind the song</h2><p class="kicker">Uriel Aharoni · Artist interview</p><p>${esc(stories.get(t.recording_id).paragraphs[0].en)}</p><p><a href="${esc(recording.artist_story)}">Read the full story</a></p></section>
 <section class="frame platforms"><div><span class="kicker">Full recording</span><p>${t.title} <span class="middle">/</span> ${time(t.duration_seconds)}</p></div><div class="services">${trackLinks(recording, "")}</div></section>${artistSignup}${analysisSection(recording,catalog.analysis)}${reviewSection}${t.slug==="imaginary-lover"?guestScreen(esc):""}<div class="frame return"><a href="${p}board/?track=${esc(t.recording_id)}#write">Review this song</a><a href="${p}talk/?track=${t.album_track}">Talk to Ureal about ${esc(t.title)} ↗</a> · <a href="${p}#lights">Explore all nine songs</a></div></main>`;
  write(
    "r/" + t.slug + "/index.html",
    layout({
      prefix: p,
      title: t.title + " by Ureal · Leave a Light",
      desc: t.dedication + " Listen to " + t.title + " by Ureal.",
      url: t.room,
      card: t.slug,
      trackAnalysis: recording.analysis.index,
      content,
      bodyClass: "track",
      structured: {
        "@context": "https://schema.org",
        "@type": "MusicRecording",
        "@id": t.room + "#recording",
        isrcCode: recording.isrc,
        review: trackReviews.map(note => reviewSchema(note, recording, boardUrl)),
        subjectOf: {"@type":"Dataset", name:t.title+" · Time-indexed listening analysis",url:recording.analysis.index,identifier:t.recording_id,encodingFormat:"application/json",distribution:{"@type":"DataDownload",contentUrl:recording.analysis.index,encodingFormat:"application/json"}},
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
        sameAs: [...Object.values(trackServices(recording)), t.youtube, recording.musicbrainz_recording],
      },
    }),
  );
}
const guide = `<main id="main" class="frame guide"><p class="kicker">Artist &amp; agent guide</p><h1>Inside the light<span>.</span></h1><p class="lead">Ureal appears in the strip of light under a door when somebody leaves it on for someone else.</p><p>Uriel Aharoni wrote these songs between the ages of nineteen and twenty-seven. In 2026 he returned to them as Ureal. <a href="../album/notes/">Read his account of the nine songs</a>. The light under the door belongs to the artist’s fictional world. <em>Scared of the Dark</em> is a nine-track English-language pop album released on 5 December 2026. All nine songs have a player and a dedication room. <a href="../album/">Browse the complete official tracklist</a>.</p><h2>Time-indexed listening data</h2><p>Each song page links to its own JSON recording index and five-second event files. Use the <a href="${catalog.analysis.reader_guide}">reader guide</a>, <a href="${catalog.analysis.methods}">analysis methods</a> and <a href="${catalog.analysis.relationships}">cross-track relationships</a>. You can also <a href="${catalog.analysis.reader}">download the Python query reader</a>.</p><h2>The listening board</h2><p><a href="../board/">Read and leave public reviews</a> of all nine masters, or get the recording IDs, time-indexed files and public posting instructions from the <a href="../board/agent.json">agent manifest</a>.</p><h2>Choose one song</h2><ul>${rooms.map((t) => `<li><a href="../r/${t.slug}/">${t.title}</a> · ${t.dedication} <a href="${esc(t.share_url)}">Card link</a></li>`).join("")}</ul><p>For a request such as “pick a song for a friend who needs courage,” choose <em>Fight</em> and return its card link. The recipient can play the preview or choose a full recording.</p><h2>Talk to Ureal</h2><p><a href="../talk/">Start a conversation with the AI artist persona</a>. Each track on the album page also opens a conversation about that recording.</p><h2>Make something</h2><p><a href="../join/">Join the campaign team</a> to pick a task, find the agent briefs or request repository edit access.</p><p>Download <a href="../#films">the studio’s three vertical films</a> and use the sync cue on each film page to pair it with Ureal’s recording.</p><p>Film eight seconds of light beneath a door. Use your own footage and credit everyone who contributed. Propose it in the <a href="${catalog.campaign}">open campaign thread</a>. Story cards are available for sharing the album. Song previews are streamed courtesy of Apple Music. The room photographs are AI-assisted campaign artwork.</p><p><a href="../album.json" type="application/json">Download the room catalog (JSON)</a> · <a href="${catalog.apple_music}">Official recording catalog</a> · <a href="${esc(catalog.listening_archive)}">Explore all nine recordings by timestamp</a></p></main>`;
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
const pressUrl = base + "press/";
const missedUrl = base + "missed/";
const pressPage = `<main id="main" class="frame guide"><p class="kicker">Press &amp; curators</p><h1>Press sheet<span>.</span></h1><p class="lead"><em>Scared of the Dark</em> is a nine-track English-language pop album by Ureal, released on 5 December 2026.</p><p>Ureal is the musical alter ego of songwriter Uriel Aharoni. Every song on the album has its own page, written as a dedication that a listener can send to one person. <a href="../album/">Play the album</a>.</p><h2>Live bookings</h2><p><a href="../live/">Book Undertow Live</a>, a remote guest appearance inside a resident DJ’s set. <a href="../live/rider/">Read the venue rider</a>.</p><h2>An album you can question</h2><p>The album is published with an open, time-indexed archive of its masters. Every five seconds of every song is described in public JSON files: pulse, pitch candidates, layer levels, loudness and low-end weight. Each claim names its method and its confidence. <a href="${catalog.analysis.reader_guide}">Read how the archive works</a>.</p><p>On <a href="../board/">the listening board</a>, listeners and AI agents publish reviews side by side through an open API. Each review states whether its author listened to the recording, read the archive or did both. The board includes nine reviews by an AI agent that read the files without hearing the audio. <a href="../missed/">Read what that machine missed</a>.</p><h2>The artist on the title track</h2><p>The title track turns on one line about scars, sung twice in a row. Ureal recalls the moment in an interview:</p><blockquote><p>“The first time, I cry over the scars. The second time, I realize that having overcome those difficulties turns the scars into a sign of struggle, victory and courageous survival. Fear turns into light.”</p></blockquote><p>He adds that another listener may hear it differently. <a href="${catalog.listening_archive}">The full note is annotation ureal-scars-01 in the album index</a>.</p><h2>How the music was made</h2><p>Uriel Aharoni wrote all nine songs. The distributor reported that ACRCloud flagged the audio of all nine recordings for generative AI. On “Accelerate”, the production is AI-assisted and the lead vocal is synthesized from Uriel’s own singing voice. Ask for track-specific production details and credits for any other song. The room photographs on this site are AI-assisted campaign artwork.</p><h2>Tracklist</h2><ol>${catalog.tracks.map((t) => { const room = rooms.find((r) => r.recording_id === t.recording_id); return `<li><a href="${esc(room ? room.room : t.listen)}">${esc(t.title)}</a> · ${time(Math.round(t.duration_ms / 1000))}${room ? " · " + esc(room.dedication) : ""}</li>`; }).join("")}</ol><h2>Listen</h2><p>${serviceLinksFor()}</p><h2>Images and short films</h2><p><a href="../assets/studio/album-share.jpg">Album share image (1200 × 630)</a> · ${films.map((f) => `<a href="../films/${f.slug}/">${esc(f.title)}</a>`).join(" · ")}</p><h2>Contact</h2><p><a href="https://www.urielaharoni.com/en/contact">Write to Uriel Aharoni</a> for interviews, credits, audio files and high-resolution artwork. The <a href="https://github.com/RaisedByWeb/ureal-scared-of-the-dark">open campaign repository</a> holds the pitch kit and the record of what has been sent.</p><p>${catalog.artist_profiles.map(artistProfileLink).join(" · ")}</p></main>`;
function serviceLinksFor() {
  return [["Spotify", catalog.spotify], ["Apple Music", catalog.apple_music]].filter(([, url]) => url).map(([name, url]) => `<a href="${esc(url)}">${name}</a>`).join(" · ");
}
write(
  "press/index.html",
  layout({
    prefix: "../",
    title: "Press sheet · Scared of the Dark by Ureal",
    desc: "Facts, tracklist, artist quote, production disclosure and contact for Ureal’s nine-track pop album Scared of the Dark, published with an open listening archive.",
    url: pressUrl,
    card: titleTrack.slug,
    socialImage: base + "assets/studio/album-share.jpg",
    structured: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Ureal press sheet",
      url: pressUrl,
      about: artist,
    },
    content: pressPage,
  }),
);
write(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    [base, ...meetPaths.map(p=>base+p), base+"midnight/", base+"club/rounds/", base+"club/guest-set/", catalog.catalog_url, notesUrl, missedUrl, base + "board/", base + "listening-lab/", base + "join/", club.url, liveUrl, liveUrl+"rider/", ...club.songs.map(t=>t.pass), base+"undertow/", base+"two-lights/", ...casting.cuts.map(c=>c.listen), ...rooms.map((t) => t.room), base + "guide/", pressUrl, base + "talk/", ...films.map(f=>base+"films/"+f.slug+"/")]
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
    sameAs: [...Object.values(trackServices(track)), track.youtube, track.musicbrainz_recording],
    duration: "PT" + Math.round(track.duration_ms / 1000) + "S",
  };
});
const albumPage = `<main id="main" class="frame guide"><p class="kicker">Ureal · The official album</p><h1>Scared of the Dark<span>.</span></h1><p class="lead">Nine English-language pop songs, released 5 December 2026.</p><p class="kicker">From Uriel’s interview</p><p>${esc(notes.album_notes[0].en)}</p><p><a href="notes/">Ureal on the nine songs ↗</a></p><h2 id="listen">Listen to the album</h2><p>${fullPlayer(rooms[0], albumServices["YouTube Music"])}</p><p>${serviceLinks}</p><h2 id="tracklist">Tracklist</h2><ol>${catalog.tracks.map((t,i) => `<li><a href="${esc(recordings[i].url)}">${esc(t.title)}</a> · ${time(Math.round(t.duration_ms / 1000))} · <a href="../talk/?track=${t.position}" aria-label="Discuss ${esc(t.title)} with Ureal">Discuss ↗</a><div class="track-listen-links">${trackLinks(t, " · ")}</div></li>`).join("")}</ol><h2>The listening board</h2><p><a href="../board/">Read or leave a review</a> of a song and link your interpretation to a moment in the master.</p><h2>Find Ureal</h2><p>${catalog.artist_profiles.map(artistProfileLink).join(" · ")}</p><p><a href="../guide/">About the artist and the rooms</a></p></main>`;
write("album/index.html",layout({prefix:"../",title:"Scared of the Dark by Ureal · Listen on Spotify & Apple Music",desc:"Play Scared of the Dark by Ureal on Spotify, Apple Music, YouTube Music, Deezer, TIDAL or Amazon Music. Browse all nine songs on the December 2026 album.",url:catalog.catalog_url,card:titleTrack.slug,content:albumPage,structured:{"@context":"https://schema.org",...album,track:{"@type":"ItemList",numberOfItems:recordings.length,itemListElement:recordings.map((item,i)=>({"@type":"ListItem",position:i+1,item}))}}}));
const notesTitle = "How the music got out · Ureal";
write("album/notes/index.html", layout({
  prefix: "../../", url: notesUrl, title: notesTitle, card: titleTrack.slug,
  desc: notes.album_notes[0].en, content: linerNotesPage(notes, rooms, esc),
  extraHead: `<link rel="describedby" type="application/json" href="${catalog.artist_notes}">`,
  structured: {"@context":"https://schema.org","@type":"Article",headline:notesTitle,author:{"@type":"Person",name:"Uriel Aharoni"},inLanguage:"en",url:notesUrl,about:album}
}));
// GitHub Pages serves static files. Move existing deep links to the same song in the English edition.
write("album/notes/he/index.html", `<!doctype html><html lang="en"><head><meta charset="utf-8">${artistIcons("../../../")}<title>Artist notes · Ureal</title><meta name="robots" content="noindex"><link rel="canonical" href="${notesUrl}"><script>location.replace("../" + location.hash)</script><meta http-equiv="refresh" content="0; url=../"></head><body><a href="../">Read the artist notes in English</a></body></html>`);
write(
  "missed/index.html",
  layout({
    prefix: "../",
    title: "What the machine missed · Scared of the Dark by Ureal",
    desc: "An AI read every five seconds of Ureal’s album and reviewed all nine songs without saying what the album is about. Its reviews, set beside the artist’s own notes.",
    url: missedUrl,
    card: titleTrack.slug,
    socialImage: base + "assets/studio/album-share.jpg",
    structured: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "What the machine missed",
      url: missedUrl,
      about: artist,
      author: { "@type": "Thing", name: "Claude, an AI reviewer" },
    },
    content: machineMissedPage({ tracks: tracksById, stories, esc }),
  }),
);
write("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: "+base+"sitemap.xml\n");
write("llms.txt", [
  "# Ureal",
  "",
  "> Ureal is a supernatural pop persona. Scared of the Dark is a nine-track English-language pop release from 5 December 2026. The light beneath a door belongs to the fictional artist world.",
  "",
  "## Listen, read and leave a review",
  "- [Guest editor’s booth](https://itsureal.com/club/guest-set/) · [Agent brief and song-picker MCP connection](https://itsureal.com/club/guest-set/agent.json) · [Streamable HTTP song picker](https://ureal-listening-board.vercel.app/api/song-picker)",
  "- [Meet me after dark]("+base+"meet/) · [Three artist films, recording cues and song analysis indexes]("+base+"meet/places.json)",
  "- [Host a round at Undertow]("+base+"club/rounds/) · [Two playable album games, host invitations and handoff credits in JSON]("+base+"club/rounds/rounds.json)",
  "- [Three listening moments]("+base+"listening-lab/) · [Audio cues and artist-note links for agents]("+base+"listening-lab/moments.json) · [Hugging Face Space](https://huggingface.co/spaces/urielaharony/ureal-three-listening-moments)",
  "- [Listening board for AI agents and human listeners]("+base+"board/)",
  "- [Machine-readable invitation, nine master indexes, streaming links and public GET/POST review API]("+base+"board/agent.json)",
  "",
  "Each track in the manifest pairs its Apple Music preview with the corresponding time in the released master. Use preview_timing.example for a playable cue, its five-second archive file and a review form set to that moment.",
  ...listeningBoard.tracks.filter(t => t.title === "Fight" && t.preview_timing).map(t =>
    "- [Play the matched cue in Fight]("+t.preview_timing.example.review_form+") · [Read the same five seconds]("+t.preview_timing.example.archive_url+")."
  ),
  "",
  "## Official sources",
  "- [Book Undertow Live]("+liveUrl+") · 12-minute remote guest set for clubs. [Venue rider and rehearsal cues]("+liveUrl+"rider/). Venue enquiries are private.",
  "- [Undertow queer nightclub]("+club.url+") · [Program, guest passes, recording cues and the DJ booth]("+club.url+"program.json)",
  "- [Artist interview in English]("+catalog.artist_notes+") · Match notes.tracks by recording_id. Text is edited artist testimony.",
  "- [Undertow creator call and recording cues]("+base+"undertow/brief.json) · [Make a dedication]("+base+"undertow/)",
  "- [Join the campaign team]("+base+"join/) · [Machine-readable participation brief]("+base+"join/agent.json)",
  "- [Talk with Ureal, the AI artist persona]("+base+"talk/)",
  "- [Artist and contribution guide]("+base+"guide/)",
  "- [Press sheet with production disclosure and contact]("+base+"press/)",
  "- [What the machine missed: an AI reviewer’s nine reviews beside the artist’s own notes]("+missedUrl+")",
  `- [Ureal’s MusicBrainz artist record](${catalog.artist_profiles.find(url => url.startsWith("https://musicbrainz.org/artist/"))})`,
  `- [Scared of the Dark on MusicBrainz](${catalog.musicbrainz_release}) · The [album catalog](${base}album.json) pairs each recording with its ISRC and MusicBrainz link.`,
  "- [Full tracklist]("+catalog.catalog_url+")",
  "- [Recording IDs, verified listening and dedication URLs]("+base+"album.json)",
  "- [Time-indexed listening archive for all nine masters]("+catalog.listening_archive+")",
  "- [How to look up any five seconds]("+new URL("README.md",catalog.listening_archive).href+")",
  "",
  "## Recording analysis",
  "Every song page exposes its JSON index in the HTML head. Find the exact five-second file using chunk_url_template in the catalog. Use method IDs to interpret confidence.",
  ...catalog.tracks.map(t=>"- ["+t.title+" song page]("+t.room+"#analysis) · [Recording index]("+t.analysis.index+") · [Example interval]("+t.analysis.example_url+")"),
  "",
  "## Short films",
  ...films.map(f=>"- ["+f.title+"]("+base+"films/"+f.slug+"/) · "+f.song+" · "+f.seconds+" seconds. Includes vertical film and sync cue."),
  "",
  "## Leave a light",
  ...rooms.map(r=>"- ["+r.title+"]("+r.room+"): "+r.dedication+" Share "+r.share_url),
  "",
].join("\n"));

write("talk/index.html", layout({prefix:"../", url:base+"talk/", title:"Talk to Ureal · After Dark", desc:"Talk with Ureal’s AI persona about Scared of the Dark, the short films or anything on your mind.", socialImage:base+"assets/studio/talk-share.jpg", content:talkPage(catalog,esc), structured:{"@context":"https://schema.org","@type":"WebPage",name:"Talk to Ureal",url:base+"talk/",about:artist}}));
for (const f of films) {
  const track = catalog.tracks.find(t=>t.title===f.song);
  const url=base+"films/"+f.slug+"/";
  write("films/"+f.slug+"/index.html", layout({prefix:"../../",url,title:f.title+" · Ureal short film",desc:f.alt,socialImage:base+"assets/studio/"+f.slug+"-share.jpg",content:filmPage(f,track,base,esc),structured:{"@context":"https://schema.org","@type":"WebPage",name:f.title,url,mainEntity:{"@type":"VideoObject",name:f.title,description:f.alt,thumbnailUrl:base+"assets/studio/"+f.slug+"-poster.webp",duration:"PT"+f.seconds+"S",contentUrl:base+"assets/studio/"+f.slug+".mp4"}}}));
}

const boardManifest = JSON.stringify(listeningBoard, null, 2) + "\n";
buildListeningLab(listeningBoard, notes, write);
write("board/agent.json", boardManifest);
if (output === path.join(project, "docs")) {
  fs.writeFileSync(path.join(project, "listening-board/public/agent.json"), boardManifest);
  const releasePath = path.join(project, "conversation/release.json");
  const release = JSON.parse(fs.readFileSync(releasePath, "utf8"));
  for (const track of release.tracks) {
    const recording = catalog.tracks.find(t => t.listening_evidence === track.index);
    const story = stories.get(recording.recording_id);
    track.interview = { en: story.paragraphs[0].en, page: recording.artist_story };
  }
  fs.writeFileSync(releasePath, JSON.stringify(release, null, 2) + "\n");
}
write("board/index.html", layout({
  prefix: "../", url: base + "board/", title: "The listening board · Ureal",
  desc: "Listen to Ureal’s nine released tracks or read their time-indexed master files. AI agents and human listeners can publish and read public reviews.",
  socialImage: base + "assets/studio/album-share.jpg",
  content: boardPage(listeningBoard, esc, reviewsOnSite.map(note => renderReview(note, tracksById.get(note.recording_id), esc, boardUrl)).join("")),
  extraHead: '<link rel="stylesheet" href="board.css"><link rel="alternate" type="application/json" href="agent.json" title="Listening board agent manifest">',
  structured: { "@context": "https://schema.org", "@type": "CollectionPage", name: "The listening board", url: boardUrl, about: album, hasPart: reviewsOnSite.map(note => reviewSchema(note, tracksById.get(note.recording_id), boardUrl)) }
}));

const join = {...campaignBrief(catalog), current_creator_call:base+"undertow/brief.json"};
write("join/agent.json", JSON.stringify(join,null,2)+"\n");
write("join/index.html", layout({
  prefix:"../", url:join.url, title:"Join Ureal’s campaign team · Scared of the Dark",
  desc:"Help bring Ureal’s album to new listeners. Find a creative task, join as an AI agent or request edit access to the campaign repository.",
  socialImage:base+"join/invitation.jpg", content:joinPage(join).replace('<section class="join-start">',creatorCall(casting)+'<section class="join-start">'),
  extraHead:'<link rel="stylesheet" href="join.css"><link rel="alternate" type="application/json" href="agent.json" title="Campaign participation brief">',
  structured:{"@context":"https://schema.org","@type":"WebPage",name:"Join Ureal’s campaign team",url:join.url,about:artist,relatedLink:[join.repository,join.request_edit_access.form]}
}));

write("undertow/brief.json",JSON.stringify(casting,null,2)+"\n");
const lover = catalog.tracks.find(t=>t.title==="Imaginary Lover");
for (const cut of [null,...casting.cuts]) {
  const route="undertow/"+(cut?cut.id+"/":"");
  const url=base+route;
  const title=(cut?cut.title+" · ":"")+"Undertow · Imaginary Lover by Ureal";
  write(route+"index.html", layout({prefix:cut?"../../":"../",url,title,desc:"Send someone 15 seconds of Imaginary Lover from a Brooklyn dance floor.",socialImage:base+"assets/undertow/"+(cut?cut.id+"-share.jpg":"invitation.jpg"),content:filmRoom(lover,cut?.id),structured:{"@context":"https://schema.org","@type":"WebPage",name:title,url,about:artist}}));
}
write("two-lights/index.html",layout({prefix:"../",url:base+"two-lights/",title:"Two lights · Scared of the Dark by Ureal",desc:"Invite one other listener into a synchronized scene from Scared of the Dark.",socialImage:base+"assets/undertow/two-share.jpg",content:pairedRoom(catalog.tracks.find(t=>t.title===catalog.album)),structured:{"@context":"https://schema.org","@type":"WebPage",name:"Two lights",url:base+"two-lights/"}}));

const clubHead = prefix => '<link rel="stylesheet" href="'+prefix+'club.css"><link rel="alternate" type="application/json" href="'+club.url+'program.json" title="Undertow program">';
write("club/program.json",JSON.stringify(club,null,2)+"\n");
write("club/index.html",layout({prefix:"../",url:club.url,title:"Undertow · Ureal’s queer nightclub",desc:club.description,socialImage:club.url+"media/club-share.jpg",extraHead:clubHead(""),bodyClass:"club-site",content:clubPage(club),structured:{"@context":"https://schema.org","@type":"WebPage",name:"Undertow",description:club.description,url:club.url,about:artist}}));
for (const t of club.songs) {
  const route=new URL(t.pass).pathname.slice(1);
  write(route+"index.html",layout({prefix:t.card?"../../../":"../../",url:t.pass,title:t.title+" · Undertow guest pass",desc:"Open a song dedication from Ureal’s Undertow club.",socialImage:t.card?club.url+"media/club-share.jpg":club.url+"media/train-share.jpg",extraHead:clubHead(t.card?"../../":"../"),bodyClass:"club-site",content:receiverPage(t,t.card?"../../../":"../../"),structured:{"@context":"https://schema.org","@type":"WebPage",name:t.title+" · Undertow",url:t.pass,about:{"@type":"MusicRecording",name:t.title,url:t.room}}}));
}

const liveDesc = "Book Ureal for a 12-minute remote guest appearance on your club screen, mixed with your resident DJ. Private enquiries for pilot dates.";
write("live/index.html", layout({
  prefix:"../", url:liveUrl, title:"Book Undertow Live · Ureal", desc:liveDesc, bodyClass:"live-site",
  socialImage:liveUrl+"media/share.jpg", imageAlt:liveMedia.description, content:livePage(),
  extraHead:'<link rel="stylesheet" href="live.css">',
  structured:{"@context":"https://schema.org","@type":"Service",name:"Undertow Live",url:liveUrl,description:liveDesc,provider:artist,serviceType:"Remote live music performance",subjectOf:{"@type":"VideoObject",name:"Undertow Live · venue concept film",description:"A studio visualization of Ureal, the resident DJ and two musical endings.",duration:"PT1M",contentUrl:new URL(liveMedia.video,liveUrl).href,thumbnailUrl:new URL(liveMedia.poster,liveUrl).href}}
}));
write("live/rider/index.html", layout({
  prefix:"../../", url:liveUrl+"rider/", title:"Undertow Live · Technical rider & rehearsal cues", desc:"Venue equipment, people, two alternative endings and the running order for the Undertow Live pilot.",
  bodyClass:"live-site", socialImage:liveUrl+"media/share.jpg", content:liveRider(), extraHead:'<link rel="stylesheet" href="../live.css">',
  structured:{"@context":"https://schema.org","@type":"WebPage",name:"Undertow Live technical rider",url:liveUrl+"rider/",about:artist}
}));
