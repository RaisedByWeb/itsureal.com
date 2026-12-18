// Still titles and recording pairings follow the artist's campaign galleries.
const covers = [
  {id:"first-light", title:"First Light", song:"Scared of the Dark", slug:"scared-of-the-dark", width:941, height:1672, alt:"Ureal in profile, eyes closed in copper light"},
  {id:"curtain-call", title:"Curtain Call", song:"Drama Queen", slug:"drama-queen", width:1024, height:1536, alt:"Ureal taking a bow in a silk shirt beside a red stage curtain"},
  {id:"moonwater", title:"Moonwater", song:"Imaginary Lover", slug:"imaginary-lover", width:1440, height:810, alt:"Two men running hand in hand through water at the edge of a moonlit lake"}
];
export function albumCover(fullPlayer, preview) {
  return `<section class="album-cover" data-cover="${covers[0].id}" aria-labelledby="album-title">
    <div class="cover-print">
      <p class="cover-byline">An album by Ureal</p>
      <h1 id="album-title"><b>Scared of</b> <em>the Dark<span>.</span></em></h1>
      <p class="cover-lyric">Leave a light on for me.</p>
      <div class="cover-listen">${fullPlayer}${preview}</div>
    </div>
    <div class="cover-gallery">
      <div class="cover-art" id="cover-art">${covers.map((c,i)=>`<img class="cover-photo" data-cover-photo="${c.id}" aria-hidden="${i!==0}" alt="${c.alt}" width="${c.width}" height="${c.height}" src="assets/covers/${c.id}-600.webp" srcset="assets/covers/${c.id}-600.webp 600w, assets/covers/${c.id}-${c.width}.webp ${c.width}w" sizes="(max-width: 720px) 100vw, 57vw" draggable="false" ${i ? 'loading="lazy" fetchpriority="low"' : 'fetchpriority="high"'}>`).join("")}</div>
      <div class="cover-legend">
        <div class="cover-caption" aria-live="polite" aria-atomic="true">${covers.map((c,i)=>`<a href="r/${c.slug}/" ${i ? "hidden" : ""}><i>${c.title}</i><span>${c.song} ↗</span></a>`).join("")}</div>
        <div class="cover-picks" role="group" aria-label="Choose album artwork" hidden>${covers.map((c,i)=>`<button type="button" aria-controls="cover-art" aria-pressed="${i===0}" aria-label="Show ${c.title}" title="${c.title}"><img src="assets/covers/${c.id}-thumb.webp" width="64" height="45" alt=""></button>`).join("")}</div>
      </div>
    </div>
  </section>`;
}

export function afterHours() {
  const doors = [
    {href:"club/", image:"club/media/floor.webp", title:"Undertow", cue:"Enter the queer club"},
    {href:"two-lights/", image:"assets/undertow/two-lights.webp", title:"Two Lights", cue:"Invite a second listener"},
    {href:"club/#first-train", image:"club/media/first-train.webp", title:"First Train", cue:"Send a dawn dedication"}
  ];
  return `<section class="frame after-hours" aria-labelledby="hours-title"><header class="hours-head">
    <h2 id="hours-title">After <em>hours.</em></h2>
    <div class="hours-nav" hidden><button type="button" aria-label="Previous experience" aria-controls="hours-list">←</button><button type="button" aria-label="Next experience" aria-controls="hours-list">→</button></div>
    </header><div class="hours-list" id="hours-list">
    ${doors.map(d=>`<a href="${d.href}"><img src="${d.image}" alt="" loading="lazy"><div><h3>${d.title}</h3><span>${d.cue}</span></div><i aria-hidden="true">↗</i></a>`).join("")}
    </div><p class="hours-booking"><a href="live/">Book Undertow Live for your club ↗</a></p></section>`;
}

export function brooklynScreen() {
  return `<section class="frame brooklyn-screen" aria-labelledby="brooklyn-title">
    <div class="brooklyn-heading"><h2 id="brooklyn-title">Brooklyn <em>after hours.</em></h2><p><a href="r/crazy-for-you/">Listen to Crazy for You ↗</a></p></div>
    <div class="dance-stage"><video id="brooklyn-dance" class="dance-film" width="1280" height="720" poster="assets/studio/brooklyn-dance.webp" data-src="assets/studio/brooklyn-dance.mp4" preload="none" muted loop playsinline aria-label="Ureal and his dance partner trade heel steps on a Brooklyn street at night"></video><div class="film-transport"><label class="film-scrub" hidden><span>Scrub film</span><input type="range" min="0" max="1000" step="1" value="0" aria-label="Scrub the Brooklyn dance"></label><button type="button" class="dance-toggle" data-dance-toggle aria-controls="brooklyn-dance" hidden>Play dance</button></div></div>
  </section>`;
}
