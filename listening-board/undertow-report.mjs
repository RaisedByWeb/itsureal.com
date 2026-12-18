import { list } from "@vercel/blob";
import { clubCounts, filmCounts } from "./afterhours-counts.mjs";

// Use the private Blob credentials of the artist's listening-board project.
const start = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(start || "") || !Number.isFinite(Date.parse(start))) throw Error("Pass the first UTC date (YYYY-MM-DD).");
const club = process.argv[3] === "club";
if (process.argv[3] && !club) throw Error("Use club for the nightly guest-pass report.");
const {folder,entries: cuts,events} = club ? clubCounts : filmCounts;
const counts = Object.fromEntries(cuts.map(cut=>[cut,Object.fromEntries(events.map(event=>[event,new Set()]))]));
const union = Object.fromEntries(events.map(event=>[event,new Set()]));
for (let day=0;day<(club ? 1 : 7);day++) {
  const date = new Date(Date.parse(start)+day*86400000).toISOString().slice(0,10);
  let cursor;
  do {
    const page = await list({prefix:folder+"/"+date+"/",cursor});
    for (const item of page.blobs) {
      const [, ,cut,event,id] = item.pathname.split("/");
      if (!counts[cut]?.[event]) continue;
      counts[cut][event].add(id); union[event].add(id);
    }
    cursor=page.hasMore ? page.cursor : undefined;
  } while(cursor);
}
console.table(Object.fromEntries([...Object.entries(counts),[club ? "all records" : "all cuts",union]].map(([cut,row])=>[cut,Object.fromEntries(events.map(e=>[e,row[e].size]))])));
