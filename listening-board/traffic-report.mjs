import { list } from "@vercel/blob";
import { events } from "./traffic-config.mjs";

const [start, end = start, filter = ""] = process.argv.slice(2);
function day(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) throw Error("Pass start and end dates in YYYY-MM-DD UTC.");
  const date = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(+date) || !date.toISOString().startsWith(value)) throw Error("Invalid date.");
  return +date;
}
const first = day(start), last = day(end);
if (last < first) throw Error("End must be on or after start.");
const totals = new Map();
const routes = new Map();
function count(table, key, event, id) {
  if (!table.has(key)) table.set(key, Object.fromEntries(events.map(name => [name, new Set()])));
  table.get(key)[event].add(id);
}
for (let time = first; time <= last; time += 86400000) {
  const date = new Date(time).toISOString().slice(0, 10);
  let cursor;
  do {
    const page = await list({prefix: "site-traffic/" + date + "/", cursor});
    for (const item of page.blobs) {
      const [, , source, event, path, id] = item.pathname.split("/");
      if (!events.includes(event) || (filter ? source !== filter : source === "qa")) continue;
      count(totals, source, event, id);
      count(totals, "all", event, id);
      const route = path === "home" ? "/" : path === "other" ? "other" : "/" + path.replaceAll("~", "/") + "/";
      count(routes, route, event, id);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
}
for (const [label, table] of [["Acquisition source", totals], ["Page of activity", routes]]) {
  console.log(label);
  const rows = [...table.entries()].map(([name, row]) => [name, Object.fromEntries(events.map(e => [e, row[e].size]))]);
  console.table(Object.fromEntries(rows));
}
