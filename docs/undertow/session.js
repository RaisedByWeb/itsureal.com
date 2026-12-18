const endpoint = "https://ureal-listening-board.vercel.app/api/afterhours";
const fallback = new Map();
export function visitor(key,storage) {
  try {
    const saved=storage.getItem(key);
    if (saved) return saved;
    const id=crypto.randomUUID();
    storage.setItem(key,id);
    return id;
  } catch {
    if (!fallback.has(key)) fallback.set(key,crypto.randomUUID());
    return fallback.get(key);
  }
}
export async function request(data, keepalive=false) {
  const response = await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),cache:"no-store",keepalive});
  if (response.status===204) return null;
  const body = await response.json();
  if (!response.ok) throw Object.assign(new Error(body.error),{status:response.status});
  return body;
}
export async function share(url, title, input) {
  if (navigator.share) {
    try { await navigator.share({title,url}); return "Invitation shared."; }
    catch (error) { if (error.name==="AbortError") return ""; }
  }
  try { await navigator.clipboard.writeText(url); return "Link copied."; }
  catch {input.hidden=false;input.value=url;input.focus();input.select();return "Copy the selected link.";}
}
