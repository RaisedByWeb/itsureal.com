import { readFileSync } from "node:fs";

const tracks = JSON.parse(readFileSync(new URL("./public/agent.json", import.meta.url))).tracks;

// Editorial search terms are based on Ureal’s public accounts. A match is an invitation
// to audition, not a measured similarity between recordings.
const profiles = {
  "same-ol-strangers": ["Feeling alone beside the friend who calls you his brother.", ["brother", "grandmother", "strangers", "lonely", "alone", "family", "belonging", "closeted", "only one who knows"]],
  "imaginary-lover": ["A love song is played for the man who does not realize it is for him.", ["unspoken", "crush", "secret", "secretly", "confession", "never told", "closest friend", "best friend", "in the room", "unrequited", "imaginary"]],
  "resurrected": ["The morning after, the balance of power in a relationship shifts.", ["power", "dominance", "submission", "control", "ordinary morning", "morning after", "toxic", "waking", "belly", "hips"]],
  "open-up": ["A dance-floor dedication that still carries the voice of someone the singer misses.", ["dance", "dancing", "dancefloor", "dance floor", "club", "dj", "lights come on", "last song", "miss", "longing", "dedication", "sister"]],
  "crazy-for-you": ["A goodbye leaves the singer with smaller and smaller pieces of himself.", ["breakup", "break up", "goodbye", "pieces", "quietly", "without you", "separation", "apart"]],
  "drama-queen": ["Two cousins leave the same concert with very different feelings.", ["concert", "violin", "cousin", "cried", "cries", "nothing", "numb", "piano", "anger", "tenderness"]],
  "fight": ["A song for the mother the singer cared for, set beside a hospital bed.", ["hospital", "bedside", "caregiver", "caregiving", "comb", "sirens", "monitors", "mother", "parent", "brush", "coffee"]],
  "accelerate": ["A phone call interrupts the happiest moment in the studio.", ["phone", "call", "studio", "volume", "happiest", "louder", "interrupt", "childhood"]],
  "scared-of-the-dark": ["Hearing a scar first as grief and then as evidence of survival.", ["scar", "scars", "survived", "survival", "bravery", "fear", "afraid", "darkness", "courage", "light"]]
};

const normalize = text => text.toLowerCase().normalize("NFKD").replace(/[‘’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const catalog = tracks.map(track => {
  const slug = track.artist_story.split("#").pop();
  const [reason, terms] = profiles[slug];
  return { track, slug, reason, terms };
});

export function pickSongs(request, limit) {
  const words = " " + normalize(request) + " ";
  const matches = catalog.map(entry => {
    const exact = words.includes(" " + normalize(entry.track.title) + " ");
    const hits = entry.terms.filter(term => words.includes(" " + term + " "));
    const score = hits.reduce((sum, term) => sum + term.split(" ").length, exact ? 100 : 0);
    return { ...entry, score };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
  const songs = matches.slice(0, limit).map(({ track, slug, reason }) => {
    const cue = {
      "imaginary-lover": { audio: "https://itsureal.com/assets/undertow/imaginary-lover.m4a", master_start_ms: 29500, duration_ms: 15000 },
      "open-up": { audio: "https://itsureal.com/club/rounds/open-up.m4a", master_start_ms: 65000, duration_ms: 8000 }
    }[slug] || { audio: track.preview_audio, master_start_ms: track.preview_timing.master_start_ms, duration_ms: track.preview_timing.duration_ms };
    return { title: track.title, artist: "Ureal", reason, cue, spotify: track.spotify,
      youtube: track.youtube_music, room: "https://itsureal.com/r/" + slug + "/?src=agent",
      artist_account: track.artist_story, master_index: track.index };
  });
  return { songs, ...(songs.length ? {} : { message: "No clear match in these nine songs. Try another scene, relationship, emotion, or a track title.", available: tracks.map(t => t.title) }) };
}
