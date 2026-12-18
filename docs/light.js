"use strict";
const audio = document.querySelector("[data-audio]");
if (audio) {
  const play = document.querySelector("[data-play]");
  const label = play.querySelector("[data-label]");
  const initial = label.textContent;
  const bar = document.querySelector(".playback");
  const progress = bar.querySelector("progress");
  const status = document.querySelector("[data-audio-status]");
  const clock = (seconds) =>
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0");
  play.hidden = false;
  function paint(playing) {
    play.setAttribute("aria-pressed", String(playing));
    play.querySelector(".on-play").hidden = playing;
    play.querySelector(".on-pause").hidden = !playing;
    label.textContent = playing
      ? "Pause the preview"
      : audio.currentTime > 0 && !audio.ended
        ? "Resume the preview"
        : initial;
    document.body.classList.toggle("lit", playing);
  }
  function failed() {
    paint(false);
    status.textContent =
      "The preview could not play. Open the recording on Apple Music.";
  }
  play.addEventListener("click", async () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    status.textContent = "";
    try {
      if (audio.error) audio.load();
      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") failed();
    }
  });
  audio.addEventListener("playing", () => {
    paint(true);
    bar.hidden = false;
  });
  audio.addEventListener("pause", () => paint(false));
  audio.addEventListener("ended", () => paint(false));
  audio.addEventListener("error", failed);
  audio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration)) return;
    progress.max = audio.duration;
    progress.value = audio.currentTime;
    bar.querySelector("[data-elapsed]").textContent = clock(audio.currentTime);
    bar.querySelector("[data-total]").textContent = clock(audio.duration);
  });
  window.addEventListener("pagehide", () => audio.pause());
}
if (document.querySelector("[data-share-url]")) {
  import("./dedication.js");
}

const modal = document.querySelector("#full-player");
if (modal && typeof modal.showModal === "function") {
  const iframe = modal.querySelector("iframe");
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-youtube]");
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (audio) audio.pause();
    const params = new URLSearchParams({autoplay:"1", playsinline:"1", rel:"0"});
    if (trigger.dataset.list) params.set("list", trigger.dataset.list);
    modal.querySelector("h2").textContent = trigger.dataset.playerTitle;
    modal.querySelector(".watch-direct").href = trigger.href;
    iframe.title = trigger.dataset.playerTitle;
    iframe.src = "https://www.youtube-nocookie.com/embed/"+trigger.dataset.youtube+"?"+params;
    modal.showModal();
  });
  modal.addEventListener("close", () => iframe.removeAttribute("src"));
}

const momentForm = document.querySelector(".moment-form");
if (momentForm) {
  momentForm.hidden = false;
  momentForm.addEventListener("submit", event => {
    event.preventDefault();
    const input = momentForm.querySelector("input");
    const match = /^(\d{1,3}):([0-5]\d)(?:\.(\d{1,3}))?$/.exec(input.value.trim());
    const at = match ? (Number(match[1])*60+Number(match[2]))*1000 + Number((match[3] || "").padEnd(3,"0")) : NaN;
    if (!Number.isFinite(at) || at >= Number(momentForm.dataset.duration)) {
      momentForm.querySelector("output").textContent = "Enter a time within the recording, for example 0:15.";
      input.focus();
      return;
    }
    const key = String(Math.floor(at/5000)*5000).padStart(6,"0");
    location.assign(new URL(key+".json",momentForm.dataset.index));
  });
}
