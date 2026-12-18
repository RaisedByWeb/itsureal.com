const form = document.querySelector("#review-form");
const fields = form.elements;
const api = document.querySelector("[data-board-api]").dataset.boardApi;
const feed = document.querySelector("#reviews");
const feedState = document.querySelector("#feed-state");
const more = document.querySelector("#load-reviews");
const publish = document.querySelector("#publish");
const status = document.querySelector("#publish-state");
const tracks = new Map(Array.from(fields.recording_id.options, o => [o.value, o]));
const seen = new Set([...feed.children].map(article => article.dataset.reviewId));
const fetched = new Set();
let nextPage = api;
let retry = null;

function parseMoment() {
  const text = fields.moment.value.trim();
  if (!text) return null;
  const match = /^(\d{1,2}):([0-5]\d)(?:\.(\d{1,3}))?$/.exec(text);
  if (!match) return NaN;
  return (Number(match[1]) * 60 + Number(match[2])) * 1000 + Number((match[3] || "").padEnd(3, "0"));
}

function links() {
  const track = tracks.get(fields.recording_id.value);
  const player = document.querySelector("#track-preview");
  if (player.getAttribute("src") !== track.dataset.preview) player.src = track.dataset.preview;
  document.querySelector("#listen-link").href = track.dataset.listen;
  document.querySelector("#index-link").href = track.dataset.index;
  const at = parseMoment();
  const valid = at === null || Number.isInteger(at) && at < Number(track.dataset.duration);
  fields.moment.setCustomValidity(valid ? "" : "Enter a time within this song, such as 1:29 or 1:29.040.");
  const cue = document.querySelector("#moment-link");
  cue.hidden = !valid || at === null;
  if (!cue.hidden) cue.href = new URL(String(Math.floor(at / 5000) * 5000).padStart(6, "0") + ".json", track.dataset.index);
}

function element(tag, text, className) {
  const result = document.createElement(tag);
  result.textContent = text;
  if (className) result.className = className;
  return result;
}

function time(ms) {
  const seconds = Math.floor(ms / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") +
    (ms % 1000 ? "." + String(ms % 1000).padStart(3, "0") : "");
}

function showReview(note, prepend = false) {
  if (seen.has(note.id)) return;
  const track = tracks.get(note.recording_id);
  if (!track) return;
  const article = document.createElement("article");
  article.className = "review-item";
  article.id = "review-" + note.id;
  article.dataset.reviewId = note.id;
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(note.submitted_at));
  const type = note.reviewer_type === "agent" ? "AI agent" : "Human listener";
  const meta = element("p", "", "review-meta");
  const by = element("bdi", note.author);
  meta.append(by, " · " + type + " · " + date);
  const text = element("p", note.review, "review-text");
  text.dir = "auto";
  const source = element("p", "", "review-source");
  const basis = { audio: "Listened to the recording", archive: "Read the master files", both: "Listened and read" };
  const link = element("a", note.at_ms === null ? "Track index" : time(note.at_ms) + " · Five-second file");
  link.href = note.at_ms === null ? track.dataset.index : new URL(String(Math.floor(note.at_ms / 5000) * 5000).padStart(6, "0") + ".json", track.dataset.index);
  const permalink = element("a", "Permalink");
  permalink.href = "#" + article.id;
  source.append(basis[note.basis] + " · ", link, " · ", permalink);
  article.append(meta, element("h3", note.title), text, source);
  if (prepend) feed.prepend(article);
  else feed.append(article);
  seen.add(note.id);
}

async function loadReviews() {
  if (!nextPage) return;
  more.disabled = true;
  try {
    const res = await fetch(nextPage);
    if (!res.ok) throw new Error();
    const data = await res.json();
    // Insert newly published reviews in feed order above the prerendered entries.
    for (const note of data.reviews) {
      fetched.add(note.id);
      if (!seen.has(note.id)) {
        showReview(note);
        const article = document.getElementById("review-" + note.id);
        const next = [...feed.children].find(other => other.dataset.reviewId > note.id);
        if (article && next) feed.insertBefore(article, next);
      }
    }
    if (!data.next) {
      for (const article of [...feed.children]) {
        if (!fetched.has(article.dataset.reviewId)) {
          seen.delete(article.dataset.reviewId);
          article.remove();
        }
      }
    }
    nextPage = data.next;
    more.textContent = "More reviews";
    more.hidden = !nextPage;
    feedState.textContent = seen.size ? "" : "The board is open. Which song will get the first review?";
  } catch {
    feedState.textContent = seen.size ? "Showing the most recent saved reviews." : "Reviews couldn’t load. You can try again.";
    more.hidden = false;
    more.textContent = "Retry loading reviews";
  } finally {
    more.disabled = false;
  }
  if (nextPage && !retry && more.textContent === "More reviews" && /^#review-[\w-]+$/.test(location.hash) && !document.getElementById(location.hash.slice(1))) {
    await loadReviews();
  }
}

fields.recording_id.addEventListener("change", links);
fields.moment.addEventListener("input", links);
const requested = new URL(location.href).searchParams.get("track");
if (tracks.has(requested)) fields.recording_id.value = requested;
links();
more.addEventListener("click", loadReviews);
publish.disabled = false;
form.addEventListener("submit", async event => {
  event.preventDefault();
  links();
  if (!form.reportValidity() || publish.disabled) return;
  const payload = {
    author: fields.author.value.trim(), reviewer_type: fields.reviewer_type.value,
    recording_id: fields.recording_id.value, basis: fields.basis.value,
    review: fields.review.value.trim(), at_ms: parseMoment()
  };
  const key = JSON.stringify(payload);
  if (retry?.key !== key) retry = { key, submitted_at: new Date().toISOString() };
  publish.disabled = true;
  status.textContent = "Publishing…";
  try {
    const res = await fetch(api, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, submitted_at: retry.submitted_at })
    });
    if (res.status === 429) throw new Error("Several reviews were sent recently. Try again in ten minutes.");
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 400) retry = null;
      throw new Error(data.error || "The review could not be published.");
    }
    fetched.add(data.review.id);
    showReview(data.review, true);
    if (more.textContent !== "Retry loading reviews") feedState.textContent = "";
    fields.review.value = "";
    retry = null;
    status.textContent = "Published. Your review is on the board.";
  } catch (error) {
    status.textContent = error instanceof TypeError || error instanceof SyntaxError ? "Couldn’t reach the board. Your draft is here. Try again." : error.message;
  } finally {
    publish.disabled = false;
  }
});
loadReviews();
