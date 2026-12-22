// Run with the production environment of ureal-listening-board. The invitation folder is private.
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { createReadStream, promises as fs } from "node:fs";
import path from "node:path";
import { del, put } from "@vercel/blob";

const [action, folderArg, manifestArg] = process.argv.slice(2);
if (!["stage","release","revoke"].includes(action) || !folderArg || (action === "release" && !manifestArg))
  throw Error("Usage: dj-delivery.mjs stage|revoke PRIVATE_FOLDER, or release PRIVATE_FOLDER APPROVED_MANIFEST.json");
const folder = path.resolve(folderArg);
const keyFile = path.join(folder, ".invitation-code");
if (action === "stage") {
  try { await fs.writeFile(keyFile,randomBytes(32).toString("base64url"),{flag:"wx",mode:0o600}); }
  catch (error) { if (error.code !== "EEXIST") throw error; }
}
const code = (await fs.readFile(keyFile,"utf8")).trim();
if (!/^[A-Za-z0-9_-]{43}$/.test(code)) throw Error("Invalid local invitation code.");
const id = createHash("sha256").update(code).digest("hex");
const grantPath = "dj-invitations/" + id + ".json";
if (action === "revoke") {
  await del(grantPath);
  console.log("Invitation revoked. Previously issued media URLs expire within five minutes.");
} else {
  const manifest = action === "release" ? JSON.parse(await fs.readFile(manifestArg,"utf8")) : {};
  const assets = {};
  const edition = "dj-deliveries/" + randomUUID() + "/";
  const privatePut = {access:"private",addRandomSuffix:false,cacheControlMaxAge:0};
  const media = {preview:["preview.mp3","audio/mpeg"],mix:["full-mix.mp3","audio/mpeg"],pack:["DJ-pack.zip","application/zip"],stems:["DJ-stems.zip","application/zip"]};
  const cues = manifest.cues ?? [];
  if (!Array.isArray(cues) || cues.some(c=>!Number.isFinite(c.seconds)||c.seconds<0||typeof c.label!=="string"))
    throw Error("Each cue needs seconds and a label.");
  if (action === "release" && (!manifest.preview || !manifest.mix || !manifest.pack)) throw Error("Select the approved preview, full mix and pack.");
  const source = await fs.readFile(path.join(folder,"index.html"),"utf8");
  const marker = '<script type="application/json" id="delivery-state">{}</script>';
  if (!source.includes(marker)) throw Error("The delivery page is missing its release marker.");
  for (const [name,[filename,contentType]] of Object.entries(media)) {
    if (!manifest[name]) continue;
    const file = path.resolve(path.dirname(manifestArg),manifest[name]);
    if (!(await fs.stat(file)).isFile()) throw Error("Missing " + name);
    const blob = await put(edition + filename,createReadStream(file),{...privatePut,contentType,multipart:true});
    assets[name] = blob.pathname;
  }
  const state = JSON.stringify({assets:Object.keys(assets),cues}).replaceAll("<","\\u003c");
  const html = source.replace(marker,()=>'<script type="application/json" id="delivery-state">'+state+'</script>');
  const page = await put(edition+"delivery.html",html,{...privatePut,contentType:"text/html; charset=utf-8"});
  // Commit the complete revision last so the active link never points to a partial delivery.
  await put(grantPath,JSON.stringify({page:page.pathname,assets}),{...privatePut,contentType:"application/json",allowOverwrite:true});
  const url = "https://itsureal.com/club/delivery/#"+code;
  await fs.writeFile(path.join(folder,"Personal-link.txt"),url+"\n",{mode:0o600});
  console.log("Delivery staged. Personal link is in the private folder. Enabled media: "+(Object.keys(assets).join(", ")||"none"));
}
