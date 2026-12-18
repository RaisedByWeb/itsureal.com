import { readFileSync } from "node:fs";
const energy = JSON.parse(readFileSync(new URL("./recording-energy.json", import.meta.url)));

export function recordSleeve(room, prefix, escape) {
  return `<div class="record-deck" hidden>
    <div class="record-stage" data-sleeve>
      <div class="record-object">
        <div class="vinyl" aria-hidden="true"><i></i></div>
        <div class="record-jacket">
          <img class="jacket-photo" src="${prefix}assets/${room.slug}.webp" alt="" loading="lazy" draggable="false">
          <img class="jacket-mark" src="${prefix}assets/motion/chrome-wordmark.webp" alt="Ureal" loading="lazy" draggable="false">
          <div class="jacket-caption"><span class="jacket-number">Track ${String(room.album_track).padStart(2,"0")} / 09</span><strong>${escape(room.title)}</strong></div>
        </div>
      </div>
    </div>
    <div class="deck-controls">
      <div class="deck-directions"><button type="button" data-step="-1" aria-label="Previous song">←</button><button type="button" data-step="1" aria-label="Next song">→</button><span>Drag the sleeve</span></div>
      <a class="deck-open" href="${prefix}r/${room.slug}/" aria-label="Open ${escape(room.title)}">Open song ↗</a>
    </div><span class="sr-only" data-selection aria-live="polite"></span>
  </div>`;
}

export function recordingRibbon(track) {
  const bins = energy.recordings[track.recording_id];
  if (!bins) return "";
  const bars = bins.map((db, i) => {
    const height = Math.max(1, Math.min(24, Math.round(24 * 10 ** ((db + 10) / 20))));
    return `M${i+.5} ${25-height}v${height*2}`;
  }).join("");
  const start = Math.floor(track.analysis.example_ms/1000);
  const end = Math.floor((track.duration_ms-1)/1000);
  return `<div class="recording-ribbon" hidden data-track="${track.position}">
    <label for="song-cursor">Explore the recording <output data-cursor-time for="song-cursor" aria-hidden="true"></output></label>
    <div class="ribbon-track">
      <svg viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path id="rms-shape" d="${bars}"/><use href="#rms-shape"/></svg>
      <i aria-hidden="true"></i><input id="song-cursor" type="range" min="0" max="${end}" value="${start}" aria-label="Position in the recording">
    </div></div>`;
}
