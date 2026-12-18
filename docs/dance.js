const dance = document.getElementById("brooklyn-dance");
const toggle = document.querySelector("[data-dance-toggle]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let requested = !reducedMotion.matches && !navigator.connection?.saveData;
let inView = true;

function updatePlayback() {
  if (!requested || !inView || document.hidden) {
    dance.pause();
    return;
  }
  if (!dance.getAttribute("src")) dance.src = dance.dataset.src;
  dance.play().catch(() => {});
}

function updateLabel() {
  toggle.textContent = dance.paused ? "Play dance" : "Pause dance";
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
});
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
