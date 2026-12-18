export function linerNotesPage(notes, rooms, esc) {
  const paragraphs = blocks => blocks.map(block => `<p>${esc(block.en)}</p>`).join("\n");
  const trackSections = notes.tracks.map(track => {
    const room = rooms.find(item => item.recording_id === track.recording_id);
    return `<section id="${esc(track.slug)}"><h2>${esc(track.title)}</h2>${paragraphs(track.paragraphs)}
      <p class="notes-listen"><a href="${esc(room.room)}">Listen to the song ↗</a></p></section>`;
  }).join("\n");
  return `<main id="main" class="frame guide liner-notes">
    <p class="kicker">Ureal · Scared of the Dark</p>
    <h1>How the music got out<span>.</span></h1>
    <p class="notes-byline">Uriel Aharoni, from a December 2026 interview. Edited and translated into English.</p>
    ${paragraphs(notes.album_notes)}
    <nav class="notes-index" aria-label="Stories by song"><ol>${notes.tracks.map(t => `<li><a href="#${esc(t.slug)}">${esc(t.title)}</a></li>`).join("")}</ol></nav>
    ${trackSections}
    <section id="mastering"><h2>Hearing the masters</h2>${paragraphs([notes.mastering])}</section>
    <section id="listening"><h2>When you listen</h2>${paragraphs(notes.listening_notes)}
    <p><a href="/board/">Leave your own reading ↗</a></p></section>
  </main>`;
}
