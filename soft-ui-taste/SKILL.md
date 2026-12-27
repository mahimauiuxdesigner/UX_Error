---
name: soft-ui
description: Mahima's soft UI look, measured from her order-tracker reel (22 Dec 2026). A full-screen app UI on raised and sunken surfaces of one colour, thin light numerals, one tomato accent that glows only where something is live, and a liquid blob. Dark and light pair, type scale, surface recipes, components, motion, banned list and a pre-flight check. Use for "soft UI", "neumorphic", "make it softer", screen-only reels and any app dashboard that should feel calm and tactile.
---

# Soft UI

The screen is the post. No headline, no explanation text, no slide layout: the app UI fills the
frame at phone scale, and every element is big enough to read on a scrolling thumb.

Reference build: `example/order-tracker.html` (1080 x 1920, dark and light via `?t=dark|light`).
Stills: `example/dark.jpg`, `example/light.jpg`.

## Palette pair

Surfaces and background are the same colour. Depth comes only from light and shadow.

| Token | Dark | Light | Role |
|---|---|---|---|
| `--bg`, `--surf` | `#1B1D20` / `#1E2023` | `#E3E5E9` | page and every card |
| `--hi` | `rgba(255,255,255,.045)` | `rgba(255,255,255,.95)` | top-left light |
| `--lo` | `rgba(0,0,0,.6)` | `rgba(36,40,50,.18)` | bottom-right shadow |
| `--ink` | `#F1F2F4` | `#16181B` | numbers and titles |
| `--muted` | `#7D818A` | `#6B6F79` | labels and icons |
| `--accent` | `#FF6B3D` | `#E4572E` | the one live colour |
| `--acc2` | `#FFB25B` | `#F59A3C` | blob gradient only |
| `--glowc` | `rgba(255,107,61,.45)` | `rgba(228,87,46,.35)` | glow under accent |
| `--track` | `#15171A` | `#D2D5DB` | empty dial and slider track |

Dark is a cool charcoal that leans blue, never warm black. Light is a cool grey, never cream.

## Type

Softness comes from weight, not from colour. Big numbers are thin; nothing on screen is bold.

| Use | Face | Weight | Size at 1080 wide |
|---|---|---|---|
| Hero readout (countdown) | Red Hat Display | 300 | 210px, tracking -.04em, unit at 54px 400 muted |
| Dial and tile numbers | Red Hat Display | 300 | 76 to 100px, tracking -.02 to -.03em |
| Status and names | Red Hat Display | 400 to 500 | 40 to 52px |
| Button text | Red Hat Text | 500 | 40px |
| Labels | Red Hat Text | 400 | 25 to 28px, muted, sentence case |

Numbers use `font-variant-numeric: tabular-nums` so countdowns don't jitter.

## Surfaces

```css
/* raised */
.c  { background: var(--surf); border-radius: 64px;
      box-shadow: -14px -14px 30px var(--hi), 16px 16px 36px var(--lo); }
/* sunken: buttons at rest, chips, tracks, the blob well */
.in { background: var(--surf);
      box-shadow: inset -8px -8px 18px var(--hi), inset 10px 10px 22px var(--lo); }
```

Radius scale: cards 64, small tiles 56, pills 75 (half their height), round buttons 50%.
Gutter 50px from the frame edge, 40px between cards.

## Accent and glow

One accent colour, and it marks only what is live: the progress arc and its knob, the main button,
a toggle that is on, a status dot. Each of those glows; nothing else does.

```css
box-shadow: 0 0 60px var(--glowc), inset 0 3px 0 rgba(255,255,255,.3);   /* pill button */
```
SVG arcs glow with `feGaussianBlur stdDeviation 8` merged under the source.

## Components

- **Hero readout:** the one bold element on the screen. A thin number and a small muted unit.
- **Status card:** muted label, status in 400 weight, a sunken chip for the source, two sunken round buttons.
- **Dial:** a raised disc, a 14px track, a glowing accent arc with a round cap, a 16px glowing knob at the end, four faint tick marks, the number in the centre.
- **Liquid blob:** four circles orbiting at different speeds inside a goo filter
  (`feGaussianBlur 12`, then alpha matrix `0 0 0 24 -10`), filled with an `--acc2` to `--accent` gradient, sitting in a sunken well.
- **Pill button:** accent fill, a small dot before the text, a round raised button beside it.
- **Tiles:** a label, a thin number, a small detail line or a sunken track or toggle.
- **Toggle:** a sunken track that fills with the accent and glows when on; the knob is a raised disc.
- **Icons:** 40px, stroke 1.6, muted.

## Motion

One continuous motion, plus two or three state changes spaced out.
- Continuous: the countdown, the dial arc and the blob, all driven by the same progress.
- State changes: about 3 s, 4.5 s and 6 s into a 12 s loop (status text swaps, a toggle flips,
  the button confirms with a small press and a glow flare).
- The button glow breathes slowly (scale 1 to 1.12) until it is pressed.
- No fade-ins and no staggered entrances. The screen is complete from frame one.

## Composition for a reel

- Keep text and controls out of Instagram's overlays: top 130px, the bottom block from y 1560,
  and the right column (x 960 and up, y 1060 to 1760).
- Fill the frame like a phone screen: header at y 150, cards down to about y 1650.
- 12 seconds, silent export; she adds a trending sound in the app.

## Banned

- Bold numbers, or bold anywhere except a 500 button label
- Thick strokes (dial over 14px, icons over 1.6)
- More than one accent colour, or glow on anything that isn't live
- Cream or warm-black backgrounds, purple gradients, mint copied from a reference
- All-caps labels, `A · B · C` meta strings, `→` on buttons, `01 / 02` markers
- Headline or explanation text over the UI
- Copying a reference's layout, content or colours: take the technique, make the content her own

## Pre-flight

1. Dark and light both render, from the same tokens.
2. Exactly one hero element; everything else is quieter.
3. All numbers are thin and tabular; no bold text.
4. The accent appears only on live elements, and each one glows.
5. Nothing important sits under the Instagram overlays.
6. Real content: real-sounding names, prices that add up.

## Render

`node render.cjs dark 30` and `node render.cjs light 30` (puppeteer, 1080 x 1920 JPEG frames), then
`ffmpeg -framerate 30 -i frames/<theme>/%05d.jpg -f lavfi -i anullsrc=r=48000:cl=stereo -c:v libx264 -crf 17 -pix_fmt yuv420p -shortest -movflags +faststart out.mp4`.
