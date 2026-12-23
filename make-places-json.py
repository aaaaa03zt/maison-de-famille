#!/usr/bin/env python3
"""places.html（館内案内図）から places.json を生成する。
places.html を変更したら、これを実行して places.json も更新すること。
使い方: python3 make-places-json.py
"""
import html
import json
import re

src = open("places.html", encoding="utf-8").read()
places = []
for m in re.finditer(
    r'<h3[^>]*>([^<]+)</h3><img class="wide" src="([^"]+)"[^>]*>'
    r'<p class="room-prompt">([^<]+)<button',
    src,
):
    places.append(
        {
            "name": html.unescape(m.group(1)).strip(),
            "image": "https://musee-de-famille.web.app/" + m.group(2),
            "backgroundPrompt": html.unescape(m.group(3)).strip(),
        }
    )
assert places, "places.html から場所を抽出できませんでした"
out = {
    "title": "Musée de Famille 館内案内図",
    "note": "各場所の背景プロンプトです。※イメージ画像は image のURL。",
    "places": places,
}
with open("places.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)
    f.write("\n")
print(f"places.json: {len(places)} places")
