---
name: diorama
description: End-to-end 3D Three.js Shorts workflow for channel `diorama` (ideation, oral scripting + Peta Aksi, clean Three.js 3D scene animation with captions + watermark only, and dual-mode thumbnails). Always use this skill instead of the 2D SVG skills whenever working on channel `diorama`.
---

# diorama — 3D Three.js Shorts Workflow

Channel `diorama` is **100% Three.js 3D WebGL with a clean screen (ONLY active-word subtitle + watermark inside video)** — completely separate from the 2D SVG workflow
(`drawWorld`, `vol()`, `stamp`, 2D mascots do **not** apply here).
Always read `channels/diorama/RULES.md` alongside the single phase guide below that matches your current task.

## 1. Pick Your Phase Guide (Read Only What You Need)

| Task | Needs `ideas.md` status | Phase guide | Ends with status |
|---|---|---|---|
| Propose 3D diorama ideas | — | `skills/diorama/ide.md` | `usulan` |
| Research, script & `## Peta Aksi` | `disetujui` | `skills/diorama/naskah.md` | `naskah` |
| Build 3D scene, Visual Gate, MP4 & `meta.md` | `naskah-ok` | `skills/diorama/video-3d.md` | `video` |
| Design Mode A (3D) or Mode B (AI) thumbnail | working `scenes.js` | `skills/diorama/thumbnail.md` | — |

**Mandatory human gates:**
- Only the human sets `disetujui`, `naskah-ok`, `siap-upload`, and `ditolak` in `ideas.md`.
- **External TTS + Whisper (NEVER Edge TTS):** after the human confirms the worksheet (`naskah-ok`), run `python build_video.py <id> narasi`, hand over the full clean narration text, and **stop waiting for the human's audio file** (`topics/<id>/voice/full.mp3` / `.wav` / `.m4a`) before running Whisper alignment or coding `scenes.js`.
- Inside `video-3d.md`, **Visual Gate approval is mandatory before full MP4 render** (`build_video.py <id>`).

## 2. Canonical `script.json` & Minimal 3D Stub

```json
{
  "channel": "diorama",
  "style": "diorama",
  "format": "deep",
  "fps": 30,
  "gap": 0.16,
  "pause": 0.22,
  "music": false,
  "voice": { "provider": "file" },
  "captions": { "words": 5, "mode": "active", "y": 1360 },
  "tail": 1.6,
  "outro": "",
  "scenes": [
    { "vo": "Hook kalimat pertama dengan *kata kunci*." }
  ]
}
```

**Minimal 3D stub** (use in `video-3d.md` ONLY after `topics/<id>/voice/full.*` is provided, to run Whisper alignment & inspect word timings in `build/<id>/tts/scene*.json`):
```js
function setup(D) {
  setHeadlines([]);
  setChapters([]);
}
async function setup3D(D3, D) {
  D3.studioLights('day');
  D3.scene.add(D3.make.skyDome());
  D3.setCamera3D([{ pos: [8, 6, 10], look: [0, 0, 0] }]);
}
function draw3D(t, D3) {}
function cues(D) { return []; }
```

## 3. Diorama 3D Kit Cheat Sheet (`engine/diorama3d.js` + `engine/lib.js`)

Reference blueprints:
- **Stage-Cut v4 clean blueprint:** `topics/demo-diorama/` (`script.json`, `plan.md`, `scenes.js`)
- **Full clean multi-stage example:** `topics/kenapa-bendungan-melengkung/` (`topics/rel-kereta-baja/` is legacy v3)

| Helper | Purpose & key options |
|---|---|
| `D3.stage(name)` / `D3.setStages(entries)` | **Stage-Cut architecture:** build separate 3D stage groups centered at `(0,0,0)` and switch with `transition: 'cut'` or `'slide'` (`axis: 'x'\|'y'`, `dist`, `blur <= 10`) |
| `D3.studioLights(preset, opts)` | `'day' \| 'desert' \| 'studio' \| 'underground' \| 'night'` + soft 2048px shadows (`{ bg, shadowSpan, keyAngle, follow, fog, legacy }`). Key light follows the camera and fog is on by default; use presets as they are and never raise the hemisphere fill |
| `D3.post(opts \| false)` | Post pass, **on by default**: `{ dof: { focus, range, maxBlur }, ao: { strength, radius }, vignette, grade }` (AO, tilt-shift DOF, vignette, grade). `D3.post(false)` = plain render, only with a reason |
| `D3.setCamera3D(keys)` | `[{ pos, look, fov?, drift?, focus? }, { at, dur, pos?, look?, fov?, drift?, ease?, orbit?, focus? }]` — default `fov` 52 (use 48–60; 40–45 only for distant establishing), `dur: 0` hard cut, `drift: 0` locked hold, `ease: 'inOutCubic' \| 'outCubic' \| 'whip'`, `orbit: true \| { center?, angle?, radius?, y?, dir? }` for circular arcs, `focus` = DOF focus distance (`'look'` eases back to auto) when the hero changes |
| `D3.make.roundBox(w, h, d, opts)` | Rounded-edge box mesh for **hero props** (`{ radius, segments, material, shadow }`); edges catch highlights so props read as solid. Raw `BoxGeometry` only for background filler |
| `D3.mat(kind, opts)` | Material preset with matching color, roughness & bump maps: `concrete`, `metal`, `plastic`, `rock`, `soil`, `water` (`{ color, seed, repeat, bump, textured, clone, ...material props }`) |
| `D3.project(x, y, z)` | 3D → 1080×1920 SVG `{ x, y, z, inDepth, visible }` (`visible` checks both depth and viewport bounds) |
| `D3.tex.*` | Offline deterministic textures: `set(kind, opts)` → `{ map, roughnessMap, bumpMap }` (what `D3.mat` uses), plus `soil`, `bedrock` (returns `{ map, bumpMap }`), `brick`, `water`, `asphalt`, `concrete`, `metal`, `glow`. Pass `{ clone: true }` before animating `.offset` |
| `D3.make.skyDome(opts)` | Gradient sky sphere (`{ top, mid, horizon, bottom, radius }`) — prevents empty void backgrounds |
| `D3.make.flowAlong(count, points, opts)` | Parametric droplets/electrons/load flowing along any 3D `CatmullRomCurve3` (`{ color, radius, speed, stretch, closed, tubeRadius }`), `.update(t, active)` |
| `D3.make.diegeticSign(text, opts)` | Crisp concise 3D world plaque (`{ w, h, depth, bg, color, border, fontSize }`) mounted directly on physical 3D props when needed, turned ≥ 20° away from the camera (never screen-parallel) |
| `D3.anim.{lift, spin, sway, flicker}` | Deterministic stage mechanics: `lift` (wall/cover lift for interior reveal), `spin` (fans/wheels/turbines), `sway`, `flicker` (indicator lights) |
| `D3.make.stickman(opts)` | Green-headed Stickman (`{ height, gear: 'none'\|'proyek'\|'lab', armPose: 'point'\|'cheer'\|'idle', face: 'smile'\|'wow'\|'shock' }`). **Low-priority optional cameo only (0–1× scale ref max)** — focus on 3D mechanisms |
| `D3.make.sparks / dustPuffs / heatVapor / rubbleBurst / flowArrows` | 1-line deterministic 2-layer motion FX (`update(t)` or `update(t, t0)`) for sparks, dust, heat steam, bouncing rubble, and straight 3D arrows |
| `D3.make.crowd / wireCube / human / particles / terrain / glowSprite / loadGLB` | Instanced crowd, scale wireframe tank, human scale ref, rising/falling particles (`speed > 0` or `< 0`), low-poly terrain, glow sprite, `.glb` loader |
| `D3.renderThumb(t, { pos?, look?, fov? })` | 1-line Mode A 3D thumbnail renderer (evaluates stage, positions camera, calls `draw3D`, renders & flushes GPU) |
| `drawOverlay(t)` | Keep empty (`return '';`) in `diorama` videos so screen shows **only captions + watermark** (zero Kicker, cards, bars, counters, tags, CTA pills, or `cite` boxes over video) |
| `titleText / thumbBg / thumbTopScrim / thumbArrow / brandBadge / hudTag` | **Thumbnails only (`drawThumbnail()`)**: Mode A (`D3.renderThumb`) or Mode B (`thumbBg` + `thumbTopScrim`) SVG `#ui` title, arrow & badge |
