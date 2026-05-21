#!/usr/bin/env python3
"""Generate themed stock images via pollinations.ai and save to assets/."""
import urllib.parse
import urllib.request
from pathlib import Path

OUT = Path("/Users/vladimirfrolov/tg-trends/assets")
OUT.mkdir(parents=True, exist_ok=True)


def gen(prompt: str, w: int, h: int, seed: int) -> str:
    q = urllib.parse.quote(prompt)
    return (
        f"https://image.pollinations.ai/prompt/{q}"
        f"?width={w}&height={h}&seed={seed}&nologo=true&model=flux"
    )


def fetch(url: str, dest: Path):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
        f.write(r.read())
    print(f"  {dest.name}  {dest.stat().st_size // 1024} KB")


HERO = gen(
    "cyberpunk woman from behind in a neon-lit rainy night city, "
    "violet purple neon, magenta signs, cinematic, ultra detailed, 8k",
    800, 640, 7,
)

EXAMPLES = [
    gen("cyberpunk man portrait, neon bokeh background, dramatic side light", 360, 340, 11),
    gen("cyberpunk hooded figure with glowing purple visor, neon city blur",   360, 340, 12),
    gen("cyberpunk young woman portrait, neon pink and blue rim light, rain",  360, 340, 13),
    gen("cyberpunk girl with glowing red logo on jacket, dark alley",          360, 340, 14),
    gen("cyberpunk woman side profile, ponytail, neon city skyline behind",    360, 340, 15),
    gen("cyberpunk hooded figure with glowing purple mask, neon night city",   360, 340, 16),
]

CARDS = {
    "hero_movie": gen(
        "cinematic portrait of a rugged man in leather jacket, "
        "warm golden hour light, blurred city background, film still",
        600, 480, 21,
    ),
    "anime": gen(
        "anime style portrait of a young woman with flowing hair, "
        "sunset on the ocean behind, warm light, semi realistic",
        600, 480, 22,
    ),
    "cyberpunk_city": gen(
        "cyberpunk woman portrait, glowing magenta eyes, purple neon city, rain, "
        "ultra detailed, cinematic",
        600, 480, 23,
    ),
    "cat_space": gen(
        "cute fluffy cat wearing an astronaut helmet, deep space and stars background, "
        "soft blue light, hyper detailed",
        600, 480, 24,
    ),
    "gothic": gen(
        "gothic portrait of a young woman with long dark hair and pale skin, "
        "moody castle and stormy sky behind, candlelight, dramatic",
        600, 480, 25,
    ),
    "future": gen(
        "futuristic sci-fi astronaut with cracked helmet glowing orange neon, "
        "blurred cyberpunk city background, cinematic",
        600, 480, 26,
    ),
}

AVATAR = gen(
    "portrait of a young man with sunglasses and stubble, neutral background, "
    "studio light, square crop",
    256, 256, 31,
)


def main():
    print("hero:")
    fetch(HERO, OUT / "hero_cyberpunk.png")
    print("examples:")
    for i, url in enumerate(EXAMPLES, 1):
        fetch(url, OUT / f"example_{i}.png")
    print("cards:")
    for name, url in CARDS.items():
        fetch(url, OUT / f"card_{name}.png")
    print("avatar:")
    fetch(AVATAR, OUT / "avatar.png")


if __name__ == "__main__":
    main()
