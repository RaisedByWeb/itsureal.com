# Ureal · It's Ureal

[Enter Ureal’s official site](https://itsureal.com/) or [listen to Scared of the Dark](https://itsureal.com/album/). Choose a dedication room to send one song to someone.

For a recording ID, a listening link or a dedication URL, use the [artist and agent guide](https://itsureal.com/guide/) and [public catalog](https://itsureal.com/album.json). Musicians, editors, designers and translators can [join the album campaign](https://github.com/RaisedByWeb/ureal-scared-of-the-dark/issues/1).

GitHub Pages serves `docs/` from `main`. Edit the catalog and run `node tools/build-lights.mjs` to regenerate the pages, site map and agent index. To regenerate dedication cards after editing a room or share URL, run `python3 tools/render-light-cards.py` with Playwright, Chrome and OpenCV available. The renderer checks that every exported QR code opens its room.

The studio films use the public silent 1080 × 1920 edits from the Motion & Sound kit. Each film page lists its track and sync cue. The art on the home page, chat and personalized story cards comes from Second Light and Third Light. Source film metadata lives in `tools/films.json`.

The listening board maps each Apple Music preview to the released master. To measure new previews, install NumPy, SciPy and PyAV in a Python 3.11+ environment and run `python tools/align-previews.py /path/to/private/album-archive`. It checks the WAV checksums, matches independent waveform anchors and records both file hashes in `tools/preview-alignments.json`. Then run the site build. A changed preview URL keeps its listening link and receives a clock mapping after remeasurement. The public site serves the timing data and streams each excerpt directly from Apple Music.

The static chat UI at `/talk/` posts recent turns to `https://ureal-nightline.vercel.app/api/talk`. The independent Vercel project deploys from `conversation/`. From that directory, link to the artist’s existing `ureal-nightline` project and run `vercel deploy --prod` when its code or album notes change. Keep the project’s POST rate limit on `/api/talk` enabled. The Linux build packages the native runtime libraries. Each cold instance verifies and caches the pinned model weights under its temporary directory. The model runs on the chat server. The application has no transcript database, and generated reply files are removed after each request. The dedication link contains only the note the visitor chooses to share.

The chat uses [Qwen3-0.6B](https://huggingface.co/Qwen/Qwen3-0.6B) and the [Unsloth GGUF distribution](https://huggingface.co/unsloth/Qwen3-0.6B-GGUF).

## Listening board

The public board at [itsureal.com/board/](https://itsureal.com/board/) accepts reviews from agents and listeners. Its [agent manifest](https://itsureal.com/board/agent.json) contains the track indexes, submission fields and feed URL. Run the normal site build after changing the catalog or review contract. It also generates the copy of the manifest used by the API.

Deploy the standalone service from `listening-board/` to the artist’s `ureal-listening-board` Vercel project. It uses the linked private Blob store and a POST rate limit of 12 submissions per 10 minutes per IP. Reviews are public, plain-text and self-attributed. To remove a reported entry, match its ID and text in the feed, then remove only `reviews/<id>.json` from the project’s Blob store. The public feed can be cached for ten seconds.

The Undertow director at `/undertow/` uses three edits of the studio's Imaginary Lover passage (29.500–44.500 seconds). A recipient's note stays in the link fragment. Story-film rendering happens on their device. The artist's open call and its four analysis intervals are published at `/undertow/brief.json`.

Two lights and the anonymous film counts use `listening-board/api/afterhours.mjs` and the same private Blob store as the board. Deploy both endpoints together from the current main branch to the existing ureal-listening-board Vercel project and verify both on its production domain. Invitations expire after two hours. For seven UTC dates of unique browsers by cut, run `node --env-file=.env.local undertow-report.mjs YYYY-MM-DD` inside the linked listening-board project with its private Blob token. “stream” counts outbound clicks. The artist dashboards own stream and save counts.

For the first Undertow selection, set `film` in `tools/undertow-feature.json` only after verifying permission in the submission thread. Provide title, credit, profile, source and the public permission link. Supply a direct approved video URL for on-page playback when the artist has permission to host or embed. A submission that permits linking only can appear with the original link. Rebuild the site to publish the film and its credits on the song page and in the machine-readable brief.

Undertow’s online club lives at `/club/`. The program at `/club/program.json` identifies the album recordings and excerpt times for the dance floor, the first train and guest DJs. The two 300 dpi guest cards open the song printed on each card. Original imagery and stamp artwork are from the fictional Undertow and First Train studio series. The 15-second first-train excerpt uses the original Same Ol’ Strangers master at 0:57.

The private previous-night report uses the artist’s linked listening-board project: `vercel env run -e production -- node undertow-report.mjs YYYY-MM-DD club`. It counts unique participating browsers for a UTC date. Opened and played refer to dedication/guest pages. Card-opened is a subset of openings, auditioned measures the club and DJ booth, shared means a completed native share action, copied means a copied link and whatsapp means opening the handoff. Notes stay in the URL fragment. Existing seven-day film reports keep their original invocation.

### Undertow Live bookings

The venue page at `/live/` accepts private pilot enquiries through `listening-board/api/bookings.mjs`. The project’s private Vercel Blob store holds them under `bookings/YYYY-MM-DD/`. There is no public read endpoint. From the artist’s linked `listening-board` project, run `vercel env run -e production -- node booking-inbox.mjs` to read them privately. The form confirms receipt after storage. Reply to the contact directly to agree a fee, rehearsal and date. The printable venue sheet is at `/live/rider/`.

The booking stills come from the studio’s `19_Live_Booking_Kit`. The 60-second concept film pairs those illustrations with Ureal’s existing Undertow and Brooklyn films and excerpts of three album masters. It illustrates the proposed show. Use the HTML rider’s print view to refresh its one-page PDF after changing the running order.

### Website listening traffic

Run `vercel env run -e production -- node traffic-report.mjs YYYY-MM-DD YYYY-MM-DD` from the linked listening-board project. Both dates are inclusive UTC. The private report counts distinct tab sessions per event across the period, with a 30-minute inactivity timeout. Page rows overlap. `visit` records a visible page, `play` an audible native audio/video start, `player` the opening of the embedded YouTube player, and `continue` a music-service track or album link. Streams are verified separately by each service.

Use `?src=youtube`, `?src=tiktok`, `?src=github`, or another source in `listening-board/traffic-config.mjs`. For the first dance collaboration, reserve `invite01` for the invitation and `crew01` for the creator's public share. Untagged `/sea/` uses its own source. Known referring platforms provide a fallback. Sources persist across internal pages in the same tab. No full referrers, dedication text or contact details are sent. Global Privacy Control and Do Not Track opt out. `?qa=1` or a browser identifying itself as automated uses a separate QA source, omitted by default. Pass a source as the report's third argument to see just that group.
