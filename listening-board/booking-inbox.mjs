// Run in the artist's authenticated production environment. Output contains private contact details.
import { get, list } from "@vercel/blob";
const prefix = process.argv.includes("--specials") ? "dj-special-requests/" : "bookings/";
let cursor;
const entries = [];
do {
  const batch = await list({prefix, cursor});
  entries.push(...batch.blobs);
  cursor = batch.hasMore ? batch.cursor : undefined;
} while (cursor);
for (const {pathname} of entries.sort((a,b) => b.uploadedAt - a.uploadedAt)) {
  const blob = await get(pathname, {access:"private", useCache:false});
  if (blob?.statusCode === 200) console.log(JSON.stringify(await new Response(blob.stream).json()));
}
if (!entries.length) console.log("No enquiries in this inbox yet.");
