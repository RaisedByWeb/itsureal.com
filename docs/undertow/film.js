import {request,share,visitor} from "./session.js";
const room=document.querySelector(".night-film");
const q=s=>room.querySelector(s);
const video=q("video");
const print=q(".film-note");
const status=q("output");
const assets=new URL(room.dataset.assets,location.href);
let cut=room.dataset.cutId;
const clip=()=>new URL(cut+".mp4",assets).href;
const noteText=value=>Array.from(value || "").slice(0,100).join("").trim();
function writeNote(text){print.textContent=text;print.hidden=!text;}

if(room.dataset.mode==="receive") {
  writeNote(noteText(new URLSearchParams(location.hash.slice(1)).get("note")));
  const light=q("#open-light");light.hidden=false;
  light.onclick=()=>video.play().catch(()=>{status.textContent="Use the film’s play control to hear it.";});
  const sent=new Set();
  const mark=event=>{
    if (sent.has(event) || navigator.globalPrivacyControl || navigator.doNotTrack==="1") return;
    sent.add(event);
    request({action:"event",visitor:visitor("undertow-audience-v1",localStorage),variant:cut,event},true).catch(()=>sent.delete(event));
  };
  mark("opened");
  video.addEventListener("playing",()=>{light.hidden=true;mark("played");});
  video.addEventListener("ended",()=>{light.hidden=false;});
  room.querySelectorAll("[data-stream]").forEach(a=>a.addEventListener("click",()=>mark("stream")));
} else {
  const field=q("#film-line");
  const save=q("#save-cut");
  const shareFile=q("#share-file");
  const fallback=q("#copy-url");
  const choices=[...room.querySelectorAll("[data-cut]")];
  let resultUrl, savedBlob, exporting=false;
  function recipient() {
    const url=new URL(cut+"/",location.href);
    url.search="";
    const note=noteText(field.value);
    url.hash=note?new URLSearchParams({note}).toString():"";
    return url.href;
  }
  function update() {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl=null;savedBlob=null;shareFile.hidden=true;fallback.hidden=true;status.textContent="";
    save.textContent="Save story film ↓";
    q("#see-cut").href=recipient();
    q("#send-wa").href="https://wa.me/?text="+encodeURIComponent("I left a light on for you. "+recipient());
    writeNote(noteText(field.value));
  }
  for(const button of choices) button.onclick=()=>{
    cut=button.dataset.cut;video.pause();video.poster=new URL(cut+".webp",assets);video.src=clip();
    choices.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));update();
  };
  field.addEventListener("input",update);
  q("#share-cut").onclick=async()=>{status.textContent=await share(recipient(),"A light from Ureal",fallback);};
  function download(url,name) {
    const a=document.createElement("a");a.href=url;a.download=name;a.textContent="Download film";
    document.body.append(a);a.click();a.remove();
  }
  function offerOriginal(msg) {
    status.textContent=msg+" ";
    const a=document.createElement("a");a.href=clip();a.download="Ureal-"+cut+".mp4";a.textContent="Download the studio MP4";status.append(a);
  }
  const filename=()=>"Ureal-"+cut+(savedBlob.type.includes("mp4")?".mp4":".webm");
  const file=()=>new File([savedBlob],filename(),{type:savedBlob.type.split(";")[0]});
  shareFile.onclick=async()=>{
    try{await navigator.share({files:[file()]});}
    catch(e){if(e.name!=="AbortError")status.textContent="Use Download your film to save a copy.";}
  };
  save.onclick=async()=>{
    if(exporting) return;
    const note=noteText(field.value);
    if(!note) {download(clip(),"Ureal-"+cut+".mp4");return;}
    if(resultUrl) {download(resultUrl,filename());return;}
    exporting=true;field.disabled=true;choices.forEach(b=>b.disabled=true);save.disabled=true;video.pause();
    try {
      const {exportStory}=await import("./export.js");
      savedBlob=await exportStory(clip(),note,p=>{status.textContent="Making your film · "+p+"%";});
      resultUrl=URL.createObjectURL(savedBlob);
      save.textContent="Download your film ↓";shareFile.hidden=!navigator.canShare?.({files:[file()]});status.textContent="Your dedication film is ready.";
    } catch(e){offerOriginal(e.message);}
    finally{exporting=false;save.disabled=false;field.disabled=false;choices.forEach(b=>b.disabled=false);}
  };
  q(".cut-picker").hidden=false;q(".cut-editor").hidden=false;update();
}
