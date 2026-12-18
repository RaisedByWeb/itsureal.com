import { readFileSync } from "node:fs";
const {film: featured} = JSON.parse(readFileSync(new URL("./undertow-feature.json", import.meta.url), "utf8"));
const variants = {dance:"The dance",whisper:"The whisper",kiss:"The kiss"};
const issue = "https://github.com/RaisedByWeb/ureal-scared-of-the-dark/issues/22";
export function danceBrief(catalog) {
  const track = catalog.tracks.find(t=>t.title==="Imaginary Lover");
  const root = catalog.website;
  const assets = root+"assets/undertow/";
  return {title:"Undertow · Two strangers on the dance floor",recording_id:track.recording_id,song:track.title,
    prompt:"Film the instant two strangers recognize each other across a dance floor.",
    start_ms:29500,end_ms_exclusive:44500,duration_ms:15000,aspect_ratio:"9:16",
    audio:assets+"imaginary-lover.m4a",recording_index:track.analysis.index,
    evidence:[25000,30000,35000,40000].map(ms=>new URL(String(ms).padStart(6,"0")+".json",track.analysis.index).href),
    cuts:Object.entries(variants).map(([id,title])=>({id,title,listen:root+"undertow/"+id+"/",video:assets+id+".mp4",still:assets+id+".webp"})),
    brief:root+"join/#undertow-call",submissions:issue,first_selection_closes:"2026-12-25T23:59:59Z",
    submission_fields:["Public film URL","Preferred credit and profile URL","Creative process and collaborator or AI credits","Permission to feature the film or link on the song page"],
    feature_page:track.room+"#guest-cut",featured_film:featured,selection:"A campaign maintainer selects and credits a submission with permission."};
}

export function creatorCall(brief) {
  return `<section id="undertow-call" class="crew-call"><img src="../assets/undertow/whisper.webp" alt="A whisper on the Undertow dance floor" loading="lazy"><div><p class="kicker">Open casting · Imaginary Lover</p><h2>Before either one moves<span>.</span></h2><p>Two strangers recognize each other across a dance floor. Give us the next 15 seconds. Shoot your own scene or recut the fictional AI-created studio footage.</p><p>Use 0:29.500–0:44.500 of the recording in a vertical film. For the first selection, post a link by 25 December, 23:59 UTC. Include your preferred credit, profile, collaborators or AI tools, and whether we may feature your work on the song page.</p><div class="actions"><a class="pill" href="${issue}">Submit a cut ↗</a><a class="outline" href="${brief.audio}" download>Download sound ↓</a></div><p>${brief.cuts.map(c=>`<a href="${c.video}" download>${c.title} MP4</a>`).join(" · ")} · <a href="../undertow/brief.json">Agent brief (JSON)</a></p></div></section>`;
}
export function campaignPanel(prefix="") {
  return `<section class="frame night-entry"><a href="${prefix}club/"><img src="${prefix}club/media/door.webp" loading="lazy" alt=""><span><small>Ureal’s queer nightclub</small><strong>Enter Undertow.</strong></span></a><a href="${prefix}two-lights/"><img src="${prefix}assets/undertow/two-lights.webp" loading="lazy" alt=""><span><small>Scared of the Dark</small><strong>Meet in the dark.</strong></span></a></section>`;
}
function streams(track) {
  return `<div class="night-streams"><span>Play the full song</span><a data-stream href="${track.spotify}">Spotify ↗</a><a data-stream href="${track.listen}">Apple Music ↗</a><a data-stream href="${track.youtube}">YouTube ↗</a></div>`;
}
export function filmRoom(track,id) {
  const editor = !id;
  const p=editor?"../":"../../";
  const cut=id||"dance";
  const picker = Object.entries(variants).map(([key,title])=>`<button type="button" data-cut="${key}" aria-pressed="${cut===key}"><img alt="" width="60" height="74" src="${p}assets/undertow/${key}.webp"><span>${title}</span></button>`).join("");
  return `<main id="main" class="night-film frame" data-mode="${editor?"make":"receive"}" data-cut-id="${cut}" data-assets="${p}assets/undertow/">
  <div class="film-print"><video playsinline preload="metadata" poster="${p}assets/undertow/${cut}.webp" src="${p}assets/undertow/${cut}.mp4" controls aria-label="15 seconds from Imaginary Lover"></video><p class="film-note" dir="auto" hidden></p></div>
  <div class="night-copy"><p class="kicker">Ureal · Imaginary Lover</p><h1>${editor?"Undertow":"Someone left<br>you a light"}<span>.</span></h1>
  ${editor?`<p>Choose how the film begins. Leave a line for the person you wish was on the dance floor.</p><fieldset class="cut-picker" hidden><legend>Opening shot</legend>${picker}</fieldset>
  <div class="cut-editor" hidden><label for="film-line">Your dedication</label><textarea rows="2" dir="auto" id="film-line" maxlength="100" placeholder="I saved the last dance for you."></textarea>
  <div class="actions"><button class="pill" id="share-cut">Share dedication ↗</button><button class="outline" id="save-cut">Save story film ↓</button><button class="outline" id="share-file" hidden>Share story file ↗</button></div>
  <p class="cut-links"><a id="send-wa" href="#">WhatsApp ↗</a> · <a id="see-cut" href="dance/">Open dedication ↗</a></p><input id="copy-url" readonly aria-label="Your dedication link" hidden></div>
  <noscript><p>Choose a film:</p><a href="dance/">Dance</a> · <a href="whisper/">Whisper</a> · <a href="kiss/">Kiss</a></noscript>`:
  `<p>${variants[cut]} · A 15-second dedication from the Undertow dance floor.</p><button class="light-play" id="open-light" hidden><i></i>Open the light &amp; play</button>
  <p><a class="outline" href="../">Send a film back ↗</a></p>`}
  <output class="night-status" aria-live="polite"></output>${streams(track)}
  <p class="night-foot"><a href="${p}club/">Enter the Undertow club ↗</a> · <a href="${p}join/#undertow-call">Make your own cut ↗</a> · <a href="https://www.instagram.com/urealmusichq/reel/DhGwH3EhgOU/">Watch the studio reel on Instagram ↗</a></p></div></main>
  <script type="module" src="${p}undertow/film.js?v=2"></script>`;
}
export function pairedRoom(track) {
  return `<main id="main" class="frame pair-page"><div class="pair-scene"><video playsinline muted loop preload="metadata" poster="../assets/undertow/two-lights.webp" src="../assets/undertow/two-lights.mp4" aria-label="Ureal dancing in a Brooklyn street at night"></video><span class="partner-shadow"></span><span class="pair-beam"></span></div>
  <div class="pair-info"><div><p class="kicker">Scared of the Dark · Ureal</p><h1>Two lights<span>.</span></h1><p id="pair-caption">One dancer waits in the dark. Invite someone to bring the other side of the street to life.</p></div>
  <div class="pair-controls"><div class="actions"><button class="pill" id="pair-start" hidden>Open a room</button><button class="outline" id="pair-sound" hidden>Play music</button></div>
  <div id="pair-invite" hidden><label for="pair-url">Invite one person · valid for two hours</label><input id="pair-url" readonly><div class="actions"><button class="outline" id="pair-share">Share invitation ↗</button><a id="pair-wa" href="#">WhatsApp ↗</a></div></div>
  <a id="pair-print" class="outline" download hidden>Save your frame ↓</a><output id="pair-status" aria-live="polite"></output></div></div>
  ${streams(track)}<noscript>Enable JavaScript to invite a second listener.</noscript></main><script type="module" src="room.js"></script>`;
}

export function guestScreen(escape) {
  const invitation='<a href="../../join/#undertow-call">Submit a dance-floor cut ↗</a>';
  if (!featured) return '<section id="guest-cut" class="frame platforms"><div><span class="kicker">Guest filmmaker · Open casting</span><p>Who sees whom first?</p></div>'+invitation+'</section>';
  for (const field of ["title","credit","profile","source","permission"]) {
    if (typeof featured[field] !== "string" || !featured[field].trim()) throw Error("Missing featured-film "+field);
  }
  for (const link of [featured.profile,featured.source,featured.permission,featured.video].filter(Boolean)) {
    if (new URL(link).protocol !== "https:") throw Error("Use an HTTPS link for the guest film.");
  }
  const player = featured.video ? `<video aria-label="${escape(featured.title)}" style="width:min(100%,380px)" playsinline controls preload="none" src="${escape(featured.video)}"></video>` : "";
  return `<section id="guest-cut" class="frame transfer"><div><p class="kicker">Guest film · Imaginary Lover</p><h2>${escape(featured.title)}</h2><p>By <a href="${escape(featured.profile)}">${escape(featured.credit)}</a></p><a href="${escape(featured.source)}">View the original film ↗</a></div><div>${player}</div></section>`;
}
