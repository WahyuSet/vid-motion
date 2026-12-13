# diorama / naskah — Research, Oral Script & Peta Aksi

Input: an idea `id` in `ideas.md` with channel `diorama` and status `disetujui`. If not `disetujui`, stop.
Output: `topics/<id>/sources.md`, `topics/<id>/script.json`, `topics/<id>/plan.md`, status `naskah` in `ideas.md`.

## 1. Research (`topics/<id>/sources.md`)

- Read `channels/diorama/RULES.md` and the idea block in `ideas.md`.
- Verify **every claim and number** with primary sources (peer-reviewed papers, agencies, official standards, universities) or two independent credible sources.
- Write `topics/<id>/sources.md`: one bullet per claim (Indonesian summary, exact supporting figure/quote, URL). Drop any claim where sources conflict or lack solid backing.

## 2. Write the Oral Script (`topics/<id>/script.json`)

Use the canonical schema in `skills/diorama/SKILL.md`:
`"channel": "diorama"`, `"style": "diorama"`, `"format": "deep"`, `"fps": 30`, `"gap": 0.16`, `"pause": 0.22`, `"music": false`, `"voice": {"provider": "file"}`, `"captions": {"words": 5, "mode": "active", "y": 1360}`, `"tail": 1.6`, `"outro": ""`.

### Duration Tiers (45–150 s total, 3–5 phases)
- **Short:** `45–60 s` (3 bab, ~8–11 lines, ~100–130 words)
- **Single-Mechanism Explainer (default for "kenapa / cara kerja"):** `75–95 s` (4 bab, 12–16 lines, ~160–200 words)
- **Layered Deep Mystery (multi-world topics only):** `100–150 s` (4–5 bab, 18–24 lines, ~220–290 words)

### Narrative Rules
- **Write ONE flowing oral story first (Causal Chain, NOT fact-slides):** every phase must grow out of the previous phase's question or physical failure, linked with natural spoken connectors (`tapi`, `coba`, `nah`, `ternyata`, `makanya`) — never slide transitions (`Selanjutnya…`, `Keuntungan lainnya…`).
- **Hook (< 2 s, line 1):** state the paradox/question immediately, matching the thumbnail title and visible in 3D from frame 0.
- **VO for Ears, 3D Visuals for Eyes:** keep voice-over conversational with everyday physical analogies; put dense codes, formulas, and citations in `sources.md` and `meta.md` (`Sumber:`) — **never** add 2D HUD cards or `cite()` boxes over the clean video screen. Only concise physical 3D world signs (`D3.make.diegeticSign`) may be placed sparingly on 3D props when helpful.
- **Mark 1–2 keywords per line** with `*stars*` (≤ 3 words per pair). Keep `hold` minimal (`0–0.25 s` only on big physical impacts).
- **Closing CTA + Loop:** close with a callback to the opening image (seamless loop) + a warm spoken comment-prompting CTA whose phrasing varies from the last 3 `diorama` videos (e.g., `"Besok mau bahas *apa lagi*? Tulis di kolom komentar ya!"` — never `"Jangan lupa like dan subscribe"`).
- **Prose Filter (Anti-Slop + Humanizer):** apply `antislop-copywriting` + `humanizer-indonesia` (register santai) when those skills are installed; always enforce these inline rules:
  - Zero textbook calques: `sehingga` → `jadi`, `sedangkan` → `sementara`/`tapi`, `memiliki` → `punya`, `melampaui` → `jauh di atas`, `merupakan`/`yaitu` → cut, `bertumpu pada` → `numpu di`, `menyalurkan` → `ngalirin`/`nyebar`.
  - Vary spoken sentence length (**4–12 words**); split heavy clauses; give sentences active actors.
  - Zero hype words (`luar biasa`, `menakjubkan`, `wajib tahu`), zero signposting (`Di video kali ini…`, `Yuk kita bahas…`), zero vague experts (`kata para ahli`), zero invented specifics.
  - Clean TTS text: **no** em dashes (`—`), **no** en dashes (`–`), **no** ALL-CAPS emphasis, **no** emojis, **no** quotation marks in `vo`.

## 3. Beat Plan (`topics/<id>/plan.md`)

Write two sections (do **not** duplicate a 2D beat table):
1. **`## Dunia`**: design **lean Stage-Cut 3D Stages (`P1`, `P2`, `P3`…)** centered at `(0, 0, 0)` with full 3-layer backgrounds (sky dome, terrain/walls, focused hero rigs — zero void and zero 1,000-line static background clutter). Give genuinely distinct visual mechanisms or scale changes their own stage via `'cut'` or `'slide'` blur instead of toggling tiny add-ons on one static prop. Concise 3D diegetic plaques (`D3.make.diegeticSign`) may be attached to props sparingly; keep the 2D screen clean (**only subtitle + watermark**). (Stickman cameo is optional & low-priority.)
2. **`## Peta Aksi` (Show What You Say — Continuous 3D Action & Camera Flow):**
   ```markdown
   | Baris | Klausa Narasi | Aksi Fisik 3D Berproses | Gerak Sekunder / Partikel | Kata Pemicu (40% awal) | Kamera (Sudut + Gerak Dinamis) |
   ```
   Every physical verb (*melindas, pecah, patah, penyok, retak, melentur, membal, menekan, merapat, mengunci, membelok, bergeser, mengalir*) must map to an **unmistakable close/medium 3D mechanical transformation** triggered in the **first 40%** of its sentence, continuing visibly across the beat (never a 0.5 s pop followed by stillness, and never a 5 cm micro-shift from afar), paired with secondary mechanical FX (`sparks`, `dustPuffs`, `heatVapor`, `rubbleBurst`, `flowAlong`) and **continuous camera motion** (no static holds > 2.5 s).

## 4. Estimate Duration (Do NOT Run Edge TTS)

**Never synthesize voice with Edge TTS.** All narration is voiced externally by the human and aligned via Whisper later:
- Estimate spoken duration directly from total word count (~2.2–2.4 words/sec in casual Indonesian + `gap`/`hold`):
  - Short (`45–60 s`): ~100–135 words
  - Single-Mechanism Explainer (`75–95 s`): ~160–215 words
  - Layered Deep Mystery (`100–150 s`): ~220–320 words
- Check that every number and technical word is written the way it should be spoken aloud.

## 5. Self-Check, Worksheet Approval & Full Narration Handover

- [ ] Every factual claim and number maps to a bullet in `sources.md`
- [ ] Line 1 hooks in < 2 s; 1 flowing causal oral story; `"fps": 30`, `"gap": 0.16`, `"pause": 0.22`, `"music": false`, `"voice": {"provider": "file"}`, `"outro": ""`
- [ ] Passed prose filter: zero calques, zero `—`/`–`/ALL-CAPS/emojis/quotes, 1–2 `*keywords*` per line, varied closing CTA phrasing
- [ ] `plan.md` has `## Dunia` + complete `## Peta Aksi` with 40%-trigger verbs & 2-layer secondary motion
- [ ] Local Indonesian reference included; ending loops back to frame 0

1. Set status to `naskah` in `ideas.md`, present the **worksheet** (`script.json` lines, word-count duration estimate, `plan.md` summary, and `sources.md`) to the human, and **stop for approval**. Only the human sets `naskah-ok`.
2. **Once the human confirms the worksheet (`naskah-ok`),** run:
   ```bash
   python build_video.py <id> narasi
   ```
   Hand over the full clean narration (`output/<id>-narasi.txt` **and** paste the full clean text block directly in chat so the human can copy-paste it into their external TTS tool), and **stop to wait for the human's audio file** (`topics/<id>/voice/full.mp3`, `.wav`, or `.m4a`). Do **not** run `preview` or build `scenes.js` until the audio file is provided.
