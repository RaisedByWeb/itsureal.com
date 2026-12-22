'use strict';
if (location.protocol === 'https:' && ['itsureal.com','www.itsureal.com'].includes(location.hostname)) {
  import('../traffic.js').catch(()=>{});
}
const byId = id => document.getElementById(id);
const midnight = new Date(2027,0,1);
const clock = byId('clock');
const pad = n => String(n).padStart(2,'0');
clock.hidden = false;
function tick(){
  const remaining = Math.ceil((midnight - Date.now()) / 1000);
  if (remaining <= 0) {
    clock.textContent = 'Happy 2027.';
    clock.removeAttribute('aria-label');
    document.querySelector('.intro').textContent = 'For the guy you almost kissed at midnight.';
    return;
  }
  byId('days').textContent = pad(Math.floor(remaining/86400));
  byId('hours').textContent = pad(Math.floor(remaining/3600)%24);
  byId('minutes').textContent = pad(Math.floor(remaining/60)%60);
  byId('seconds').textContent = pad(remaining%60);
  setTimeout(tick,1000-Date.now()%1000+15);
}
tick();
const film = document.querySelector('video');
const preview = byId('sample');
const play = byId('play');
const notice = byId('notice');
film.controls = false;
play.hidden = false;
function startFilm(){
  if (film.ended) film.currentTime = 0;
  preview.pause();
  film.controls = true;
  play.hidden = true;
  film.play().catch(()=>{film.controls = true; notice.textContent='Tap play on the video to start.'});
}
play.addEventListener('click',startFilm);
film.addEventListener('click',()=>{if (!film.controls) startFilm()});
film.addEventListener('play',()=>preview.pause());
preview.addEventListener('play',()=>film.pause());
film.addEventListener('ended',()=>{
  film.controls = false;
  play.querySelector('span').textContent='Replay';
  play.hidden = false;
});
const target = 'https://itsureal.com/midnight/?src=midnight-share';
const send = byId('send');
const copy = byId('copy');
const link = byId('link');
const published = ['itsureal.com','www.itsureal.com'].includes(location.hostname);
const shareText = 'Can I have the first dance of 2027?';
async function copyLink(){
  try {
    await navigator.clipboard.writeText(target);
    notice.textContent='Link copied';
  }catch{
    link.hidden=false;link.value=target;link.focus();link.select();
    notice.textContent='Copy the selected link';
  }
}
copy.hidden = false; send.hidden = false;
copy.addEventListener('click',copyLink);
send.addEventListener('click',async()=>{
  if (!published) {notice.textContent='Private preview. Sharing opens at launch.';return;}
  if (navigator.share) {
    try{await navigator.share({title:'Midnight Kiss',text:Date.now()<midnight?shareText:'This made me think of you.',url:target});return}
    catch(err){if (err.name==='AbortError')return}
  }
  await copyLink();
  if(link.hidden) notice.textContent='Film link copied. Paste it in your message.';
});
if(!published){
  copy.hidden=true;
  document.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();event.target.querySelector('button').textContent='Preview only. Nothing sent.';
  });
}
