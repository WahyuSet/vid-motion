---
name: tulis-naskah
description: Research an approved idea and write its voice-over script (topics/<id>/script.json), its sources and a beat plan, then stop for human approval. Use when an idea in ideas.md has status disetujui and a script is needed.
---

# tulis-naskah: research and script one approved idea

Input: an idea `id` whose status in `ideas.md` is `disetujui`. If it is not, stop and say so.
Output: `topics/<id>/sources.md`, `topics/<id>/script.json`, `topics/<id>/plan.md`, status `naskah`.

## 1. Research

- Read `AGENTS.md` (content rules, script schema), the idea block in `ideas.md`, and the channel's
  `channels/<channel>/RULES.md` (allowed sources, neutrality, required disclaimers). Its rules win.
- Read the sources fully with `web_fetch`; search for more until **every claim** you will say is backed by
  two independent credible sources, or one authoritative primary source.
- Write `topics/<id>/sources.md`: one bullet per claim: the claim in Indonesian, the exact supporting
  sentence or number, and the URL. Note anything sources disagree on; leave such claims out of the script.
- Numbers: use the source's number and unit, rounded honestly ("sekitar", "lebih dari"). No invented statistics.

## 2. Write the script (`topics/<id>/script.json`)

Follow the schema in `AGENTS.md`: `"style": "paper"` (or `"style": "diorama"` for channel `diorama`) and `"channel": "<channel>"`.
- **Standard Short (40–60 s):** 9–11 entries, ~80–100 words total (`cicaktahu`, `tikus`, `stickman`, `sejarah`).
- **Deep Multi-Chapter Short (`"format": "deep"`, channel `diorama`):** total target **45–150 s (3–5 bab)** across three tiers per `channels/diorama/RULES.md` — **Short 45–60 s (3 bab)**, **Single-Mechanism Explainer 75–95 s (4 bab, 12–16 entries, ~160–200 words — default for "kenapa / cara kerja")**, or **Layered Deep Mystery 100–150 s (4–5 bab, 18–24 entries, ~220–290 words)**. Set `"fps": 30`, `"gap": 0.16`, `"pause": 0.22`, `"outro": ""` (no end card), and minimal `hold` (0–0.25 s only on big physical impacts). Organize into **3–5 phases** with short Editorial Kicker headlines (`eyebrow`, `title` 2–4 words with 1 `*starred*` highlight, `tone: 'amber' | 'red' | 'blue' | 'green'`).
  - **Write 1 seamless oral story first (Causal Investigation Chain, NOT disconnected fact-slides):** every phase must grow directly out of the previous phase's question or failure (*e.g., 18-ton coin-sized contact → concrete shatters → ordinary iron snaps or dents → aluminum fatigues → high-carbon steel flexes & rebounds + bonus low friction + ballast system*), then split into lines. Read the full text aloud before splitting: if any transition sounds like changing a PowerPoint slide ("Keuntungan besar lainnya...", "Selanjutnya..."), rewrite it as a natural spoken link (`tapi`, `coba`, `nah`, `ternyata`, `makanya`).
  - **VO for Ears, HUD for Eyes (Light Cognitive Load):** keep VO conversational with concrete everyday analogies; move standard codes, regulation numbers, and dense metallurgy/chemistry labels (`PM 60`, `EN 13674`, `R260`, `megapascal`, `proses Bessemer 1856`) into on-screen **HUD cards & `cite` pills** instead of reciting them all aloud.
  - **Comment-Prompting Closing CTA (`diorama`):** end the last line with a warm, organic comment hook right after the loop callback (avoid generic `"Jangan lupa like dan subscribe"`), varying the phrasing from the last 3 videos (e.g. `"Besok mau bahas *apa lagi*? Tulis di kolom komentar ya!"`).
  - **Prose filter for `diorama`:** apply `antislop-copywriting` + `humanizer-indonesia` (register santai) when those skills are available; otherwise enforce these rules directly before finalizing:
    - Zero calques and zero textbook connectors: replace `sehingga` → `jadi`, `sedangkan` → `sementara`/`tapi`, `memiliki` → `punya`, `melampaui` → `jauh di atas`, `merupakan`/`yaitu` → cut, `bertumpu pada` → `numpu di`, `menyalurkan` → `ngalirin`/`nyebar`.
    - Vary spoken sentence length naturally (**4–12 words** per sentence; split heavy 18-word clauses).
    - Zero em dashes (`—`), zero en dashes (`–`), zero ALL-CAPS emphasis, zero invented specifics.
  - **Original voice:** keep `vid-motion`'s investigative curiosity voice — never copy another channel's catchphrases or roleplay templates.

Story formula:
1. **Hook (line 1, < 2 s):** the question or surprising claim of the whole video, said first, and visible from
   frame 0. "Kok cicak nggak jatuh dari langit-langit?" beats "Cicak ini santai jalan terbalik" (the question came
   4 s late there). The thumbnail title and line 1 should ask the same thing.
2. **Set-up (line 2):** the puzzle. "Tapi burung ini santai saja. Kok bisa?"
3. **The belief + verdict:** what people think, then "Faktanya, itu *mitos*!" (or "*fakta*!"), for the mitos-fakta format.
   For fakta-unik, line 3 is the first surprising fact.
4. **Mechanism (2–3 lines):** the why, in one simple idea the viewer can picture.
5. **Proof / consequence (1–2 lines):** a number with a source, an experiment, a real example.
6. **Synthesis (1 line):** a sentence the viewer can repeat.
7. **Takeaway (last line):** a local tip or call to comment; it must lead naturally back to the opening picture (loop).

Style:
- Casual spoken Indonesian ("kamu", "kok", "ya"); short sentences; no jargon without explaining it.
- Mark 1–2 keywords per line with `*stars*` (never more than 3 words inside one pair).
- Say numbers the way they should be read; check them after synthesis.
- No absolute medical claims ("pasti sembuh"); suggest seeing a doctor when health is involved.
- Use `hold` (0.3–0.9) after lines that need a longer visual (a card, a reveal, an explosion).

### Write like a person, not a model (from the antislop copywriting rules)

The voice is the channel's: casual, curious, "kamu", "kok", "ya". Keep that voice; scrubbing AI tells must not
leave a flat, sterile script. Look for clusters of the tells below, not single words.

- **Never invent a specific.** No number, name, date, study or quote that is not in `sources.md`. A precise-looking
  made-up fact is worse than a vague true one. If a line needs a detail you do not have, find a source or write
  the plain version.
- **Name the source, not "the experts".** Not "kata para ahli" / "menurut penelitian" / "studi membuktikan", but
  "menurut Dewan Madu Amerika", "studi tahun 2011 pada 36 ribu orang". (The belief line is the exception:
  "banyak yang bilang" / "katanya" is how you state the myth before checking it.)
- **No empty hype words:** luar biasa, menakjubkan, fakta mengejutkan, rahasia besar, wajib tahu, revolusioner,
  ternyata selama ini kita salah, dijamin, "yang akan mengubah hidupmu". Say the concrete thing instead:
  "jari tokek punya dua juta bulu" beats "fakta luar biasa tentang tokek".
- **No signposting or channel-talk at the start.** Not "Di video kali ini…", "Yuk kita bahas…", "Simak sampai
  habis!", "Jujur aja…", "Gini lho…". The first words are the hook itself.
  **One exception, the channel's own greeting:** when `channels/<channel>/channel.json` has a `"sapaan"`, it is
  the channel's identity. Say it word for word at the start of line 2, right after the hook (never before it),
  once per video: line 1 "Kenapa Gunung Kawi dikaitkan dengan pesugihan?", line 2 "Yuk, kita telusuri! Makam di
  puncaknya…". Channels without a `"sapaan"` keep no greeting at all.
- **No filler or stacked hedges.** Cut "perlu diketahui bahwa", "pada dasarnya", "dalam hal ini", "adapun",
  "yang mana". One qualifier per claim ("sekitar", "bisa"), never "mungkin bisa jadi".
- **Give every sentence an actor.** "Otak mengunci otot", not "otot dikunci"; "gula menyedot air dari kuman",
  not "air tersedot". Passive only when the actor truly does not matter.
- **No formula rhythm:** no "Bukan cuma X, tapi juga Y" in every video, no forced lists of three, no run of
  three punchy fragments ("Nggak lengket. Nggak mengisap. Nggak ajaib."), no aphorisms ("Madu adalah bahasa
  alam"). One short punch line is fine. Mix short and longer sentences, the way people talk.
- **No generic send-off:** not "Semoga bermanfaat", "Semoga sehat selalu", "Jangan lupa like dan subscribe".
  End on the last concrete thing: a tip, a question, or a callback to the hook.
- **Clean text for the voice:** no em dashes (`—`), no ALL-CAPS words for emphasis, no emojis, no quotation
  marks in `vo`. TTS reads them badly and captions show them. Emphasis comes from `*keyword*` (1–2 per line).

### Vary from the last videos

Read the last three rows of the channel in `ideas.md` and their `script.json` before writing. Do not repeat:
- **the hook shape.** Rotate: a direct question ("Kok cicak nggak jatuh?"), a startling number ("Dua juta bulu
  di satu jari."), a "Pernah…?" situation, a wrong belief said straight and then corrected, a scene described
  in one line. The tag "Masa sih?" at most once per three videos.
- **the closing shape.** Rotate: a local tip, a question to the viewer, a callback that loops to the hook, one
  bonus fact. Health lines still point to a doctor when RULES.md requires it, but say it in a new way and keep
  it short (the description carries the full disclaimer). For `diorama`, keep the loop + comment CTA from
  `channels/diorama/RULES.md`, but vary the CTA phrasing across videos.
- **the verdict words.** "Faktanya, itu mitos!" is one option; "Ternyata kebalikannya", "Setengah benar",
  "Sains bilang beda" are others.

### Draft, audit, final

1. **Draft** the lines, then read them aloud at the TTS pace.
2. **Audit**, answering two questions in a sentence each: "What here sounds machine-written?" and "Does any line
   state a fact, number, name or date that is not in `sources.md`?"
3. **Final:** fix both, then search the file for `—`, `–` and ALL-CAPS words one last time.

## 3. Beat plan (`topics/<id>/plan.md`)

- **For 2D channels (`cicaktahu`, `tikus`, `stickman`, `sejarah`):** a table with one row per script line (visual,
  camera, 2–4 word headline, chapter icon, mascot role — at least hook/verdict/ending for mascot channels — and
  sound cues), plus a short `## Dunia` section describing what the single continuous world contains and where
  things sit. Prefer one memorable visual analogy (like the water tanks in burung-listrik).
- **For `diorama` (3D):** instead of the 2D table above, write `## Dunia` (the 3D zones and full backgrounds) +
  **`## Peta Aksi` (Show What You Say)** as a single unified table before coding:
  `| Baris | Klausa Narasi | Aksi Fisik 3D Berproses | Gerak Sekunder / Partikel | Kata Pemicu (40% awal) | Kamera (Sudut + Gerak) | Kicker (eyebrow / title / tone) |`
  Every physical verb (*melindas, pecah, patah, penyok, retak, melentur, membal, memipih, menyebar*) must map to an
  actual visible 3D actuator/deformation triggered in the first 40% of its sentence AND paired with continuous
  secondary mechanical life (sparks, rubble bounce, dust, heat vapor, suspension bounce, marching arrows).

## 4. Check the length

Create a minimal `topics/<id>/scenes.js` (see "Minimal topic stubs" in `AGENTS.md` — use the **3D `diorama` stub**
for `diorama` so `mode3D()` activates the `diorama` theme) and run `python build_video.py <id> preview`.
This synthesizes the voice. Read `build/<id>/tts/scene*.json`:
- Total length **40–60 s** for standard Shorts, or **45–150 s** for `diorama` (45–60 s Short / 75–95 s default explainer / 100–150 s deep mystery). Cut or add words to fit.
- Every number and unusual word was read correctly (compare the `w` entries with your text).

## 5. Self-check, then stop

- [ ] every factual sentence maps to a bullet in `sources.md`
- [ ] hook is the video's question/claim, under 2 s; verdict present for mitos-fakta
- [ ] one sentence per line where possible; for standard Shorts 45–55 s is the sweet spot (the end card adds ~2.4 s when `outro` is on; `diorama` uses `"outro": ""`)
- [ ] no invented specifics; every source named (no "kata para ahli"); no hype words, filler, signposting or
      generic send-off; no em dashes, ALL-CAPS emphasis, emojis or quotes in `vo`
- [ ] hook shape, closing shape (or CTA phrasing for `diorama`) and verdict words differ from the channel's last three videos
- [ ] duration fits the channel format (40–60 s standard, or 45–150 s with 3–5 phases for `diorama`); 1–2 keywords per line
- [ ] local reference somewhere; ending loops back to the opening picture
- [ ] for `diorama`: written as 1 flowing oral story first, prose-filtered (`antislop-copywriting` + `humanizer-indonesia` register santai, or the inline rules above), `"fps": 30`, `"gap": 0.16`, `"outro": ""`, and `plan.md` includes `## Dunia` + `## Peta Aksi`

Set the idea's status to `naskah` in `ideas.md`, then ask with `request_user_input`: show the script lines,
the duration, and the source list, and ask for approval or changes. Only the human sets `naskah-ok`.
