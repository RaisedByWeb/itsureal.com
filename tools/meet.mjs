const places = [
  {slug:"back-seat", name:"The back seat", track:1, start:31.15, duration:7.042,
    invitation:"Ride home with me.", alt:"Ureal in a burgundy shirt in the back of a car, with rain on the window."},
  {slug:"lift", name:"The lift", track:7, start:20.9, duration:10.042,
    invitation:"Stay until the doors open.", alt:"Ureal under a black baseball cap in a steel lift with a thin red reflection."},
  {slug:"bar", name:"The bar", track:5, start:46.55, duration:8.042,
    invitation:"I saved you a seat.", alt:"Ureal leans across a bar in an open white shirt under red lamps."}
];

export const meetPaths = ["meet/", ...places.map(p => "meet/" + p.slug + "/")];

export function meetChoices(prefix, heading = "h2") {
  const title = "Meet me <em>after dark.</em>";
  const headline = heading === "h1" ? title : `<a href="${prefix}">${title}</a>`;
  return `<section class="meet-choices" aria-labelledby="meet-title">
    <div class="meet-head"><${heading} id="meet-title">${headline}</${heading}><p>Pick a place. There’s a song waiting for you.</p></div>
    <div class="meet-grid">${places.map(p => `<a class="meet-choice meet-${p.slug}" href="${prefix}${p.slug}/">
      <img width="540" height="960" loading="lazy" src="${prefix}media/${p.slug}.webp" alt="${p.alt}"><span>${p.name} <b aria-hidden="true">↗</b></span></a>`).join("")}</div>
    <a class="meet-print" href="${prefix}media/meet-me-after-dark.pdf">Print the club poster · A4 PDF ↓</a>
  </section>`;
}

export function buildMeet({catalog, base, layout, esc, write}) {
  const collection = base + "meet/";
  function frame(route, title, description, content, meta, image, depth, imageAlt, trackAnalysis) {
    write(route + "index.html", layout({
      url:base + route, prefix:depth, title, desc:description, content, structured:meta,
      bodyClass:"meet-page", socialImage:collection + "media/" + image + ".jpg", imageAlt,
      trackAnalysis, extraHead:'<link rel="stylesheet" href="'+depth+'meet/meet.css">'
    }));
  }
  const entries = places.map(p => {
    const t = catalog.tracks.find(t => t.position === p.track);
    return {place:p.name, url:collection+p.slug+"/", song:t.title, recording_id:t.recording_id,
      start_seconds:p.start, duration_seconds:p.duration, video:collection+"media/"+p.slug+".mp4",
      listening_room:t.room, track_analysis:t.analysis.index};
  });
  write("meet/places.json",JSON.stringify({name:"Meet me after dark",url:collection,places:entries},null,2)+"\n");
  frame("meet/","Meet me after dark · Ureal","Choose a back seat, a lift or a bar to discover a performance from Scared of the Dark.",
    '<main class="frame" id="main">'+meetChoices("./","h1")+'</main>',
    {"@context":"https://schema.org","@type":"CollectionPage",name:"Meet me after dark",url:collection,
     hasPart:entries.map(e=>({"@type":"WebPage",url:e.url,name:e.place+" · "+e.song}))},
    "three-places","../","Three portraits of Ureal in the back seat, a lift and a bar.");
  places.forEach((p,i)=>{
    const e=entries[i], t=catalog.tracks.find(t=>t.position===p.track);
    const end=Math.round(p.start+p.duration);
    const resume=new URL(t.youtube); resume.searchParams.set("t",String(end));
    const time=Math.floor(end/60)+":"+String(end%60).padStart(2,"0");
    const invite=p.invitation+" "+e.url;
    const content=`<main id="main" class="frame meet-room">
      <div class="meet-performance"><video controls playsinline preload="none" poster="../media/${p.slug}.webp" width="720" height="1280" src="../media/${p.slug}.mp4" aria-label="${p.alt} A performance of ${esc(t.title)}."></video></div>
      <div class="meet-copy"><a class="meet-back" href="../">← All three places</a><p class="meet-place">${p.name}</p>
        <h1>${p.invitation}</h1><p class="meet-track"><em>${esc(t.title)}</em> · Ureal</p>
        <div class="meet-play"><a class="pill" href="${esc(resume.href)}" data-youtube="${esc(resume.searchParams.get("v"))}" data-player-title="${esc(t.title)} · Ureal">Continue at ${time} ↗</a><a class="text-link" href="${esc(t.spotify)}">Spotify</a><a class="text-link" href="${esc(t.listen)}">Apple Music</a></div>
        <div class="meet-invite"><h2>Who’s meeting you here?</h2><div class="meet-links">
        <a class="text-link" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(invite+"?src=whatsapp")}">Send on WhatsApp ↗</a>
        <button type="button" class="text-link" data-copy-invite hidden>Copy invitation</button>
        <a class="text-link" href="../media/${p.slug}-invite.jpg" download>Save story card ↓</a></div>
        <output aria-live="polite"></output></div>
        <details class="meet-credit"><summary>Recording &amp; picture</summary><p>Ureal wrote the music and lyrics. This film pairs the album recording with an AI-animated portrait based on the artist’s photograph. <a href="${esc(t.room)}">Visit the song room ↗</a></p></details>
      </div></main><script type="module" src="../invite.js"></script>`;
    frame("meet/"+p.slug+"/",p.invitation+" · "+t.title+" · Ureal",p.name+" after dark. Hear "+t.title+" and invite someone to meet you here.",content,
     {"@context":"https://schema.org","@type":"WebPage",name:p.name+" · "+t.title,url:e.url,
      mainEntity:{"@type":"VideoObject",name:t.title+" · "+p.name,description:p.alt,uploadDate:"2026-12-20",duration:"PT"+p.duration+"S",thumbnailUrl:collection+"media/"+p.slug+".webp",contentUrl:e.video}},
     p.slug+"-share","../../",p.alt,t.analysis.index);
  });
}
