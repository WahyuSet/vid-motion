# Channel Diorama 3D — rules (sains, geografi, cara kerja, fenomena dunia)

Theme **diorama** (Three.js 3D stylized diorama + Editorial Diorama Kicker + dark-UI SVG HUD overlay +
active-word yellow captions). Optional signature 3D character: **green-headed Stickman (`D3.make.stickman`)**
with topic-relevant attire (`gear: 'proyek' | 'lab' | 'none'`). Channel name, handle and circular `badge`
can be filled in `channel.json` once finalized.

These rules are stricter than `AGENTS.md` and win over it.

## Visual direction
- **3D diorama carries the picture:** stylized low-poly/architectural models, geological or mechanical cutaways,
  3D wireframe scale comparisons, real soft shadows (`D3.studioLights`), procedural surface textures (`D3.tex.*`),
  and varied 3D camera choreography (`D3.setCamera3D` with `hold`, `punch-in`, `pull-back`, `truck`, `E.whip`,
  and selective orbit).
- **Show What You Say & Continuous Mechanical Motion (Anti-Patung):** every physical verb spoken in the script
  must happen physically in 3D inside the safe zone (`x: 10–86%`, `y: 26–72%`) triggered within the first 40%
  of the sentence. Never leave the main 3D subject frozen for >3 seconds while only the camera pans; pair
  every beat with **2 layers of mechanical motion**: (1) progressive physical action (multi-stage impact, wheel
  rolling + suspension bounce, elastic flex-and-rebound, marching load arrows) and (2) secondary mechanical
  feedback (sparks, rubble bounce, dust puffs, rising heat vapor, subtle vibration). Never animate a state
  change without showing its physical cause, and never spoil a solution before the problem finishes.
- **Editorial Diorama Kicker (top-left, 0–22% frame):** use `setChapters([{ at, eyebrow, title, tone, scrim }])`
  with a subtle adaptive top gradient scrim (`'dark'` default, `'light'` for bright studio scenes), mini
  segmented progress bar, phase-colored dot + eyebrow, and a crisp 2–4 word phase headline with 1 `*starred*`
  accent pill (`tone: 'red'` problem/failure, `'blue'` mechanism/solution, `'amber'` fact/scale/hook,
  `'green'` payoff/system). Keep the kicker calm (identical `title`) across shots within the same phase.
- **Clean modern dark-UI HUD (`#131A2E`):** ticking hook counters (`hudCounter`), comparison bars (`hudBars`),
  threshold line charts (`hudChart`), and projected 3D→2D callout pills (`hudTag` + `D3.project`). Never
  overload one frame with more than 2 HUD widgets at once.
- **Signature 3D Character (Rare Functional Cameo Only):** the **green-headed Stickman**
  (`D3.make.stickman({ height, gear })`) with topic-appropriate attire is mandatory in AI thumbnails as a brand
  anchor, but inside the video keep appearances **rare and functional (1–2 cameos max, e.g., human-scale
  reference beside heavy machinery)** so viewers stay 100% focused on the 3D mechanical explanation.
- **Captions:** default `"mode": "active"` (bold white text with crisp outline + solid warm-yellow box sliding
  behind the spoken word), centered around y 1340–1380.
- **No paper grain, no rubber stamps, no cloning competitor layouts.**

## Duration, narration, and thumbnails
- Supports **Short (45–60 s, 3 bab)**, **Single-Mechanism Explainer (75–95 s, 4 bab — default for "kenapa / cara kerja")**, and **Layered Deep Mystery (100–150 s, 4–5 bab — only when a topic spans multiple distinct world layers)**.
- **VO for Ears, HUD for Eyes (Light 1-Breath Oral Narrative):** write the entire script first as ONE flowing
  spoken causal story using everyday physical analogies (not encyclopedia slides). Keep standard codes,
  regulation numbers, and heavy jargon (`PM 60`, `EN 13674`, `R260`, `MPa`) on screen in **HUD cards/citations**
  rather than reciting them all in the voice-over. Run BOTH `/antislop-copywriting` and `humanizer-indonesia`
  (register santai), keep `"gap": 0.16` and minimal `hold`, and close with a natural comment-prompting CTA
  (e.g. `"Besok mau bahas *apa lagi*? Tulis di kolom komentar ya!"`) flowing cleanly into the visual loop.
- **Verify every number and study:** cite primary papers, agencies, or institutional reports in `sources.md` and
  on screen with `cite('Nama dkk., Tahun', ...)` at the exact beat the number is spoken.
- **Separate belief/history from measurement:** label historical accounts cleanly ("Menurut catatan sejarah")
  and scientific measurements with their source. Neutral, respectful, non-SARA.
- **Dual-Mode Thumbnails:** support both **Mode A (`By Scene 3D`)** and **Mode B (`AI Ilustrasi`)** via
  `image-generator` (with external-prompt fallback if quota is exhausted) featuring the green-headed Stickman
  with optional topic attire; titles and arrows are always rendered crisply in SVG `#ui`.
