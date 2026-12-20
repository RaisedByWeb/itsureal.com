import("./traffic.js").catch(() => {});
import { horizontalDrag } from "./gesture.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function mountDeck(deck) {
  const collection = deck.closest(".record-collection");
  const songs = [...collection.querySelectorAll(".room-card")];
  if (!songs.length) return;
  const stage = deck.querySelector("[data-sleeve]");
  const jacket = deck.querySelector(".record-jacket");
  const photo = deck.querySelector(".jacket-photo");
  const name = deck.querySelector(".jacket-caption strong");
  const number = deck.querySelector(".jacket-number");
  const open = deck.querySelector(".deck-open");
  const announcement = deck.querySelector("[data-selection]");
  let selected = 0;
  let rotation = 0;
  let flip;

  function select(next, direction = 0, announce = true) {
    next = (next + songs.length) % songs.length;
    const row = songs[next];
    const title = row.querySelector("h3").textContent;
    songs[selected].classList.remove("on-sleeve");
    row.classList.add("on-sleeve");
    if (next !== selected) {
      rotation += 40 * (direction || Math.sign(next - selected));
      stage.style.setProperty("--spin", rotation + "deg");
      photo.src = row.querySelector("img").getAttribute("src");
      if (!reduced.matches && jacket.animate) {
        flip?.cancel();
        flip = jacket.animate([{opacity:.8, transform:"translateX(5px) rotateY(-5deg)"}, {opacity:1, transform:"none"}], {duration:260,easing:"ease-out"});
      }
    }
    selected = next;
    number.textContent = "Track " + String(next + 1).padStart(2, "0") + " / " + String(songs.length).padStart(2, "0");
    name.textContent = title;
    open.href = row.href;
    open.setAttribute("aria-label", "Open " + title);
    if (announce) announcement.textContent = title + ", track " + (next + 1) + " of " + songs.length;
  }
  for (const button of deck.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      const step = Number(button.dataset.step);
      select(selected + step, step);
    });
  }
  for (const [i, row] of songs.entries()) {
    row.addEventListener("focus", () => select(i, 0, false));
    row.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && i !== selected) select(i, 0, false); });
  }
  let tiltFrame = 0;
  function resetTilt() {
    cancelAnimationFrame(tiltFrame);
    stage.style.removeProperty("--yaw");
    stage.style.removeProperty("--pitch");
    stage.style.removeProperty("--glint");
  }
  stage.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    cancelAnimationFrame(tiltFrame);
    tiltFrame = requestAnimationFrame(() => {
      const box = stage.getBoundingClientRect();
      const x = clamp((event.clientX-box.left)/box.width, 0, 1);
      const y = clamp((event.clientY-box.top)/box.height, 0, 1);
      stage.style.setProperty("--yaw", ((x-.5)*9).toFixed(1)+"deg");
      stage.style.setProperty("--pitch", ((.5-y)*7).toFixed(1)+"deg");
      stage.style.setProperty("--glint", Math.round(15+x*70)+"%");
    });
  }, {passive:true});
  stage.addEventListener("pointerleave", resetTilt);
  reduced.addEventListener("change", () => { resetTilt(); flip?.cancel(); });
  horizontalDrag(stage, {
    move(dx) {
      if (!reduced.matches) stage.style.setProperty("--pull", clamp(dx * .15, -20, 20) + "px");
    },
    end(dx, cancelled) {
      stage.style.removeProperty("--pull");
      if (cancelled || Math.abs(dx) < Math.min(42, stage.clientWidth * .1)) return;
      const step = dx < 0 ? 1 : -1;
      select(selected + step, step);
    }
  });
  select(0, 0, false);
  deck.hidden = false;
  collection.classList.add("with-deck");
}

function animatePage() {
  if (reduced.matches) return () => {};
  const controller = new AbortController();
  const {signal} = controller;
  const animations = [];
  const hero = document.querySelector(".artist-hero, .room-hero");
  let frame = 0;
  let visible = true;
  let pointer = null;
  let visibility;
  if (hero) {
    function render() {
      frame = 0;
      if (!visible || document.hidden) return;
      const box = hero.getBoundingClientRect();
      const x = pointer ? clamp((pointer.x-box.left)/box.width,0,1) : .73;
      const y = pointer ? clamp((pointer.y-box.top)/box.height,0,1) : .48;
      hero.style.setProperty("--light-x", (100*x).toFixed(1)+"%");
      hero.style.setProperty("--light-y", (100*y).toFixed(1)+"%");
      hero.style.setProperty("--depth-x", ((x-.5)*12).toFixed(1)+"px");
      hero.style.setProperty("--depth-y", (clamp(-box.top,0,box.height)*.075+(y-.5)*6).toFixed(1)+"px");
      hero.style.setProperty("--type-y", (-clamp(-box.top,0,box.height)*.035).toFixed(1)+"px");
    }
    function schedule() {
      if (visible && !frame && !document.hidden) frame = requestAnimationFrame(render);
    }
    hero.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      pointer = {x:e.clientX,y:e.clientY};
      schedule();
    }, {signal,passive:true});
    hero.addEventListener("pointerleave", () => {pointer=null; schedule();}, {signal});
    window.addEventListener("scroll",schedule,{signal,passive:true});
    window.addEventListener("resize",schedule,{signal,passive:true});
    if ("IntersectionObserver" in window) {
      visibility = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; if (visible) schedule();});
      visibility.observe(hero);
    }
    hero.classList.add("in-motion");
    schedule();
  }
  let reveals;
  if ("IntersectionObserver" in window && Element.prototype.animate) {
    reveals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveals.unobserve(entry.target);
        animations.push(entry.target.animate([{opacity:.78,transform:"translateY(14px)"},{opacity:1,transform:"none"}],
          {duration:560,easing:"cubic-bezier(.18,.76,.25,1)"}));
      }
    },{threshold:.12});
    document.querySelectorAll(".section-head,.film-card,.talk-promo,.analysis-panel,.join-tasks,.talk-portrait").forEach(el => reveals.observe(el));
  }
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    visibility?.disconnect();
    reveals?.disconnect();
    animations.forEach(a => a.cancel());
    hero?.classList.remove("in-motion");
  };
}

const deck = document.querySelector(".record-deck");
if (deck) mountDeck(deck);
let stopEffects = animatePage();
reduced.addEventListener("change", () => {stopEffects(); stopEffects=animatePage();});
