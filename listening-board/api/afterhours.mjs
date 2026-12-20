import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { get, put } from "@vercel/blob";
import { clubCounts, filmCounts } from "../afterhours-counts.mjs";

import { recordTraffic } from "../site-traffic.mjs";

const lifetime = 2 * 60 * 60 * 1000;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const options = {access:"private", addRandomSuffix:false, allowOverwrite:false, contentType:"application/json"};
const sign = value => createHmac("sha256", process.env.BLOB_READ_WRITE_TOKEN).update("ureal-afterhours-v1:" + value).digest("base64url");
const person = id => sign("visitor:" + id).slice(0,24);
class Failure extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function makeRoom(id) {
  const room = [randomBytes(15).toString("hex"), Date.now()+lifetime, person(id)].join(".");
  return room + "." + sign(room);
}
function readRoom(token) {
  if (typeof token !== "string" || !/^[a-f0-9]{30}\.\d{13}\.[A-Za-z0-9_-]{24}\.[A-Za-z0-9_-]{43}$/.test(token)) throw new Failure(400, "This invitation is incomplete.");
  const [room, expiry, host, sig] = token.split(".");
  if (!timingSafeEqual(Buffer.from(sign([room,expiry,host].join("."))), Buffer.from(sig))) throw new Failure(400, "This invitation is invalid.");
  if (Date.now() >= Number(expiry)) throw new Failure(410, "This room has closed. Open a new one.");
  return {room, host};
}
async function stored(path) {
  const result = await get(path, {access:"private",useCache:false});
  return result && result.statusCode === 200 ? new Response(result.stream).json() : null;
}
async function roomState(action, token, id) {
  const {room,host} = readRoom(token);
  const who = person(id);
  const path = "two-lights/" + room + ".json";
  let duet = await stored(path);
  if (action === "join" && who !== host && !duet) {
    const first = {guest:who, starts:Date.now()+3600};
    try {
      await put(path,JSON.stringify(first),options);
      duet = first;
    } catch (error) {
      duet = await stored(path);
      if (!duet) throw error;
    }
  }
  if (duet && who !== host && duet.guest !== who) throw new Failure(409,"Both lights are taken. Open a room of your own.");
  return {role:who===host?"host":"guest", starts:duet?.starts ?? null, now:Date.now()};
}
async function measure({variant,event,visitor}, counts) {
  if (!counts.entries.includes(variant) || !counts.events.includes(event) || !uuid.test(visitor)) throw new Failure(400,"Unknown listening event.");
  const day = new Date().toISOString().slice(0,10);
  const pathname = [counts.folder,day,variant,event,person(visitor)+".json"].join("/");
  // Identical retries share one key. Store only the first event for this browser, cut and UTC day.
  try { await put(pathname,"{}",options); }
  catch (error) { if (!(await stored(pathname))) throw error; }
}
export default async function handler(req,res) {
  const origin=req.headers.origin;
  if (origin === "https://itsureal.com" || origin === "https://www.itsureal.com") res.setHeader("Access-Control-Allow-Origin",origin);
  res.setHeader("Vary","Origin");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");
  res.setHeader("Cache-Control","no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({error:"Use POST."});
  if (origin && !res.getHeader("Access-Control-Allow-Origin")) return res.status(403).json({error:"Unknown origin."});
  try {
    const type = req.headers["content-type"]?.split(";")[0];
    if (type !== "application/json" && type !== "text/plain") throw new Failure(415,"Send JSON.");
    if (Number(req.headers["content-length"])>1000) throw new Failure(413,"Request too large.");
    const data = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!data || JSON.stringify(data).length>1000 || !uuid.test(data.visitor)) throw new Failure(400,"Invalid session.");
    if (data.action === "site-event") {
      if (!res.getHeader("Access-Control-Allow-Origin")) throw new Failure(403, "Unknown origin.");
      if (!(await recordTraffic(data, person(data.visitor)))) throw new Failure(400, "Unknown site event.");
      return res.status(204).end();
    }
    if (type !== "application/json") throw new Failure(415, "Send JSON.");
    if (data.action==="event" || data.action==="club-event") {
      await measure(data, data.action==="event" ? filmCounts : clubCounts);
      return res.status(204).end();
    }
    if (data.action==="create") return res.status(201).json({token:makeRoom(data.visitor)});
    if (!["join","state"].includes(data.action)) throw new Failure(400,"Unknown action.");
    return res.status(200).json(await roomState(data.action,data.token,data.visitor));
  } catch(error) {
    return res.status(error.status || (error instanceof SyntaxError ? 400 : 503)).json({error:error instanceof Failure ? error.message : "The room is temporarily unavailable. Please try again."});
  }
}
