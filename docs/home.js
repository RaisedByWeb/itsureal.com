import { horizontalDrag } from "./gesture.js";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const cover = document.querySelector(".album-cover");
const art = cover.querySelector(".cover-art");
const photos = [...art.querySelectorAll(".cover-photo")];
const picks = cover.querySelector(".cover-picks");
const buttons = [...picks.querySelectorAll("button")];
const captions = [...cover.querySelectorAll(".cover-caption a")];
let current = 0;

function selectCover(index) {
  current = (index + photos.length) % photos.length;
  cover.dataset.cover = photos[current].dataset.coverPhoto;
  photos.forEach((photo, i) => {
    photo.setAttribute("aria-hidden", String(i !== current));
    captions[i].hidden = i !== current;
    buttons[i].setAttribute("aria-pressed", String(i === current));
  });
}

buttons.forEach((button, i) => {
  button.addEventListener("click", () => selectCover(i));
  button.addEventListener("keydown", event => {
    const keys = {ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: buttons.length - 1};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    selectCover(keys[event.key]);
    buttons[current].focus({preventScroll: true});
  });
});
picks.hidden = false;

let frame = 0;
function resetPosition() {
  cancelAnimationFrame(frame);
  art.style.removeProperty("--pan");
  art.style.removeProperty("--lift");
}
art.addEventListener("pointermove", event => {
  if (reduceMotion.matches || event.pointerType !== "mouse" || event.buttons) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const box = art.getBoundingClientRect();
    art.style.setProperty("--pan", ((event.clientX - box.left) / box.width - .5) * 13 + "px");
    art.style.setProperty("--lift", ((event.clientY - box.top) / box.height - .5) * 8 + "px");
  });
}, {passive: true});
art.addEventListener("pointerleave", resetPosition);
reduceMotion.addEventListener("change", resetPosition);
horizontalDrag(art, {
  start: resetPosition,
  move(dx) {
    if (!reduceMotion.matches) art.style.setProperty("--pan", Math.max(-6, Math.min(6, dx / 9)) + "px");
  },
  end(dx, cancelled) {
    resetPosition();
    if (!cancelled && Math.abs(dx) > Math.min(60, art.clientWidth * .12)) selectCover(current + (dx < 0 ? 1 : -1));
  }
});

const rail = document.querySelector(".hours-list");
const controls = document.querySelector(".hours-nav");
const [back, next] = controls.querySelectorAll("button");
function updateRail() {
  const end = rail.scrollWidth - rail.clientWidth;
  controls.hidden = end <= 2;
  back.disabled = rail.scrollLeft < 2;
  next.disabled = rail.scrollLeft >= end - 2;
}
function turnRail(direction) {
  const pages = [...rail.children];
  const left = pages[0].offsetLeft;
  const positions = pages.map(card => card.offsetLeft - left);
  const target = direction > 0
    ? positions.find(x => x > rail.scrollLeft + 3)
    : positions.reverse().find(x => x < rail.scrollLeft - 3);
  if (target !== undefined) rail.scrollTo({left: target, behavior: reduceMotion.matches ? "instant" : "smooth"});
}
back.addEventListener("click", () => turnRail(-1));
next.addEventListener("click", () => turnRail(1));
rail.addEventListener("scroll", updateRail, {passive: true});
window.addEventListener("resize", updateRail, {passive: true});
updateRail();
