const form = document.querySelector("#talk-form");
const input = document.querySelector("#message");
const log = document.querySelector("#chat-log");
const starters = document.querySelector("#starters");
const status = document.querySelector("#chat-status");
const reset = document.querySelector("#reset-chat");
const welcome = document.querySelector("#welcome");
const dialog = document.querySelector("#quote-dialog");
const quote = document.querySelector("#quote-note");
const room = document.querySelector("#quote-room");
const trackNumber = Number(new URLSearchParams(location.search).get("track"));
let track;
let active;
let history = [];
let turn = 0;

form.hidden = false;
fetch("../album.json").then(r => r.json()).then(album => {
  track = album.tracks.find(t => t.position === trackNumber);
  if (!track) return;
  welcome.textContent = "You came in through “" + track.title + "”. What stayed with you?";
  starters.firstElementChild.textContent = "Tell me about “" + track.title + "”.";
  if (track.analysis) {
    const stamp = ms => Math.floor(ms/60000) + ":" + String(Math.floor(ms/1000)%60).padStart(2,"0");
    const promptAt = ms => "What do you hear at " + stamp(ms) + " in “" + track.title + "”?";
    starters.children[1].textContent = promptAt(track.analysis.example_ms);
    const selected = new URLSearchParams(location.search).get("at");
    if (selected !== null && /^\d+$/.test(selected) && Number(selected) < track.duration_ms && !input.value && !history.length && !active) input.value = promptAt(Number(selected));
  }
  const paired = album.rooms.find(r => r.album_track === trackNumber);
  if (paired) room.value = paired.slug;
}).catch(() => {});

function append(role, text, source) {
  const bubble = document.createElement("div");
  bubble.className = "bubble " + (role === "user" ? "from-you" : "from-ureal");
  const who = document.createElement("small");
  who.textContent = role === "user" ? "You" : "Ureal";
  const body = document.createElement("p");
  body.dir = "auto";
  body.textContent = text;
  bubble.append(who, body);
  if (role === "assistant") {
    const share = document.createElement("button");
    share.className = "text-link";
    share.textContent = "Make a dedication ↗";
    share.onclick = () => { quote.value = Array.from(text).slice(0,150).join(""); dialog.showModal(); };
    const artistStory = typeof source === "string" && /^https:\/\/itsureal\.com\/album\/notes\/(?:he\/)?#[a-z0-9-]+$/.test(source);
    const recordingData = typeof source === "string" && /^https:\/\/raisedbyweb\.github\.io\/ureal-scared-of-the-dark\/ai\/tracks\/apple-\d+\/(?:index|\d{6})\.json$/.test(source);
    if (artistStory || recordingData) {
      const evidence = document.createElement("a");
      evidence.className = "chat-source";
      evidence.href = source;
      evidence.target = "_blank";
      evidence.rel = "noopener noreferrer";
      evidence.textContent = artistStory ? (source.includes("/he/") ? "לסיפור המלא של אוריאל ↗" : "Read Uriel’s full story ↗") : "Listening data ↗";
      bubble.append(evidence);
    }
    bubble.append(share);
  }
  log.append(bubble);
  log.scrollTop = log.scrollHeight;
  return bubble;
}

async function send(text) {
  text = text.trim();
  if (!text || active) return;
  const generation = turn;
  const controller = new AbortController();
  active = controller;
  const timeout = setTimeout(() => controller.abort(), 118000);
  const waiting = setTimeout(() => {
    if (generation === turn) status.textContent = "Still here. A first reply can take about a minute.";
  }, 9000);
  const user = {role:"user",content:text};
  const bubble = append("user",text);
  starters.hidden = true;
  reset.hidden = false;
  input.value = "";
  form.querySelector("button").disabled = true;
  status.textContent = "Ureal is listening…";
  try {
    const response = await fetch("https://ureal-nightline.vercel.app/api/talk",{
      method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",referrerPolicy:"no-referrer",
      body:JSON.stringify({messages:[...history.slice(-8),user],track:track?.position || null}),
      signal:controller.signal
    });
    if (!response.ok) throw new Error(response.status === 429 ? "The line is busy. Give it a moment and send again." : "The connection dropped. Your message is ready to send again.");
    const {reply,source} = await response.json();
    if (typeof reply !== "string" || !reply.trim()) throw new Error("No reply came through. Try again.");
    if (generation !== turn) return;
    history = [...history.slice(-6),user,{role:"assistant",content:reply}];
    append("assistant",reply,source);
    status.textContent = "";
  } catch (error) {
    if (generation !== turn) return;
    bubble.remove();
    input.value = text;
    status.textContent = error.name === "AbortError" ? "The line timed out. Your message is ready to retry." : error.message;
  } finally {
    clearTimeout(timeout);
    clearTimeout(waiting);
    if (generation === turn) {
      active = undefined;
      form.querySelector("button").disabled = false;
    }
  }
}

form.addEventListener("submit", e => { e.preventDefault(); send(input.value); });
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) {
    e.preventDefault();
    form.requestSubmit();
  }
});
starters.addEventListener("click", e => {if (e.target.tagName === "BUTTON") send(e.target.textContent);});
reset.addEventListener("click", () => {
  turn++;
  active?.abort();
  active = undefined;
  history = [];
  log.querySelectorAll(".bubble:not(:first-child)").forEach(b => b.remove());
  starters.hidden = false;
  reset.hidden = true;
  form.querySelector("button").disabled = false;
  input.value = status.textContent = "";
  input.focus();
});
document.querySelector("#make-card").addEventListener("click", () => {
  const url = new URL("../r/"+room.value+"/",location.href);
  url.hash = new URLSearchParams({draft:quote.value.trim()});
  location.assign(url);
});
