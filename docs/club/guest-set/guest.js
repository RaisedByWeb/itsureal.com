import { boardSources } from "/traffic-config.mjs";

const form = document.querySelector('#editor');
const status = document.querySelector('#status');
const edition = document.querySelector('#edition');
const desk = document.querySelector('#desk');
const query = new URLSearchParams(location.search);
const slots = { swarmbrain: 'guest01', lucy: 'guest02' };
const services = ['spotify.com','apple.com','youtube.com','youtu.be','bandcamp.com','soundcloud.com','tidal.com','deezer.com','amazon.com','musicbrainz.org','qobuz.com','audiomack.com','soundchain.io'];
let catalog;
let briefs;

function musicURL(raw) {
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' && !url.username && !url.password && raw.length <= 700 &&
        services.some(domain => url.hostname === domain || url.hostname.endsWith('.' + domain))) return url.href;
  } catch {}
  throw Error('Use an HTTPS listening link from Spotify, Apple Music, YouTube, Bandcamp, SoundCloud, TIDAL, Deezer, Amazon Music, Qobuz, Audiomack, SoundChain or MusicBrainz.');
}
function required(raw, max) {
  if (typeof raw !== 'string' || !raw.trim() || raw.length > max) throw Error('The credit, both records and a closing line are required.');
  return raw.trim();
}
function readEdition(d) {
  const track = catalog.find(t => t.recording_id === d.ureal);
  if (!track || !['1','2','3'].includes(d.position)) throw Error('Choose a Ureal track and its place in the set.');
  const others = [1,2].map(n => ({
    artist: required(d['artist'+n],100), title: required(d['title'+n],130), link: musicURL(required(d['link'+n],700))
  }));
  const artists = others.map(r => r.artist.toLowerCase());
  if (artists.includes('ureal') || artists[0] === artists[1]) throw Error('Choose two different guest artists alongside Ureal.');
  const records = [...others];
  records.splice(Number(d.position)-1,0,{ artist:'Ureal', title:track.title, link:track.spotify, track });
  return { credit:required(d.credit,70), intro:required(d.intro,220), records };
}
function audioURL(t) {
  if (t.title === 'Open Up') return '/club/rounds/open-up.m4a';
  if (t.title === 'Imaginary Lover') return '/assets/undertow/imaginary-lover.m4a';
  return t.preview_audio;
}
function render(data) {
  const {credit, intro, records} = readEdition(data);
  document.querySelector('#byline').textContent = 'Selected by ' + credit;
  const brief = briefs.find(item => item.id === data.brief) || briefs[0];
  document.querySelector('#edition-brief').textContent = brief.title;
  const list = document.querySelector('#running-order');
  list.replaceChildren();
  for (const [i,r] of records.entries()) {
    const item = document.createElement('li');
    if (i===2) { const line = document.createElement('blockquote'); line.textContent = '“'+intro+'”'; item.append(line); }
    const link = document.createElement('a'); link.href = r.link; link.textContent = r.artist+' · '+r.title;
    if (!r.track) link.dataset.guestArtist = '';
    item.append(link);
    if (r.track) {
      const audio = document.createElement('audio'); audio.preload='none'; audio.controls=true; audio.src=audioURL(r.track);
      audio.setAttribute('aria-label','Play an excerpt of '+r.title); item.append(audio);
    }
    list.append(item);
  }
  desk.hidden = true; edition.hidden = false;
  let share = document.querySelector('#share');
  if (!share) {
    const label = document.createElement('label'); label.textContent='Link to this edition';
    share=document.createElement('input'); share.id='share'; share.readOnly=true;
    share.addEventListener('focus',()=>share.select()); label.append(share); edition.append(label);
  }
  share.value=location.href;
}
function restore() {
  edition.hidden=true; desk.hidden=false; status.textContent='';
  const fragment=new URLSearchParams(location.hash.slice(1));
  if (!fragment.has('set')) return;
  try { render(JSON.parse(fragment.get('set'))); }
  catch (error) { status.textContent='This edition could not be opened. '+error.message; }
}
try {
  const [catalogResponse, briefResponse] = await Promise.all([fetch('/board/agent.json'), fetch('agent.json')]);
  if (!catalogResponse.ok || !briefResponse.ok) throw Error();
  catalog = (await catalogResponse.json()).tracks;
  briefs = (await briefResponse.json()).briefs;
  for (const brief of briefs) form.elements.brief.add(new Option(brief.title, brief.id));
  const chosen = briefs.find(brief => brief.id === query.get('brief')) || briefs[0];
  form.elements.brief.value = chosen.id;
  function showBrief() {
    const brief = briefs.find(item => item.id === form.elements.brief.value);
    document.querySelector('#scene').textContent = brief.scene;
    document.querySelector('#closing-prompt').textContent = brief.closing_prompt;
  }
  form.elements.brief.addEventListener('change', showBrief);
  showBrief();
  for (const track of catalog) form.elements.ureal.add(new Option(track.title,track.recording_id));
  function audition() {
    const track=catalog.find(t=>t.recording_id===form.elements.ureal.value);
    document.querySelector('#audition').src=audioURL(track); document.querySelector('#listen').href=track.spotify;
  }
  form.elements.ureal.addEventListener('change',audition);
  audition(); form.hidden=false; restore();
  window.addEventListener('hashchange',restore);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    try {
      const data=Object.fromEntries(new FormData(form));
      readEdition(data);
      const url = new URL(location.href);
      const board = query.get('src');
      const slot = slots[query.get('editor')] && Object.hasOwn(slots, query.get('editor'))
        ? slots[query.get('editor')] : (boardSources.includes(board) ? board : 'agent');
      url.search=''; url.searchParams.set('src',slot);
      if (query.get('qa')==='1') url.searchParams.set('qa','1');
      url.hash=new URLSearchParams({set:JSON.stringify(data)}).toString();
      location.assign(url.href);
    } catch(error) { status.textContent=error.message; }
  });
} catch { status.textContent='The audition list is unavailable right now. You can still submit your choices at the guest editor’s table below.'; }
