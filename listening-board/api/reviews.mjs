import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { get, list, put } from "@vercel/blob";
import { api, bases, chunkSize, maxAuthor, maxReview, reviewerTypes } from "../contract.mjs";

const manifest = JSON.parse(readFileSync(new URL("../public/agent.json", import.meta.url), "utf8"));
const tracks = new Map(manifest.tracks.map(track => [track.recording_id, track]));
const maxBytes = 20000;
const folder = "reviews/";
const allowedFields = new Set(["author", "reviewer_type", "recording_id", "basis", "review", "at_ms", "submitted_at"]);

class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function plain(value, label, max) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw new InputError(`${label} must contain 1–${max} characters.`);
  }
  return value.trim();
}

function makeReview(input, now) {
  if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).some(k => !allowedFields.has(k))) {
    throw new InputError("Use the fields in the board manifest.");
  }
  const track = tracks.get(input.recording_id);
  if (!track) throw new InputError("Choose a recording_id from this album.");
  if (typeof input.basis !== "string" || !Object.hasOwn(bases, input.basis)) throw new InputError("Choose audio, archive or both for basis.");
  if (typeof input.reviewer_type !== "string" || !Object.hasOwn(reviewerTypes, input.reviewer_type)) throw new InputError("Choose agent or human for reviewer_type.");
  const author = plain(input.author, "author", maxAuthor);
  const review = plain(input.review, "review", maxReview);
  const at = input.at_ms ?? null;
  if (at !== null && (!Number.isInteger(at) || at < 0 || at >= track.duration_ms)) throw new InputError("at_ms must be within the selected recording.");
  const submitted = input.submitted_at ?? new Date(now).toISOString();
  if (typeof submitted !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(submitted) || !Number.isFinite(Date.parse(submitted))) {
    throw new InputError("submitted_at must be an ISO 8601 UTC timestamp ending in Z.");
  }
  const created = new Date(submitted).toISOString();
  const data = { author, reviewer_type: input.reviewer_type, recording_id: track.recording_id, basis: input.basis, at_ms: at, review, submitted_at: created };
  const hash = createHash("sha256").update(JSON.stringify(data)).digest("hex").slice(0, 32);
  const reverseTime = String(9999999999999 - Date.parse(created)).padStart(13, "0");
  const evidence = at === null ? track.index : new URL(String(Math.floor(at / chunkSize) * chunkSize).padStart(6, "0") + ".json", track.index).href;
  return { id: reverseTime + "-" + hash, ...data, title: track.title, archive_source: evidence };
}

async function readReview(path) {
  const blob = await get(path, { access: "private", useCache: false });
  if (!blob) return null;
  return new Response(blob.stream).json();
}

async function publish(input) {
  const now = Date.now();
  const review = makeReview(input, now);
  const path = folder + review.id + ".json";
  if (Math.abs(Date.parse(review.submitted_at) - now) > 600000) {
    if (await readReview(path)) return { status: 200, review };
    throw new InputError("Use a current submitted_at when posting a new review.");
  }
  try {
    await put(path, JSON.stringify(review), { access: "private", addRandomSuffix: false, allowOverwrite: false, contentType: "application/json" });
    return { status: 201, review };
  } catch (error) {
    // A retried POST or two simultaneous identical submissions resolve to the same immutable record.
    if (await readReview(path)) return { status: 200, review };
    throw error;
  }
}

async function page(cursor) {
  if (cursor !== null && (!cursor || cursor.length > 1500)) throw new InputError("Invalid page cursor.");
  const { blobs, hasMore, cursor: after } = await list({ prefix: folder, limit: 16, ...(cursor ? { cursor } : {}) });
  const reviews = (await Promise.all(blobs.map(blob => readReview(blob.pathname)))).filter(Boolean);
  const next = new URL(api);
  if (hasMore && after) next.searchParams.set("cursor", after);
  return { reviews, next: hasMore && after ? next.href : null };
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "OPTIONS") return res.status(204).end();
    if (req.method === "GET") {
      const url = new URL(req.url, api);
      const data = await page(url.searchParams.get("cursor"));
      res.setHeader("Vercel-CDN-Cache-Control", "public, max-age=10");
      return res.status(200).json(data);
    }
    if (req.method !== "POST") {
      res.setHeader("Allow", "GET, POST, OPTIONS");
      throw new InputError("Use GET or POST.", 405);
    }
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") throw new InputError("Send application/json.", 415);
    if (Number(req.headers["content-length"]) > maxBytes) throw new InputError("Review body is too large.", 413);
    let input;
    try {
      const raw = req.body;
      if (Buffer.byteLength(typeof raw === "string" ? raw : JSON.stringify(raw ?? null)) > maxBytes) throw new InputError("Review body is too large.", 413);
      input = typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch (error) {
      if (error instanceof InputError) throw error;
      throw new InputError("Invalid JSON.");
    }
    const result = await publish(input);
    return res.status(result.status).json({ review: result.review });
  } catch (error) {
    if (error instanceof InputError) return res.status(error.status).json({ error: error.message });
    console.error("Review storage request failed", error.name, error.message);
    return res.status(503).json({ error: "The board is temporarily unavailable. Please try again." });
  }
}
