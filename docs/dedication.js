const host = document.querySelector("[data-share-url]");
const base = host.dataset.shareUrl;
const title = host.dataset.title;
const field = host.querySelector("#dedication");
const fallback = host.querySelector(".fallback");
const download = host.querySelector(".story-download");
const whatsApp = host.querySelector(".whatsapp");
const status = host.querySelector("output");
const share = host.querySelector(".native-share");
const copy = host.querySelector(".copy");
const params = new URLSearchParams(location.hash.slice(1));
const original = download.href;
const sanitize = s => Array.from(s || "").slice(0,160).join("").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,"").trim();
const received = sanitize(params.get("note"));
if (received) {
  const p = document.querySelector("#received-note");
  p.textContent = received;
  p.hidden = false;
}
field.value = sanitize(params.get("draft"));
host.querySelector(".note-editor").hidden = false;
function link() {
  const url = new URL(base);
  const note = sanitize(field.value);
  if (note) url.hash = new URLSearchParams({note});
  return url.href;
}
function update() {
  const url = link();
  fallback.href = url;
  whatsApp.href = "https://wa.me/?text="+encodeURIComponent("I left a light on for you. "+url);
  status.textContent = "";
}
update();
field.addEventListener("input",update);
if (field.value && params.has("draft")) field.focus({preventScroll:false});
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  fallback.hidden = true;
  copy.addEventListener("click",async () => {
    try { await navigator.clipboard.writeText(link()); status.textContent = "Link copied."; }
    catch { fallback.hidden = false; status.textContent = "Press and hold the dedication link to copy it."; }
  });
}
if (navigator.share) {
  share.hidden = false;
  share.addEventListener("click",async () => {
    try { await navigator.share({title:"A light from Ureal · "+title,text:"I left a light on for you.",url:link()}); }
    catch (e) { if (e.name!=="AbortError") {fallback.hidden=false;status.textContent="Use the dedication link to share this song.";} }
  });
}

download.addEventListener("click", async e => {
  const note = sanitize(field.value);
  if (!note) return;
  e.preventDefault();
  const url = link();
  try {
    status.textContent = "Making your story card…";
    const {makeStory} = await import("./story.js");
    const blob = await makeStory({note,title,url,slug:host.dataset.slug});
    const a = document.createElement("a");
    const object = URL.createObjectURL(blob);
    a.href = object; a.download = host.dataset.slug+"-dedication.png";
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(object),30000);
    status.textContent = "Your story card is ready.";
  } catch {
    status.replaceChildren("Couldn’t make the personalized card. ");
    const a=document.createElement("a");a.href=original;a.download="";a.textContent="Save the original story card.";status.append(a);
  }
});
