# Channel Diorama 3D — rules (sains, geografi, cara kerja, fenomena dunia)

Theme **diorama** (Three.js 3D stylized diorama + Editorial Diorama Kicker + dark-UI SVG HUD overlay +
active-word yellow captions). Signature 3D character: **green-headed Stickman (`D3.make.stickman`)**
with topic-relevant attire (`gear: 'none' | 'proyek' | 'lab'`) — **rare functional cameo (1–2× max) inside
videos**, **mandatory brand anchor in Mode B AI thumbnails**. Channel name, handle and circular `badge`
can be filled in `channel.json` once finalized.

These rules are stricter than `AGENTS.md` and win over it.

## Visual direction
- **3D diorama carries the picture (Stage-Cut & No Miniature Framing):** stylized low-poly/architectural
  models, geological or mechanical cutaways, 3D wireframe scale comparisons, real soft shadows (`D3.studioLights`),
  procedural surface textures (`D3.tex.*`), and **Stage-Cut staging (`D3.stage` + `D3.setStages` with `'cut'` /
  `'slide'` blur)** so each location builds cleanly at `(0, 0, 0)`. Frame subjects near/medium (`35–65%` of safe
  height, never distant miniature wide shots) with `hold → move → hold` camera rhythm (`D3.setCamera3D`).
- **Show What You Say & Continuous Mechanical Motion (Anti-Patung):** every physical verb spoken in the script
  must happen physically in 3D inside the safe zone (`x: 10–86%`, `y: 26–72%`) triggered within the first 40%
  of the sentence. Never leave the main 3D subject frozen for >3 seconds while only the camera pans; pair
  every beat with **2 layers of mechanical motion**: (1) progressive physical action (`D3.anim.lift` interior wall
  reveals, `spin`, multi-stage impact, wheel rolling + suspension bounce, elastic flex, `flowAlong` curved streams)
  and (2) secondary mechanical feedback (sparks, rubble bounce, dust puffs, rising heat vapor, flicker, vibration)
  plus 3D diegetic world labels (`D3.make.diegeticSign`). Never animate a state change without showing its
  physical cause, and never spoil a solution before the problem finishes.
- **Editorial Diorama Kicker (top-left, 0–22% frame):** use `setHeadlines([])` and
  `setChapters([{ at, phase?, eyebrow, title, tone, scrim }])` (starting at `at: 0`) with a subtle adaptive top
  gradient scrim (`'dark'` default, `'light'` for bright studio scenes), mini segmented progress bar,
  phase-colored dot + eyebrow, and a crisp 2–4 word phase headline with 1 `*starred*` accent pill (`tone: 'red'`
  problem/failure, `'blue'` mechanism/solution, `'amber'` fact/scale/hook, `'green'` payoff/system). Keep **3–5
  logical phases**; if you toggle `scrim` mid-phase, share the same `phase` id (or identical `eyebrow` + `title`)
  so the progress bar & `01/0N` counter stay accurate.
- **Clean modern dark-UI HUD (`#131A2E`):** ticking hook counters (`hudCounter`), comparison bars (`hudBars`),
  threshold line charts (`hudChart`), closing comment CTA pill (`hudCtaPill`), and projected 3D→2D callout
  pills (`hudTag` + `D3.project`). Never overload one frame with more than 2 HUD widgets at once. Keep bottom
  HUD cards compact around `y 1540–1585` (height ≤ 180 px, `x ≤ 960`) so they stay clear of active captions
  above (`y 1350–1380`) and Shorts UI on the right/bottom. `cite()` defaults safely to `y = 1520` in `diorama`
  (pass `y = 1690` when stacked below a bottom card).
- **Signature 3D Character (Optional Cameo in Video, Mandatory in AI Thumbnails):** the **green-headed
  Stickman** (`D3.make.stickman({ height, gear, armPose, face })`) with topic-appropriate attire is mandatory in
  Mode B AI thumbnails as a brand anchor; inside the video it is **low-priority & optional (0–1 functional
  scale cameo max)** so viewers stay 100% focused on the 3D mechanical explanation. Do **not** force Stickman
  into the ending frame.
- **Captions, Audio & Outro:** default `"mode": "active"` (bold white text with crisp outline + solid warm-yellow
  box sliding behind the spoken word), centered at `y 1350–1380`. Keep `"outro": ""` (no end card; end on the
  comment CTA + seamless loop), `"fps": 30` (recommended for 3D WebGL render speed), **`"music": false`** (no BGM
  by default), and **`"voice": {"provider": "file"}`** (user generates external TTS from `output/<id>-narasi.txt`,
  saves to `topics/<id>/voice/full.*`, then pipeline aligns word timings via Whisper — **never use Edge TTS**).
- **No paper grain, no rubber stamps, no cloning competitor layouts.**

## Duration, narration, and thumbnails
- **Total duration: 45–150 s (3–5 bab)** across three tiers: **Short (45–60 s, 3 bab)**, **Single-Mechanism
  Explainer (75–95 s, 4 bab — default for "kenapa / cara kerja")**, and **Layered Deep Mystery (100–150 s,
  4–5 bab — only when a topic spans multiple distinct world layers)**.
- **VO for Ears, HUD for Eyes (Light 1-Breath Oral Narrative):** write the entire script first as ONE flowing
  spoken causal story using everyday physical analogies (not encyclopedia slides). Keep standard codes,
  regulation numbers, and heavy jargon (`PM 60`, `EN 13674`, `R260`, `MPa`) on screen in **HUD cards/citations**
  rather than reciting them all in the voice-over. Apply `antislop-copywriting` and `humanizer-indonesia`
  (register santai) when available (otherwise enforce the inline prose rules in `skills/tulis-naskah/SKILL.md`),
  keep `"gap": 0.16`, `"pause": 0.22`, and minimal `hold` (0–0.25 s), and close with a natural comment-prompting
  CTA (vary the phrasing from the last 3 videos, e.g. `"Besok mau bahas *apa lagi*? Tulis di kolom komentar ya!"`)
  flowing cleanly into the visual loop.
- **Verify every number and study:** cite primary papers, agencies, or institutional reports in `sources.md` and
  on screen with `cite('Nama dkk., Tahun', t, t0, t1, y)` at the exact beat the number is spoken.
- **Separate belief/history from measurement:** label historical accounts cleanly ("Menurut catatan sejarah")
  and scientific measurements with their source. Neutral, respectful, non-SARA.
- **Dual-Mode Thumbnails:** support both **Mode A (`By Scene 3D`)** and **Mode B (`AI Ilustrasi`)** via
  `image-generator` (with external-prompt fallback if quota is exhausted) featuring the green-headed Stickman
  with optional topic attire; titles and arrows are always rendered crisply in SVG `#ui`.
- **Skill & Reference implementation:** always follow `skills/diorama/SKILL.md` (dedicated 3D workflow, separate
  from 2D skills). See `topics/demo-diorama/` (compact v3 blueprint using the Diorama 3D Kit) and
  `topics/rel-kereta-baja/` (full multi-zone production example).
