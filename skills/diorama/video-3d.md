# diorama / video-3d — Build 3D Scene, Visual Gate, Render & Metadata

Input: an idea `id` in `ideas.md` with channel `diorama`, status `naskah-ok`, and `topics/<id>/script.json`, `sources.md`, `plan.md`. Never alter `script.json` wording here (only `hold` / `tail`).
Output: `topics/<id>/scenes.js`, `output/<id>.mp4`, `topics/<id>/meta.md`, status `video`.

## 1. Prepare & Whisper Audio Alignment (No Edge TTS)

- Read `channels/diorama/RULES.md`, `skills/diorama/SKILL.md` (3D Kit cheat sheet), `topics/<id>/plan.md`, and reference `topics/demo-diorama/scenes.js` (compact v3 blueprint; check `topics/rel-kereta-baja/scenes.js` for complex multi-zone rigs).
- **Check for the human's external TTS recording first (`topics/<id>/voice/full.*` or `voice/scene1.*`):**
  - If **missing**, do **NOT** fall back to Edge TTS! Ensure `script.json` has `"voice": {"provider": "file"}` and `"music": false`, run `python build_video.py <id> narasi`, paste the full clean narration text from `output/<id>-narasi.txt`, and **stop to wait for the human** to provide the audio file at `topics/<id>/voice/full.mp3` (or `.wav`/`.m4a`).
  - Once `topics/<id>/voice/full.*` is present (and `build/<id>/tts/` is missing or outdated), create the **Minimal 3D stub** if `scenes.js` does not exist yet and run `python build_video.py <id> preview`. This runs **Whisper (`faster-whisper`)** once to split & align every word into `build/<id>/tts/scene*.json`. Inspect those timings (total duration and every anchor word/number) before building `scenes.js`.

## 2. Build `scenes.js` in 4 Passes (Preview After Each Pass)

Everything must be **100% deterministic from `t` only** (use `D3.seededRand(seed)` / `rnd(i)`, never `Math.random` or mutable frame state). Anchor every beat to spoken words via `D.scenes[i].at(word)`.

### Pass 1 — 3D World, Lighting, Stickman Cameo & Camera (`setup3D(D3, D)`)
- Call `D3.studioLights(preset, { bg, shadowSpan })` and add `D3.make.skyDome(...)` + full 3-layer set (FG / MG / BG — zero empty void backgrounds).
- Apply offline procedural textures (`D3.tex.soil`, `bedrock` → `{ map, bumpMap }`, `brick`, `water`, `asphalt`, `concrete`, `metal`; pass `{ clone: true }` on any texture whose `.offset` you animate).
- Place green-headed Stickman (`D3.make.stickman({ height, gear, armPose, face })`) **sparingly (1–2 functional scale cameos max)**; animate gently via `g.userData.{headGroup, leftArm, rightArm}` in `draw3D`. Never force Stickman into the ending.
- Choreograph `D3.setCamera3D([...])` with **4+ contrasting angles** (3/4 hero, side cutaway, high-angle, macro close-up, low-angle) and **3+ motion styles**:
  - `locked hold`: `drift: 0` during crisp impacts
  - `hard cut`: `dur: 0` (instant snap)
  - `circular orbit`: `orbit: true` or `orbit: { center, angle, radius, y }` (≤ 40% of runtime)
  - `whip / punch-in / pull-back / truck`: `ease: 'whip' | 'outCubic' | 'inOutCubic'`
  - **Loop:** end the final camera keyframe smoothly back at the exact opening pose (`qaCamLoop <= 1.2`).

### Pass 2 — Show What You Say & 2-Layer Continuous Motion (`draw3D(t, D3)`)
- Trigger every physical verb from `plan.md`'s `## Peta Aksi` within the **first 40%** of its sentence (`S[i].at(word)`).
- **Anti-Patung Rule:** never leave the main 3D subject frozen > 3 s while only the camera moves, and never do a 0.5 s one-shot followed by stillness. Pair every progressive mechanical action with **secondary 3D FX** using `D3.make.sparks`, `D3.make.dustPuffs`, `D3.make.heatVapor`, `D3.make.rubbleBurst`, `D3.make.flowArrows`, or `D3.make.particles`.

### Pass 3 — Editorial Diorama Kicker & Dark-UI HUD (`setup(D)` + `drawOverlay(t, cam)`)
- Call `setHeadlines([])` and configure `setChapters([{ at, phase?, eyebrow, title, tone, scrim }, ...])` starting at `at: 0` with **3–5 logical phases**. If you change `scrim` (`'dark'` ↔ `'light'`) mid-phase, keep the same `phase` id (or identical `eyebrow` + `title`) so the segmented progress bar & `01/0N` counter stay accurate.
- Add at most **1–2 HUD widgets per frame** (`hudCounter`, `hudTag` with `D3.project(x, y, z)`, `hudBars`, `hudChart`, `hudCard`, `hudCtaPill`, `cite`):
  - Kicker safe band: `y 0–250` (top-right badge at `948, 168`).
  - 3D subject safe zone: `x 10–86%`, `y 26–72%` (`y 500–1380`).
  - Active captions: `y 1350–1380`.
  - Compact bottom HUD cards (`h ≤ 180`, `x ≤ 960`): `y 1540–1585`.
  - `cite()`: defaults safely to `y = 1520` in `diorama` (pass `y = 1690` when stacked below a bottom card).

### Pass 4 — Cues & Automated QA
- Add `cues(D)` using recorded SFX from `engine/sfx/`: `whoosh` (camera whips/sweeps), `thud` (physical impacts), `pop` (HUD reveals), `ding` (payoff/CTA — or any recorded `<kind>.mp3/.m4a/.wav` added to `engine/sfx/`).
- Run:
  ```bash
  python build_video.py <id> check
  python build_video.py <id> preview
  ```
  *(In `diorama`, default `preview` automatically captures `t = 0`, 32% into every scene to verify the 0–40% trigger, scene ends, and final loop frame.)*

## 3. Visual QA Checklist & Mandatory Visual Gate Stop

Inspect `build/<id>/preview.png` and key `build/<id>/stills/*.png` via `read_file`:
- [ ] `check` prints `ok` (kicker at `t = 0`, loop camera closes cleanly, no > 7 s dead stretch)
- [ ] Frame 0 shows Editorial Kicker + big centered 3D hero subject (no void background)
- [ ] Every physical verb in `## Peta Aksi` is clearly visible in motion at the 32% preview still
- [ ] Zero overlap between Kicker, 3D subject, `hudTag`, active captions (`y 1350–1380`), bottom HUD cards, `cite`, and right-side Shorts UI (`x > 960, y 1000–1700`)
- [ ] Clean lighting, crisp shadows, zero z-fighting, zero clipped geometry, zero off-screen `hudTag` lines
- [ ] First frame and last frame match for a seamless loop; closing CTA pill (`hudCtaPill`) reads cleanly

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
