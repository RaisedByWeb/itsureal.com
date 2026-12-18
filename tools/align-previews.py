"""Match the site's Apple Music previews to the artist's released album masters."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from urllib.request import urlopen

import av
import numpy as np
from scipy.signal import correlate

SITE = Path(__file__).resolve().parents[1]
RATE = 8000
ANCHORS = 7
WINDOW = 2 * RATE


def decode(source):
    with av.open(source) as media:
        stream = media.streams.audio[0]
        duration_ms = round(stream.duration * stream.time_base * 1000)
        resampler = av.AudioResampler(format="flt", layout="mono", rate=RATE)
        samples = []
        first_time = None
        for frame in media.decode(stream):
            for part in resampler.resample(frame):
                if first_time is None:
                    first_time = part.time
                samples.append(part.to_ndarray().ravel())
        samples.extend(part.to_ndarray().ravel() for part in resampler.resample(None))
    return np.concatenate(samples), round(first_time * RATE), duration_ms


def align(master, preview):
    reference, master_origin, master_ms = master
    excerpt, preview_origin, preview_ms = preview
    # Remove local DC and normalize both signals so gain and preview fades
    # have little effect on the match. Keep rival positions for ambiguity checks.
    def sums(values):
        cumulative = np.r_[0, np.cumsum(values, dtype=np.float64)]
        return cumulative[WINDOW:] - cumulative[:-WINDOW]

    energy = sums(reference ** 2) - sums(reference) ** 2 / WINDOW
    norm = np.sqrt(np.maximum(energy, 1e-12))
    offsets = []
    scores = []
    for start in np.linspace(RATE, len(excerpt) - WINDOW - RATE, ANCHORS, dtype=int):
        anchor = excerpt[start:start + WINDOW].astype(np.float64)
        anchor -= anchor.mean()
        correlation = correlate(reference, anchor, mode="valid", method="fft")
        correlation /= norm * max(np.linalg.norm(anchor), 1e-12)
        peak = int(correlation.argmax())
        score = float(correlation[peak])
        correlation[max(0, peak - RATE // 4):peak + RATE // 4 + 1] = -1
        if score < 0.80 or score - correlation.max() < 0.04:
            continue
        offsets.append(1000 * (peak + master_origin - start - preview_origin) / RATE)
        scores.append(score)
    if len(offsets) < 5 or np.ptp(offsets) > 30:
        raise ValueError(f"Ambiguous preview alignment: {offsets}")
    offset = round(float(np.median(offsets)) / 10) * 10
    if offset < 0 or offset + preview_ms > master_ms:
        raise ValueError("Preview extends beyond the master")
    return dict(master_start_ms=offset, duration_ms=preview_ms,
                matched_anchors=len(scores), min_correlation=round(min(scores), 3))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("master_archive", type=Path, help="Artist's album archive with album.json and masters/")
    args = parser.parse_args()
    inventory = json.loads((args.master_archive / "album.json").read_text())
    masters = {track["isrc"]: track for track in inventory["tracks"]}
    site = json.loads((SITE / "docs/album.json").read_text())
    previews = {room["recording_id"]: room["preview"] for room in site["rooms"]}
    matches = {}
    for track in site["tracks"]:
        rid = track["recording_id"]
        master = masters[track["isrc"]]
        path = args.master_archive / master["master"]
        with path.open("rb") as f:
            digest = hashlib.file_digest(f, "sha256").hexdigest()
        if digest != master["sha256"] or rid != f"apple-{master['apple_track_id']}":
            raise ValueError(f"Master identity mismatch for {rid}")
        with urlopen(previews[rid], timeout=30) as r:
            data = r.read()
        reference = decode(str(path))
        if reference[2] != track["duration_ms"]:
            raise ValueError(f"Master duration mismatch for {rid}")
        match = align(reference, decode(io.BytesIO(data)))
        matches[rid] = dict(preview_url=previews[rid], preview_sha256=hashlib.sha256(data).hexdigest(),
                            master_sha256=digest, **match)
        print(track["title"], match, flush=True)
    (SITE / "tools/preview-alignments.json").write_text(json.dumps(matches, indent=2) + "\n")


if __name__ == "__main__":
    main()
