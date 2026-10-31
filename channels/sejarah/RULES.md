# Channel Sejarah — rules (sejarah Indonesia, tempat, tokoh, tradisi)

No mascot. Theme **arsip** (aged archive paper, sepia, serif titles on paper strips, typewriter captions, an
oxblood archive stamp). The picture is carried by realistic props drawn in code: gradients, soft blurred
shadows, highlights (old maps, coins, letters with seals, quill and ink, compass, ships, lanterns, spice sacks,
sepia photo frames, a timeline ribbon). Channel: **Jejak Arsip** (`@jejakarsip`), greeting "Yuk, kita telusuri!"
(`channel.json`).

These rules are stricter than `AGENTS.md` and win over it.

## Accuracy and sources
- Sources, best first: ANRI, Perpusnas, museums and cagar budaya records (Kemendikbud), peer-reviewed journals
  and history books, keraton or official records, Britannica; established news (Kompas, Tempo, Detik, Antara,
  The Jakarta Post) to report what happened or what someone stated. Write every claim with its source in
  `sources.md`.
- Every year and date appears on screen (headline, card or `cite`). When sources give different years, either
  say "menurut …" or leave the year out.
- Separate the record from the story: legends, oral tradition and beliefs are said as such ("menurut cerita
  turun-temurun", "dipercaya sebagian peziarah"), never as fact.

## Sensitive history and belief
- Neutral on contested history (for example 1965, regional conflicts): give the main accounts with their
  sources, take no side, no blame on groups.
- No SARA framing. Religious sites and practices are described with respect: what people do and why, in their
  own words or a caretaker's; never mock, never endorse supernatural claims (pesugihan, kesaktian).
- No glorifying violence or war; no graphic depiction of death or injury.
- Real people are shown as silhouettes, statues, signatures or objects linked to them, never as an invented
  face or a copied photograph.

## Formats
- `jejak` (the story of one place or object), `asal-usul` (where a name, word or custom comes from),
  `tokoh` (one person's role, with dates), `mitos sejarah` (a popular belief → stamp `TERCATAT` / `BELUM
  TERBUKTI` → the record).
- Stamps use the seal style of the theme: `TERCATAT`, `ARSIP`, `BELUM TERBUKTI`, `MENURUT CERITA`.

## Layout (arsip): one readable hero per beat
Paper on paper gets busy and pale fast. Every still must pass these, checked at phone size (a 270 px wide copy):
- **One hero per beat.** Each line has one main object (a photo print, a document, a map, a prop) that fills
  60–85 % of the frame width (650–920 px on screen) between screen y 560 and 1380. Other pieces are small,
  behind or beside it, and leave with the beat; never more than three pieces on screen.
- **Readable text.** Anything the viewer should read is at least 40 px on screen (world size × zoom): card
  bodies 40–48 px, card titles 52–64 px, labels 34 px minimum. Fine print that only adds texture (ledger lines,
  stamps, handwriting) may be smaller, but then it must not carry a fact. Write at most three short lines per
  card; the narration and headline carry the rest.
- **Nothing cut by the frame edge** except a deliberate background layer (a map or paper running off-frame).
  Keep heroes 60 px inside the frame and out of the Shorts UI (x > 960 between y 1000 and 1700).
- **Frame 0 hooks.** The headline is on from t = 0 and the hero of line 1 is already big and centred; no
  empty or half-faded opening.
- **Contrast.** Behind the hero, darken the paper a little (a soft vignette or a darker desk tone) so it lifts
  off the page; one accent colour per video (oxblood by default) for stamps, threads and the key word.
- **Archive photos are heroes**, shown at 650 px wide or more with their caption and credit; never a thumbnail
  in a corner.
- **Move every 3–5 s**: a camera push, a new hero sliding in, or a thread drawing to the next one.

## Real archive images (exception to "everything is drawn" in AGENTS.md)
- This channel may use real photos, maps, paintings and documents, but only with a clear reuse license:
  public domain, CC0, CC BY or CC BY-SA (Rijksmuseum, Leiden/KITLV, Nationaal Archief, Wikimedia Commons,
  Library of Congress, own photos). Never images found through a search engine without a license.
- Ask the human before downloading: list each file with its title, source page, author, license and size.
- Keep files in `topics/<id>/assets/` and list every one in `topics/<id>/assets.md` (file, what it shows,
  source URL, author, license, credit needed).
- Treat them to fit the arsip look (sepia, deckle-edged print, tape, slow zoom) and caption every print with
  what and when it shows, plus a credit line on screen; CC BY / CC BY-SA credits also go in the description,
  and an adapted CC BY-SA image stays under CC BY-SA.
- Caption only what the source says the image shows; never present a photo of one place as another.
- Real images support the story; drawn props, cards and thread carry it, so the video is not a slideshow.
