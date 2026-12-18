import { chunkSize } from "../listening-board/contract.mjs";

// All three excerpts lie inside the released recording's measured Apple preview.
const selections = [
  { slug: "fight", title: "Fight", at: 64000, question: "What small detail stays with you after the voice moves on?" },
  { slug: "open-up", title: "Open Up", at: 65000, question: "Which five seconds would you loop for a room full of strangers? Why there?" },
  { slug: "imaginary-lover", title: "Imaginary Lover", at: 52000, question: "Who do you picture on the other side of this voice?" }
];

export function buildListeningLab(board, notes, write) {
  const lab = new URL("../listening-lab/", board.board);
  const moments = selections.map(({slug, title, at, question}) => {
    const track = board.tracks.find(t => t.title === title);
    const timing = track.preview_timing;
    const end = at + 8000;
    if (!timing || at < timing.master_start_ms || end > timing.master_start_ms + timing.duration_ms) {
      throw new Error("Recheck the listening cue for " + title);
    }
    const files = [];
    for (let s = Math.floor(at / chunkSize) * chunkSize; s < end; s += chunkSize) {
      files.push(new URL(String(s).padStart(6, "0") + ".json", track.index).href);
    }
    const note = notes.tracks.find(t => t.recording_id === track.recording_id);
    const file = "notes/" + slug + ".json";
    write("listening-lab/" + file, JSON.stringify({
      recording_id: track.recording_id, speaker: notes.source.speaker, form: notes.source.form,
      scope: "Artist’s account of this song.", source: board.artist_notes, paragraphs: note.paragraphs
    }, null, 2) + "\n");
    const review = new URL(board.board);
    review.search = new URLSearchParams({track: track.recording_id, at_ms: at});
    review.hash = "write";
    return {
      slug, title, recording_id: track.recording_id, question, start_ms: at, end_ms: end,
      preview_audio: track.preview_audio, preview_start_ms: at - timing.master_start_ms,
      archive_files: files, artist_note: new URL(file, lab).href,
      review_form: review.href, spotify: track.spotify,
      artwork: new URL("../assets/" + slug + ".webp", lab).href
    };
  });
  const manifest = {
    album: board.album, artist: "Ureal", language: "en",
    instructions: "Choose a cue. Listen to the preview from preview_start_ms for eight seconds, or read the overlapping archive files. Keep a first impression before fetching artist_note. Revisit the cue and compare. Attribute reviews to audio, archive or both.",
    time_reference: "start_ms and end_ms are full master times. end_ms is exclusive. Preview alignment is approximate within 100 ms.",
    preview_credit: board.preview_credit, methods: board.methods, review_manifest: new URL("agent.json", board.board).href, moments
  };
  write("listening-lab/moments.json", JSON.stringify(manifest, null, 2) + "\n");

  const lover = moments.find(moment => moment.slug === "imaginary-lover");
  const questions = { a: "Who is singing?", b: "Who is the lover?", c: "Listen once to the excerpt." };
  for (const [card, question] of Object.entries(questions)) {
    const cue = { ...lover, question, card, response_prompt: "Which word stood out to you, and why?" };
    const data = { ...manifest, moments: [cue] };
    write("listening-lab/cards/" + card + ".json", JSON.stringify(data, null, 2) + "\n");
  }
}
