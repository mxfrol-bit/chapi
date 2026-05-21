#!/usr/bin/env python3
"""Slice mockups into individual asset files for the Telegram mini-app."""
from PIL import Image
from pathlib import Path

SRC = Path("/Users/vladimirfrolov/tg-trends/src")
OUT = Path("/Users/vladimirfrolov/tg-trends/assets")
OUT.mkdir(parents=True, exist_ok=True)


def crop(img, box, name):
    """box = (left, top, right, bottom). Saves as PNG."""
    img.crop(box).save(OUT / f"{name}.png", optimize=True)


def main():
    m1 = Image.open(SRC / "mockup_1.webp").convert("RGB")
    m2 = Image.open(SRC / "mockup_2.webp").convert("RGB")
    print("m1:", m1.size, "m2:", m2.size)

    # ── mockup_1 (detail page) — 592x1280 ──
    # Hero (cyberpunk woman). Crop inside rounded corners so PNG is rect.
    crop(m1, (20, 100, 572, 525), "hero_cyberpunk")

    # Examples grid 3x2 (~180x165 each, ~10px gap)
    rows = [(755, 920), (940, 1107)]
    cols = [(20, 195), (208, 385), (398, 572)]
    idx = 1
    for r0, r1 in rows:
        for c0, c1 in cols:
            crop(m1, (c0, r0, c1, r1), f"example_{idx}")
            idx += 1

    # ── mockup_2 (listing) — 591x1280 ──
    # Avatar (top right circle, no dark bg below)
    crop(m2, (502, 76, 572, 146), "avatar")

    # Card cover photos only — stop above the title overlay
    titles = ["hero_movie", "anime", "cyberpunk_city", "cat_space", "gothic", "future"]
    img_rows = [(325, 525), (648, 848), (950, 1158)]
    img_cols = [(28, 286), (304, 562)]
    i = 0
    for r0, r1 in img_rows:
        for c0, c1 in img_cols:
            crop(m2, (c0, r0, c1, r1), f"card_{titles[i]}")
            i += 1


if __name__ == "__main__":
    main()
