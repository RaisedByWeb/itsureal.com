import {request,visitor} from "../undertow/session.js";
const media=[...document.querySelectorAll(".club video, .club audio, .club-receiver audio")];
const receiver=document.querySelector("[data-pass]");
const statusFor=form=>form.querySelector("output");
const counted=new Set();
function mark(song,event) {
  if(navigator.globalPrivacyControl || navigator.doNotTrack==="1") return;
  const key=song+"/"+event;
  if(counted.has(key)) return;
  try {
    const id=visitor("undertow-club-audience-v1",localStorage);
    counted.add(key);
    request({action:"club-event",visitor:id,variant:song,event},true).catch(()=>counted.delete(key));
  } catch { /* Storage can be blocked while playback remains available. */ }
}
function clean(text) {
  return Array.from(text || "").slice(0,160).join("").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,"").trim();
}
if(receiver) {
  mark(receiver.dataset.pass,"opened");
  if(new URL(location.href).searchParams.get("via")==="card") mark(receiver.dataset.pass,"card-opened");
  const note=clean(new URLSearchParams(location.hash.slice(1)).get("note"));
  if(note) receiver.querySelector(".pass-line").textContent=note;
}
for(const current of media) {
  current.addEventListener("play",()=>{for(const other of media) if(other!==current) other.pause();});
  current.addEventListener("playing",()=>mark(current.dataset.song,receiver?"played":"auditioned"));
}
function openScene(link,element) {
  // Keep the native anchor usable for keyboard navigation, bookmarking and no-script visitors.
  link?.addEventListener("click",e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    element.play().catch(()=>{element.focus({preventScroll:true});});
  });
}
const enter=document.querySelector("[data-enter]");
enter?.addEventListener("click",()=>enter.closest(".club-door").classList.add("just-stamped"));
openScene(enter,document.querySelector("#floor video"));
openScene(document.querySelector("[data-exit]"),document.querySelector("#first-train audio"));
for(const form of document.querySelectorAll(".club-dedication")) {
  form.hidden=false;
  const field=form.elements.note;
  const fallback=form.querySelector("[data-copy]");
  const whatsapp=form.querySelector("[data-whatsapp]");
  const open=form.querySelector("[data-open]");
  function url() {
    const link=new URL(form.dataset.receiver);
    const note=clean(field.value);
    if(note)link.hash=new URLSearchParams({note}).toString();
    return link.href;
  }
  function reflect() {
    open.href=url();whatsapp.href="https://wa.me/?text="+encodeURIComponent("For the person you almost danced with. "+url());
    fallback.hidden=true;statusFor(form).textContent="";
  }
  field.addEventListener("input",reflect);
  whatsapp.addEventListener("click",()=>mark(form.dataset.song,"whatsapp"));
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    const destination=url();
    if(navigator.share) {
      try{
        await navigator.share({title:"A song from Undertow · Ureal",url:destination});
        statusFor(form).textContent="Shared.";mark(form.dataset.song,"shared");return;
      }catch(error){if(error.name==="AbortError")return;}
    }
    try{
      await navigator.clipboard.writeText(destination);
      statusFor(form).textContent="Dedication link copied.";mark(form.dataset.song,"copied");
    }catch{
      fallback.hidden=false;fallback.value=destination;fallback.focus();fallback.select();statusFor(form).textContent="Copy the selected link to send your song.";
    }
  });
  reflect();
}
