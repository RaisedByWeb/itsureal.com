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
const sharing = document.querySelector("[data-share-url]");
if (sharing) {
  const url = sharing.dataset.shareUrl;
  const title =
    "I left a light on for you · " + sharing.dataset.title + " · Ureal";
  const notice = sharing.querySelector("output");
  const fallback = sharing.querySelector(".fallback");
  const copy = sharing.querySelector(".copy");
  const share = sharing.querySelector(".native-share");
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    fallback.hidden = true;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(url);
        notice.textContent = "Link copied.";
      } catch {
        fallback.hidden = false;
        notice.textContent = "Press and hold the dedication link to copy it.";
      }
    });
  }
  if (navigator.share) {
    share.hidden = false;
    share.addEventListener("click", async () => {
      try {
        await navigator.share({
          title,
          text: "I left a light on for you.",
          url,
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          fallback.hidden = false;
          notice.textContent = "Use the dedication link to share this song.";
        }
      }
    });
  }
}
