export function linerNotesPage(notes, rooms, lang, esc) {
  const he = lang === "he";
  const paragraphs = blocks => blocks.map(block => `<p>${esc(block[lang])}</p>`).join("\n");
  const trackSections = notes.tracks.map(track => {
    const room = rooms.find(item => item.recording_id === track.recording_id);
    return `<section id="${esc(track.slug)}"><h2><bdi lang="en">${esc(track.title)}</bdi></h2>${paragraphs(track.paragraphs)}
      <p class="notes-listen"><a href="${esc(room.room)}">${he ? "להאזנה לשיר" : "Listen to the song"} ↗</a></p></section>`;
  }).join("\n");
  return `<main id="main" class="frame guide liner-notes" lang="${lang}" dir="${he ? "rtl" : "ltr"}">
    <p class="kicker"><bdi lang="en">Ureal · Scared of the Dark</bdi></p>
    <h1>${he ? "איך המוזיקה יצאה החוצה" : "How the music got out"}<span>.</span></h1>
    <p class="notes-byline">${he ? "אוריאל אהרוני, מתוך ריאיון שנערך בעברית בדצמבר 2026. הדברים נערכו בגוף ראשון." : "Uriel Aharoni, from a December 2026 interview. Edited in the first person and translated from Hebrew."}
      <a lang="${he ? "en" : "he"}" hreflang="${he ? "en" : "he"}" href="${he ? "../" : "he/"}">${he ? "English" : "עברית"}</a></p>
    ${paragraphs(notes.album_notes)}
    <nav class="notes-index" aria-label="${he ? "הסיפורים שמאחורי השירים" : "Stories by song"}"><ol>${notes.tracks.map(t => `<li><a href="#${esc(t.slug)}"><bdi lang="en">${esc(t.title)}</bdi></a></li>`).join("")}</ol></nav>
    ${trackSections}
    <section id="mastering"><h2>${he ? "הצליל שנשאר במאסטר" : "Hearing the masters"}</h2>${paragraphs([notes.mastering])}</section>
    <section id="listening"><h2>${he ? "כשאתם שומעים" : "When you listen"}</h2>${paragraphs(notes.listening_notes)}
    <p><a href="/board/">${he ? "לכתוב מה שמעתם" : "Leave your own reading"} ↗</a></p></section>
  </main>`;
}
