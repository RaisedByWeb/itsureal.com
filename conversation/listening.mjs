// Only URLs from the artist's recording catalog can reach the public archive.
export async function listeningAnswer(text, track, catalog) {
  const hebrew = /[א-ת]/.test(text);
  const closing = /which (?:song|track).{0,35}(?:clos|last|ends)|(?:last|final|closing) (?:track|song)|איזה שיר.{0,22}(?:סוגר|אחרון)|מהו? השיר (?:האחרון|שסוגר)/i.test(text);
  const time = /(?:^|[^\d])(\d{1,2}):([0-5]\d)(?:\.(\d{1,3}))?(?!\d)/.exec(text);
  if (closing && !time) {
    const last = catalog.at(-1);
    return {reply:hebrew ? "אני סוגר את האלבום עם " + last.title + ". " + last.note_he :
      "I close the album with “" + last.title + "”. " + last.listening_note, source:last.index};
  }
  if (!time && track?.interview && /(?:the story behind|the story of (?:this|the) song|הסיפור (?:שמאחורי|מאחורי|של השיר))/i.test(text)) {
    const story = track.interview;
    return {reply: hebrew ? story.he : story.en, source: hebrew ? story.page_he : story.page};
  }
  if (!time) return null;
  if (!track) return {reply:hebrew ? "באיזה שיר להקשיב לרגע הזה?" : "Which song should I look up at that time?"};
  const at = (Number(time[1])*60+Number(time[2]))*1000 + Number((time[3] || "").padEnd(3,"0"));
  if (at >= track.duration_ms) return {reply:hebrew ? "השיר מסתיים ב־" + track.duration + ". איזה רגע לפני כן מעניין אותך?" :
    "That’s beyond the end of “" + track.title + "” (" + track.duration + "). Which earlier moment would you like to hear about?", source:track.index};
  const start = Math.floor(at/5000)*5000;
  const source = new URL(String(start).padStart(6,"0") + ".json",track.index).href;
  const response = await fetch(source,{signal:AbortSignal.timeout(5500)});
  if (!response.ok) throw new Error("Listening data unavailable");
  const slice = await response.json();
  if (slice.start_ms !== start || !Array.isArray(slice.events) || !track.index.includes("/"+slice.recording_id+"/")) throw new Error("Listening archive mismatch");
  const active = slice.events.filter(event => event.start_ms<=at && at<event.end_ms);
  const beat = active.find(e=>e.kind==="beat" && Number.isFinite(e.local_bpm));
  const pitched = active.find(e=>e.kind==="pitch" && e.corroborated && typeof e.pitch==="string");
  const details=[];
  if (beat) details.push(hebrew ? "הדופק המוערך הוא כ־"+Math.round(beat.local_bpm)+" פעימות בדקה." : "The estimated pulse is about "+Math.round(beat.local_bpm)+" BPM.");
  if (pitched) details.push(hebrew ? "הניתוח מזהה רכיב אפשרי בגובה "+pitched.pitch+"." : "The analysis picks up a possible "+pitched.pitch+" pitch component.");
  const stamp=time[1]+":"+time[2];
  const note=track.artist_note;
  const artistReading=note && note.start_ms<=at && at<note.end_ms ? note[hebrew ? "he" : "en"] : "";
  const intro=hebrew ? "ב־"+stamp+" בתוך "+track.title+", אפשר לפתוח את חמש השניות סביב הרגע שבחרת." : "At "+stamp+" in “"+track.title+"”, here’s the five-second listening file for that moment.";
  return {reply:[artistReading,intro,...details].filter(Boolean).join(" "),source};
}
