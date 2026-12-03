# enrouteQ: Virtual City hero

The homepage hero is an interactive 3D energy district. Every place in the city is one of
our services. Click a place and the camera flies in, the place comes alive and a panel
explains it.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Stack: Next.js 16 (App Router) · TypeScript · Tailwind 4 · three.js via
@react-three/fiber + drei · @react-three/postprocessing (ambient occlusion, vignette) · Framer Motion.
All geometry is built in code: there are no model files to download (the 3D code is about
300 KB gzipped).

---

## 1. Editing content (no 3D code needed)

| What | File |
| --- | --- |
| Hero eyebrow, H1, highlighted phrase, sub, CTAs, hint, tour timing, eQ modules (live / coming), links | `content/site.ts` |
| Every place: name, eyebrow, title, highlight, description, 3 bullets, stats, CTA | `content/zones.ts` |
| **All numbers** (shown as `[X]` until approved) | `content/numbers.ts` |

Rules:

- `highlight` must be an exact substring of the headline or title. It is shown in Amber
  Use one highlighted phrase per headline at most.
- `bullets` must have exactly three items. `stats` takes one or two.
- The tour and "Next place" order is `zoneOrder` at the bottom of `content/zones.ts`.
- `extra: "gridLimit"` adds the GRID LIMIT chart (Grid connection) and
  `extra: "modules"` adds the eQ module chips (eQ control centre).
- Mark eQ modules `live` or `coming` in `content/site.ts`. Live chips are lit and get a
  cyan live dot; coming ones are dimmed and marked "soon".

Every zone's copy is real HTML in the place panels (and in the no-WebGL fallback). The
earlier "One connected energy district" card grid under the hero was removed on request.

## 2. Tuning camera shots

Each place in `content/zones.ts` has:

- `cameraPosition`: where the camera sits for the close-up (world units).
- `cameraTarget`: the point it looks at.

Tips: keep the camera about 12–18 units from the target and 5–9 units up. The panel
covers the right ~30% of the screen, so the rig slides the shot left automatically (see
`framing()` in `components/hero/scene/CameraRig.tsx`). On phones the shot is pulled
back 1.6× and moved above the bottom sheet.

The overview orbit (distance, height, drift speed and amount) is `OVERVIEW` in
`CameraRig.tsx`. Flights take 1.2 s with ease-in-out (`FLY_SECONDS`). Deep-linking
(`/#battery`) is the fastest way to check a shot: edit, save, reload.

## 3. Moving or swapping models

```
components/hero/scene/
  CityScene.tsx      Canvas, adaptive DPR, shadows, AO, reflections, which places are in the city
  CameraRig.tsx      overview drift, fly-to tween, framing offset
  Environment.tsx    Nordic sky (shader), sun, skyline, ground, roads, traffic, sun light
  Details.tsx        birch/spruce/maple trees, rocks, lawns, street lamps, apartment blocks,
                     Falu-red houses, shadow setup
  Landscape.tsx      lake, wind turbines on the horizon, gable-roof geometry
  EnergyFlows.tsx    animated energy (amber) and eQ data (sky) lines + PORTS
  ZoneShell.tsx      per-place hover/click hit box, footprint glow, label pill, materials
  zones/*.tsx        one file per place (Depot, ChargingHub, Solar, Battery, Grid, ControlCentre, Wash)
```

- **Move a place:** change `position` in `content/zones.ts`, then update its camera shot
  and its line anchor in `PORTS` (`EnergyFlows.tsx`).
- **Real models in use** (`components/hero/scene/models.tsx`, files in `public/models/`):
  bus, car, box truck, DC charger and maple tree (Sketchfab, CC BY 4.0), plus the
  Poly Haven sky HDRI (`public/hdri/sky_1k.hdr`, CC0). Each model is fitted to a
  real-world size (`MODEL[...].fit`: `length` or `height` in scene units, 1 unit ≈ 2.7 m,
  and `yaw` so the front faces +Z). While a model loads, the code-built version shows.
  Credits are in `content/credits.ts` and rendered in the page footer, which CC BY requires.
  To update a model: put the Sketchfab glTF in `assets-src/sketchfab/<name>/` (not in git),
  then run
  `npx @gltf-transform/cli optimize <in>/scene.gltf public/models/<name>.glb --compress meshopt --texture-compress webp --texture-size 512`
  (add `--palette false` if you recolour materials by name, `--instance false` for the tree)
  and bump `V` in `models.tsx` so browsers fetch the new file.
- **Swap in another GLB model:** inside the place's file, replace the `*Model` component body
  with drei's `useGLTF`, keeping it wrapped in `<ZoneShell>`:

  ```tsx
  const { scene } = useGLTF("/models/depot.glb"); // Draco/meshopt-compressed, keep the hero under ~3 MB
  return <primitive object={scene} />;
  ```

  `ZoneShell` still handles hover, click, label and footprint. To keep the hover/focus
  glow, assign the zone materials from `useZoneKit().mats` (`body`, `glow`, `edge`, …) to
  the model's meshes, or read `useZoneKit().anim.current.lvl` (0–1) in `useFrame`.
  Resize the hit box with the `hit` prop if the model is a different size.
- **Colours:** the page is in light ("white") mode. UI tokens live in `app/globals.css`
  (`@theme`: `page`, `ink`, `body`, `meta`, `amber-ink` for small amber text that stays
  readable on white). Every 3D surface colour, the ground surfaces under each place,
  car paints and light levels live in `THEME` in `components/hero/scene/palette.ts`.
  The original dark night version is in git history (commit `b9d8be5`).
- **Realism layer** (all built in code, no downloads): filmic tone mapping, soft sun
  shadows, ambient occlusion (N8AO), procedural reflections (drei `Environment` with
  `Lightformer`s), asphalt roads with markings and a zebra crossing, sidewalks with curbs,
  lawns, birch and spruce, maples on the avenue, granite boulders, plastered apartment
  blocks with pitched metal roofs, Falu-red wooden houses, a lake and a wind farm, cars
  with wheels and varied paint. The set is Swedish: low ~20° sun, Nordic sky and haze,
  blue-hour dark mode (colours in `scene/palette.ts` → `nordic`). Trees, rocks and
  buildings live in `scene/Details.tsx` and avoid the places and the lake automatically
  (`KEEP_OUT`, `inLake`).

## 4. Behaviour reference

- **Scroll-driven tour:** the hero section is (places + 1) screens tall and the 3D stage
  is pinned while you scroll. Each screen of scroll is one step: overview → depot →
  charging → solar → battery → grid → eQ → wash. The camera flies to each place and its
  panel slides in; after the last place the page continues normally. A light
  `scroll-snap` (proximity, in `globals.css`) settles each step; it never traps scrolling.
  Scroll position is the single source of truth: clicks, the dock, Next/Back, arrow keys,
  the tour and `#hash` links all scroll to the right step (`CityHero.tsx`). A rail on the
  left shows progress. Step order = `zoneOrder` in `content/zones.ts`.

- **Overview:** slow drift orbit plus a slight mouse parallax. The hero text is real HTML
  on the left.
- **Hover:** the place brightens, gets an amber outline and a label pill, and the others
  dim. Hovering a dock chip does the same.
- **Click or tap:** a 1.2 s fly-in. The hero text fades out, the panel slides in (a bottom
  sheet on phones) and the place's animation speeds up.
- **Keys:** Tab through the dock; ← / → move between chips in the dock, or between places
  while one is open; Enter opens; Esc goes back to the city. Focus moves to the panel
  heading on open and returns to the opener (or the dock chip) on close.
- **Tour:** "Take the tour" or the dock's Tour chip plays every place for 6 s each
  (`tour.secondsPerZone`), with pause/resume/stop. It pauses while the hero is off-screen.
- **Deep links:** `/#depot`, `/#charging`, `/#solar`, `/#battery`, `/#grid`, `/#eq`,
  `/#wash`. The hash updates as you browse (using replaceState, so no history spam).
- **Scroll:** the canvas never captures the wheel or touch scroll. Rendering stops when the
  hero leaves the viewport.
- **Reduced motion:** no camera flights or drift. The scene cuts between framed shots
  behind a 0.2 s cross-fade, and the line and loader animations stop.
- **No WebGL:** a static illustrated city (inline SVG) with HTML hotspot buttons and the
  same panels. Force it for QA with `?nowebgl`. Hotspot positions are `hotspot`
  (in % of a 16:9 frame) in `content/zones.ts`.
- **Performance:** DPR adapts between 1 and 2 (1–1.5 on phones). If the frame rate keeps
  dropping, ambient occlusion is switched off. Phones get no shadows or ambient occlusion,
  fewer trees, buildings and cars, and no eQ data lines.
- **Loading:** the horizon line, logo and a shimmer show until the first frames are drawn.

## 5. To do before launch

- Replace the placeholder logo in `components/Logo.tsx` with the official SVG
  (put it at `public/brand/enrouteq-logo.svg`).
- Fill in `content/numbers.ts` and confirm which eQ modules are live.
- Point the links in `content/site.ts` (`/simulate`, `/contact`, …) at the real pages.
- The header and the sections below the hero in `app/page.tsx` stand in for the existing
  site. Drop `<CityHero />` into the real homepage; consider an
  equivalent, for SEO.
