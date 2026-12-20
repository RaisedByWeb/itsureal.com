import("../traffic.js").catch(() => {});
const $ = id => document.getElementById(id);
const audio = $("audio");
const drafts = new Map();
let active;
let draftKey;
let timer;

function clock(ms) {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function draftFor(key) {
  if (!drafts.has(key)) {
    let text = "";
    try { text = sessionStorage.getItem("ureal:reading:" + key) || ""; } catch {}
    drafts.set(key, text);
  }
  return drafts.get(key);
}

function setDraft(key, text) {
  drafts.set(key, text);
  try { sessionStorage.setItem("ureal:reading:" + key, text); } catch {}
}

function select(moment) {
  audio.pause();
  active = moment;
  draftKey = moment.card ? moment.slug + "-card-" + moment.card : moment.slug;
  audio.src = moment.preview_audio;
  $("play").textContent = "Play eight seconds";
  $("title").textContent = moment.title;
  $("question").textContent = moment.question;
  $("draft-label").textContent = moment.response_prompt || "Your first impression";
  $("art").src = moment.artwork;
  const range = clock(moment.start_ms) + " – " + clock(moment.end_ms);
  $("clock").textContent = moment.card ? "Card " + moment.card.toUpperCase() + " · " + range : range;
  $("spotify").href = moment.spotify;
  $("review").href = moment.review_form;
  $("files").replaceChildren();
  moment.archive_files.forEach((url, i) => {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = clock(Math.floor(moment.start_ms / 5000) * 5000 + i * 5000);
    if (i) $("files").append(" / ");
    $("files").append(link);
  });
  for (const item of $("songs").children) item.setAttribute("aria-pressed", String(item.dataset.slug === moment.slug));
  $("reveal").hidden = true;
  $("status").textContent = "";
  $("draft").value = draftFor(draftKey);
  $("second").value = draftFor(draftKey + "-second");
  $("copy-state").textContent = "";
  $("impression").hidden = false;
  $("save").disabled = false;
}

function stopAtEnd() {
  clearTimeout(timer);
  if (!active || audio.paused || audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) return;
  const end = (active.preview_start_ms + active.end_ms - active.start_ms) / 1000;
  const left = end - audio.currentTime;
  if (left <= 0.015) audio.pause();
  else timer = setTimeout(stopAtEnd, Math.max(15, left * 1000 / audio.playbackRate));
}

$("play").addEventListener("click", async () => {
  if (!audio.paused) { audio.pause(); return; }
  const moment = active;
  try {
    audio.currentTime = moment.preview_start_ms / 1000;
    await audio.play();
  } catch {
    if (active === moment) $("status").textContent = "Playback is unavailable here. You can open Spotify or read the timed master files.";
  }
});
for (const event of ["playing", "seeked", "timeupdate", "ratechange"]) audio.addEventListener(event, stopAtEnd);
audio.addEventListener("playing", () => { $("play").textContent = "Stop excerpt"; });
audio.addEventListener("pause", () => {
  clearTimeout(timer);
  $("play").textContent = "Replay eight seconds";
});
$("draft").addEventListener("input", () => {
  $("draft").setCustomValidity("");
  setDraft(draftKey, $("draft").value);
});
$("second").addEventListener("input", () => {
  setDraft(draftKey + "-second", $("second").value);
  $("copy-state").textContent = "";
});
$("copy").addEventListener("click", async () => {
  const moment = active;
  const second = $("second").value.trim();
  const text = [moment.title + " · " + clock(moment.start_ms), $("saved").textContent,
    second && "After reading the artist’s note: " + second].filter(Boolean).join("\n\n");
  try {
    await navigator.clipboard.writeText(text);
    if (active === moment) $("copy-state").textContent = "Copied. You can paste your words into the review form.";
  } catch {
    if (active === moment) $("copy-state").textContent = "Select your words above to copy them.";
  }
});
$("impression").addEventListener("submit", async event => {
  event.preventDefault();
  const first = $("draft").value.trim();
  if (!first) {
    $("draft").setCustomValidity("Write a first impression.");
    $("draft").reportValidity();
    return;
  }
  const moment = active;
  $("save").disabled = true;
  $("status").textContent = "";
  try {
    const response = await fetch(moment.artist_note);
    if (!response.ok) throw new Error();
    const note = await response.json();
    if (moment !== active) return;
    if (note.recording_id !== moment.recording_id) throw new Error();
    setDraft(draftKey, first);
    $("saved").textContent = first;
    $("story").replaceChildren(...note.paragraphs.map(({en}) => {
      const p = document.createElement("p");
      p.textContent = en;
      return p;
    }));
    $("source").href = note.source;
    $("reveal").hidden = false;
    $("impression").hidden = true;
    $("reveal").focus();
  } catch {
    if (moment === active) $("status").textContent = "The artist’s note could not load. Your words are still here. Try again.";
  } finally {
    if (moment === active) $("save").disabled = false;
  }
});

try {
  const query = new URL(location.href).searchParams;
  const slug = query.get("song");
  const card = query.get("card");
  const isCard = slug === "imaginary-lover" && ["a", "b", "c"].includes(card);
  const manifest = isCard ? "cards/" + card + ".json" : "moments.json";
  $("agent-file").href = manifest;
  $("songs").hidden = isCard;
  const response = await fetch(manifest);
  if (!response.ok) throw new Error();
  const data = await response.json();
  for (const moment of data.moments) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = moment.title;
    button.dataset.slug = moment.slug;
    button.addEventListener("click", () => {
      const url = new URL(location.href);
      url.searchParams.set("song", moment.slug);
      history.replaceState(null, "", url);
      select(moment);
    });
    $("songs").append(button);
  }
  select(data.moments.find(m => m.slug === slug) || data.moments[0]);
  $("loading").hidden = true;
  $("lab").hidden = false;
} catch {
  $("loading").textContent = "The listening cues could not load. Open the agent file above to read them.";
}
