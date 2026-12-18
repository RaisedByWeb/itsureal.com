# Ureal · It's Ureal

[Enter Ureal’s official site](https://itsureal.com/) or [listen to Scared of the Dark](https://itsureal.com/album/). Choose a dedication room to send one song to someone.

For a recording ID, a listening link or a dedication URL, use the [artist and agent guide](https://itsureal.com/guide/) and [public catalog](https://itsureal.com/album.json). Musicians, editors, designers and translators can [join the album campaign](https://github.com/RaisedByWeb/ureal-scared-of-the-dark/issues/1).

GitHub Pages serves `docs/` from `main`. Edit the catalog and run `node tools/build-lights.mjs` to regenerate the pages, site map and agent index. To regenerate dedication cards after editing a room or share URL, run `python3 tools/render-light-cards.py` with Playwright, Chrome and OpenCV available. The renderer checks that every exported QR code opens its room.
