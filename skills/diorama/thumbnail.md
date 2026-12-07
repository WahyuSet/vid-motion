# diorama / thumbnail — Dual-Mode 3D Diorama Thumbnail

Input: a `diorama` topic with a working `topics/<id>/scenes.js`.
Output: `drawThumbnail()` in `scenes.js` and `output/<id>-thumbnail.jpg` (1080×1920, < 2 MB).

**Always offer both official modes** to the human (unless they already specified Mode A or Mode B). You can support both cleanly in one `drawThumbnail()` by checking `if (D.thumbBgData)` first for Mode B and falling back to Mode A!

## Mode A — `By Scene 3D` (Offline Three.js Render)

Use the 1-line `D3.renderThumb(t, { pos, look, fov })` helper — it positions the camera, updates projection & matrixWorld (so `D3.project()` is exact), runs `draw3D(t, D3)`, renders, and flushes GPU (`gl.finish()`). Stickman 3D cameo is optional in Mode A.

```js
function drawThumbnail() {
  D3.renderThumb(K.impactBeat, { pos: [3.2, 2.8, 7.2], look: [0, 0.8, 0], fov: 36 });
  const pt = D3.project(0, 0.5, 0);
  return {
    world: '',
    ui: titleText('KENAPA REL\n*PAKAI BAJA?*', 540, 340, 144, 940, 22) +
        hudTag('18 ton di titik sekoin', 10, 0, 560, 1460, { target: pt, dotCol: C.yellow, size: 34 }),
  };
}
```

## Mode B — `AI Ilustrasi (By Prompt)` + Crisp SVG Typography

1. **Official Channel Style (Full-Bleed Seamless 9:16 + Tactile 3D Subject + Expressive Green-Headed Stickman):**
   - **Never** write horizontal divider phrases (e.g., "top 30% band") that make image models draw a split bar.
   - **Mandatory brand anchor:** include the 3D green-headed Stickman (`#8BD36E`) in the foreground with a strong shocked/amazed expression and optional topic-fitting attire:
   ```text
   One continuous unified full-bleed 9:16 vertical stylized 3D diorama render in high-detail Pixar / Blender Cycles matte clay-toy style, extending seamlessly from the very bottom edge to the very top edge with ZERO horizontal seams, ZERO top sky bars, ZERO framed panels.
   Dramatic heroic low-angle macro perspective showing [GIANT HERO SUBJECT + TACTILE PHYSICAL MECHANISM / SPARKS / FOCAL GLOW], resting on a richly textured miniature cutaway base at the bottom.
   Standing prominently in the lower-right foreground: a cute high-detail stylized 3D stickman mascot with a smooth round fresh-green head (#8BD36E), expressive large glossy eyes and SHOCKED / AMAZED open-mouth expression (one hand gripping his headgear or raised in disbelief, the other arm pointing sharply at the glowing focal detail), slim dark charcoal cylindrical stick limbs, [OPTIONAL TOPIC ATTIRE: e.g., bright yellow hard hat and orange reflective vest].
   Cinematic daylight + warm golden rim lighting, crisp micro-textures, soft depth of field in the upper background so external bold typography reads cleanly over the upper area.
   STRICT NEGATIVE: NO text, NO letters, NO numbers, NO arrows, NO UI boxes, NO watermarks, NO horizontal split seams, NO solid-color header strip, NO borders.
   ```
2. **Generate via `image-generator` subagent** (`invoke_subagent`, `TypeName: "image-generator"`). Copy the saved image to **`topics/<id>/thumb-bg.jpg`** (or `.png`). If replacing an existing file with a different extension, delete the stale `thumb-bg.*` or set `"thumbnail": {"bg": "thumb-bg.jpg"}` in `script.json` (auto-detect checks `png` → `jpg` → `jpeg` → `webp`).
3. **Quota/failure fallback:** if `image-generator` fails or is out of quota, immediately give the complete prompt above to the human so they can generate externally and save to `topics/<id>/thumb-bg.jpg`.
4. **Composite crisp SVG text & arrow** using `thumbBg() + thumbTopScrim()` in `world` (hides `#gl` and guarantees high title contrast) and `titleText()` + `thumbArrow()` in `ui`:
   ```js
   function drawThumbnail() {
     if (D.thumbBgData) {
       return {
         world: thumbBg() + thumbTopScrim(),
         ui: titleText('KENAPA REL\n*PAKAI BAJA?*', 540, 260, 146, 940, 22) +
             thumbArrow(220, 560, 420, 960, { col: '#F5B83D', bend: -95 }),
       };
     }
     // Fallback to Mode A (By Scene 3D)
     D3.renderThumb(K.impactBeat);
     return { world: '', ui: titleText('KENAPA REL\n*PAKAI BAJA?*', 540, 340, 142, 940, 22) };
   }
   ```

## Render & 180 px Feed-Size Check

```bash
python build_video.py <id> thumb
python -c "from PIL import Image; Image.open('output/<id>-thumbnail.jpg').resize((180, 320)).save('build/<id>/thumb-small.png')"
```

Inspect both `output/<id>-thumbnail.jpg` and `build/<id>/thumb-small.png` via `read_file`:
- [ ] 2–4 word title asks/teases without spoiling the answer and reads clearly at 180 px wide
- [ ] Main 3D subject + mystery detail read immediately; nothing important below `y 1550` or bottom-right Shorts UI
- [ ] In Mode B, Stickman's green head & shocked/amazed expression read cleanly; no AI text/seams
- [ ] File size is under 2 MB
