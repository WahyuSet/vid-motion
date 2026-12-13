# Beat Plan — jakarta-ambles (diorama, 4 bab, ±92 s)

Bab: (1) hook + belah tanah, baris 1–4 · (2) air tanah disedot, lempung merapat, baris 5–12 · (3) akibat dan cara bertahan, baris 13–16 · (4) solusi + CTA, baris 17–19.

## Dunia

Tiga panggung Stage-Cut, masing-masing berpusat di `(0, 0, 0)`. Semuanya mengikuti aturan kedalaman v5: kamera 3/4 (azimut 25–55°, elevasi 20–40°, fov 50–55), setiap panggung punya props latar depan untuk parallax, prop hero memakai `D3.make.roundBox` + `D3.mat`, dan `D3.studioLights('day')` dipakai apa adanya (key light mengikuti kamera, fog otomatis, `D3.post` aktif). Layar video bersih: hanya subtitle aktif + watermark.

1. **`P1 = D3.stage('kota')`: blok diorama permukiman pesisir yang dipotong.**
   - Permukaan: deretan 5–6 rumah kecil (`roundBox` + `D3.mat('plastic')`, atap berwarna), jalan aspal (`D3.tex.asphalt`), tiang listrik, satu gedung tinggi 8+ lantai di belakang, laut + tanggul di ujung belakang (latar).
   - Penampang depan (`D3.anim.lift` membuka tutup tanah): lapisan berselang-seling, yaitu tanah urug di atas, 2 lapis **lempung** (`D3.mat('soil', { color: '#8C6B52' })`, tebal) dan 2 lapis **pasir berair** (`D3.mat('soil', { color: '#D8C08A' })` + kilau air). Setiap lapis lempung adalah mesh terpisah yang `scale.y`-nya bisa dikurangi (merapat), dan semua yang di atasnya ikut turun.
   - **Sumur bor**: pipa vertikal dari pompa kecil di halaman rumah sampai ke lapisan pasir, dengan `D3.make.flowAlong` air naik di dalam pipa, dan rotor pompa (`D3.anim.spin`).
   - **Potongan pembesar** melayang di samping blok: kubus lempung yang diperbesar, berisi butir pipih (`InstancedMesh` keping) dengan tetes air (`D3.make.particles`) di sela-selanya, dibingkai cincin kaca pembesar 3D. Air keluar lewat `flowAlong`, dan keping-kepingnya merapat (jarak antarkeping mengecil).
   - Latar depan: pagar rendah dan pot tanaman di tepi depan blok (blur DOF).
   - Patokan visual penurunan: tiang ukur kecil bercat di depan rumah dan garis muka laut biru tipis di dinding tanggul.
2. **`P2 = D3.stage('skala')`: tiang ukur 4 meter.** Halaman beton dengan tiang ukur tinggi bergaris tiap 1 m, plakat `D3.make.diegeticSign('1974')` di puncak dan `('2010')` di bawah. Ada rumah setinggi tiang yang turun perlahan menyusuri tiang sampai 4 m, cameo Stickman (`gear: 'proyek'`, tinggi 1,78 m) berdiri di samping sebagai skala manusia, dan debu (`dustPuffs`) di dasar rumah. Latar depan: kerucut lalu lintas.
3. **`P3 = D3.stage('pesisir')`: tanggul, laut pasang, dan rumah pompa.** Penampang pesisir: laut di kanan (`D3.mat('water')`, muka air naik-turun sebagai pasang), tanggul beton (`roundBox` + `D3.mat('concrete')`), daratan permukiman di kiri yang **lebih rendah dari muka laut**, waduk + rumah pompa dengan **3 pompa** (rotor `spin`) yang membuang air lewat pipa melengkung (`flowAlong` tebal) melewati tanggul ke laut. Daratan dan tanggul bisa diturunkan bersama untuk baris 16. Latar depan: perahu nelayan kecil di sisi laut, tumpukan karung pasir di sisi darat.

Transisi: `P1 → P2` slide x (baris 10), `P2 → P1` slide x (baris 12), `P1 → P3` slide x (baris 13), `P3 → P1` slide x (baris 17), dan akhir video kembali ke pose pembuka `P1` untuk loop.

## Peta Aksi

| Baris | Klausa Narasi | Aksi Fisik 3D Berproses | Gerak Sekunder / Partikel | Kata Pemicu (40% awal) | Kamera (Sudut + Gerak Dinamis) |
|---|---|---|---|---|---|
| 1 | Tiap tahun, sebagian tanah *Jakarta* turun beberapa senti. Kok bisa? | Seluruh permukiman `P1` turun perlahan beberapa senti relatif terhadap tiang ukur dan garis muka laut di tanggul | Debu tipis di kaki rumah, retak kecil muncul di jalan | `tahun` | Hero 3/4 kanan atas (azimut ±35°, elevasi ±28°), orbit pelan ke kiri |
| 2 | Coba kita *belah* tanah di bawah rumah pesisir ini. | Tutup tanah depan terangkat/tergeser (`anim.lift`) menyingkap penampang | Kerikil kecil jatuh (`rubbleBurst`) di tepi potongan | `belah` | Crane turun dari atas ke depan-kanan penampang, sisi atas blok tetap terlihat |
| 3 | Di bawahnya ada lapisan *lempung* muda yang lunak, diselingi pasir berisi air. | Lapisan lempung berdenyut lembut (sedikit `scale.y`), lapisan pasir berkilau basah | Gelembung kecil di lapisan pasir (`particles`) | `lapisan` | Truck menyamping menyusuri penampang dari kiri ke kanan (parallax pagar depan) |
| 4 | Lempung itu mirip *spons* basah, pori-porinya penuh air. | Potongan pembesar muncul (scale 0→1) di samping blok: keping lempung renggang, tetes air mengisi celah | Tetes air bergoyang di celah keping | `spons` | Punch-in miring ke potongan pembesar, sudut 3/4 agar tebal kubusnya terbaca |
| 5 | Masalahnya, sumur bor terus nyedot *air tanah* dari bawah kota. | Pompa menyala (rotor `spin`), air naik di pipa sumur (`flowAlong`) dari lapisan pasir ke permukaan | Getar kecil pompa, cipratan di bak | `sumur` | Truck dari pompa di permukaan turun menyusuri pipa ke lapisan pasir |
| 6 | Tekanan di lapisan pasir turun, jadi air di pori lempung ikut *keluar*. | Di potongan pembesar, air mengalir keluar dari celah keping menuju pasir (`flowAlong` keluar) | Kilau lapisan pasir meredup | `tekanan` | Orbit pelan mengitari potongan pembesar |
| 7 | Butir lempungnya pun *merapat*, kayak spons yang diperas. | Keping lempung merapat kuat (jarak keping turun ±45%), kubus pembesar memendek | Tetes air terakhir terperas keluar | `butir` | Push-in pendek + sedikit truck ke kanan |
| 8 | Lapisannya jadi makin tipis, dan rumah di atasnya ikut *turun*. | Kedua lapisan lempung di penampang menipis, semua yang di atasnya (urug, rumah, jalan) turun bersamaan | `dustPuffs` di kaki rumah, retak dinding rumah melebar | `lapisannya` | Tarik mundur 3/4 supaya penampang + rumah terlihat utuh |
| 9 | Beban gedung juga ikut menekan, tapi *air tanah* salah satu biang terbesarnya. | Gedung tinggi menekan lapisan di bawahnya (panah 3D `flowArrows` ke bawah), lalu sorotan beralih ke pipa sumur yang masih menyedot | Panah tekan berdenyut, aliran pipa tetap jalan | `beban` | Truck dari gedung ke sumur, lateral |
| 10 | Di banyak titik, turunnya tiga sampai *sepuluh senti* per tahun. | Slide ke `P2`: rumah turun bertahap per tahun di tiang ukur (cincin penanda tiap tahun menyala) | Debu kecil tiap langkah turun | `turunnya` | Cut lalu orbit 3/4 rendah mengitari tiang ukur |
| 11 | Dalam 37 tahun, ada titik yang turun sampai sekitar *empat meter*. | Rumah meluncur turun sampai garis 4 m, Stickman di samping terlihat jauh lebih kecil dari tinggi penurunan | `dustPuffs` besar di akhir, plakat 2010 bergoyang | `tahun` | Crane naik dari dasar ke puncak tiang lalu turun lagi (tunjukkan 4 m) |
| 12 | Parahnya, lempung yang sudah merapat hampir nggak bisa *mengembang* lagi. | Slide balik ke `P1` potongan pembesar: air kembali mengalir masuk, tapi keping tetap rapat (tidak memuai) | Tetes air berkumpul di luar kubus | `lempung` | Truck pelan mengitari kubus pembesar |
| 13 | Jadi pas laut *pasang*, airnya gampang masuk ke daratan yang makin rendah. | Slide ke `P3`: muka laut naik (pasang), air melimpas ke daratan rendah dan menggenangi jalan | Riak air, busa kecil di tepi genangan | `pasang` | Cut 3/4 dari sisi laut, truck ke arah darat mengikuti air |
| 14 | Makanya pesisir Jakarta dijaga *tanggul* tinggi dan rumah pompa. | Tanggul naik dari tanah (`anim.lift` dy ke atas) memotong limpasan, rumah pompa tampak | Debu saat tanggul berhenti, cipratan di dinding tanggul | `tanggul` | Orbit dari sisi laut ke sisi darat melewati tanggul |
| 15 | Tiga pompa Waduk Pluit bisa buang *39 ribu liter* air per detik. | 3 rotor pompa berputar, air waduk dibuang lewat pipa lengkung (`flowAlong` tebal) melewati tanggul ke laut, muka waduk turun | Semburan air di ujung pipa, riak laut | `pompa` | Push-in 3/4 ke rumah pompa lalu tilt mengikuti pipa ke laut |
| 16 | Tapi tanggul cuma *nahan* air laut, tanahnya sendiri tetap turun. | Daratan + tanggul turun bersama perlahan, jarak muka laut ke puncak tanggul menyempit | Retak di kaki tanggul, debu | `tanggul` | Tarik mundur menyamping, laut dan darat terlihat sekaligus |
| 17 | Kuncinya, berhenti *nyedot* air tanah dan beralih ke air PAM. | Slide ke `P1`: pompa sumur berhenti, pipa ditutup (tutup pipa turun), pipa air PAM biru dari jalan mengalirkan air ke rumah (`flowAlong`) | Rotor pompa melambat sampai diam | `kuncinya` | Truck dari pipa sumur ke pipa PAM di jalan |
| 18 | Sejak 2023, gedung besar di zona tertentu sudah *dilarang* nyedot air tanah. | Gedung tinggi: sumurnya ditutup, plakat 3D `ZONA BEBAS AIR TANAH` di dinding gedung (miring ≥ 20° ke kamera) | Lampu status gedung berkedip hijau (`flicker`) | `gedung` | Orbit naik mengitari gedung 3/4 |
| 19 | Kalau di kotamu, tanahnya ikut *turun* juga nggak? Cerita di komentar ya! | Tutup tanah kembali menutup penampang, kota kembali ke pose pembuka | Debu tipis, rumah sedikit turun lagi (loop ke baris 1) | `kotamu` | Kembali mulus ke kamera hero `t = 0` |

## Catatan produksi
- Angka di layar hanya lewat plakat 3D yang menempel di prop (`1974`, `2010`, `4 m`, `ZONA BEBAS AIR TANAH`); tidak ada kartu HUD atau `cite`.
- Penurunan rumah di baris 1 dan 19 dibuat sama supaya loop mulus.
- Thumbnail: Mode A dari `P1` (penampang terbuka, rumah turun, tiang ukur), judul `TANAH JAKARTA\n*TURUN TIAP TAHUN?*`.
