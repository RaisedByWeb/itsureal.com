const stamp = seconds => Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");

function parseTime(value) {
  const match = /^(\d{1,3}):([0-5]\d)(?:\.(\d{1,3}))?$/.exec(value.trim());
  if (!match) return NaN;
  return (Number(match[1])*60 + Number(match[2]))*1000 + Number((match[3] || "").padEnd(3,"0"));
}

const form = document.querySelector(".moment-form");
const panel = form.closest(".analysis-time");
const field = form.querySelector("#moment");
const duration = Number(form.dataset.duration);
const intervalUrl = ms => new URL(String(Math.floor(ms/5000)*5000).padStart(6,"0") + ".json", form.dataset.index);
form.addEventListener("submit", event => {
  event.preventDefault();
  const ms = parseTime(field.value);
  if (!Number.isFinite(ms) || ms >= duration) {
    form.querySelector("output").textContent = "Enter a time within the recording, for example 0:15.";
    field.focus();
    return;
  }
  location.assign(intervalUrl(ms));
});
form.hidden = false;

function mountRibbon(ribbon) {
  const cursor = ribbon.querySelector("input");
  const output = ribbon.querySelector("[data-cursor-time]");
  const linkTime = panel.querySelector("[data-link-time]");
  const interval = panel.querySelector("[data-interval]");
  const chat = panel.querySelector("[data-cue-chat]");

  function paint(ms) {
    const seconds = Math.floor(ms / 1000);
    const label = stamp(seconds);
    cursor.value = String(seconds);
    cursor.setAttribute("aria-valuetext", label);
    const pos = seconds / Number(cursor.max) * 100;
    ribbon.style.setProperty("--at", pos + "%");
    output.textContent = label;
    linkTime.textContent = label;
    interval.href = intervalUrl(ms);
    const url = new URL(chat.href);
    url.searchParams.set("at", ms);
    chat.href = url;
  }
  cursor.addEventListener("input", () => {
    const seconds = Number(cursor.value);
    field.value = stamp(seconds);
    form.querySelector("output").textContent = "";
    paint(seconds * 1000);
  });
  field.addEventListener("input", () => {
    const ms = parseTime(field.value);
    if (Number.isFinite(ms) && ms < duration) paint(ms);
  });
  paint(Number(cursor.value)*1000);
  ribbon.hidden = false;
}

const ribbon = panel.querySelector(".recording-ribbon");
if (ribbon) mountRibbon(ribbon);
