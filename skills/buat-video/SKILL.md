---
name: buat-video
description: Build the animated scenes (topics/<id>/scenes.js) for an approved script, check them visually, render the final MP4 and write the upload metadata. Use when an idea in ideas.md has status naskah-ok.
---

# buat-video — from approved script to finished MP4

Input: an idea `id` with status `naskah-ok` and `topics/<id>/script.json`, `sources.md`, `plan.md`.
If the status is not `naskah-ok`, stop. Never change `script.json` wording here (only `hold` / `tail`);
if the script itself needs changes, go back to the human.
Output: `topics/<id>/scenes.js`, `output/<id>.mp4`, `topics/<id>/meta.md`, status `video`.

## 1. Prepare

- Read `AGENTS.md` (API, layout rules), the channel's `RULES.md`, and a reference implementation in the
  channel's style: `topics/burung-listrik/scenes.js` (cicaktahu), `topics/demo-tikus/scenes.js` (tikus),
  `topics/demo-stickman/scenes.js` (stickman), `topics/gunung-kawi-v2/scenes.js` (sejarah),
  `topics/rel-kereta-baja/scenes.js` (diorama 3D v3 production reference; `topics/demo-diorama/scenes.js` for a
  compact API demo). Use only the channel's mascot: none for `sejarah`; rare functional cameo only (1–2× max
  via `D3.make.stickman`) for `diorama`; draw props in the channel's art style.
  For 2D channels, reuse its patterns: the `K` table of word times, `setCamera`, `setHeadlines`, `setChapters`,
  `cues`, `drawWorld` built from small drawing functions, `drawOverlay` for cards/stamps/flashes, and the
  channel mascot. For `diorama`, jump straight to **Mode Diorama 3D** below.
- Run `python build_video.py <id> preview` once if `build/<id>/tts/` is missing, then read the word timings.

## 2. Build in passes, previewing after each

Write `scenes.js` in this order; after every pass run `preview` at the relevant seconds and **look at the images**
(`read_file` on `build/<id>/preview.png` and `build/<id>/stills/*.png`):

1. **World + camera**: background, the main props in their final places, camera keys for every beat.
   Check: the subject of each beat is framed, between screen y 550 and 1400.
2. **Characters and motion**: the stars of the story, Si Cicak (at least hook, verdict, ending), entrances on words.
   Use the prop library (`engine/props.js`: trees, grass, flowers, ground, bulb, coin, phone, …) first.
   Draw other props with `vol(path, fill)` (shadow, highlight, outline) rather than flat fills; build paths with
   `circleD` / `rectD` or your own `d`. Give big props secondary details (rims, labels, seams, screws).
3. **Text**: headlines (2–4 words, `*yellow*` keyword), chapter icons, `stamp`, `cite` for any number or claim.
4. **Overlays and polish**: explanation cards (`card`, with `scramble` + `mono` for codes and numbers), flashes,
   handwritten notes, sound stickers (`sticker`, each with a cue), sound cues. To show how something works inside,
   draw its inside and its cover separately and use `xray` (a lens) or `cutaway` (cover lifts off); see `topics/demo-cicak`.
5. **FX and depth**: `hype` (or `{hype: true}` on a headline) for the 1–2 hardest-hitting words or numbers,
   `invertFlash` at most once or twice on a big hit; add FX at key beats (`burst`, `confetti`, `speedLines`, `spotlight`) and parallax with `layer(d, cam, ...)` for background layers.

### Mode Diorama 3D (`style: "diorama"`, Three.js + Editorial Kicker + SVG HUD)

When `script.json` uses `"channel": "diorama"` or `"style": "diorama"`, skip the 2D passes above, follow `plan.md`'s `## Peta Aksi`, and build in these 4 passes (preview + inspect stills after each):
1. **3D Set, Props, Stickman Cameo & Camera Cinematography (`setup3D(D3, D)`):**
   - Initialize lighting via `D3.studioLights(...)`, build detailed multi-material props with real 3-layer depth (FG / MG / BG — no empty floating boards), and place the green-headed Stickman (`D3.make.stickman({ height, gear: 'none'|'proyek'|'lab', armPose: 'point'|'cheer'|'idle', face: 'smile'|'wow'|'shock' })`) **sparingly (1–2 functional scale cameos max)** so viewers stay focused on the 3D mechanism.
   - **Camera discipline:** choreograph `D3.setCamera3D([...])` using at least **4 contrasting camera angles** (3/4 hero, side cutaway, high-angle/bird's-eye, close-up macro, low-angle) and **3+ motion styles** (`locked hold` with `drift: 0` for crisp physical impact, `punch-in`, `pull-back reveal`, `truck/pedestal`, `whip` via `ease: 'whip'`, hard cut via `dur: 0.001` — never `dur: 0`, and selective orbit <= 40%), returning to **1 recurring hero anchor angle** (start → middle/end) for a seamless loop.
2. **Show What You Say & Continuous 2-Layer Physical Motion (`draw3D(t, D3)`):**
   - Apply offline procedural textures (`D3.tex.soil`, `bedrock`, `brick`, `water`; note `bedrock()` returns `{map, bumpMap}`) and animate every physical verb from `## Peta Aksi` **at its trigger word in the first 40% of the sentence** (`S[i].at(word)`).
   - **Anti-Patung / 2-Layer Continuous Motion:** never leave the main 3D subject frozen for >3 seconds while only the camera pans, and avoid 0.5 s one-shot animations followed by dead stillness. Pair **progressive physical action** (train rolling + bogie suspension bounce, multi-stage crack→shatter + bouncing rubble, 2-pass rolling dent, real elastic rail flex-and-rebound under load, marching flow arrows) with **secondary mechanical feedback** (3D contact sparks, expanding dust puffs, rising tire heat vapor, ballast vibration). Everything must be deterministic from `t` only (`D3.seededRand`, no `Math.random`).
3. **Editorial Diorama Kicker & Dark-UI HUD (`setup(D)` + `drawOverlay(t, cam)`):**
   - Set `setHeadlines([])` and configure the 2-row left-aligned **Editorial Diorama Kicker** via `setChapters([{ at, eyebrow, title, tone, scrim }, ...])` starting at `at: 0` with **1 entry per phase (3–5 entries total)** so the segmented progress bar and `01/0N` counter stay accurate (`tone`: `'red'` problem, `'blue'` mechanism, `'amber'` fact/scale, `'green'` payoff; `scrim`: `'dark'` default or `'light'` on bright studio shots).
   - Add `hudCounter`, `hudTag` linked to 3D points via `D3.project(x, y, z)`, `hudBars`, `hudChart`, and `cite` for academic sources. Keep at most 1–2 HUD widgets on screen at once, active-word captions around `y 1350–1380`, compact bottom HUD cards (`h ≤ 180`) around `y 1540–1585`, and **always pass an explicit `y` to `cite()`** (e.g., `1520` when alone, or `1690` below a card — never rely on `cite`'s default `1395`, which overlaps active captions).
4. **Cues & Visual QA:** pair camera sweeps/whips with `whoosh`, physical hits with `thud`/`click`, HUD entries with `pop`/`tick`, discoveries with `sparkle`/`ding`. Also run explicit `preview t1,t2,...` at `t = 0`, at the 20–40% trigger moments of key physical verbs (default `preview` only samples 55% and scene end), and at the last `0.1 s`. Inspect stills for Show-What-You-Say clarity, kicker contrast, lighting, z-fighting, clipped geometry, and margin clearance before stopping at the **Visual Gate Checkpoint**.

Anchor every timing to spoken words via `D.scenes[i].at(word)`. Draw from `t` only (no state, no `Math.random`).

Retention rules (from reviewing finished videos):
- **Frame 0 hooks**: a headline (or Editorial Kicker for `diorama`) from `t = 0` and the subject big and near the centre, not a wide empty view.
- **Cards pop in with their first content** (`card(t, t0…)` with `t0` at the first row's word), never empty.
  Drawings fill most of the card; card text ≥ 40 px.
- **No stretch over ~6 s** without a camera move, a new element or a headline/phase change; inside a long zoom or
  lens, give each stage a camera push or a pop. Keep dimming (`spotlight`) light (≤ 0.3) and short.
- **Ending**: for 2D mascot channels, the mascot big and central for the last line; don't walk it off and leave an empty set. For `diorama`, return smoothly to the opening hero 3D angle for a seamless loop (with the closing CTA pill if used; no forced Stickman ending).
- **Vary the composition** from the channel's last three videos: not always the mascot standing on the left
  with the subject in the middle and a card at the bottom. Try the mascot as the subject, a close-up opening,
  a wide establishing shot, a top-down view, a split screen, the mascot entering from off-frame.
  The end card ("Thank you for watching!") is added by the engine after the last word unless `"outro": ""` (default for `diorama`).
- Nothing important cut off by the frame edge (lamps, signs half outside look like mistakes).

Run `python build_video.py <id> check` after every pass and fix its warnings.

## 3. Visual review checklist

Render stills at: `0`, every headline/phase start, every stamp (2D) or key 20–40% physical-verb trigger (`diorama`), every camera move midpoint, every card/HUD reveal, and the last `0.1 s`.
For each still check:
- [ ] headline/kicker, chapter badge and captions do not overlap each other or the subject (in `diorama`, check `cite` does not collide with active captions at `y 1350–1380`)
- [ ] frame 0: headline (2D) or Editorial Kicker (`diorama`) visible and the subject big; no card is ever on screen empty
- [ ] if `outro` is enabled, the end card frame (last line + 0.5 s) is clean; for `diorama` (`"outro": ""`), the closing CTA & loop transition are clean
- [ ] `check` prints `ok` (or every warning is understood)
- [ ] impact frames (2D stamp landing/burst/flash, or 3D physical impact + secondary sparks/dust) look punchy without obscuring text
- [ ] nothing important under the right-side Shorts buttons (`x > 960, y 1000–1700`) or lower Shorts UI (`y > 1600` in 2D; below compact bottom HUD cards in `diorama`)
- [ ] text is readable at phone size (try a 270 px wide copy of the still)
- [ ] no empty or "dead" frame: something always moves (camera drift, idle animation, current, particles; in `diorama`, no frozen 3D subject >3 s)
- [ ] the first and last frames look the same (loop)
- [ ] 2D: colours from `C` / topic palette, ink outlines, consistent stroke weight; `diorama`: clean PBR/clay lighting, soft shadows, zero z-fighting, zero empty void background

### Visual Gate Checkpoint (MANDATORY STOP BEFORE FULL RENDER)

**NEVER run `python build_video.py <id>` (full MP4 render) before the human approves the Visual Gate.**

1. Complete your own visual self-check above on `build/<id>/preview.png` and key `build/<id>/stills/*.png` first, and fix any issues (overlaps, framing, lighting, `check` warnings) before showing it to the human.
2. **STOP and ask for explicit human approval:** present `build/<id>/preview.png` (and key stills or thumbnail if already made) and ask whether the contact sheet / Visual Gate matches their expectations or needs revisions.
3. Wait for the human's explicit approval before moving to Section 4. Do not skip this gate even if `check` prints `ok` or the stills already look clean — only skip if the human explicitly told you in advance to render straight through without a visual gate check.

## 4. Render and verify

- `python build_video.py <id>` (use `workers=` to fit the machine; for `diorama` WebGL renders on modest GPU/RAM, start with `workers=2` or `workers=3`).
- Check the result: `ffprobe` duration ≈ script length and frame count ≈ `duration × fps` (60 default, or 30 when `script.json` sets `"fps": 30`, as recommended for `diorama`); extract 3 frames with
  ffmpeg (`-ss <t> -frames:v 1`) at a key impact, a card/HUD beat, and the end, and look at them.

## 5. Metadata (`topics/<id>/meta.md`)

- **Judul:** 3 options, ≤ 60 characters, curiosity without lying, Indonesian. e.g. "Kenapa Burung Gak Kesetrum di Kabel Listrik?"
  No hype words (luar biasa, mengejutkan, wajib tahu), no ALL-CAPS words beyond one short accent, no emoji, no em dash.
- **Deskripsi:** 2–3 sentences of summary that state what the video shows (the same anti-slop rules as the
  script in `skills/tulis-naskah/SKILL.md`: no invented specifics, sources named, no filler or generic send-off),
  then "Sumber:" with the URLs from `sources.md`, then every
  disclaimer the channel's `RULES.md` requires (finance: "Konten edukasi, bukan ajakan investasi…";
  health: "Informasi umum, bukan pengganti saran dokter.").
- **Hashtag:** `#shorts` plus 3–4 specific ones (`#faktaunik`, `#mitosataufakta`, topic tags).

## 6. Hand over

Set the status to `video` in `ideas.md`, then ask with `request_user_input` that the human watches
`output/<id>.mp4` and reads `meta.md`. Only the human sets `siap-upload`.
Run the `buat-thumbnail` skill next if it was not done.
