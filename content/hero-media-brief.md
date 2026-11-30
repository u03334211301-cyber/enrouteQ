# Hero media: shots to produce

The homepage hero currently uses **illustrated placeholders** (generated, not photos).
Replace them with real footage of an enrouteQ site at the same paths in `public/media/`
(or change the paths in `content/hero.config.ts`). No code changes are needed.

All shots: our own site (Staffanstorp is the natural candidate), our own vehicles/branding
only, no third-party logos or identifiable people.

## Look (all shots)
- **Time:** blue hour / dusk, ~15–30 min after sunset. Sky from muted blue-grey at the top to a
  warm haze at the horizon; a thin bright horizon line is our brand motif, so keep the horizon
  clean and level.
- **Framing:** lots of empty sky. Horizon at ~60–65% of frame height; the top 45% must stay
  calm (the headline sits there in white, so no bright lights or busy detail up there).
- **Subject:** e-buses parked at chargers in the centre, one hero vehicle slightly better lit.
  Battery container cropped at the left edge, solar canopy cropped at the right edge.
- **Foreground:** wet asphalt (wet it down if needed) giving a soft mirror reflection.
- **Light:** site lighting on, charger status lights on, bus interiors softly lit.
- **Grade:** low contrast, slightly desaturated, warm horizon. No lens flares, no text.

## 1. Desktop poster — `hero-depot-dusk.jpg`
- Still, 16:9, **2560 × 1440** minimum (3840 × 2160 preferred). Export JPG ~q85, sRGB.
- Can be the first frame of the video so the fade from poster to video is seamless.
- Keep important content inside the centre 60% width: tablets crop the sides.

## 2. Mobile poster — `hero-depot-dusk-mobile.jpg`
- Still, 9:16 portrait, **1080 × 1920** minimum.
- Re-framed, not just cropped: hero bus centred, horizon at ~62% height, headline space above,
  calm dark asphalt in the bottom 20% (the full-width CTA sits there).

## 3. Background loop — `hero-depot-dusk.mp4`
- **10 s seamless loop** (8–12 s OK), 16:9, 1920 × 1080, 25/30 fps.
- Camera: very slow push-in or lateral drift (gimbal/slider/drone at low height). Nothing
  sudden; at most a light breeze, a ripple in the reflection, a status light blinking.
- Encode H.264 (High), no audio track, `-movflags +faststart`, target **≤ 3 MB** (≈ 2–2.5 Mbps).
- Optional: a 2560 × 1440 version (≤ 6 MB) as `media.video.srcLarge`; it is only loaded on
  wide screens over fast connections.
- The video is not loaded on phones, with Save-Data, or with reduced motion: the poster shows.

Example encode:

```bash
ffmpeg -i master.mov -t 10 -vf "scale=1920:-2,fps=30" -c:v libx264 -profile:v high -crf 26 -preset slow -pix_fmt yuv420p -an -movflags +faststart hero-depot-dusk.mp4
```

## Also needed
- Official **white wordmark** SVG → `public/brand/enrouteq-logo-white.svg` (current file is a placeholder).
