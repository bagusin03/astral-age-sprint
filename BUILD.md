# How the video was made

Everything is code-rendered — no generative video/image model, no stock,
no sample packs.

## Visuals — Remotion (`src/AstralAge.tsx`)

React + Remotion composition `AstralAge`: 1080×1920, 30 fps, 1800 frames
(60 s), 8 shots of 7.5 s each:

1. Opening — Lyra on a cliff under a ringed chrome planet, title ASTRAL AGE
2. The Bridge of Glass Stars — crystal bridge, glowing sigil underfoot
3. Close-up — Lyra's hooded face, glowing cyan eyes, sigil halo
4. The Temple of Rings — chrome columns and floating rings, the sigil wakes
5. The Gate Opens — a swirling portal of concentric rings
6. The Levitation — Lyra rises among floating crystals, magic burst
7. The Map in the Sky — a constellation sigil drawn in light
8. Return — Lyra back on the cliff at dawn, "Episode One · To be continued"

Nebulae, stars, planets, crystals, sigils and Lyra herself are all drawn
in code (CSS gradients, SVG paths, deterministic seeded starfield).
The still-sampling times `(i+0.5)*60/8` fall in the middle of each shot,
so every still shows a shot that actually plays.

Render (in the Remotion trial project, Playwright headless shell):

```bash
npx remotion render AstralAge out/astral-age-v2.mp4 \
  --browser-executable=$HOME/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell \
  --is-production=false
```

## Sound — original synth (`src/make_audio.py`)

`pad.wav` is synthesised from scratch with Python's standard library
only: four chord pads (Am9 – Fmaj7 – Cmaj7 – G6, 15 s each, crossfaded)
from detuned sine partials, plus a quiet pentatonic bell arpeggio.
Run `python3 make_audio.py` in `src/` to regenerate it (60 s, stereo,
44.1 kHz). No samples, no existing music.

## Stills sheet — exact commands from the competition rules

```bash
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4)
for i in 0 1 2 3 4 5 6 7; do
  T=$(awk -v i=$i -v d="$D" 'BEGIN { printf "%.3f", (i + 0.5) * d / 8 }')
  ffmpeg -v error -y -ss "$T" -i video.mp4 -frames:v 1 \
    -vf "scale=248:441:force_original_aspect_ratio=decrease,pad=248:441:(ow-iw)/2:(oh-ih)/2:black" still-$i.png
done
ffmpeg -v error -y -i still-%d.png -vf "tile=4x2:padding=4:color=black" -frames:v 1 -q:v 3 keyframes.jpg
```

`keyframes.jpg` is 1004×886 and under 1 MiB. The `still-*.png` files are
build intermediates and are not committed.

## Revisions in this session

- **v1:** first full render. Mock-judge review: strong mood and 8 distinct
  shots, but shot 3 (giant hood close-up) rendered as a flat purple block
  — a hand-built SVG transform that did not draw the face — and the shot 4
  rings read as small white bubbles, the shot 7 constellation was too faint.
- **v2:** shot 3 rebuilt from the same `Traveller` component scaled up
  (reliable); shot 4 rings rebuilt as large staggered perspective ellipses;
  shot 7 constellation thickened with larger gold nodes; shot 1 planet
  moved down so the subtitle clears it.
- **v3:** final polish after viewing the v2 sheet: opening traveller
  enlarged (scale 1.15 → 1.3) for a stronger first still, portal-shot
  traveller enlarged (0.95 → 1.15) so Lyra reads clearly against the
  portal. No other changes; v3 is the submitted cut.
