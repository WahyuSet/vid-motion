---
name: diorama
description: End-to-end 3D Three.js Shorts workflow for channel `diorama` (ideation, oral scripting + Peta Aksi, Three.js 3D scene animation + Editorial Kicker + SVG HUD, and dual-mode thumbnails). Always use this skill instead of the 2D SVG skills whenever working on channel `diorama`.
---

# diorama — 3D Three.js Shorts Workflow

Channel `diorama` is **100% Three.js 3D WebGL + Dark-UI SVG HUD** — completely separate from the 2D SVG workflow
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
  setChapters([{ at: 0, eyebrow: 'PREVIEW', title: 'Cek *timing*', tone: 'amber' }]);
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
- **Compact v3 blueprint (~250–300 lines):** `topics/demo-diorama/` (`script.json`, `plan.md`, `scenes.js`)
- **Full v3 multi-zone production example:** `topics/rel-kereta-baja/`

| Helper | Purpose & key options |
|---|---|
| `D3.stage(name)` / `D3.setStages(entries)` | **Stage-Cut architecture:** build separate 3D stage groups centered at `(0,0,0)` and switch with `transition: 'cut'` or `'slide'` (`axis: 'x'\|'y'`, `dist`, `blur <= 10`) |
| `D3.studioLights(preset, opts)` | `'day' \| 'desert' \| 'studio' \| 'underground' \| 'night'` + soft 2048px shadows (`{ bg, shadowSpan }`) |
| `D3.setCamera3D(keys)` | `[{ pos, look, fov?, drift? }, { at, dur, pos?, look?, fov?, drift?, ease?, orbit? }]` — `dur: 0` hard cut, `drift: 0` locked hold, `ease: 'inOutCubic' \| 'outCubic' \| 'whip'`, `orbit: true \| { center?, angle?, radius?, y?, dir? }` for circular arcs |
| `D3.project(x, y, z)` | 3D → 1080×1920 SVG `{ x, y, z, inDepth, visible }` (`visible` checks both depth and viewport bounds) |
| `D3.tex.*` | Offline deterministic textures: `soil`, `bedrock` (returns `{ map, bumpMap }`), `brick`, `water`, `asphalt`, `concrete`, `metal`, `glow`. Pass `{ clone: true }` before animating `.offset` |
| `D3.make.skyDome(opts)` | Gradient sky sphere (`{ top, mid, horizon, bottom, radius }`) — prevents empty void backgrounds |
| `D3.make.flowAlong(count, points, opts)` | Parametric droplets/electrons/load flowing along any 3D `CatmullRomCurve3` (`{ color, radius, speed, stretch, closed, tubeRadius }`), `.update(t, active)` |
| `D3.make.diegeticSign(text, opts)` | Crisp 3D world signboard/plaque (`{ w, h, depth, bg, color, border, fontSize }`) — reduces 2D HUD clutter |
| `D3.anim.{lift, spin, sway, flicker}` | Deterministic stage mechanics: `lift` (wall/cover lift for interior reveal), `spin` (fans/wheels/turbines), `sway`, `flicker` (indicator lights) |
| `D3.make.stickman(opts)` | Green-headed Stickman (`{ height, gear: 'none'\|'proyek'\|'lab', armPose: 'point'\|'cheer'\|'idle', face: 'smile'\|'wow'\|'shock' }`). **Low-priority optional cameo only (0–1× scale ref max)** — focus on 3D mechanisms |
| `D3.make.sparks / dustPuffs / heatVapor / rubbleBurst / flowArrows` | 1-line deterministic 2-layer motion FX (`update(t)` or `update(t, t0)`) for sparks, dust, heat steam, bouncing rubble, and straight 3D arrows |
| `D3.make.crowd / wireCube / human / particles / terrain / glowSprite / loadGLB` | Instanced crowd, scale wireframe tank, human scale ref, rising/falling particles (`speed > 0` or `< 0`), low-poly terrain, glow sprite, `.glb` loader |
| `D3.renderThumb(t, { pos?, look?, fov? })` | 1-line Mode A 3D thumbnail renderer (evaluates stage, positions camera, calls `draw3D`, renders & flushes GPU) |
| `hudCounter / hudTag / hudBars / hudChart / hudCard / hudCtaPill / cite` | Dark-navy (`#131A2E`) SVG HUD. `cite()` defaults safely to `y = 1520` in `diorama` (below active captions at `y = 1360–1380`). Max 1–2 HUD widgets per frame |
| `thumbBg / thumbTopScrim / thumbArrow / brandBadge` | Mode B AI thumbnail background + readability scrim + curved SVG arrow + top-right badge |
