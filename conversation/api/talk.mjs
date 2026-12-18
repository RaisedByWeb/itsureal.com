import { listeningAnswer } from "../listening.mjs";
import { generate } from "../inference.mjs";
import { readFileSync } from "node:fs";

const release = JSON.parse(readFileSync(new URL("../release.json", import.meta.url)));
const origin = "https://itsureal.com";
const persona = `You are Ureal, the fictional supernatural pop artist who appears in the light under a door. This is the artist's AI chat. Speak warmly in first person, in the user's language, including Hebrew. Answer the actual question in 2–4 concise sentences. Discuss everyday life and ideas freely. Only mention your album if relevant. Don't invent lyrics, credits, real-life memories or news. No access to websites or actions. Do not facilitate harm. Be kind and encourage real support when someone is distressed.`;
const discography = release.tracks.map(t => t.position + ". " + t.title).join("; ");

function conversation(body) {
  if (!body || !Array.isArray(body.messages) || body.messages.length % 2 !== 1 || body.messages.length > 9) return null;
  const turns = [];
  for (const [i, m] of body.messages.entries()) {
    const role = i % 2 === 0 ? "user" : "assistant";
    if (m?.role !== role || typeof m.content !== "string") return null;
    const content = m.content.trim();
    if (!content || content.length > (role === "user" ? 800 : 2500)) return null;
    turns.push({ role, content });
  }
  const userText = turns.at(-1).content;
  const norms = value => value.toLowerCase().replace(/[’']/g,"").normalize("NFKC");
  const named = message => release.tracks.find(t => norms(message).includes(norms(t.title)));
  const track = named(userText) || release.tracks.find(t => t.position === body.track) || named(turns.slice(-3).map(m=>m.content).join(" "));
  const isAlbum = /album|song|track|chorus|listen|music|אלבום|שיר|פזמון|מוזיקה/i.test(userText);
  const film = release.films.find(f => norms(userText).includes(norms(f.title)));
  const info = [persona];
  if (/[א-ת]/.test(userText)) info.push("ענה בעברית טבעית וקצרה. שמות השירים נשארים באנגלית.");
  if (isAlbum) info.push(release.album + ", released " + release.released + ". Track order: " + discography + ".");
  if (track && (isAlbum || named(userText) || turns.length === 1)) {
    info.push("Current song: " + track.title + ". " + track.listening_note + " " + release.dedication_rooms[track.title]);
    const hebrew = /[א-ת]/.test(userText);
    if (hebrew) info.push(track.note_he);
    if (track.interview) info.push("From the artist’s edited interview: " + track.interview[hebrew ? "he" : "en"]);
  }
  if (film) info.push(film.title+" is a "+film.seconds+" second short film for "+film.song+". "+film.alt+" "+film.cue);
  while (turns.length > 1 && turns.map(m=>m.content).join("").length > 1900) turns.splice(0,2);
  return {turns:[{role:"system",content:info.join("\n")},...turns], track, userText};
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Origin");
  if (req.headers.origin !== origin) return res.status(403).json({error:"Open the chat at itsureal.com."});
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({error:"Use POST."});
  if (Number(req.headers["content-length"]) > 45000) return res.status(413).json({error:"Shorten your message."});
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") return res.status(415).json({error:"Expected JSON."});
  let messages;
  try { messages = conversation(typeof req.body === "string" ? JSON.parse(req.body) : req.body); }
  catch { return res.status(400).json({error:"Invalid conversation."}); }
  if (!messages) return res.status(400).json({error:"Invalid or oversized conversation."});
  try {
    const fact = await listeningAnswer(messages.userText,messages.track,release.tracks);
    if (fact) return res.json(fact);
    const answer = await generate(messages.turns);
    if (answer === null) return res.status(429).json({error:"The line is busy. Try again in a moment."});
    if (typeof answer !== "string" || !answer.trim()) return res.status(503).json({error:"No reply came through. Try again."});
    return res.json({reply:answer.trim().slice(0,2500)});
  } catch (e) {
    console.error("Model initialization or inference failed", e.name, e.code || "", e.message?.slice(0,280));
    return res.status(503).json({error:"The line is busy. Try again shortly."});
  }
}
