---
name: buat-thumbnail
description: Design and render the Shorts thumbnail (output/<id>-thumbnail.jpg) for a video by adding drawThumbnail() to topics/<id>/scenes.js, then check it at feed size. Use after buat-video, or when a thumbnail needs to be made or redone.
---

# buat-thumbnail — one strong cover image

Input: a topic with a working `topics/<id>/scenes.js`. Output: `drawThumbnail()` in that file and
`output/<id>-thumbnail.jpg` (1080×1920, under 2 MB).
Reference: `drawThumbnail()` at the end of `topics/burung-listrik/scenes.js`.

## Rules that make people tap

1. **One idea, one subject.** The main object of the story, big, in the middle (screen y 600–1400).
   Reuse the video's drawing functions at a larger scale; never draw something that is not in the video.
2. **2–4 words of title**, in `ui` (above the paper texture), with `titleText(text, 540, ~420, 160–180, 980, 24–26)`.
   One `*yellow*` part. It asks or teases; it does **not** give away the answer.
   Good: "20.000 VOLT / KOK SANTAI?", "MANDI MALAM / BIKIN REMATIK?". Bad: "Burung tidak tersetrum karena beda tegangan".
3. **Emotion or Focal Contrast.** For mascot channels, the mascot reacts (`shock`, or `verdict` for myth/fact-check topics), placed beside the subject, not covering it. For no-mascot channels (`sejarah`, `diorama`), let a dramatic hero angle, glowing cutaway detail, or scale contrast carry the visual hook.
4. **Point at the mystery.** A red/amber circle (`C.accent` or `C.yellow`, stroke ~12), glowing focal accent, or crisp arrow on the key detail.
5. **Contrast.** A bold background behind the subject (sunburst rays, a strong colour block, a dark or saturated
   field; never beige on beige); dark ink outlines;
   effects (lightning, sparks, smoke) get an ink outline so they do not wash out.
6. **Safe areas.** Nothing important below y 1550 or in the bottom-right corner (Shorts UI).
7. **Show where.** The place that makes the question make sense must be visible (a ceiling for "kok nggak jatuh?",
   a wire for "kok nggak kesetrum?"). Don't put a bare horizontal band right under the title: it reads as a divider.
8. **Insets only if they read at 180 px.** A zoom lens or detail circle must still be recognisable at feed size;
   otherwise drop it and use a short label ("2 JUTA BULU") with an arrow.

`drawThumbnail()` returns `{ world, ui }`: `world` is drawn under the paper texture and vignette,
`ui` above them. Use fixed times (e.g. `const t = 1.3`) for poses and animated parts.

## Mode Thumbnail untuk Channel Diorama 3D (2 Pilihan Resmi)

Untuk topik `diorama`, **selalu tawarkan 2 pilihan** kepada user (kecuali user sudah menyebut pilihannya):

### Pilihan A — `By Scene 3D` (Langsung dari Three.js)
- Di `drawThumbnail()`, posisikan kamera hero 3/4 dramatis lewat `D3.camera` / `draw3D(t, D3)` / `D3.renderer.render(D3.scene, D3.camera)` (+ `gl.finish()`), lalu kembalikan `{ world: '', ui: titleText(...) + hudTag(...) / thumbArrow(...) }`.
- Cepat, offline 100%, dan identik dengan model 3D di video.

### Pilihan B — `AI Ilustrasi (By Prompt)` (Generate lewat `image-generator` + Fallback Prompt)
1. **Standar Gaya Resmi Channel Diorama (Full-Screen Seamless + High-Detail Tactile Object + Stickman Ekspresif):**
   Susun prompt **1 gambar penuh menyatu 9:16 (*continuous full-bleed edge-to-edge*)** — **JANGAN** menulis frasa pemisah pita atas (seperti "top 30% band") yang sering membuat model AI menggambar garis potong horizontal. Wajib menyertakan **karakter Stickman 3D berkepala hijau (`#8BD36E`)** dengan **ekspresi kuat (kaget/tercengang/penasaran, bukan senyum datar)** dan **atribut opsional sesuai topik**:
   ```text
   One continuous unified full-bleed 9:16 vertical stylized 3D diorama render in high-detail Pixar / Blender Cycles matte clay-toy style, extending seamlessly from the very bottom edge to the very top edge with ZERO horizontal seams, ZERO top sky bars, ZERO framed panels.
   Dramatic heroic low-angle macro perspective showing [SUBJEK UTAMA RAKSASA + MEKANISME FISIKA/PERCIKAN/GLOW FOKAL YANG SANGAT DETAIL & TAKTIL], resting on a richly textured miniature cutaway ground/base at the bottom.
   Standing prominently in the lower-right foreground: a cute high-detail stylized 3D stickman mascot with a smooth round fresh-green head (#8BD36E), expressive large glossy eyes and SHOCKED / AMAZED open-mouth expression (one hand gripping his headgear or raised in disbelief, the other arm pointing sharply at the glowing focal detail), slim dark charcoal cylindrical stick limbs, [OPSIONAL ATRIBUT TOPIK: e.g., wearing a bright yellow construction hard hat and orange reflective safety vest with silver stripes].
   Cinematic daylight + warm golden rim lighting, crisp micro-textures, soft depth of field in the upper background so external bold typography reads cleanly over the upper area.
   STRICT NEGATIVE: NO text, NO letters, NO numbers, NO arrows, NO UI boxes, NO watermarks, NO horizontal split seams, NO solid-color header strip, NO borders.
   ```
2. **Generate langsung lewat subagent `image-generator`** (`invoke_subagent`, `TypeName: "image-generator"`). Karena `image-generator` menyimpan hasil `.jpg` di direktori artifact, salin file hasil tersebut ke **`topics/<id>/thumb-bg.jpg`** (atau `.png`).
3. **Fallback jika kuota habis / gagal:** apabila `image-generator` gagal atau kuota habis, **jangan berhenti tanpa solusi** — segera tampilkan prompt lengkap di atas kepada user agar user bisa men-generate di luar (Gemini/Flow/Midjourney) lalu menyimpannya ke `topics/<id>/thumb-bg.png`.
4. **Render teks & panah lewat SVG `#ui` (bebas typo AI):** di `drawThumbnail()`, gunakan `thumbBg()` di `world` (otomatis memuat `topics/<id>/thumb-bg.png` dan menyembunyikan `#gl`) lalu gambar `titleText(...)` + opsional `thumbArrow(x1, y1, x2, y2)` di `ui`:
   ```js
   function drawThumbnail() {
     return {
       world: thumbBg(),
       ui: titleText('KENAPA REL\n*PAKAI BAJA?*', 540, 330, 146, 940, 22) +
           thumbArrow(260, 620, 460, 1080, { col: '#F25C2A', bend: -90 }),
     };
   }
   ```
   *(Jika ingin bisa berpindah antara Mode A & Mode B tanpa hapus kode, cek `if (D.thumbBgData) return { world: thumbBg(), ui: ... }` lalu fallback ke kamera Three.js di bawahnya!)*

## Render and check

```bash
python build_video.py <id> thumb
python -c "from PIL import Image; Image.open('output/<id>-thumbnail.jpg').resize((180, 320)).save('build/<id>/thumb-small.png')"
```

Look at both images (`read_file`). At 180 px wide (feed size):
- [ ] the title is still readable
- [ ] you can tell what the subject is and what the mystery is
- [ ] the mascot's emotion reads
- [ ] the file is under 2 MB (the command prints the size)

Fix and re-render until all pass. If you cannot view images, ask the human to look at both files.

## Hand over

Mention the thumbnail path in your report. For Shorts, the human uploads it in the YouTube mobile app
("Edit sampul"); some accounts can only pick a frame from the video.
