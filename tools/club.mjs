const tracks = [
  {slug:"imaginary-lover", start:29500, end:44500, clip:"assets/undertow/imaginary-lover.m4a", art:"club/media/floor.webp"},
  {slug:"crazy-for-you", start:750, end:16500, clip:"club/media/crazy-for-you.m4a", art:"assets/undertow/two-lights.webp"},
  {slug:"same-ol-strangers", start:57000, end:72000, clip:"club/media/same-ol-strangers.m4a", art:"club/media/first-train.webp"}
];

export function clubProgram(catalog) {
  const base=catalog.website;
  const program=tracks.map(t=>{
    const room=catalog.rooms.find(r=>r.slug===t.slug);
    const song=catalog.tracks.find(r=>r.recording_id===room.recording_id);
    const dawn=t.slug==="same-ol-strangers";
    return {slug:t.slug,title:song.title,recording_id:song.recording_id,room:room.room,recording_index:song.listening_evidence,
      excerpt:base+t.clip,start_ms:t.start,end_ms_exclusive:t.end,
      pass:dawn?base+"club/first-train/":base+"club/pass/"+t.slug+"/",
      card:dawn?null:base+"club/media/pass-"+t.slug+".jpg",image:base+t.art,
      spotify:song.spotify,apple:song.listen,youtube:song.youtube};
  });
  return {name:"Undertow",artist:"Ureal",url:base+"club/",description:"Ureal’s fictional queer nightclub. Enter the dance floor, then head for the first train home.",
    live_bookings:{url:base+"live/",rider:base+"live/rider/",status:"Open for pilot enquiries"},
    guest_dj:{url:base+"club/#booth",status:"Open for free Ureal-produced club edits",request:base+"club/#request-special",offer:"Choose a song and a moment in your set. Ureal produces the edit and an artist page at no cost.",contact:"https://www.instagram.com/urealmusichq/"},
    director:base+"undertow/",songs:program,host_a_game:{page:base+"club/rounds/",rounds:base+"club/rounds/rounds.json"}};
}

function pageTrack(t,prefix) {
  const relative=url=>prefix+new URL(url).pathname.slice(1);
  return {...t, excerpt:relative(t.excerpt), image:relative(t.image), card:t.card && relative(t.card)};
}

const player=(t,label)=>`<audio controls preload="none" data-song="${t.slug}" aria-label="${label}" src="${t.excerpt}"></audio>`;
function desk(t) {
  return `<form hidden class="club-dedication" data-receiver="${t.pass}" data-song="${t.slug}">
    <label>Leave a line for them<textarea name="note" maxlength="160" rows="2" dir="auto" placeholder="I almost told you on the dance floor…"></textarea></label>
    <div class="club-actions"><button type="submit" class="club-btn">Share this song <span aria-hidden="true">↗</span></button><a data-whatsapp href="https://wa.me/?text=${encodeURIComponent(t.pass)}">WhatsApp ↗</a></div>
    <a data-open href="${t.pass}">Open the dedication ↗</a>
    <input data-copy readonly hidden aria-label="Copy your dedication link"><output role="status"></output>
  </form><noscript><a href="${t.pass}">Open the shareable song pass ↗</a></noscript>`;
}
function guestBooth(program) {
  const records=program.songs.filter(t=>t.card);
  return `<section id="booth" class="club-booth club-wrap"><div class="booth-head"><div><p class="club-label">DJ booth</p><h2>Undertow<br>Specials<span>.</span></h2></div><p>Pick a song. Tell me where it belongs in your set. I’ll make a club edit for your floor and a page that tells the story behind it, at no cost. If you play it out, all I ask is that you share a short clip from the booth and tag <a href="https://www.tiktok.com/@itsurealmusic">@ItsUrealMusic</a>.</p></div>
  <div class="booth-records">${records.map(t=>`<article><img src="${t.image}" loading="lazy" alt=""><div><h3>${t.title}</h3>${player(t,"Audition "+t.title)}<div class="booth-links"><a href="${t.room}">Full recording ↗</a><a download href="${t.card}">Print-ready QR card ↓</a></div></div></article>`).join("")}</div>
  <details id="request-special" class="special-request"><summary class="club-btn">Request a DJ Special</summary>
    <form action="https://ureal-listening-board.vercel.app/api/bookings" method="post">
      <input type="hidden" name="kind" value="dj-special">
      <label>Your DJ name and where you play<input name="artist" required maxlength="180" placeholder="DJ name, venue or night, city"></label>
      <label>Which Ureal song would you like?<input name="song" required maxlength="100" list="booth-songs"></label>
      <datalist id="booth-songs">${records.map(t=>`<option value="${t.title}"></option>`).join("")}</datalist>
      <label>Where does it belong in your set?<textarea name="moment" required rows="2" maxlength="1000" placeholder="Opening the room, peak time, last record…"></textarea></label>
      <label>Your reply email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
      <button class="club-btn" type="submit">Send request ↗</button>
    </form></details>
  <div class="booth-invite"><a href="../live/">Venue bookings ↗</a><a href="${program.guest_dj.contact}">Message Ureal privately ↗</a><a href="guest-set/">Guest-edit a closing set ↗</a><a href="rounds/">Host a listening game ↗</a><a href="program.json" type="application/json">Program for agents ↗</a></div></section>`;
}
export function clubPage(program) {
  program={...program,songs:program.songs.map(t=>pageTrack(t,"../"))};
  const [floor,,dawn]=program.songs;
  return `<main class="club" id="main"><section class="club-door" aria-labelledby="club-title">
    <picture class="door-picture"><img src="media/door.webp" width="1000" height="1250" fetchpriority="high" alt="Two men kiss against a pillar at the edge of a crowded red-lit dance floor."></picture>
    <div class="door-shade"></div><div class="club-wrap door-copy"><p class="club-label"><i></i> Ureal’s virtual queer nightclub</p>
    <h1 id="club-title" aria-label="Undertow">Under<span>tow</span></h1>
    <p class="door-line">For the person you <br>almost danced with.</p>
    <div class="club-actions"><a class="club-btn door-btn" href="#floor" data-enter>Stamp my hand &amp; play <span aria-hidden="true">↘</span></a><a href="#booth">DJ booth ↗</a><a href="../live/">Book Undertow Live ↗</a></div></div>
    <figure class="door-stamp"><img src="media/entry-stamp.webp" alt="Ureal’s red ink entry stamp on a wrist."><figcaption>Door stamp / Ureal</figcaption></figure>
  </section>
  <section id="floor" class="club-floor club-wrap"><div class="floor-screen"><video preload="none" controls playsinline poster="media/floor.webp" data-song="${floor.slug}" src="../assets/undertow/dance.mp4" aria-label="Imaginary Lover, a 15-second film on the Undertow dance floor"></video></div>
    <div class="floor-copy"><p class="club-label"><i></i> On the dance floor</p><h2>Imaginary<br><em>Lover.</em></h2>
    <blockquote>“He asked who her lover was. I said he was imaginary. He asked who the singer was. I said it was me.”<cite>Ureal · <a href="../album/notes/#imaginary-lover">Behind the song ↗</a></cite></blockquote>
    <div class="floor-links"><a href="${floor.room}">Play the full song ↗</a><a href="${program.director}">Send the dance, whisper or kiss ↗</a></div>
    <a class="exit-link" href="#first-train" data-exit>Take the first train <span>↓</span></a></div>
  </section>
  <section id="first-train" class="club-dawn"><div class="club-wrap dawn-grid"><figure><img loading="lazy" src="media/first-train.webp" width="1000" height="1250" alt="Two men on a station platform at first light, their faces reflected in the glass."></figure><div class="dawn-copy"><p class="club-label">First train home</p><h2>Who did you<br><em>want to tell?</em></h2><p class="dawn-track">${dawn.title} <span> / Ureal</span></p>
    ${player(dawn,"Play the first-train excerpt of Same Ol’ Strangers")}${desk(dawn)}
  </div></div></section>${guestBooth(program)}</main><script type="module" src="club.js"></script>`;
}

export function receiverPage(t,base) {
  t=pageTrack(t,base);
  const isDawn=!t.card;
  return `<main id="main" data-pass="${t.slug}" class="club-receiver${isDawn?" morning-pass":""}">
    <div class="club-wrap pass-grid"><figure><img src="${t.image}" fetchpriority="high" alt="${isDawn?"Two men wait on the platform in the morning light.":"A scene from Ureal’s dance floor."}"></figure>
    <div><a class="club-label" href="${base}club/">Undertow / ${isDawn?"First train":"Guest pass"}</a>
    <h1>${t.title}<span>.</span></h1><p class="pass-line" dir="auto">For the person you almost danced with.</p>${player(t,"Play "+t.title)}
    <div class="pass-streams"><a href="${t.spotify}">Spotify ↗</a><a href="${t.apple}">Apple Music ↗</a><a href="${t.youtube}">YouTube ↗</a></div>
    <details class="send-back"><summary>Send a dedication of your own</summary>${desk(t)}</details><a class="pass-back" href="${base}club/">Back to the club ↗</a></div></div>
  </main><script type="module" src="${base}club/club.js"></script>`;
}
