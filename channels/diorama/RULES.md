# Channel Diorama 3D — rules (sains, geografi, cara kerja, fenomena dunia)

Theme **diorama** (Three.js 3D stylized diorama + **clean screen: ONLY active-word yellow captions + watermark** inside video). Signature 3D character: **green-headed Stickman (`D3.make.stickman`)**
with topic-relevant attire (`gear: 'none' | 'proyek' | 'lab'`) — **low-priority optional cameo (0–1× max) inside
videos**, **mandatory brand anchor in Mode B AI thumbnails**. Channel name, handle and `watermark`
can be filled in `channel.json` once finalized.

These rules are stricter than `AGENTS.md` and win over it.

## Visual direction
- **3D diorama carries the picture (Stage-Cut, Lean Builds & 3/4 Diorama Framing):** stylized low-poly/architectural
  models, geological or mechanical cutaways, 3D wireframe scale comparisons, real soft shadows (`D3.studioLights`),
  procedural surface materials (`D3.mat` / `D3.tex.*`), and **Stage-Cut staging (`D3.stage` + `D3.setStages` with
  `'cut'` / `'slide'` blur)** so each visual beat/location builds cleanly at `(0, 0, 0)` (give genuinely distinct
  setups their own stage instead of cramming 5+ toggles onto one static prop). Keep `scenes.js` focused
  (~350–650 lines): invest geometry detail in the **hero mechanism**, not hundreds of static background props.
- **3/4 Diorama Framing (the picture must read as 3D):** place the camera at **25–55° azimuth** from the hero's front
  axis and **20–40° elevation** above its base, so **at least 2 sides of the hero** and its **ground/base contact**
  are visible and the silhouette is cut by the frame on **no more than 1 side**. A pure frontal (or pure side/top)
  view is allowed only as a **≤ 1.5 s accent**. The hero still dominates: **45–70% of the safe-zone height**
  (`y 420–1380`). When two machines share a stage, truck/orbit onto Machine A during its beat, then onto Machine B
  for the next — never park one camera over both while they sit still.
- **Lens:** `fov` **48–60** for medium and close shots (engine default is `52`); `fov` **40–45** only for a distant
  establishing shot. Never go below 40 (telephoto flattens the diorama into a 2D card).
- **Mandatory parallax:** every stage has a **foreground element** between camera and hero (rock, rail, plant,
  base edge) and at least **1 truck or `orbit` move**, so near and far layers slide past each other. A pure
  push-in may fill at most **half of a beat**.
- **Light & depth come from the engine — do not flatten them:** use the `D3.studioLights` presets as they are (the
  key light now follows the camera automatically; options `{ keyAngle, follow, fog, legacy }`) and **never raise the
  hemisphere fill** to brighten a scene. Fog is automatic. `D3.post({ dof, ao, vignette, grade })` (AO, tilt-shift
  DOF, vignette, grade) is on by default; tune it, do not turn it off (`D3.post(false)`) without a reason. When the
  hero changes inside a stage, move focus with a `focus` value on the `setCamera3D` keyframe.
- **No 2D devices inside the 3D world:** no transparent tint planes, no flat "laser" lines, no plaques parallel to
  the screen. Show the idea with real deformation, `emissive` edges, shaded 3D arrows (`flowArrows`), or a
  `diegeticSign` mounted on a prop and turned **≥ 20°** away from the camera.
- **Materials:** hero props use `D3.make.roundBox(w, h, d, { radius, segments })` with `D3.mat(kind, opts)`
  (`concrete`, `metal`, `plastic`, `rock`, `soil`, `water`); raw `BoxGeometry` is for background filler only.
- **Continuous Dynamic Camera Motion (Ban Long Static Holds):** chain purposeful camera moves across every beat
  (`D3.setCamera3D` with `dur` spanning ~75–100% of each beat: truck, crane, `orbit`, or a push-in for at most half
  the beat; static camera
  gaps must stay **`<= 2.5 s`** — enforced by `build_video.py check`). After every `dur: 0` cut at a stage
  transition, immediately start a continuous camera push/orbit/track (`at: cut + 0.05`). Do **not** park one wide
  camera over two separate machines — punch/truck into each active rig individually! Reserve `drift: 0` only for
  brief `<= 0.5 s` impact snaps; use default living drift (`0.10–0.14`) elsewhere.
- **Show What You Say & Continuous 2-Layer Action (Anti-Patung):** every physical verb spoken in the script must
  trigger an **unmistakable, large-scale 3D physical change** right on the hero mechanism inside the safe zone
  (`x: 10–86%`, `y: 22–72%`) within the first 40% of its sentence — never fake verbs with tiny 5 cm shifts or subtle
  color tints from afar, and never run a 0.5 s one-shot animation then freeze the rest of the sentence. Pair every
  beat with **2 layers of continuous motion**: (1) progressive hero action (`D3.anim.lift` interior reveal, `spin`,
  compression/snap, elastic bow & crack open, sliding wedge lock, `flowAlong` curved streams) and (2) secondary
  feedback (`sparks`, `rubbleBurst`, `dustPuffs`, `heatVapor`, `flicker`, water waves) plus concise 3D diegetic
  world plaques (`D3.make.diegeticSign`, angled ≥ 20° and mounted on a prop) sparingly where physical numbers help.
- **Clean Screen Policy (Video = ONLY Subtitle + Watermark):** keep `setHeadlines([])`, `setChapters([])`, and
  `drawOverlay(t) { return ''; }` empty inside video frames — **NO Editorial Kicker, NO 2D HUD cards, bars,
  counters, charts, floating tags, CTA pills, or `cite` banners over the 3D video**. Only active-word captions
  (`captions.mode: "active"`, `y: 1360`) and `watermark` appear on video. (Titles, arrows, and badges belong only in
  `drawThumbnail()`.)
- **Signature 3D Character (Optional Cameo in Video, Mandatory in AI Thumbnails):** the **green-headed
  Stickman** (`D3.make.stickman({ height, gear, armPose, face })`) is mandatory in Mode B AI thumbnails as a brand
  anchor; inside videos it is **low-priority & optional (0–1× scale cameo max)** only when human size adds real
  insight. Do **not** force Stickman into the ending frame.
- **Captions, Audio & Outro:** default `"mode": "active"` (bold white text with crisp outline + solid warm-yellow
  box sliding behind the spoken word), centered at `y 1350–1380`. Keep `"outro": ""` (no end card; end seamlessly
  looping back to frame 0), `"fps": 30`, **`"music": false`**, and **`"voice": {"provider": "file"}`** (human
  external TTS aligned via Whisper — **never use Edge TTS**).
- **No paper grain, no rubber stamps, no cloning competitor layouts.**

## Duration, narration, and thumbnails
- **Total duration: 45–150 s (3–5 bab)** across three tiers: **Short (45–60 s, 3 bab)**, **Single-Mechanism
  Explainer (75–95 s, 4 bab — default for "kenapa / cara kerja")**, and **Layered Deep Mystery (100–150 s,
  4–5 bab — only when a topic spans multiple distinct world layers)**.
- **VO for Ears, 3D Visuals for Eyes (Light 1-Breath Oral Narrative):** write the entire script first as ONE flowing
  spoken causal story using everyday physical analogies (not encyclopedia slides). Keep dense codes and heavy
  jargon (`PM 60`, `EN 13674`, `R260`) out of the voice-over and only put concise physical benchmarks on 3D prop
  plaques (`diegeticSign`) if truly helpful; save full citations for `sources.md` and `meta.md` (`Sumber:`). Apply
  `antislop-copywriting` and `humanizer-indonesia` (register santai) when available (otherwise enforce the inline
  prose rules in `skills/tulis-naskah/SKILL.md`), keep `"gap": 0.16`, `"pause": 0.22`, minimal `hold` (0–0.25 s),
  and close with a natural comment-prompting CTA (spoken in VO; no HUD CTA pill) flowing into the visual loop.
- **Verify every number and study:** record every claim and source in `sources.md` and list the sources in
  `meta.md` (YouTube description) — do **not** put `cite()` boxes over the clean video screen.
- **Separate belief/history from measurement:** label historical accounts cleanly ("Menurut catatan sejarah")
  and scientific measurements neutrally. Respectful, non-SARA.
- **Dual-Mode Thumbnails:** support both **Mode A (`By Scene 3D`)** and **Mode B (`AI Ilustrasi`)** via
  `image-generator` (with external-prompt fallback if quota is exhausted) featuring the green-headed Stickman
  with optional topic attire; titles and arrows are rendered crisply in SVG `#ui` on thumbnails only.
- **Skill & Reference implementation:** always follow `skills/diorama/SKILL.md` (dedicated 3D workflow, separate
  from 2D skills). See `topics/demo-diorama/` (Stage-Cut v4 clean blueprint) and
  `topics/kenapa-bendungan-melengkung/` (full clean multi-stage production example).
