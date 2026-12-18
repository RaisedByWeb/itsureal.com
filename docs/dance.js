const dance = document.getElementById("brooklyn-dance");
const toggle = document.querySelector("[data-dance-toggle]");
const scrub = document.querySelector(".film-scrub");
const slider = scrub?.querySelector("input");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let requested = !reducedMotion.matches && !navigator.connection?.saveData;
let inView = true;
let scrubbing = false;
let pendingPosition = null;

function loadFilm() {
  if (!dance.getAttribute("src")) dance.src = dance.dataset.src;
}
function updatePlayback() {
  if (!requested || !inView || document.hidden || scrubbing) {
    dance.pause();
    return;
  }
  loadFilm();
  dance.play().catch(() => {});
}
function updateLabel() {
  toggle.textContent = dance.paused ? "Play dance" : "Pause dance";
}
function paintCursor(position) {
  if (!slider) return;
  slider.value = String(Math.round(position * 1000));
  slider.style.setProperty("--elapsed", (position * 100) + "%");
  if (Number.isFinite(dance.duration)) {
    slider.setAttribute("aria-valuetext", (position * dance.duration).toFixed(1) + " seconds");
  }
}
function seek(position) {
  pendingPosition = Math.max(0, Math.min(1, position));
  paintCursor(pendingPosition);
  // A visitor may scrub the poster before opting into playback.
  if (!dance.getAttribute("src")) dance.preload = "auto";
  loadFilm();
  if (Number.isFinite(dance.duration) && dance.duration > 0) {
    dance.currentTime = Math.min(dance.duration - .001, dance.duration * pendingPosition);
    pendingPosition = null;
  }
}
function startScrub() {
  scrubbing = true;
  dance.pause();
}
function endScrub() {
  if (!scrubbing) return;
  scrubbing = false;
  updatePlayback();
}

toggle.hidden = false;
toggle.addEventListener("click", () => {
  requested = dance.paused;
  updatePlayback();
});
dance.addEventListener("playing", updateLabel);
dance.addEventListener("pause", updateLabel);
dance.addEventListener("error", () => {
  toggle.hidden = true;
  if (scrub) scrub.hidden = true;
});
if (slider) {
  scrub.hidden = false;
  slider.addEventListener("pointerdown", event => {
    slider.setPointerCapture(event.pointerId);
    startScrub();
  });
  slider.addEventListener("lostpointercapture", endScrub);
  slider.addEventListener("input", () => seek(Number(slider.value)/1000));
  dance.addEventListener("loadedmetadata", () => {
    if (pendingPosition !== null) seek(pendingPosition);
  });
  dance.addEventListener("timeupdate", () => {
    if (!scrubbing && pendingPosition === null && dance.duration > 0) paintCursor(dance.currentTime/dance.duration);
  });
  import("./gesture.js").then(({horizontalDrag}) => {
    let from;
    let width;
    horizontalDrag(dance, {
      start() {
        from = dance.duration > 0 ? dance.currentTime/dance.duration : 0;
        width = dance.clientWidth;
        startScrub();
      },
      move(dx) { seek(from + dx/width); },
      end: endScrub
    });
  });
}
reducedMotion.addEventListener("change", () => {
  requested = !reducedMotion.matches && !navigator.connection?.saveData;
  updatePlayback();
});
document.addEventListener("visibilitychange", updatePlayback);
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updatePlayback();
  }).observe(dance);
} else {
  updatePlayback();
}
