"""Render and verify Ureal's social cards with OpenCV and Playwright (Chrome)."""
import argparse
import base64
import json
from html import escape
from pathlib import Path

import cv2
from playwright.sync_api import sync_playwright


CARD_STYLES = """
* { box-sizing: border-box; }
body { margin: 0; background: #0e100f; color: #faf2e4; font-family: Georgia, serif; }
main { height: 100vh; padding: 54px 64px; display: flex; flex-direction: column;
       justify-content: space-between; isolation: isolate; }
.scene, .shade { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -2; }
.scene { object-fit: cover; object-position: 60% 60%; }
.shade { z-index: -1; background: linear-gradient(90deg,#090b0cea,#0b0c0c7a 48%,transparent 78%),
         linear-gradient(0deg,#070909a8,transparent 45%); }
header { font-size: 47px; letter-spacing: -.085em; }
b { font-weight: normal; color: #ffca85; }
h1 { font: normal 92px/.96 Georgia; margin: 22px 0; max-width: 760px; letter-spacing: -.063em; }
p { font: normal 31px/1.24 Georgia; margin: 0; }
small { font: 600 18px Arial; color: #ffd299; letter-spacing: .11em; text-transform: uppercase; }
footer { margin-top: 24px; font: normal 18px Arial; color: #ded5c5; }
.story main { padding: 128px 82px; }
.story .scene { object-position: 69% 60%; }
.story .shade { background: linear-gradient(0deg,#0e1111fa 4%,#121310cb 31%,transparent 66%,#08080852); }
.story header { font-size: 72px; }
.story h1 { font-size: 134px; max-width: 900px; }
.story p { font-size: 51px; }
.story small { font-size: 26px; }
.story footer { margin-top: 34px; font-size: 29px; display: flex; align-items: center; gap: 32px; }
.qr { width: 205px; height: 205px; image-rendering: pixelated; }
.destination { line-height: 1.6; }
"""


def data_url(mime, payload):
    return 'data:' + mime + ';base64,' + base64.b64encode(payload).decode('ascii')


def qr_image(url):
    matrix = cv2.QRCodeEncoder_create().encode(url)
    matrix = cv2.copyMakeBorder(matrix, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=255)
    ok, png = cv2.imencode('.png', matrix)
    if not ok:
        raise ValueError('Cannot encode QR image')
    return data_url('image/png', png.tobytes())


def render(page, assets, track, story):
    slug = track['slug']
    title = escape(track['title'])
    dedication = escape(track['dedication'])
    album_line = f"Scared of the Dark · Track {track['album_track']:02d} of 09"
    footer = album_line
    if story:
        qr = qr_image(track['share_url'])
        footer = f'<img class="qr" src="{qr}" alt=""><div class="destination">Scan to hear {title}<br>itsureal.com · Track {track["album_track"]:02d}</div>'
    background = data_url('image/webp', (assets / (slug + '.webp')).read_bytes())
    page.set_viewport_size({'width': 1080, 'height': 1920} if story else {'width': 1200, 'height': 630})
    page.set_content(f"""<!doctype html><meta charset="utf-8"><style>{CARD_STYLES}</style>
        <body class="{'story' if story else ''}"><main><img class="scene" src="{background}" alt="">
        <div class="shade"></div><header>Ureal<b>.</b></header><section><small>I left a light on for you</small>
        <h1>{title}<b>.</b></h1><p>{dedication}</p><footer>{footer}</footer></section></main>""")
    page.evaluate('Promise.all(Array.from(document.images, img => img.decode()))')
    if story:
        dest = assets / (slug + '-story.png')
        page.screenshot(path=dest)
        image = cv2.imread(str(dest), cv2.IMREAD_GRAYSCALE)
        box = page.locator('.qr').bounding_box()
        x, y = int(box['x']) - 3, int(box['y']) - 3
        size = int(box['width']) + 6
        decoded, _, _ = cv2.QRCodeDetector().detectAndDecode(image[y:y+size, x:x+size])
        if decoded != track['share_url']:
            raise ValueError('Rendered card does not scan to ' + track['share_url'])
    else:
        page.screenshot(path=assets / (slug + '-open.jpg'), type='jpeg', quality=86)


def main():
    project = Path(__file__).resolve().parents[1]
    default = project / 'docs'
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, default=default, nargs='?')
    root = parser.parse_args().output
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        page = browser.new_page()
        for track in json.loads((root / 'album.json').read_text())['rooms']:
            render(page, root / 'assets', track, False)
            render(page, root / 'assets', track, True)
            print('Verified story QR for', track['title'])
        browser.close()


if __name__ == '__main__':
    main()
