import { recordingRibbon } from "./motion.mjs";
export function filmShelf(films) {
  return `<section id="films" class="frame studio-films"><div class="section-head"><p class="kicker">The visual studio</p><h2>Short films<span>.</span></h2></div><div class="film-grid">${films.map(f => `<a class="film-card" href="films/${f.slug}/"><img loading="lazy" src="assets/studio/${f.slug}-poster.webp" alt="" width="540" height="960"><div><span class="film-time">▶ &nbsp; ${f.seconds}s</span><h3>${f.title}</h3><p>${f.song}</p></div></a>`).join("")}</div></section>`;
}
export function talkBanner() {
  return `<section class="frame talk-promo"><a href="talk/"><img src="assets/studio/afterimage.webp" alt="" loading="lazy"><div><p class="kicker">Ureal after dark</p><h2>Talk to me<span>.</span></h2><p>Ask about a song, or tell me what’s keeping you up.</p><strong>Start a conversation &nbsp; ↗</strong></div></a></section>`;
}
export function talkPage(catalog, esc) {
  return `<main id="main" class="frame talk-page"><aside class="talk-portrait"><img src="../assets/studio/afterimage.webp" width="970" height="970" alt="Ureal’s smile reflected in red-lit glass"><div><p class="kicker">Ureal after dark</p><h1>Talk to me<span>.</span></h1></div></aside>
<section class="talk-panel" aria-label="Conversation with Ureal"><header><div><strong>Ureal</strong><small>AI artist persona</small></div><button type="button" class="text-link" id="reset-chat" hidden>New chat</button></header>
<div id="chat-log" role="log" aria-label="Conversation" aria-live="polite"><div class="bubble from-ureal"><small>Ureal</small><p id="welcome">I stayed up. What’s on your mind?</p></div></div>
<div class="starters" id="starters"><button>Which track should I start with?</button><button>What changes in the title track’s last chorus?</button><button>Let’s talk about something else.</button></div>
<form id="talk-form" hidden><label class="sr-only" for="message">Message Ureal</label><textarea id="message" dir="auto" rows="2" maxlength="800" placeholder="Write to Ureal…" required></textarea><button class="pill" type="submit">Send ↗</button></form><p role="status" class="line-status" id="chat-status"></p><p class="chat-privacy">An AI answers. Sending a message or choosing a prompt sends recent turns to Ureal’s chat server. Refreshing clears this conversation.</p><noscript>Enable JavaScript to talk with Ureal.</noscript></section>
<dialog id="quote-dialog"><form method="dialog"><button class="text-link" value="cancel">Close</button></form><h2>Pass a line on<span>.</span></h2><label for="quote-note">Your dedication</label><textarea dir="auto" id="quote-note" maxlength="160" rows="3"></textarea><label for="quote-room">Pair it with a song</label><select id="quote-room">${catalog.rooms.map(r=>`<option value="${esc(r.slug)}">${esc(r.title)}</option>`).join("")}</select><button type="button" class="pill" id="make-card">Make my card ↗</button></dialog></main><script type="module" src="../talk.js"></script>`;
}
function filmPlayer(f, esc) {
  return `<video controls playsinline preload="none" aria-label="${esc(f.alt)}" poster="../../assets/studio/${f.slug}-poster.webp" src="../../assets/studio/${f.slug}.mp4" width="${f.width || 1080}" height="${f.height || 1920}"></video>`;
}

function continueRecording(film, track, esc) {
  const resumeAt = Math.round(film.recordingStartSeconds + film.seconds);
  const url = new URL(track.youtube);
  url.searchParams.set("t", String(resumeAt));
  const clock = Math.floor(resumeAt / 60) + ":" + String(resumeAt % 60).padStart(2, "0");
  return `<a class="pill" data-youtube="${esc(url.searchParams.get("v"))}" data-player-title="${esc(track.title)} · Ureal" href="${esc(url.href)}">Keep listening from ${clock} ↗</a>`;
}

export function seasideFeature(film, track, esc) {
  return `<section id="seaside-take" class="seaside-feature" aria-labelledby="seaside-title">
    <div class="frame seaside-spread">
      ${filmPlayer(film, esc)}
      <div class="seaside-copy">
        <p class="kicker">${esc(track.title)} / ${film.seconds}-second film</p>
        <h2 id="seaside-title">${esc(film.edition)}<span>.</span></h2>
        <figure><blockquote>“I can still hear someone I miss.”</blockquote>
          <figcaption><a href="#artist-story">Ureal, on writing <i>Open Up</i></a></figcaption></figure>
        <div class="seaside-actions">${continueRecording(film, track, esc)}
          <a class="text-link" href="../../films/${film.slug}/">Share or save the film ↗</a></div>
      </div>
    </div>
  </section>`;
}

export function filmPage(f,track,base,esc) {
  const url=base+"films/"+f.slug+"/";
  return `<main id="main" class="frame film-page">${filmPlayer(f, esc)}<div><a class="text-link" href="../../#films">← All films</a><p class="kicker">Ureal visual studio · ${f.seconds}s · ${f.originalAudio ? "Original audio" : "Silent film"}</p><h1>${esc(f.title)}<span>.</span></h1><p class="film-caption">${esc(f.caption)}</p><p><a class="text-link" href="${esc(f.originalAudio ? track.room || track.listen : track.listen)}">Listen to ${esc(f.song)} ↗</a></p><div class="actions">${Number.isFinite(f.recordingStartSeconds) ? continueRecording(f, track, esc) : ""}<a class="pill" download="${f.slug}-ureal.mp4" href="../../assets/studio/${f.slug}.mp4">Save ${f.width || 1080}p reel ↓</a><a class="outline" href="https://wa.me/?text=${encodeURIComponent(f.caption+" "+url)}">WhatsApp ↗</a><button class="outline" data-share-film hidden>Share film ↗</button></div><p role="status" class="status"></p>${f.originalAudio ? `<p class="film-cue">${esc(f.cue)}</p>` : `<details class="film-cue"><summary>Sync it to the song</summary><p>In your social app’s sound library, select “${esc(f.song)}” by Ureal. ${esc(f.cue)}</p></details>`}<a class="text-link" href="../../talk/?track=${track.position}">Talk to Ureal about this track ↗</a></div></main><script type="module" src="../../film.js"></script>`;
}

export function fullPlayer(track, playlist = "") {
  const video = new URL(track.youtube).searchParams.get("v");
  const list = playlist ? new URL(playlist).searchParams.get("list") : "";
  const url = new URL(track.youtube);
  if (list) url.searchParams.set("list", list);
  const label = list ? "Play the album" : "Play full song";
  const title = list ? "Scared of the Dark · Full album" : track.title + " · Ureal";
  return `<a class="full-play" data-youtube="${video}" data-list="${list}" data-player-title="${title}" href="${url.href.replaceAll("&","&amp;")}">▶ &nbsp;${label}</a>`;
}

export function analysisSection(track, resources) {
  const {index, example_ms, example_url} = track.analysis;
  const stamp = ms => Math.floor(ms/60000) + ":" + String(Math.floor(ms/1000)%60).padStart(2,"0");
  return `<section id="analysis" class="frame analysis-panel"><div><p class="kicker">For listeners &amp; AI agents · ${track.recording_id}</p><h2>Inside the recording<span>.</span></h2><p>Explore the pitch, rhythm, texture and listening notes in any five seconds of “${track.title}”. The archive links observations to methods and confidence levels.</p><div class="analysis-links"><a href="${index}" type="application/json">Track analysis (JSON) ↗</a><a href="${resources.reader_guide}">How to read the data ↗</a><a href="${resources.methods}" type="application/json">Methods &amp; confidence ↗</a></div></div><div class="analysis-time"><h3>Look up a moment</h3>${recordingRibbon(track)}<p><a data-interval href="${example_url}" type="application/json">Explore <span data-link-time>${stamp(example_ms)}</span> in the recording ↗</a> · <a data-cue-chat href="../../talk/?track=${track.position}&amp;at=${example_ms}">Ask Ureal about this moment ↗</a></p><form class="moment-form" hidden data-index="${index}" data-duration="${track.duration_ms}"><label for="moment">Track time (m:ss)</label><div><input id="moment" value="${stamp(example_ms)}" autocomplete="off" required aria-describedby="moment-status"><button class="outline" type="submit">Open JSON ↗</button></div><output id="moment-status" aria-live="polite"></output></form></div></section>`;
}
