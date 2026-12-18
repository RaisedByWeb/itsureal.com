import { writeFile } from "node:fs/promises";
import { api } from "../listening-board/contract.mjs";

const reviews = new Map();
const visited = new Set();
let url = api;
while (url) {
  const page = new URL(url);
  if (page.origin + page.pathname !== api || visited.has(page.href)) throw new Error("Unexpected review pagination");
  visited.add(page.href);
  const response = await fetch(page, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error("Review feed returned " + response.status);
  const data = await response.json();
  if (!Array.isArray(data.reviews)) throw new Error("Invalid review feed");
  for (const {id, author, reviewer_type, recording_id, basis, at_ms, review, submitted_at} of data.reviews) {
    if (!/^[\w-]+$/.test(id)) throw new Error("Invalid review identifier");
    reviews.set(id, {id, author, reviewer_type, recording_id, basis, at_ms, review, submitted_at});
  }
  url = data.next;
}
await writeFile(new URL("./public-reviews.json", import.meta.url), JSON.stringify([...reviews.values()], null, 2) + "\n");
console.log("Refreshed", reviews.size, "published reviews.");
