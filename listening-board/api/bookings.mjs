import { createHmac } from "node:crypto";
import { get, put } from "@vercel/blob";

const origins = new Set(["https://itsureal.com", "https://www.itsureal.com"]);
const limits = { venue: 120, city: 100, when: 100, name: 100, email: 254, notes: 1000 };
const specialLimits = {artist:180, song:100, moment:1000, email:254};
const formUrl = "https://itsureal.com/live/#enquire";

function reply(res, html, status, message, special = false) {
  const title = special ? "Undertow Specials" : "Undertow Live";
  const url = special ? "https://itsureal.com/club/#booth" : formUrl;
  if (!html) return res.status(status).json({message});
  // Messages come only from the fixed validation and service responses below.
  return res.status(status).setHeader("Content-Type", "text/html; charset=utf-8").send(
    '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>' + title + '</title><main><h1>' + title + '</h1><p>' + message + '</p><a href="' + url + '">Return to Undertow</a></main></html>'
  );
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Origin");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("Allow", "POST, OPTIONS");
  if (origins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method !== "POST" && req.method !== "OPTIONS") return res.status(405).end();
  if (!origins.has(origin)) return res.status(403).end();
  if (req.method === "OPTIONS") return res.status(204).end();

  const type = req.headers["content-type"]?.split(";")[0].toLowerCase().trim();
  const html = type === "application/x-www-form-urlencoded";
  if (!html && type !== "application/json") return res.status(415).end();
  if (Number(req.headers["content-length"]) > 16000) return res.status(413).end();
  let input = req.body;
  if (typeof input === "string" || Buffer.isBuffer(input)) {
    try { input = html ? Object.fromEntries(new URLSearchParams(input.toString())) : JSON.parse(input.toString()); }
    catch { return reply(res, html, 400, "Please check the enquiry and try again."); }
  }
  if (!input || typeof input !== "object" || Array.isArray(input) || JSON.stringify(input).length > 12000) {
    return reply(res, html, 400, "Please check the enquiry and try again.");
  }
  if (input.website) return reply(res, html, 422, "Please use the booking form to send your enquiry.");
  const special = input.kind === "dj-special";
  const fields = {};
  for (const [key, max] of Object.entries(special ? specialLimits : limits)) {
    const value = input[key] ?? "";
    if (typeof value !== "string" || value.trim().length > max || (key !== "notes" && !value.trim())) {
      return reply(res, html, 422, special ? "Please complete the DJ name and venue, song, set moment and reply email." : "Please complete the contact, venue, city and date fields within their limits.", special);
    }
    fields[key] = value.trim();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return reply(res, html, 422, "Please check your reply email.", special);
  fields.email = fields.email.toLowerCase();
  const received = new Date().toISOString();
  const day = received.slice(0,10);
  try {
    // Identical submissions on a UTC day share a private, unguessable receipt and immutable object.
    const id = createHmac("sha256", process.env.BLOB_READ_WRITE_TOKEN)
      .update(JSON.stringify([special ? "dj-special" : "ureal-live-enquiry",day,fields])).digest("hex").slice(0,22);
    const pathname = (special ? "dj-special-requests/" : "bookings/") + day + "/" + id + ".json";
    try {
      await put(pathname, JSON.stringify({id, received, ...fields}), {
        access:"private", contentType:"application/json", addRandomSuffix:false, allowOverwrite:false
      });
    } catch (error) {
      const existing = await get(pathname, {access:"private", useCache:false});
      if (existing?.statusCode !== 200) throw error;
      await existing.stream?.cancel();
    }
    if (html && special) return reply(res, true, 200, "Your DJ Special request is in. Ureal can reach you at the email you provided.", true);
    if (html) return res.redirect(303, "https://itsureal.com/live/#received");
    return res.status(200).json({received:true, reference:id});
  } catch {
    return reply(res, html, 503, "We could not save your enquiry. Please try again.", special);
  }
}
