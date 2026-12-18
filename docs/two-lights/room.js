import {visitor,request,share} from "../undertow/session.js";
const q=id=>document.getElementById(id);
const video=document.querySelector(".pair-scene video");
const scene=video.parentElement;
const action=q("pair-start"),sound=q("pair-sound"),status=q("pair-status"),invite=q("pair-invite"),print=q("pair-print");
const id=visitor("two-lights-seat-v1",sessionStorage);
const fragment=()=>new URLSearchParams(location.hash.slice(1)).get("room");
let token=fragment(),role=null,starts=0,offset=0,timer=0,lastCheck=0,terminal=false,paused=false;
action.hidden=false;sound.hidden=false;
sound.onclick=async()=>{
  if(!video.muted && !video.paused){video.muted=true;video.pause();paused=true;sound.textContent="Play music";return;}
  paused=false;video.muted=false;align();
  try{await video.play();sound.textContent="Pause music";}catch{video.muted=true;status.textContent="Tap Play music to listen.";}
};
function align(){
  if(!starts || !Number.isFinite(video.duration) || !video.duration) return;
  const elapsed=Date.now()+offset-starts;
  if(elapsed<0)return;
  const target=elapsed/1000%video.duration;
  if (Math.abs(video.currentTime-target)>.22) video.currentTime=target;
}
video.addEventListener("loadedmetadata",align);
function showInvite(){
  const url=new URL(location.href);url.hash=new URLSearchParams({room:token});
  q("pair-url").value=url.href;q("pair-wa").href="https://wa.me/?text="+encodeURIComponent("Meet me on this dance floor. "+url.href);
  invite.hidden=false;
}
q("pair-share").onclick=async()=>{status.textContent=await share(q("pair-url").value,"Meet me in Two lights",q("pair-url"));};
function showPair(){
  const elapsed=Date.now()+offset-starts;
  if(elapsed<0){status.textContent="Both lights are here. The film is about to turn.";return;}
  if(!scene.classList.contains("joined")){
    scene.classList.add("joined");invite.hidden=true;
    q("pair-caption").textContent="Two windows, one dance floor. You’re watching the same moment.";
    video.setAttribute("aria-label","Two dancers share a Brooklyn street at night");
    if(!paused&&!matchMedia("(prefers-reduced-motion: reduce)").matches)video.play().catch(()=>{});
  }
  align();
  if(elapsed>=15000){
    print.href="../assets/undertow/"+(role==="host"?"left":"right")+".jpg";
    print.textContent=role==="host"?"Save the left-hand frame ↓":"Save the right-hand frame ↓";print.hidden=false;
    status.textContent="One frame for each of you.";
  } else {status.textContent="Your frames develop at the end of this take.";}
}
async function state(verb) {
  const before=Date.now();
  const d=await request({action:verb,visitor:id,token});
  role=d.role;starts=d.starts;offset=d.now-Date.now()+Math.min((Date.now()-before)/2,170);lastCheck=Date.now();
}
function closeRoom(message){
  terminal=true;clearTimeout(timer);action.hidden=false;action.textContent="Open a new room";invite.hidden=true;status.textContent=message;
}
async function tick() {
  clearTimeout(timer);
  if(document.hidden || terminal || !role)return;
  try{
    if(!starts || Date.now()-lastCheck>45000)await state("state");
    if(starts)showPair();
    else status.textContent="Your light is on. Waiting for the second listener.";
  }catch(e){if([400,409,410].includes(e.status)){closeRoom(e.message);return;}status.textContent="Reconnecting to the room…";}
  if(!document.hidden && !terminal)timer=setTimeout(tick,starts?900:2400);
}
document.addEventListener("visibilitychange",()=>{
  clearTimeout(timer);
  if(document.hidden){video.pause();return;}
  if(role&&!paused&&(!video.muted || !matchMedia("(prefers-reduced-motion: reduce)").matches))video.play().catch(()=>{});
  tick();
});
if(token)action.textContent="Join the other light";
action.onclick=async()=>{
  if(terminal){location.assign(location.pathname);return;}
  action.disabled=true;status.textContent="Opening the room…";
  // Unlock playback in the same tap that starts the scene.
  video.muted=false;paused=false;
  video.play().then(()=>{sound.textContent="Pause music";}).catch(()=>{video.muted=true;});
  try{
    if(!token){
      const d=await request({action:"create",visitor:id});token=d.token;
      history.replaceState(null,"",location.pathname+"#"+new URLSearchParams({room:token}));
    }
    await state("join");action.hidden=true;
    if(role==="host"&&!starts)showInvite();
    if(starts)showPair();await tick();
  }catch(e){if([400,409,410].includes(e.status))closeRoom(e.message);else status.textContent="The room could not connect. Try again.";}
  finally{action.disabled=false;}
};
