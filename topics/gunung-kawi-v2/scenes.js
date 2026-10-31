// Topic: siapa yang dimakamkan di Gunung Kawi, version 2 with real archive photos (assets.md) mixed into the drawn board
// An archive board seen from above: realistic props (old map, sepia photo frames with silhouettes, typed index
// cards, a timeline ribbon, a sealed family-tree letter, a candle, incense and flower petals, a news clipping)
// lie on aged paper. At the end the camera pulls back and red thread links them all.
// A map (0, 0) -> B Eyang Djoego (1000..1400) -> C Iman Soedjono (2150..2450) -> D pilgrims and 1 Suro (3150..3700)
// -> F clipping (4300, 0) -> whole board -> back to A.

Object.assign(C, {
  sheet: ['#F6ECD3', '#EAD9B4', '#D6BF92'], sepia: '#5A4126', ink2: '#3A2A1A', redInk: '#9B2A1E', string: '#B0281C',
  gold: ['#F3D58A', '#C99A3E', '#7E5A1E'], wood: ['#8A5A34', '#5E3A1F', '#3A2312'], wax: ['#C8463A', '#9B2A1E', '#5E140E'],
  photo: ['#D9C29A', '#B89A6C', '#6E5434'], card: '#FBF4E1', rule: '#9DB4C8', bronze: ['#D9A55A', '#9C6A2C', '#5A3A14'],
});

let K = {};
const DEFS = '';

// ---------- realistic props ----------



// ---------- real archive photos (assets.md lists source, author and license of each) ----------
const ASSET = '../topics/gunung-kawi-v2/assets/';
const PHOTOS = {
  kawi: { src: 'kawi-1900.jpg', w: 3840, h: 1982, crop: [470, 320, 1390, 1080], sepia: 1, gain: 1.45,
    caption: ['Gunung Kawi dari lembah Malang', '±1900–1935'], credit: 'Foto: N. Keasberry / Rijksmuseum (CC0)' },
  keraton: { src: 'keraton-kawi.jpg', w: 1920, h: 1440, crop: [0, 0, 1920, 1440], sepia: 0.75, gain: 1.1,
    caption: ['Keraton Gunung Kawi, 2014'], credit: 'Foto: Javanesecode, CC BY-SA 4.0' },
};
// readable sizes (world units); each beat's camera puts its hero at ~800 px wide, so these land at 36-48 px
const CAP = 30, CREDIT = 24;
// sepia (a = 1) or partly sepia (a < 1) as a colour matrix, with a little extra contrast
function sepiaFilter(id, a, gain = 1.08) {
  const S = [0.393, 0.769, 0.189, 0.349, 0.686, 0.168, 0.272, 0.534, 0.131], I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const m = S.map((v, i) => f(lerp(I[i], v, a)));
  return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m.slice(0, 3).join(' ')} 0 0 ${m.slice(3, 6).join(' ')} 0 0 ${m.slice(6, 9).join(' ')} 0 0 0 0 0 1 0"/>` +
    `<feComponentTransfer><feFuncR type="linear" slope="${f(gain)}" intercept="-0.03"/><feFuncG type="linear" slope="${f(gain)}" intercept="-0.03"/><feFuncB type="linear" slope="${f(gain)}" intercept="-0.03"/></feComponentTransfer></filter>`;
}
// a print of a real photo: deckle-edged paper, two strips of tape, slow Ken Burns zoom from t0, caption and credit
function photoPrint(key, x, y, w, h, rot, t, t0, { z1 = 1.12, panX = 0 } = {}) {
  const ph = PHOTOS[key], [cx, cy, cw, ch] = ph.crop, k = P(t, t0, 9, E.lin), z = lerp(1, z1, k);
  const vw = cw / z, vh = ch / z, vx = cx + (cw - vw) / 2 + panX * k, vy = cy + (ch - vh) / 2;
  const lines = ph.caption.length, capH = 30 + lines * (CAP + 8) + CREDIT + 14;
  const sf = uid('sp'), vg = uid('vg'), pw = w + 44, phh = h + capH + 44, paper = raggedRect(pw, phh, 31);
  let s = `<defs>${sepiaFilter(sf, ph.sepia, ph.gain)}${rg(vg, ['#000000', '#000000', '#2A1A0A'], '50%', '50%', '75%')}</defs>`;
  s += `<g transform="translate(0 ${f((phh - h) / 2 - 22)})">${dropShadow(paper, 16, 22, 0.38)}<path d="${paper}" fill="#F4EDDC"/><path d="${paper}" fill="none" stroke="#B9A47C" stroke-width="1.5"/></g>`;
  s += `<svg x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" viewBox="${f(vx)} ${f(vy)} ${f(vw)} ${f(vh)}" preserveAspectRatio="xMidYMid slice">` +
    `<image href="${ASSET + ph.src}" x="0" y="0" width="${ph.w}" height="${ph.h}" filter="url(#${sf})"/></svg>`;
  s += `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" fill="url(#${vg})" opacity="0.22"/>` +
    `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" fill="none" stroke="#2A1A0A" stroke-width="2" opacity="0.6"/>`;
  [0.2, 0.55, 0.8].forEach((u, i) => s += `<path d="M${f(-w / 2 + w * u)},${f(-h / 2)} l${f(8 - i * 6)},${f(h)}" stroke="#fff" stroke-width="1.2" opacity="0.22"/>`);
  ph.caption.forEach((c, i) => s += typed(c, -w / 2, h / 2 + 36 + i * (CAP + 8), CAP, C.ink2));
  s += typed(ph.credit, -w / 2, h / 2 + 40 + lines * (CAP + 8), CREDIT, C.sepia, 'start', 700);
  [[-w / 2 + 30, -h / 2 - 4, -32], [w / 2 - 30, -h / 2 - 4, 30]].forEach(([tx, ty, tr]) =>
    s += `<rect x="-70" y="-20" width="140" height="40" fill="#EFE4C4" opacity="0.72" transform="translate(${f(tx)} ${f(ty)}) rotate(${tr})"/>` +
      `<rect x="-70" y="-20" width="140" height="40" fill="none" stroke="#C8B78F" stroke-width="1" opacity="0.6" transform="translate(${f(tx)} ${f(ty)}) rotate(${tr})"/>`);
  return G(T(x, y, 1, rot), 1, s);
}

// old contour map of the mountain
function kawiMap(t) {
  let m = '';
  for (let k = 0; k < 7; k++) {
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const a = i / 40 * Math.PI * 2, r = 70 + k * 46 + 18 * Math.sin(a * 3 + k) + 12 * Math.cos(a * 5 - k * 0.7);
      d += `${i ? 'L' : 'M'}${f(40 + r * Math.cos(a) * 1.15)},${f(-60 + r * Math.sin(a))}`;
    }
    m += `<path d="${d}Z" fill="none" stroke="${C.sepia}" stroke-width="${k ? 2.5 : 3.5}" opacity="${f(0.75 - k * 0.06)}"/>`;
  }
  m += `<path d="M-380,300 C-200,250 -120,330 40,280 C180,240 260,330 400,300" fill="none" stroke="#5E7A86" stroke-width="7" opacity="0.6"/>`;
  m += serif('G. KAWI', 40, -60, 50, C.ink2, 800, 'middle', 'letter-spacing="4"') + serif('Kabupaten Malang', -330, -380, 40, C.sepia, 600, 'start', 'font-style="italic"');
  m += serif('Wonosari', 150, 110, 40, C.sepia, 600, 'middle', 'font-style="italic"') + `<circle cx="150" cy="150" r="7" fill="${C.ink2}"/>`;
  // compass rose
  m += G(T(-260, 300, 1), 0.8, `<circle r="46" fill="none" stroke="${C.sepia}" stroke-width="2"/><path d="M0,-58 L10,0 L0,58 L-10,0 Z" fill="${C.sepia}"/><path d="M-58,0 L0,-8 L58,0 L0,8 Z" fill="${C.sepia}" opacity="0.6"/>` + serif('U', 0, -76, 22, C.sepia));
  // red ink circle around the pesarean, drawn by hand at "dimakamkan"
  const p = P(t, K.dimakam - 0.2, 0.8, E.inOutCubic);
  const back = 1 - P(t, K.loop + 0.2, 0.6);
  if (p > 0 && back > 0) m += `<path opacity="${f(back)}" d="M215,150 C215,90 90,90 85,150 C80,215 220,215 220,148" pathLength="1" fill="none" stroke="${C.redInk}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="${f(1 - p)}"/>`;
  return sheet(0, 0, 820, 900, -3, m, { seed: 3 });
}



// timeline ribbon of the Java War
function ribbon(t) {
  const x0 = 830, x1 = 1480, y = 60, p = P(t, K.perang - 0.2, 0.9, E.outCubic), g = uid('rb');
  if (p <= 0) return '';
  const xe = lerp(x0, x1, p);
  let s = `<defs>${lg(g, ['#B8473A', '#8C2B1F', '#5E1A12'])}</defs>`;
  s += `<path d="M${x0 - 30},${y - 46} L${xe},${y - 46} L${xe + 30},${y} L${xe},${y + 46} L${x0 - 30},${y + 46} L${x0 - 10},${y} Z" fill="#000" opacity="0.3" filter="url(#b10)" transform="translate(10 14)"/>`;
  s += `<path d="M${x0 - 30},${y - 46} L${xe},${y - 46} L${xe + 30},${y} L${xe},${y + 46} L${x0 - 30},${y + 46} L${x0 - 10},${y} Z" fill="url(#${g})"/>`;
  s += `<path d="M${x0 - 20},${y - 26} L${xe},${y - 26}" stroke="#fff" stroke-width="2" opacity="0.3"/>`;
  [[K.y1825, x0 + 80, '1825'], [K.y1830, x1 - 90, '1830']].forEach(([tt, x, lab]) => {
    const q = pop(t, tt - 0.05, 0.4);
    if (q.o && x < xe) s += G(T(x, y, q.s), q.o, `<circle r="54" fill="${C.card}" stroke="#5E1A12" stroke-width="4"/>` + serif(lab, 0, 2, 38, '#5E1A12', 800));
  });
  if (p > 0.4) s += serif('PERANG JAWA', (x0 + x1) / 2, y, 38, C.card, 800, 'middle', `letter-spacing="5" opacity="${f(clamp((p - 0.4) * 3))}"`);
  return s;
}



// family-tree letter with a wax seal
function silsilah(t) {
  const n = [['Sultan Hamengkubuwono I', 'bertakhta 1755–1792', -200], ['keturunan', '', -60], ['R.M. Iman Soedjono', 'buyut', 110]];
  let m = serif('Soerat Kekantjingan', 0, -284, 42, C.ink2, 800, 'middle', 'font-style="italic"') + `<path d="M-200,-256 L200,-256" stroke="${C.sepia}" stroke-width="2"/>`;
  n.forEach(([a, b, yy], i) => {
    const q = pop(t, K.surat + 0.2 + i * 0.45, 0.4);
    if (!q.o) return;
    if (i) m += `<path d="M0,${n[i - 1][2] + 44} L0,${yy - 44}" stroke="${C.sepia}" stroke-width="3" stroke-dasharray="${i === 1 ? '8 8' : '0'}" opacity="${f(q.o)}"/>`;
    m += G(T(0, yy, q.s), q.o, `<rect x="-260" y="-42" width="520" height="84" rx="6" fill="#F8EEDA" stroke="${C.sepia}" stroke-width="2.5"/>` +
      serif(a, 0, b ? -12 : 0, i === 1 ? 30 : 36, C.ink2, i === 1 ? 600 : 800) + (b ? typed(b, 0, 24, 26, C.sepia, 'middle') : ''));
  });
  for (let k = 0; k < 4; k++) m += `<path d="M-230,${190 + k * 22} L${120 - k * 40},${190 + k * 22}" stroke="${C.sepia}" stroke-width="2" opacity="0.35"/>`;
  m += typed('Ngajogjakarta, 23 Juni 1964', -300, 292, 28, C.sepia);
  // wax seal: an irregular red blob with a pressed ring (a generic emblem, not the palace's)
  const sp = pop(t, K.y1964, 0.35), g = uid('wx');
  let blob = '';
  for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = 62 + 7 * Math.sin(a * 5) + 4 * Math.cos(a * 9); blob += `${i ? 'L' : 'M'}${f(r * Math.cos(a))},${f(r * Math.sin(a))}`; }
  if (sp.o) m += G(T(232, 228, sp.s), sp.o, `<defs>${rg(g, C.wax)}</defs><path d="${blob}Z" transform="translate(6 8)" fill="#000" opacity="0.35" filter="url(#b4)"/><path d="${blob}Z" fill="url(#${g})"/>` +
    `<circle r="40" fill="none" stroke="${C.wax[2]}" stroke-width="5" opacity="0.7"/><circle r="40" fill="none" stroke="#fff" stroke-width="2" opacity="0.25" transform="translate(-2 -2)"/>` +
    `<path d="M0,-24 L7,-7 L25,-7 L11,4 L16,22 L0,11 L-16,22 L-11,4 L-25,-7 L-7,-7 Z" fill="${C.wax[2]}" opacity="0.6"/>`);
  return sheet(2300, 330, 700, 660, 2, m, { seed: 9 });
}

// woven tray (tampah) with flower petals, and a bronze pot with incense sticks
function tampah(x, y, t) {
  const g = uid('tp');
  let s = `<defs>${rg(g, ['#E8CB8A', '#C9A15A', '#8E6A30'], '45%', '40%', '70%')}</defs>` + `<circle cx="${x + 16}" cy="${y + 22}" r="190" fill="#000" opacity="0.3" filter="url(#b10)"/>` +
    `<circle cx="${x}" cy="${y}" r="190" fill="url(#${g})"/>`;
  for (let r = 40; r < 190; r += 22) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#8E6A30" stroke-width="3" stroke-dasharray="10 6" opacity="0.6"/>`;
  s += `<circle cx="${x}" cy="${y}" r="186" fill="none" stroke="#6E4E1E" stroke-width="10"/>`;
  for (let i = 0; i < 46; i++) {
    const a = rnd(i * 3) * Math.PI * 2, r = 150 * Math.sqrt(rnd(i * 5 + 2)), col = ['#C8323A', '#E86A7A', '#FFFFFF', '#F5E7B8', '#D84A3A'][i % 5];
    s += `<ellipse cx="${f(x + r * Math.cos(a))}" cy="${f(y + r * Math.sin(a))}" rx="${f(10 + 6 * rnd(i))}" ry="${f(6 + 4 * rnd(i * 7))}" transform="rotate(${f(rnd(i * 11) * 180)} ${f(x + r * Math.cos(a))} ${f(y + r * Math.sin(a))})" fill="${col}" stroke="#5A2A1A" stroke-width="1" opacity="0.92"/>`;
  }
  return s;
}
function incense(x, y, t) {
  const g = uid('ic');
  let s = `<defs>${rg(g, C.bronze, '40%', '35%', '70%')}</defs><ellipse cx="${x + 16}" cy="${y + 24}" rx="120" ry="110" fill="#000" opacity="0.32" filter="url(#b10)"/>` +
    `<circle cx="${x}" cy="${y}" r="115" fill="url(#${g})"/><circle cx="${x}" cy="${y}" r="88" fill="#6E6258"/><circle cx="${x}" cy="${y}" r="88" fill="#BDB2A4" opacity="0.5"/>`;
  [[-30, -20], [0, 10], [28, -14], [-8, -38], [20, 30]].forEach(([dx, dy], i) => {
    const ang = -35 + i * 14, len = 150, ex = x + dx + len * Math.cos(ang * Math.PI / 180), ey = y + dy + len * Math.sin(ang * Math.PI / 180);
    s += `<path d="M${x + dx},${y + dy} L${f(ex)},${f(ey)}" stroke="#A8322A" stroke-width="7" stroke-linecap="round"/>` +
      `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(6 + 1.5 * Math.sin(t * 9 + i))}" fill="#FF8A3A"/><circle cx="${f(ex)}" cy="${f(ey)}" r="16" fill="#FF8A3A" opacity="0.3" filter="url(#b4)"/>`;
    for (let k = 0; k < 2; k++) {
      const u = ((t * 0.4 + i * 0.2 + k * 0.5) % 1);
      s += `<path d="M${f(ex)},${f(ey)} c${f(-20 + 40 * u)},-40 ${f(30 - 20 * u)},-80 0,${f(-140 * u - 30)}" fill="none" stroke="#FFFFFF" stroke-width="${f(10 + 16 * u)}" stroke-linecap="round" opacity="${f(0.35 * (1 - u))}" filter="url(#b10)"/>`;
    }
  });
  return s;
}

// a Javanese calendar page and a procession of silhouettes carrying a gunungan
function suroPage(x, y) {
  const m = `<rect x="-200" y="-230" width="400" height="80" fill="${C.redInk}"/>` + serif('SURO', 0, -190, 40, C.card, 800, 'middle', 'letter-spacing="8"') +
    serif('1', 0, 0, 200, C.ink2, 900) + typed('tahun baru Jawa', 0, 160, 36, C.sepia, 'middle');
  return sheet(x, y, 420, 500, -5, m, { seed: 13 });
}
function procession(t, x0, x1, y) {
  const u = P(t, K.kirab - 0.6, 3.6, E.lin);
  if (u <= 0) return '';
  let s = '';
  const walker = (x, k) => {
    const sw = 10 * Math.sin(t * 7 + k);
    return `<g transform="translate(${f(x)} ${y})"><circle cx="0" cy="-118" r="16" fill="#3A2812"/><path d="M-14,-100 L14,-100 L18,-30 L-18,-30 Z" fill="#3A2812"/>` +
      `<path d="M-8,-30 L${f(-8 + sw)},0 M8,-30 L${f(8 - sw)},0" stroke="#3A2812" stroke-width="10" stroke-linecap="round"/></g>`;
  };
  const head = lerp(x0, x1, u);
  for (let k = 0; k < 6; k++) {
    const x = head - k * 70;
    if (x < x0 - 40) continue;
    s += walker(x, k);
    if (k === 2) s += `<path d="M${f(x - 90)},-120 L${f(x + 90)},-120" transform="translate(0 ${y})" stroke="#5E3A1F" stroke-width="10"/>` +
      `<path d="M${f(x - 60)},${y - 125} L${f(x)},${y - 250} L${f(x + 60)},${y - 125} Z" fill="#5E7A3A"/><path d="M${f(x - 60)},${y - 125} L${f(x)},${y - 250}" stroke="#fff" stroke-width="3" opacity="0.3"/>`;
  }
  return `<g opacity="${f(clamp(u * 5))}">${s}</g>`;
}

// a news clipping with the caretakers' statement
function clipping(t) {
  let m = serif('Pengelola Pesarean:', -270, -210, 38, C.ink2, 800, 'start') + serif('"Bukan Pesugihan"', -270, -160, 44, C.ink2, 900, 'start', 'font-style="italic"');
  for (let k = 0; k < 12; k++) m += `<rect x="${k % 2 ? 20 : -270}" y="${-100 + Math.floor(k / 2) * 34}" width="${250 - (k % 3) * 30}" height="10" fill="${C.sepia}" opacity="0.35"/>`;
  const q = pop(t, K.berdoa - 0.1, 0.4);
  if (q.o) m += G(T(0, 200, q.s), q.o, `<rect x="-270" y="-50" width="540" height="100" fill="${C.yellow}" opacity="0.45"/>` + typed('peziarah datang', -250, -18, 36, C.ink2) + typed('untuk berdoa', -250, 24, 36, C.ink2));
  m += typed('Metro TV, 17 Juli 2026', -270, 285, 30, C.sepia);
  return sheet(4300, 0, 640, 660, 3, m, { seed: 21, cols: ['#F2EBDD', '#E3D7C0', '#CDBB98'] });
}

// pins on every item, linked by red thread at the end
const PINS = [[-60, -880], [150, 150], [1000, -705], [1300, -390], [1150, 20], [1150, 230], [2150, -675], [2300, 30], [3320, -680], [3150, -160], [3150, 410], [4300, -310]];
function thread(t) {
  if (t < K.s11 - 0.3) return '';
  let s = '';
  for (let i = 1; i < PINS.length; i++) {
    const p = P(t, K.s11 + 0.1 + i * 0.12, 0.35, E.outCubic);
    if (p <= 0) continue;
    const [ax, ay] = PINS[i - 1], [bx, by] = PINS[i], ex = lerp(ax, bx, p), ey = lerp(ay, by, p), mx = (ax + ex) / 2, my = (ay + ey) / 2 + 60 * p;
    s += `<path d="M${ax},${ay} Q${f(mx)},${f(my)} ${f(ex)},${f(ey)}" fill="none" stroke="#000" stroke-width="14" opacity="0.25" filter="url(#b4)" transform="translate(6 10)"/>` +
      `<path d="M${ax},${ay} Q${f(mx)},${f(my)} ${f(ex)},${f(ey)}" fill="none" stroke="${C.string}" stroke-width="9"/>`;
  }
  // gone again by the loop, so the last frame matches the first
  return G('', 1 - P(t, K.loop, 0.8), s + PINS.map(([x, y]) => pushPin(x, y)).join(''));
}

// ---------- setup ----------
const ICON = {
  pin: () => `<path d="M0,20 C-8,8 -16,0 -16,-8 A16,16 0 1 1 16,-8 C16,0 8,8 0,20 Z" fill="${C.accent}"/><circle cx="0" cy="-8" r="6" fill="#fff"/>`,
  frame: () => `<rect x="-18" y="-22" width="36" height="44" fill="#5E3A1F"/><rect x="-11" y="-15" width="22" height="30" fill="#D9C29A"/><circle cx="0" cy="-4" r="6" fill="#3E2C1A"/>`,
  scroll: () => `<rect x="-16" y="-20" width="32" height="40" fill="#F3E7CB" stroke="#5A4126" stroke-width="2"/><circle cx="10" cy="12" r="9" fill="#9B2A1E"/>`,
  incense: () => `<path d="M-10,18 L-4,-18 M0,18 L2,-20 M10,18 L8,-16" stroke="#A8322A" stroke-width="4"/><ellipse cx="0" cy="18" rx="18" ry="6" fill="#9C6A2C"/>`,
};

function setup(D) {
  const s = D.scenes;
  K = {
    pesugihan: s[0].at('pesugihan'),
    s2: s[1].start, siapa: s[1].at('siapa'), dimakam: s[1].at('dimakamkan'),
    s3: s[2].start, zakaria: s[2].at('zakaria'), eyang: s[2].at('eyang'),
    s4: s[3].start, dipo: s[3].at('diponegoro'), perang: s[3].at('perang'), y1825: s[3].at('1825'), y1830: s[3].at('1830'),
    s5: s[4].start, wafat: s[4].at('wafat'), y1871: s[4].at('1871'), lereng: s[4].at('lereng'),
    s6: s[5].start, raden: s[5].at('raden'), murid: s[5].at('murid'),
    s7: s[6].start, surat: s[6].at('surat'), y1964: s[6].at('1964'), buyut: s[6].at('buyut'),
    s8: s[7].start, jawa: s[7].at('jawa'), tionghoa: s[7].at('tionghoa'),
    s9: s[8].start, suro: s[8].at('suro'), kirab: s[8].at('kirab'),
    s10: s[9].start, bantah: s[9].at('membantah'), berdoa: s[9].at('berdoa'),
    s11: s[10].start, jejak: s[10].at('jejak'),
    loop: D.total - 1.5,
  };
  // warm the browser's cache for the photos, so the first frames that show them are not blank
  Object.values(PHOTOS).forEach(ph => { const im = new Image(); im.src = ASSET + ph.src; });
  // one hero per line: the camera frames each hero's box at about 800 px wide, between screen y 560 and 1380
  const fit = ([x0, y0, x1, y1], zMax = 1.6) => {
    const z = Math.min(zMax, 820 / (x1 - x0), 800 / (y1 - y0));
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 70 / z, z };
  };
  const home = fit(BOX.kawi);
  setCamera([
    home,
    { at: K.s2 - 0.2, dur: 0.8, ...fit(BOX.map) },
    { at: K.s3 - 0.2, dur: 0.8, ...fit(BOX.djoego) },
    { at: K.s4 - 0.2, dur: 0.7, ...fit(BOX.perang) },
    { at: K.s5 - 0.2, dur: 0.7, ...fit(BOX.catatan) },
    { at: K.s6 - 0.2, dur: 0.8, ...fit(BOX.iman) },
    { at: K.s7 - 0.2, dur: 0.7, ...fit(BOX.silsilah) },
    { at: K.s8 - 0.2, dur: 0.8, ...fit(BOX.keraton) },
    { at: K.s9 - 0.2, dur: 0.7, ...fit(BOX.suro) },
    { at: K.s10 - 0.2, dur: 0.8, ...fit(BOX.clipping) },
    { at: K.s11 - 0.2, dur: 1.1, x: 2100, y: -80, z: 0.2 },
    { at: K.loop, dur: 1.2, ...home },
  ]);
  setHeadlines([
    { at: -0.6, end: K.s2 - 0.1, text: 'GUNUNG KAWI:\n*PESUGIHAN?*' },
    { at: K.dimakam, end: K.s3 - 0.1, text: 'SIAPA YANG\n*DIMAKAMKAN?*' },
    { at: K.eyang, end: K.s4 - 0.1, text: '*EYANG DJOEGO*' },
    { at: K.dipo, end: K.s5 - 0.1, text: 'PENGAWAL\n*DIPONEGORO*' },
    { at: K.y1871, end: K.s6 - 0.1, text: 'WAFAT *1871*', hype: true },
    { at: K.raden, end: K.s7 - 0.1, text: 'R.M. IMAN\n*SOEDJONO*' },
    { at: K.buyut, end: K.s8 - 0.1, text: 'BUYUT\n*HAMENGKUBUWONO I*' },
    { at: K.jawa, end: K.s9 - 0.1, text: 'JAWA &\n*TIONGHOA*' },
    { at: K.kirab, end: K.s10 - 0.1, text: 'KIRAB *1 SURO*' },
    { at: K.bantah, end: K.s11 - 0.1, text: 'PENGELOLA\n*MEMBANTAH*' },
    { at: K.jejak, end: K.loop + 0.6, text: 'JEJAK\n*PERANG JAWA*' },
  ]);
  setChapters([
    { at: 0.3, icon: ICON.pin },
    { at: K.eyang, icon: ICON.frame },
    { at: K.surat, icon: ICON.scroll },
    { at: K.jawa, icon: ICON.incense },
  ], { at: K.s11, end: D.total });
}

function cues(D) {
  return [
    [K.pesugihan, 'pop'], [K.dimakam, 'tick'],
    [K.s3 - 0.2, 'whoosh'], [K.eyang, 'pop'],
    [K.s4 - 0.2, 'whoosh'], [K.y1825, 'tick'], [K.y1830, 'tick'],
    [K.s5 - 0.2, 'whoosh'], [K.y1871 + 0.2, 'thud'],
    [K.s6 - 0.2, 'whoosh'], [K.raden, 'pop'],
    [K.s7 - 0.2, 'whoosh'], [K.y1964 + 0.1, 'thud'], [K.buyut, 'ding'],
    [K.s8 - 0.2, 'whoosh'], [K.jawa, 'pop'], [K.tionghoa, 'pop'],
    [K.s9 - 0.2, 'whoosh'], [K.kirab, 'chirp'],
    [K.s10 - 0.2, 'whoosh'], [K.bantah, 'pop'],
    [K.s11 - 0.2, 'whoosh'], [K.jejak, 'ding'], [K.loop, 'whoosh'],
  ];
}

// the box each line's camera frames (world units), see fit() in setup
const BOX = {
  kawi: [-430, -925, 350, -150], map: [-430, -470, 430, 470], djoego: [820, -670, 1760, -40],
  ribbon: [790, -60, 1530, 180], perang: [820, -670, 1760, 170], catatan: [830, 220, 1540, 600], iman: [1970, -670, 2890, -80],
  silsilah: [1940, -10, 2660, 670], keraton: [3010, -730, 3640, -60], suro: [2930, 380, 3760, 900],
  clipping: [3970, -345, 4630, 345],
};
// each piece shows during its own lines and again in the closing view of the whole board
function seen(t, a, b) {
  const own = P(t, a - 0.45, 0.4) * (1 - P(t, b - 0.05, 0.45));
  return t >= K.s11 - 0.4 ? Math.max(own, P(t, K.s11 - 0.4, 0.5)) : own;
}

function drawWorld(t, cam) {
  let s = DEFS;
  const back = 1 - P(t, K.loop + 0.2, 0.6), early = t < K.s3 + 0.4 || t > K.s11 - 0.5;
  if (early) {
    s += kawiMap(t);
    // the photo makes room for the map on line 2 and comes back for the closing view and the loop
    const ph = 1 - P(t, K.s2 - 0.25, 0.4) * (1 - P(t, K.s11 - 0.4, 0.5));
    if (ph > 0) s += G('', ph, photoPrint('kawi', -40, -640, 720, 520, -3, t, 0));
    const q = pop(t, K.pesugihan - 0.1, 0.45), o = q.o * back * (1 - P(t, K.s2 - 0.1, 0.4));
    if (o > 0) s += G(T(210, -300, q.s * 1.15), o, indexCard(0, 0, 360, 170, 6, [['"pesugihan?"', 34, C.redInk], ['kata orang', 30, C.sepia]]));
    const p = pop(t, K.dimakam + 0.3, 0.4);
    if (p.o) s += G(T(150, 300, p.s), p.o * back, `<rect x="-250" y="-34" width="500" height="68" fill="${C.card}" stroke="${C.sepia}" stroke-width="2"/>` + typed('Pesarean Gunung Kawi', 0, 2, 36, C.ink2, 'middle'));
  }
  let o = seen(t, K.s3, K.s5);
  if (o > 0) {
    const c = pop(t, K.zakaria - 0.1, 0.4);
    s += G('', o, photoFrame(1010, -400, 330, 420, -3, 1, 'Eyang Djoego') +
      G(T(1430, -240, c.s * 1.55), c.o, indexCard(0, 0, 400, 230, 4, [['KIAI ZAKARIA II', 30], ['"Eyang Djoego"', 28, C.redInk], ['wafat 1871', 26]])));
  }
  o = seen(t, K.s4, K.s5);
  if (o > 0) s += G('', o, ribbon(t));
  o = seen(t, K.s5, K.s6);
  if (o > 0) s += G('', o, sheet(1100, 410, 560, 360, -2, typed('CATATAN', -240, -130, 30, C.sepia) + serif('wafat', -220, -50, 50, C.ink2, 700, 'start', 'font-style="italic"') +
    serif('1871', -220, 45, 120, C.ink2, 900, 'start') + typed('lereng Gunung Kawi', -220, 130, 34, C.sepia), { seed: 5 }) + candle(1450, 360, 1.1, { t }));
  o = seen(t, K.s6, K.s7);
  if (o > 0) {
    const c = pop(t, K.murid - 0.1, 0.4);
    s += G('', o, photoFrame(2160, -400, 330, 420, 3, 2, 'R.M. Iman Soedjono') +
      G(T(2560, -240, c.s * 1.55), c.o, indexCard(0, 0, 400, 190, -4, [['R.M. IMAN SOEDJONO', 28], ['murid & anak angkat', 26, C.redInk]])));
  }
  o = seen(t, K.s7, K.s8);
  if (o > 0) s += G('', o, silsilah(t));
  o = seen(t, K.s8, K.s9);
  if (o > 0) {
    const a = pop(t, K.jawa - 0.1, 0.4), b = pop(t, K.tionghoa - 0.1, 0.4);
    let g = photoPrint('keraton', 3320, -520, 560, 400, 2, t, K.s8 - 0.4, { z1: 1.15 });
    if (a.o) g += G(T(3150, -120, a.s), a.o, `<rect x="-100" y="-30" width="200" height="60" fill="${C.card}" stroke="${C.sepia}" stroke-width="2"/>` + typed('Jawa', 0, 2, 36, C.ink2, 'middle'));
    if (b.o) g += G(T(3420, -120, b.s), b.o, `<rect x="-130" y="-30" width="260" height="60" fill="${C.card}" stroke="${C.sepia}" stroke-width="2"/>` + typed('Tionghoa', 0, 2, 36, C.ink2, 'middle'));
    s += G('', o, g);
  }
  o = seen(t, K.s9, K.s10);
  if (o > 0) s += G('', o, suroPage(3150, 640) + procession(t, 3380, 3730, 880));
  o = seen(t, K.s10, K.s11 + 1);
  if (o > 0) s += G('', o, clipping(t));
  return s + thread(t);
}

function drawOverlay(t) {
  let s = '';
  // old film: a faint flicker and a couple of scratches that jump 12 times a second
  const k = Math.floor(t * 12), fl = 0.03 * rnd(k * 7 + 1);
  s += `<rect width="1080" height="1920" fill="#2A1A0A" opacity="${f(fl)}"/>`;
  for (let i = 0; i < 2; i++) if (rnd(k * 13 + i) > 0.55) s += `<path d="M${f(80 + 920 * rnd(k * 17 + i))},0 l${f((rnd(k * 19 + i) - 0.5) * 30)},1920" stroke="#fff" stroke-width="1.5" opacity="0.18"/>`;
  if (t > K.y1871 && t < K.s6 + 0.1) s += G('', 1 - P(t, K.s6 - 0.25, 0.25), stamp('TERCATAT', t, K.y1871 + 0.2, 610, 1268, C.accent, -6, 80));
  if (t > K.y1964 && t < K.s8 + 0.1) s += G('', 1 - P(t, K.s8 - 0.25, 0.25), stamp('ARSIP', t, K.y1964 + 0.1, 430, 1208, C.accent, -8, 70));
  s += cite('Sumber: Detik Jatim, 9 Agu 2025', t, K.pesugihan, K.s3 - 0.1);
  s += cite('Awalin, ARNAWA UGM (2024); Detik (2025)', t, K.zakaria, K.s4 - 0.1);
  s += cite('Sumber: Britannica; The Jakarta Post (2018)', t, K.dipo, K.s5 - 0.1);
  s += cite('Sumber: Detik (2025); Metro TV (2026)', t, K.wafat, K.s6 - 0.1);
  s += cite('Sumber: Awalin, ARNAWA UGM (2024)', t, K.raden, K.s8 - 0.1);
  s += cite('Sumber: The Jakarta Post, 11 Sep 2018', t, K.jawa, K.s10 - 0.1);
  s += cite('Sumber: Metro TV, 17 Jul 2026', t, K.bantah, K.s11 - 0.1);
  return s;
}

// ---------- thumbnail ----------
function drawThumbnail() {
  K.dimakam = -10; K.loop = 999;  // the red circle fully drawn, nothing faded
  let w = DEFS + `<rect width="1080" height="1920" fill="${C.bg}"/>`;
  w += G('translate(420 1180) scale(1.05)', 1, kawiMap(5));
  w += G('translate(760 860) scale(1.2)', 1, photoFrame(60, 80, 330, 420, 5, 1, 'Eyang Djoego'));
  w += photoPrint('kawi', 330, 820, 560, 435, -5, 0, 0);
  w += `<path d="M640,1090 C560,1180 470,1260 470,1330" fill="none" stroke="${C.string}" stroke-width="9"/>` + pushPin(640, 1090);
  const ui = titleText('SIAPA DI MAKAM\n*GUNUNG KAWI?*', 540, 400, 130, 980, 24) + stamp('ARSIP', 2, 1, 300, 1560, C.accent, -8, 80);
  return { world: w, ui };
}
