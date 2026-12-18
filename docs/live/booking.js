const form = document.querySelector(".booking-form");
const status = form.querySelector("output");
const button = form.querySelector("button[type=submit]");
const received = document.querySelector("#received");
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = "Sending your enquiry…";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);
  try {
    const response = await fetch(form.action, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(Object.fromEntries(new FormData(form))), signal:controller.signal});
    const result = await response.json();
    if (!response.ok || result.received !== true) throw Error(result.message || "Please try again.");
    form.reset();
    form.hidden = true;
    received.classList.add("show");
    received.focus();
  } catch (error) {
    status.textContent = error.name === "AbortError" || error instanceof TypeError ? "Receipt could not be confirmed. Your details are still here. Try sending again, or message Ureal privately below." : error.message;
  } finally {
    clearTimeout(timer);
    button.disabled = false;
  }
});

const poster = document.querySelector(".film-poster");
const film = document.querySelector(".live-screen video");
for (const watch of document.querySelectorAll("[data-watch]")) watch.addEventListener("click", event => {
  if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  if (!film.hasAttribute("src")) film.src = watch.href;
  if (film.ended) film.currentTime = 0;
  poster.hidden = true;
  film.hidden = false;
  if (watch.hasAttribute("data-jump")) film.scrollIntoView({block:"start",behavior:"instant"});
  film.focus({preventScroll:true});
  film.play().catch(() => {
    // Native controls remain available if the browser requires another tap.
    if (film.error) window.location.assign(watch.href);
  });
});
