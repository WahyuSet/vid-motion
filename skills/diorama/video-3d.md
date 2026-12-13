# diorama / video-3d — Build 3D Scene, Visual Gate, Render & Metadata

Input: an idea `id` in `ideas.md` with channel `diorama`, status `naskah-ok`, and `topics/<id>/script.json`, `sources.md`, `plan.md`. Never alter `script.json` wording here (only `hold` / `tail`).
Output: `topics/<id>/scenes.js`, `output/<id>.mp4`, `topics/<id>/meta.md`, status `video`.

## 1. Prepare & Whisper Audio Alignment (No Edge TTS)

- Read `channels/diorama/RULES.md`, `skills/diorama/SKILL.md` (3D Kit cheat sheet), `topics/<id>/plan.md`, and reference `topics/demo-diorama/scenes.js` (clean Stage-Cut v4 blueprint; check `topics/kenapa-bendungan-melengkung/scenes.js` for a multi-stage dynamic example).
- **Check for the human's external TTS recording first (`topics/<id>/voice/full.*` or `voice/scene1.*`):**
  - If **missing**, do **NOT** fall back to Edge TTS! Ensure `script.json` has `"voice": {"provider": "file"}` and `"music": false`, run `python build_video.py <id> narasi`, paste the full clean narration text from `output/<id>-narasi.txt`, and **stop to wait for the human** to provide the audio file at `topics/<id>/voice/full.mp3` (or `.wav`/`.m4a`).
  - Once `topics/<id>/voice/full.*` is present (and `build/<id>/tts/` is missing or outdated), create the **Minimal 3D stub** if `scenes.js` does not exist yet and run `python build_video.py <id> preview`. This runs **Whisper (`faster-whisper`)** once to split & align every word into `build/<id>/tts/scene*.json`. Inspect those timings (total duration and every anchor word/number) before building `scenes.js`.

## 2. Build `scenes.js` in 4 Passes (Preview After Each Pass)

Everything must be **100% deterministic from `t` only** (use `D3.seededRand(seed)` / `rnd(i)`, never `Math.random` or mutable frame state). Anchor every beat to spoken words via `D.scenes[i].at(word)`.

### Pass 1 — Stage-Cut 3D Worlds, Lighting & Camera (`setup3D(D3, D)`)
- Call `D3.studioLights(preset, { bg, shadowSpan })` and add `D3.make.skyDome(...)` + full 3-layer set (FG / MG / BG — zero empty void backgrounds).
- **Light & depth as shipped:** keep the preset as it is — the key light follows the camera automatically (`{ keyAngle, follow, fog, legacy }`), fog is automatic, and **never raise the hemisphere fill** to brighten a dull frame (that is what makes it look 2D). `D3.post()` is on by default (AO, tilt-shift DOF, vignette, grade); tune it with `D3.post({ dof: { focus, range, maxBlur }, ao: { strength, radius }, vignette, grade })` and only call `D3.post(false)` with a stated reason.
- **Stage-Cut Architecture (clean multi-stage builds at `(0, 0, 0)`):** build each distinct visual beat/location as its own `D3.stage('name')` centered at `(0, 0, 0)` and switch via `D3.setStages([{ at: 0, stage: P1 }, { at: ..., stage: P2, transition: 'slide', axis: 'x', dist: 2.8, blur: 8 }, ...])`. Keep `scenes.js` lean (~350–650 lines): spend geometry budget on close hero mechanisms, never 1,000 lines of static background props or cramming 6 unrelated beats onto one frozen prop.
- **3/4 Diorama Framing:** camera at `25–55°` azimuth from the hero's front axis and `20–40°` elevation, so at least 2 sides of the hero and its ground/base contact are visible and the silhouette is cut on at most 1 side. Pure frontal/side/top views only as a `≤ 1.5 s` accent. The hero still dominates at `45–70%` of safe-zone height (`y 420–1380`). When two machines appear in one stage (e.g. compression vs tension), truck/orbit onto Machine A during its beat, then onto Machine B for the next beat — never leave the camera parked showing both motionless.
- **Lens:** `fov: 48–60` for medium/close keyframes (engine default `52`, so omit `fov` unless you need to change it); `fov: 40–45` only for a distant establishing shot. Never below 40.
- **Parallax per stage:** put a foreground element (rock, rail, plant, base edge) between camera and hero in every stage, and give each stage at least 1 truck or `orbit` move. A pure push-in covers at most half of a beat.
- **Materials:** build hero props with `D3.make.roundBox(w, h, d, { radius, segments, material })` + `D3.mat(kind, opts)` (`concrete`, `metal`, `plastic`, `rock`, `soil`, `water`; `D3.tex.set(kind, opts)` → `{ map, roughnessMap, bumpMap }` when you need the maps directly). Raw `BoxGeometry` only for background filler. Older single textures (`D3.tex.soil`, `bedrock`, `brick`, `water`, `asphalt`, `concrete`, `metal`) still work; pass `{ clone: true }` before animating `.offset`.
- **No 2D devices in the 3D world:** no transparent tint planes, flat "laser" lines, or screen-parallel plaques. Use real deformation, `emissive` edges, shaded 3D arrows (`flowArrows`), or a `D3.make.diegeticSign` mounted on a prop and turned `≥ 20°` away from the camera, sparingly, where a physical number helps.
- **Stickman cameo is optional & low-priority** (0–1× scale ref max; omit completely unless human scale truly helps).
- **Continuous Living Camera Choreography (`D3.setCamera3D`):** avoid static pauses! Every narrative beat (`1.5–5 s`) must drive continuous motion (`dur` spanning ~75–100% of the beat: lateral truck, circular `orbit`, crane plunge/rise, or a push-in for at most half the beat) across **4+ contrasting 3/4 angles** so **no static camera gap exceeds `2.5 s`** (`build_video.py check` enforces this):
  - After every `dur: 0` hard cut at a stage transition, immediately start a continuous glide keyframe (`at: cutTime + 0.05`, `dur: ...`).
  - When the hero changes inside a stage, add `focus` (focus distance in world units, or `'look'` to ease back to auto) to that keyframe so the DOF focus moves with it.
  - Use `drift: 0` ONLY for ultra-brief impact micro-snaps (`<= 0.5 s`); leave default living `drift: 0.10–0.14` everywhere else.
  - **Loop:** end the final camera keyframe and final stage back on the exact opening `P1` hero pose (`qaCamLoop <= 1.2`).

### Pass 2 — Unmistakable Show What You Say & Continuous 2-Layer Motion (`draw3D(t, D3)`)
- Trigger every physical verb from `plan.md`'s `## Peta Aksi` within the **first 40%** of its sentence (`S[i].at(word)`), and keep the hero action evolving visibly across the beat (never a 0.5 s one-shot pop followed by 4 seconds of frozen geometry, and never subtle 5 cm micro-shifts or faint emissive tints from afar).
- Combine **bold hero mechanical actions** (`D3.anim.lift` interior wall reveals, dramatic bending & wide crack splits, `spin`, `sway`, full-clearance block closure, `flowAlong` thick load/fluid ribbons) with **secondary 3D FX** (`sparks`, `dustPuffs`, `heatVapor`, `rubbleBurst`, `flowArrows`, `particles`). Everything must be deterministic from `t` only (`D3.seededRand`, no `Math.random`).

### Pass 3 — Clean Overlay Policy (`setup(D)` + `drawOverlay(t)`)
- Call `setHeadlines([])` and `setChapters([])`, and keep `drawOverlay(t) { return ''; }` empty so video frames stay **clean (ONLY active-word subtitles at `y 1360` + `watermark`)** — no Editorial Kicker top-left, no 2D HUD cards, bars, counters, tags, CTA pills, `brandBadge`, or `cite` banners over video frames. Put references in `sources.md` and `meta.md`.
- Safe layout check: keep top-left (`x 64, y 190` watermark), `y 1350–1380` (active captions), right-side Shorts UI (`x > 960, y 1000–1700`), and bottom `y > 1600` clear of critical hero details.

### Pass 4 — Cues & Automated QA
- Add `cues(D)` using recorded SFX from `engine/sfx/`: `whoosh` (camera sweeps/stage slides), `thud` (physical impacts), `pop` (prop reveals), `ding` (payoff — or any recorded `<kind>.mp3/.m4a/.wav` added to `engine/sfx/`).
- Run:
  ```bash
  python build_video.py <id> check
  python build_video.py <id> preview
  ```
  *(In `diorama`, `check` verifies static camera gaps `<= 2.5 s`, loop closure `<= 1.2`, and warns on lens, parallax, and elevation; `preview` samples `t = 0`, 32% into every scene to verify the 0–40% trigger, scene ends, and final loop frame.)*

## 3. Visual QA Checklist & Mandatory Visual Gate Stop

Inspect `build/<id>/preview.png` and key `build/<id>/stills/*.png` via `read_file`:
- [ ] `check` prints `ok` (0 static camera warnings > 2.5 s, loop camera closes cleanly)
- [ ] Screen is **clean**: only active-word captions + optional watermark (zero Kicker, cards, bars, tags, CTA pills, or `cite` overlays in video frames)
- [ ] Every physical verb in `## Peta Aksi` triggers an unmistakable hero transformation visible at the 32% preview still (no static frozen props across sentences)
- [ ] 3/4 framing on every beat (`25–55°` azimuth, `20–40°` elevation, `fov 48–60`); hero fills `45–70%` of safe-zone height, silhouette cut on at most 1 side, zero z-fighting
- [ ] Zero 2D devices in the world: no tint planes, flat laser lines, or screen-parallel plaques
- [ ] **Depth test** on the key stills:
  1. Squint/grayscale test: the lit and shadow sides of the hero are clearly different values
  2. At least 2 sides of the hero are visible
  3. AO / contact shadow where the hero meets the ground or base
  4. Visible blur gradient from foreground to background (DOF), with the hero sharp
  5. `check` prints no lens, parallax, or elevation warnings
- [ ] First frame and last frame match cleanly for a seamless loop

### Visual Gate Checkpoint (MANDATORY STOP BEFORE FULL RENDER)
**NEVER run `python build_video.py <id>` before explicit human approval.**
Present `build/<id>/preview.png` (and key stills or thumbnail if ready) and ask the human to approve the Visual Gate or request revisions. Only proceed to Section 4 once approved (unless the human explicitly opted out in advance).

## 4. Render, Verify & Write Metadata

1. Render (`build_video.py` defaults to safe WebGL `workers=3` for `diorama`; lower to `workers=2` on modest machines):
   ```bash
   python build_video.py <id>
   ```
2. Verify with `ffprobe` that duration ≈ `script.json` timeline and frame count ≈ `duration × fps` (`30` for diorama), and extract 3 frames with `ffmpeg` (`-ss <t> -frames:v 1`: opening, mid physical impact/HUD, closing CTA/loop) to inspect via `read_file`.
3. Write `topics/<id>/meta.md`:
   - **Judul:** 3 options ≤ 60 chars, Indonesian curiosity without clickbait/hype/ALL-CAPS/emoji/em-dash.
   - **Deskripsi:** 2–3 crisp anti-slop summary sentences + comment prompt + `Sumber:` list from `sources.md` + channel sign-off (once named in `channel.json`).
   - **Hashtag:** `#shorts` + 3–4 topic tags.
4. Set status to `video` in `ideas.md`, hand over `output/<id>.mp4` and `topics/<id>/meta.md` for human review (`siap-upload` is human-only), and run `skills/diorama/thumbnail.md` if not yet done.
