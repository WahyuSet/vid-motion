// jakarta-ambles: kenapa tanah Jakarta turun tiap tahun (diorama v5, depth rules).
// Stages: P1 kota pesisir terpotong (lapisan lempung/pasir, sumur bor, kubus pembesar),
//         P2 tiang ukur 4 m (blok tanah turun 1974 -> 2010, Stickman skala),
//         P3 pesisir (laut pasang, tanggul, waduk + 3 pompa).
// Every frame is computed from t only.

let K = {};
const ST = {};

Object.assign(C, { clay: '#8E6A4F', sand: '#D9C38E', fill: '#B09272', base: '#6F675E' });

function setup(D) {
  const S = D.scenes;
  const L = i => S[i - 1];
  K = { end: D.total };
  for (let i = 1; i <= 19; i++) { K['l' + i] = L(i).start; K['e' + i] = L(i).end; }
  Object.assign(K, {
    tahun: L(1).at('tahun'),
    belah: L(2).at('belah'),
    lapisan: L(3).at('lapisan'),
    spons: L(4).at('spons'),
    sumur: L(5).at('sumur'),
    keluar: L(6).at('jadi'),
    merapat: L(7).at('merapat'),
    tipis: L(8).at('lapisannya'),
    beban: L(9).at('beban'),
    airTanah9: L(9).at('air'),
    turunnya: L(10).at('turunnya'),
    empat: L(11).at('empat'),
    mengembang: L(12).at('lempung'),
    pasang: L(13).at('pasang'),
    masuk: L(13).at('airnya'),
    tanggul: L(14).at('tanggul'),
    pompa: L(15).at('pompa'),
    buang: L(15).at('buang'),
    tanahnya: L(16).at('tanahnya'),
    berhenti: L(17).at('berhenti'),
    beralih: L(17).at('beralih'),
    dilarang: L(18).at('gedung'),
    kotamu: L(19).at('kotamu'),
  });
  setHeadlines([]);
  setChapters([]);
}

// ---------- small builders ----------
function stripeTex(colA, colB, bands) {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 256;
  const g = cv.getContext('2d');
  for (let i = 0; i < bands; i++) {
    g.fillStyle = i % 2 ? colB : colA;
    g.fillRect(0, (i * 256) / bands, 64, 256 / bands + 1);
  }
  const tx = new THREE.CanvasTexture(cv);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

function house(D3, w, h, d, wall, roof) {
  const g = new THREE.Group();
  const body = D3.make.roundBox(w, h, d, { radius: 0.07, material: D3.mat('plastic', { color: wall, roughness: 0.6 }) });
  body.position.y = h / 2;
  const top = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.62, 4), D3.mat('plastic', { color: roof, roughness: 0.55 }));
  top.rotation.y = Math.PI / 4;
  top.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  top.position.y = h + h * 0.31;
  top.castShadow = true;
  const door = D3.make.roundBox(w * 0.22, h * 0.48, 0.06, { radius: 0.02, segments: 1, material: D3.mat('plastic', { color: '#5B4636' }) });
  door.position.set(-w * 0.18, h * 0.24, d / 2 + 0.02);
  const win = D3.make.roundBox(w * 0.26, h * 0.26, 0.05, { radius: 0.02, segments: 1, material: D3.mat('plastic', { color: '#BFE3F5', roughness: 0.15 }) });
  win.position.set(w * 0.2, h * 0.56, d / 2 + 0.02);
  g.add(body, top, door, win);
  return g;
}

function bush(D3, r, col) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), D3.mat('plastic', { color: col, roughness: 0.85, clearcoat: 0 }));
  m.scale.y = 0.8;
  m.castShadow = true;
  return m;
}

function sea(D3, w, d) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), D3.mat('water', { color: '#2E84C4', repeat: [3, 2], clone: true }));
  m.receiveShadow = true;
  return m;
}

// ---------- world ----------
async function setup3D(D3, D) {
  const scene = D3.scene;
  D3.studioLights('day', { bg: '#D9E3EA', shadowSpan: 20 });
  scene.add(D3.make.skyDome({ top: '#7FB6E0', mid: '#CFE3F1', horizon: '#E9E6DE', bottom: '#D7CFC0' }));

  // ===== P1: kota pesisir terpotong =====
  const P1 = D3.stage('kota');
  ST.P1 = P1;

  const plinth = D3.make.roundBox(17.4, 0.7, 11.4, { radius: 0.15, material: D3.mat('concrete', { color: '#8B8378', seed: 4, repeat: [4, 3] }) });
  plinth.position.set(0, -9.35, 0);
  P1.add(plinth);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), D3.mat('soil', { color: '#CFC5B3', seed: 6, repeat: [12, 12] }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -9.7;
  table.receiveShadow = true;
  P1.add(table);

  // stacked layers; thickness of the two clay layers shrinks when the water leaves (see draw3D)
  const box = () => new THREE.BoxGeometry(16, 1, 10);
  ST.layers = {
    base: new THREE.Mesh(box(), D3.mat('rock', { color: C.base, seed: 31, repeat: [4, 1] })),
    sand2: new THREE.Mesh(box(), D3.mat('soil', { color: C.sand, seed: 12, repeat: [4, 1] })),
    clay2: new THREE.Mesh(box(), D3.mat('soil', { color: C.clay, seed: 13, repeat: [4, 1] })),
    sand1: new THREE.Mesh(box(), D3.mat('soil', { color: C.sand, seed: 14, repeat: [4, 1] })),
    clay1: new THREE.Mesh(box(), D3.mat('soil', { color: C.clay, seed: 15, repeat: [4, 1] })),
    fill: new THREE.Mesh(box(), D3.mat('soil', { color: C.fill, seed: 16, repeat: [4, 1] })),
  };
  for (const m of Object.values(ST.layers)) { m.receiveShadow = true; m.castShadow = true; P1.add(m); }
  // wet sheen on the sand (aquifer) layers
  ST.sandGlow = [ST.layers.sand1, ST.layers.sand2].map(() => {
    const sp = D3.make.particles(26, { bounds: [15, 1.0, 0.2], color: '#BFE8FF', radius: 0.07, speed: 0.25, seed: 41 });
    P1.add(sp);
    return sp;
  });

  // everything that rides on the ground surface
  const surf = new THREE.Group();
  ST.surf = surf;
  P1.add(surf);

  const road = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 1.6), new THREE.MeshStandardMaterial({ map: D3.tex.asphalt({ repeat: [6, 1] }), roughness: 0.85 }));
  road.position.set(0, 0.04, 3.4);
  road.receiveShadow = true;
  const walk = D3.make.roundBox(16, 0.14, 0.8, { radius: 0.04, material: D3.mat('concrete', { color: '#D9D3C8', seed: 9, repeat: [8, 1] }) });
  walk.position.set(0, 0.07, 4.6);
  surf.add(road, walk);

  const pal = [['#F2E3C9', '#C4553B'], ['#DCE9E2', '#3E6D8C'], ['#F5D7A8', '#8C4A32'], ['#E8E1F0', '#5E5A8C'], ['#F3EEDB', '#B8662F'], ['#D8E6F0', '#A04438']];
  [[-6.6, 0.6], [-3.4, 0.9], [-1.1, 0.5], [1.3, 0.8], [3.8, 0.4], [6.3, 0.7]].forEach(([x, z], i) => {
    const hz = house(D3, 1.7, 1.3 + (i % 3) * 0.15, 1.6, pal[i][0], pal[i][1]);
    hz.position.set(x, 0.0, z);
    hz.rotation.y = (i % 2 ? -0.06 : 0.05);
    surf.add(hz);
  });

  // tall building at the back (load + groundwater user)
  const bldMat = D3.mat('concrete', { color: '#B9C2CC', seed: 22, repeat: [1, 3] });
  ST.building = D3.make.roundBox(2.6, 7.2, 2.6, { radius: 0.1, material: bldMat });
  ST.building.position.set(-4.9, 3.6, -2.6);
  surf.add(ST.building);
  const glassMat = D3.mat('plastic', { color: '#7FB2D6', roughness: 0.12, metalness: 0.2 });
  for (let f = 0; f < 8; f++) {
    const band = D3.make.roundBox(2.64, 0.32, 2.64, { radius: 0.03, segments: 1, material: glassMat, shadow: false });
    band.position.set(-4.9, 0.75 + f * 0.82, -2.6);
    surf.add(band);
  }
  ST.bldLamp = new THREE.MeshStandardMaterial({ color: '#35C46A', emissive: '#35C46A', emissiveIntensity: 0 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), ST.bldLamp);
  lamp.position.set(-4.9, 7.35, -2.6);
  surf.add(lamp);
  ST.bldSign = D3.make.diegeticSign('ZONA BEBAS\nAIR TANAH', { w: 2.5, h: 1.15, bg: '#123B2A', border: '#35C46A', fontSize: 60 });
  ST.bldSign.position.set(-4.9, 2.2, -1.24);
  surf.add(ST.bldSign);
  ST.bldWellCap = D3.make.roundBox(0.55, 0.12, 0.55, { radius: 0.03, segments: 1, material: D3.mat('metal', { color: '#6E7B88', textured: false, roughness: 0.4 }) });
  ST.bldWellCap.position.set(-3.1, 2.0, -1.2);
  const bldWell = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 14), D3.mat('metal', { color: '#5F6B78', textured: false }));
  bldWell.position.set(-3.1, 0.25, -1.2);
  surf.add(ST.bldWellCap, bldWell);
  // load arrows on both sides of the building's front face (inside the building they would be hidden)
  ST.loadArrows = [-6.55, -3.25].map(x => {
    const a = D3.make.flowArrows(4, { color: '#E8553D', start: [x, 7.6, -1.25], end: [x, -1.6, -1.25], scale: 0.55, speed: 0.6 });
    surf.add(a);
    return a;
  });

  // sea wall + sea behind the block (the sea stays put, the land and wall sink)
  const wall = D3.make.roundBox(16, 1.5, 0.5, { radius: 0.08, material: D3.mat('concrete', { color: '#A8A296', seed: 27, repeat: [6, 1] }) });
  wall.position.set(0, 0.75, -4.75);
  surf.add(wall);
  ST.seaP1 = sea(D3, 60, 26);
  ST.seaP1.position.set(0, -0.75, -18.2);
  P1.add(ST.seaP1);

  // well pump on the sidewalk + bore pipe down to the upper sand layer (pipe sits on the cut face)
  const pump = D3.make.roundBox(0.8, 0.6, 0.6, { radius: 0.08, material: D3.mat('metal', { color: '#2F6FB0', seed: 8, repeat: [1, 1] }) });
  pump.position.set(2.6, 0.45, 4.45);
  surf.add(pump);
  ST.rotor = new THREE.Group();
  ST.rotor.position.set(3.03, 0.45, 4.45);
  const bladeMat = D3.mat('metal', { color: '#F5B83D', textured: false, roughness: 0.3 });
  for (let b = 0; b < 3; b++) {
    const bl = D3.make.roundBox(0.05, 0.42, 0.09, { radius: 0.015, segments: 1, material: bladeMat });
    bl.rotation.x = (b * Math.PI * 2) / 3;
    ST.rotor.add(bl);
  }
  surf.add(ST.rotor);
  const pipeMat = D3.mat('metal', { color: '#8A939C', textured: false, roughness: 0.35 });
  const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 4.4, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#8A939C', roughness: 0.35, metalness: 0.6, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  bore.position.set(2.6, -2.05, 5.0);
  surf.add(bore);
  ST.wellCap = D3.make.roundBox(0.5, 0.12, 0.5, { radius: 0.03, segments: 1, material: pipeMat });
  ST.wellCap.position.set(2.6, 2.2, 4.45);
  surf.add(ST.wellCap);
  ST.wellFlow = D3.make.flowAlong(14, [[2.6, -4.0, 5.0], [2.6, -1.8, 5.0], [2.6, 0.1, 5.0], [2.6, 0.5, 4.6]], { color: '#3FB4F2', radius: 0.1, speed: 0.6, stretch: 1.8 });
  surf.add(ST.wellFlow);

  // PAM water main along the street, into house 4
  const pam = [[-8.2, 0.2, 4.15], [-2, 0.2, 4.15], [1.0, 0.2, 4.15], [1.3, 0.2, 2.2], [1.3, 0.6, 1.7]];
  ST.pamFlow = D3.make.flowAlong(18, pam, { color: '#2F8BE0', radius: 0.08, speed: 0.45, stretch: 1.6, tubeRadius: 0.12, tubeColor: '#2B6CB0', tubeOpacity: 0.95 });
  ST.pamFlow.children[0].material.transparent = false;
  ST.pamFlow.children[0].material.depthWrite = true;
  ST.pamFlow.visible = false;
  surf.add(ST.pamFlow);

  // measuring pole anchored in the hard base (does NOT ride on the surface)
  ST.poleTex = stripeTex('#E04A35', '#F4F1EA', 8);
  ST.poleTex.repeat.set(1, 3);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 10.6, 16), new THREE.MeshStandardMaterial({ map: ST.poleTex, roughness: 0.5 }));
  pole.position.set(-2.3, -3.6, 5.0);
  pole.castShadow = true;
  P1.add(pole);
  const poleTop = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), D3.mat('plastic', { color: '#F5B83D' }));
  poleTop.position.set(-2.3, 1.75, 5.0);
  P1.add(poleTop);
  ST.dustHook = D3.make.dustPuffs(10, { color: '#D8CBB4', radius: 0.18, spread: 1.4, rise: 0.5, dur: 1.2, seed: 61 });
  surf.add(ST.dustHook);
  ST.dustSink = D3.make.dustPuffs(16, { color: '#D8CBB4', radius: 0.26, spread: 3.5, rise: 0.8, dur: 1.4, seed: 62 });
  ST.dustSink.position.set(0, 0.1, 1.5);
  surf.add(ST.dustSink);

  // foreground: fence posts and plants on the front corner of the block
  const fenceMat = D3.mat('plastic', { color: '#F2EEE6', roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const post = D3.make.roundBox(0.12, 0.6, 0.12, { radius: 0.03, segments: 1, material: fenceMat });
    post.position.set(5.6 + i * 0.5, 0.44, 4.85);
    surf.add(post);
  }
  const rail = D3.make.roundBox(2.3, 0.08, 0.08, { radius: 0.02, segments: 1, material: fenceMat });
  rail.position.set(6.6, 0.6, 4.85);
  surf.add(rail);
  [[7.4, 4.7, 0.45, '#4F8F3A'], [-7.3, 4.65, 0.5, '#5A9A41'], [-6.6, 4.75, 0.32, '#6FAF4E']].forEach(([x, z, r, col]) => {
    const b = bush(D3, r, col);
    b.position.set(x, 0.14 + r * 0.7, z);
    surf.add(b);
  });

  // cutaway lid over the front face
  ST.lid = D3.make.roundBox(16.2, 9.6, 0.24, { radius: 0.06, material: D3.mat('soil', { color: '#A88C6C', seed: 19, repeat: [4, 3] }) });
  ST.lid.position.set(0, -4.6, 5.16);
  P1.add(ST.lid);

  // magnified clay cube beside the block (platelets + pore water)
  const mag = new THREE.Group();
  mag.position.set(11.4, -2.1, 3.6);
  mag.rotation.y = -0.35;
  ST.mag = mag;
  P1.add(mag);
  ST.magGlass = D3.make.roundBox(3.0, 3.0, 3.0, { radius: 0.18, material: new THREE.MeshPhysicalMaterial({ color: '#E8F2F8', roughness: 0.08, transparent: true, opacity: 0.16, clearcoat: 1, depthWrite: false }), shadow: false });
  mag.add(ST.magGlass);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.13, 14, 48), D3.mat('metal', { color: '#C9CED4', textured: false, roughness: 0.25 }));
  ring.position.z = 1.7;
  mag.add(ring);
  const NP = 4 * 4 * 9;
  ST.plates = new THREE.InstancedMesh(new THREE.BoxGeometry(0.56, 0.07, 0.56), D3.mat('plastic', { color: '#9A7558', roughness: 0.7, clearcoat: 0 }), NP);
  ST.plates.castShadow = true;
  const rp = D3.seededRand(5);
  ST.plateMeta = Array.from({ length: NP }, (_, i) => ({ ix: i % 4, iz: Math.floor(i / 4) % 4, iy: Math.floor(i / 16), rx: (rp() - 0.5) * 0.35, rz: (rp() - 0.5) * 0.35, jx: (rp() - 0.5) * 0.12, jz: (rp() - 0.5) * 0.12 }));
  mag.add(ST.plates);
  const ND = 8 * 9;
  ST.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 10), D3.mat('water', { color: '#4DB8F0', textured: false, opacity: 0.92 }), ND);
  const rd = D3.seededRand(9);
  ST.dropMeta = Array.from({ length: ND }, (_, i) => ({ g: Math.floor(i / 9), ix: i % 3, iz: Math.floor(i / 3) % 3, ph: rd() * 6.28, ang: rd() * 6.28, rad: 1.9 + rd() * 0.5, hy: (rd() - 0.5) * 2.2 }));
  mag.add(ST.drops);
  ST.magWater = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1, 2.55), new THREE.MeshPhysicalMaterial({ color: '#58BDF2', roughness: 0.1, transparent: true, opacity: 0.42, clearcoat: 1, depthWrite: false }));
  mag.add(ST.magWater);
  // glowing link from the clay layer to the magnifier
  const link = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(7.95, -2.1, 4.6), new THREE.Vector3(8.9, -2.1, 4.4), new THREE.Vector3(9.9, -2.1, 3.9)]), 20, 0.05, 8), new THREE.MeshStandardMaterial({ color: '#F5B83D', emissive: '#F5B83D', emissiveIntensity: 0.6 }));
  ST.link = link;
  P1.add(link);
  ST.outFlow = D3.make.flowAlong(12, [[11.0, -3.4, 4.6], [10.0, -3.7, 4.9], [8.9, -3.8, 5.0], [7.9, -3.8, 5.0]], { color: '#3FB4F2', radius: 0.09, speed: 0.7, stretch: 1.7 });
  P1.add(ST.outFlow);

  // ===== P2: tiang ukur 4 meter =====
  const P2 = D3.stage('skala');
  const plazaMat = D3.mat('concrete', { color: '#CFC8BC', seed: 41, repeat: [10, 10] });
  const hole = 2.2, R = 30;
  // upper plaza (top y = 0) on three sides of the sinking column; a low terrace (top y = -5) in front,
  // so the column is a slice of a cliff seen from the side
  const cliffMat = D3.mat('soil', { color: '#A3846A', seed: 43, repeat: [8, 2] });
  [[0, -(hole + (R - hole) / 2), 2 * R, R - hole], [-(hole + (R - hole) / 2), 0, R - hole, 2 * hole], [hole + (R - hole) / 2, 0, R - hole, 2 * hole]].forEach(([x, z, w, d]) => {
    const body = D3.make.roundBox(w, 9, d, { radius: 0.06, material: cliffMat });
    body.position.set(x, -4.62, z);
    const top = D3.make.roundBox(w, 0.24, d, { radius: 0.04, material: plazaMat });
    top.position.set(x, -0.12, z);
    P2.add(body, top);
  });
  const terrace = D3.make.roundBox(2 * R, 9, R - hole, { radius: 0.06, material: plazaMat });
  terrace.position.set(0, -9.5, hole + (R - hole) / 2);
  P2.add(terrace);
  // sinking column with a house on top
  ST.column = new THREE.Group();
  const colSoil = new THREE.Mesh(new THREE.BoxGeometry(2 * hole - 0.1, 8, 2 * hole - 0.1), D3.mat('soil', { color: C.fill, seed: 47, repeat: [1, 2] }));
  colSoil.position.y = -4;
  colSoil.receiveShadow = true;
  ST.column.add(colSoil);
  const h2 = house(D3, 2.4, 2.0, 2.2, '#F3E6CC', '#C4553B');
  h2.position.set(0, 0, 0.1);
  ST.column.add(h2);
  P2.add(ST.column);
  ST.dust2 = D3.make.dustPuffs(16, { color: '#D3C4AA', radius: 0.3, spread: 2.6, rise: 0.9, dur: 1.4, seed: 71 });
  ST.column.add(ST.dust2);
  // measuring pole at the pit corner with meter rings, plaques 1974 / 2010
  const pole2Tex = stripeTex('#E04A35', '#F4F1EA', 2);
  pole2Tex.repeat.set(1, 2.6);
  const pole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 5.2, 16), new THREE.MeshStandardMaterial({ map: pole2Tex, roughness: 0.5 }));
  pole2.position.set(hole + 0.05, -2.0, hole + 0.05);
  pole2.castShadow = true;
  P2.add(pole2);
  ST.ringMats = [];
  for (let m = 0; m <= 4; m++) {
    const mm = new THREE.MeshStandardMaterial({ color: '#F5B83D', emissive: '#F5B83D', emissiveIntensity: 0.0, roughness: 0.4 });
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 10, 24), mm);
    r.rotation.x = Math.PI / 2;
    r.position.set(hole + 0.05, -m, hole + 0.05);
    P2.add(r);
    ST.ringMats.push(mm);
  }
  const s1974 = D3.make.diegeticSign('1974', { w: 1.3, h: 0.55, fontSize: 70 });
  s1974.position.set(hole + 0.95, 0.55, hole + 0.6);
  s1974.rotation.y = 0.75;
  P2.add(s1974);
  const s2010 = D3.make.diegeticSign('2010  ·  4 m', { w: 2.0, h: 0.55, fontSize: 64, border: '#E04A35' });
  s2010.position.set(hole + 0.35, -4.0, hole + 1.15);
  s2010.rotation.y = 0.75;
  P2.add(s2010);
  ST.s2010 = s2010;
  ST.stick = D3.make.stickman({ height: 1.78, gear: 'proyek', armPose: 'point', face: 'wow' });
  ST.stick.position.set(3.3, 0, 1.4);
  ST.stick.rotation.y = -0.55;
  P2.add(ST.stick);
  const coneMat = D3.mat('plastic', { color: '#F26B2E' });
  [[5.2, 5.4], [6.1, 4.3], [-5.4, 5.6]].forEach(([x, z]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.75, 20), coneMat);
    c.position.set(x, -4.62, z);
    c.castShadow = true;
    P2.add(c);
  });

  // ===== P3: pesisir, tanggul, pompa =====
  const P3 = D3.stage('pesisir');
  const seabed = new THREE.Mesh(new THREE.BoxGeometry(60, 2, 12), D3.mat('soil', { color: '#CDB88C', seed: 51, repeat: [8, 2] }));
  seabed.position.set(32, -5.0, 0);
  seabed.receiveShadow = true;
  P3.add(seabed);
  ST.sea3 = sea(D3, 60, 12);
  P3.add(ST.sea3);

  const land = new THREE.Group();
  ST.land3 = land;
  P3.add(land);
  const landBox = new THREE.Mesh(new THREE.BoxGeometry(40, 5, 12), D3.mat('soil', { color: C.fill, seed: 52, repeat: [10, 2] }));
  landBox.position.set(-18.0, -3.5, 0);
  landBox.receiveShadow = true;
  land.add(landBox);
  const landTop = new THREE.Mesh(new THREE.BoxGeometry(40, 0.12, 12), D3.mat('concrete', { color: '#C9C1B2', seed: 53, repeat: [14, 4] }));
  landTop.position.set(-18.0, -0.94, 0);
  landTop.receiveShadow = true;
  land.add(landTop);
  [[-11.5, 2.5], [-9.2, 3.0], [-7.0, 2.4], [-10.6, -2.6], [-8.0, -3.2], [-5.6, 3.6]].forEach(([x, z], i) => {
    const hz = house(D3, 1.5, 1.2, 1.4, pal[i][0], pal[i][1]);
    hz.position.set(x, -0.88, z);
    land.add(hz);
  });
  // waduk (reservoir) + pump house with 3 pumps
  const basin = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 4.2), D3.mat('concrete', { color: '#9E978C', seed: 54 }));
  basin.position.set(-3.4, -1.05, -1.6);
  land.add(basin);
  ST.waduk = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1, 3.9), D3.mat('water', { color: '#3B8FC4', textured: false, opacity: 0.92 }));
  ST.waduk.position.set(-3.4, -0.98, -1.6);
  land.add(ST.waduk);
  const ph = D3.make.roundBox(1.8, 1.5, 4.0, { radius: 0.1, material: D3.mat('concrete', { color: '#DCD5C8', seed: 55 }) });
  ph.position.set(-0.6, -0.15, -1.6);
  land.add(ph);
  ST.fans = [];
  const pipeCol = '#7E8A96';
  for (let i = 0; i < 3; i++) {
    const z = -2.9 + i * 1.3;
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.35, 24), D3.mat('metal', { color: '#2F6FB0', seed: 56 + i, repeat: [1, 1] }));
    housing.position.set(-0.6, 0.78, z);
    land.add(housing);
    const fan = new THREE.Group();
    fan.position.set(-0.6, 0.98, z);
    for (let b = 0; b < 3; b++) {
      const bl = D3.make.roundBox(0.62, 0.04, 0.12, { radius: 0.015, segments: 1, material: bladeMat });
      bl.rotation.y = (b * Math.PI * 2) / 3;
      fan.add(bl);
    }
    land.add(fan);
    ST.fans.push(fan);
    const fl = D3.make.flowAlong(16, [[-0.6, 0.6, z], [0.4, 2.1, z], [1.9, 2.6, z], [3.2, 1.6, z], [3.9, 0.2, z]], {
      color: '#3FB4F2', radius: 0.12, speed: 0.75, stretch: 1.9, tubeRadius: 0.2, tubeColor: pipeCol, tubeOpacity: 0.55,
    });
    land.add(fl);
    ST['pipe' + i] = fl;
  }
  ST.splash = D3.make.particles(30, { bounds: [1.6, 1.4, 4.0], color: '#D8F2FF', radius: 0.08, speed: 1.6, seed: 57 });
  ST.splash.position.set(4.1, 0.3, -1.6);
  land.add(ST.splash);
  // sea wall: rises out of the ground on "tanggul"
  ST.wall3 = D3.make.roundBox(0.9, 3.6, 12, { radius: 0.1, material: D3.mat('concrete', { color: '#A9A397', seed: 58, repeat: [1, 4] }) });
  ST.wall3.position.set(2.0, -2.7, 0);
  land.add(ST.wall3);
  ST.flood = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 11.6), D3.mat('water', { color: '#4A90BF', textured: false, opacity: 0.82 }));
  land.add(ST.flood);
  ST.dustWall = D3.make.dustPuffs(14, { color: '#D3C7B1', radius: 0.26, spread: 2.6, rise: 0.8, dur: 1.2, seed: 59 });
  ST.dustWall.position.set(2.0, -0.9, 0);
  land.add(ST.dustWall);
  // foreground: fishing boat on the sea side, sandbags on the land side
  ST.boat = new THREE.Group();
  const hull = D3.make.roundBox(2.2, 0.5, 0.9, { radius: 0.2, material: D3.mat('plastic', { color: '#E04A35' }) });
  const cabin = D3.make.roundBox(0.7, 0.5, 0.6, { radius: 0.08, material: D3.mat('plastic', { color: '#F4F1EA' }) });
  cabin.position.set(-0.3, 0.45, 0);
  ST.boat.add(hull, cabin);
  ST.boat.position.set(7.4, 0, 4.4);
  ST.boat.rotation.y = 0.5;
  P3.add(ST.boat);
  const bagMat = D3.mat('plastic', { color: '#C9B48A', roughness: 0.9, clearcoat: 0 });
  for (let i = 0; i < 7; i++) {
    const bag = D3.make.roundBox(0.7, 0.32, 0.45, { radius: 0.14, material: bagMat });
    bag.position.set(-4.4 + (i % 4) * 0.72, -0.72 + Math.floor(i / 4) * 0.3, 4.8);
    bag.rotation.y = (i % 2) * 0.12;
    land.add(bag);
  }

  // ---------- stage timeline ----------
  D3.setStages([
    { at: 0, stage: P1 },
    { at: K.l10 - 0.1, stage: P2, transition: 'slide', axis: 'x', dist: 2.8, blur: 8 },
    { at: K.l12 - 0.1, stage: P1, transition: 'slide', axis: 'x', dist: -2.8, blur: 8 },
    { at: K.l13 - 0.1, stage: P3, transition: 'slide', axis: 'x', dist: 2.8, blur: 8 },
    { at: K.l17 - 0.1, stage: P1, transition: 'slide', axis: 'x', dist: -2.8, blur: 8 },
  ]);

  // ---------- camera: 3/4 views, truck/orbit for parallax ----------
  const CH = [11.4, -2.1, 3.6]; // magnifier centre
  const HERO = { pos: [10.2, 7.6, 14.2], look: [0, -1.4, 1.2], fov: 50, drift: 0.1 };
  D3.setCamera3D([
    HERO,
    { at: 0.1, dur: Math.max(2, K.e1 - 0.4), look: [0, -1.4, 1.2], orbit: { angle: -0.2 } },
    { at: K.belah - 0.35, dur: Math.max(1.6, K.e2 - K.belah + 0.2), pos: [8.6, 2.2, 15.0], look: [0.4, -3.6, 4.4] },
    { at: K.l3 - 0.05, dur: Math.max(2.5, K.e3 - K.l3), pos: [-5.6, 2.4, 17.0], look: [-0.6, -3.2, 4.4] },
    { at: K.spons - 0.6, dur: Math.max(1.8, K.e4 - K.spons + 0.4), pos: [18.2, 1.8, 11.6], look: CH },
    { at: K.l5 - 0.05, dur: 1.4, pos: [9.4, 1.6, 12.6], look: [2.6, -1.2, 4.4] },
    { at: K.l5 + 1.4, dur: Math.max(1.4, K.e5 - K.l5 - 1.2), pos: [8.6, 0.4, 13.4], look: [2.6, -2.8, 4.6] },
    { at: K.l6 - 0.05, dur: 1.2, pos: [17.6, 1.2, 11.8], look: CH },
    { at: K.l6 + 1.2, dur: Math.max(1.6, K.e7 - K.l6 - 1.2), look: CH, orbit: { center: CH, angle: 0.55 } },
    { at: K.l8 - 0.1, dur: Math.max(2, K.e8 - K.l8 + 0.1), pos: [12.6, 4.6, 17.2], look: [0.6, -2.8, 2.2] },
    { at: K.l9 - 0.05, dur: 1.6, pos: [-10.4, 6.8, 12.8], look: [-4.2, 1.0, -0.8] },
    { at: K.airTanah9 - 0.2, dur: Math.max(1.4, K.e9 - K.airTanah9), pos: [6.8, 3.4, 13.6], look: [2.0, -1.6, 3.4] },
    // P2
    { at: K.l10 - 0.1, dur: 0, pos: [9.6, 3.8, 13.6], look: [0.4, -2.6, 1.6], fov: 50 },
    { at: K.l10 - 0.05, dur: Math.max(2, K.e10 - K.l10), look: [0.4, -2.6, 1.6], orbit: { center: [0.4, -2.6, 1.6], angle: -0.35 } },
    { at: K.l11 - 0.05, dur: 1.7, pos: [8.4, 0.6, 14.4], look: [0.4, -2.8, 1.8] },
    { at: K.l11 + 1.7, dur: Math.max(1.4, K.e11 - K.l11 - 1.6), pos: [10.4, 4.2, 13.2], look: [0.4, -2.4, 1.6] },
    // P1 magnifier again
    { at: K.l12 - 0.1, dur: 0, pos: [17.0, 2.4, 12.4], look: CH },
    { at: K.l12 - 0.05, dur: Math.max(2, K.e12 - K.l12), look: CH, orbit: { center: CH, angle: -0.5 } },
    // P3
    { at: K.l13 - 0.1, dur: 0, pos: [10.6, 7.4, 14.2], look: [-1.2, -0.6, 0] },
    { at: K.l13 - 0.05, dur: Math.max(2, K.e13 - K.l13), pos: [2.0, 6.8, 15.6], look: [-3.6, -0.9, 0.4] },
    { at: K.l14 - 0.05, dur: Math.max(2, K.e14 - K.l14), pos: [10.4, 6.0, 12.8], look: [0.2, 0.0, 0] },
    { at: K.l15 - 0.05, dur: 1.6, pos: [5.2, 4.8, 9.4], look: [-0.6, 0.8, -1.6] },
    { at: K.l15 + 1.6, dur: Math.max(1.6, K.e15 - K.l15 - 1.5), pos: [7.8, 5.0, 9.6], look: [2.6, 0.8, -1.2] },
    { at: K.l16 - 0.05, dur: Math.max(2, K.e16 - K.l16), pos: [-6.4, 7.4, 16.0], look: [0.0, -0.6, 0] },
    // P1 solution
    { at: K.l17 - 0.1, dur: 0, pos: [9.2, 4.4, 11.8], look: [2.4, 0.2, 3.6] },
    { at: K.l17 - 0.05, dur: Math.max(2, K.e17 - K.l17), pos: [2.8, 3.8, 11.6], look: [-0.4, 0.2, 3.2] },
    { at: K.l18 - 0.05, dur: 1.4, pos: [-10.6, 7.2, 8.8], look: [-4.6, 2.8, -1.8] },
    { at: K.l18 + 1.4, dur: Math.max(1.6, K.e18 - K.l18 - 1.3), look: [-4.6, 2.8, -1.8], orbit: { center: [-4.6, 2.8, -1.8], angle: 0.45 } },
    { at: K.l19 - 0.05, dur: Math.max(2, K.end - K.l19 - 0.25), ...HERO, ease: 'inOutCubic' },
  ]);
}

// ---------- per-frame state ----------
function clayState(t) {
  // 1 = original thickness; the layers thin on line 8 and are restored while P1 is off screen (lines 13-16)
  if (t >= K.l13 + 0.4) return 1;
  return 1 - 0.26 * P(t, K.tipis - 0.15, 2.2, E.inOutCubic);
}

function draw3D(t, D3) {
  // ----- P1 layers -----
  const c = clayState(t);
  const L = ST.layers;
  const thick = { base: 1.2, sand2: 1.2, clay2: 2.2 * c, sand1: 1.2, clay1: 2.2 * c, fill: 1.0 };
  let y = -9.0;
  for (const k of ['base', 'sand2', 'clay2', 'sand1', 'clay1', 'fill']) {
    L[k].scale.y = thick[k];
    L[k].position.y = y + thick[k] / 2;
    y += thick[k];
  }
  ST.surf.position.y = y; // 0 when uncompressed
  ST.sandGlow[0].position.set(0, L.sand1.position.y, 5.02);
  ST.sandGlow[1].position.set(0, L.sand2.position.y, 5.02);
  ST.sandGlow.forEach(g => g.update(t));
  ST.seaP1.material.map.offset.set(t * 0.01, t * 0.006);

  // hook: measuring pole stripes scroll (ground sinking past the anchored pole); lines 1 and 19 add up to one period
  ST.poleTex.offset.y = -(0.5 * P(t, K.tahun, Math.max(1.5, K.e1 - K.tahun), E.inOutCubic) + 0.5 * P(t, K.kotamu, Math.max(1.5, K.e19 - K.kotamu), E.inOutCubic));
  ST.dustHook.position.set(-2.3, 0.1, 4.6);
  ST.dustHook.update(t, t < K.l19 ? K.tahun + 0.2 : K.kotamu + 0.2);
  ST.dustSink.update(t, K.tipis + 0.3);

  // cutaway lid: opens on "belah", closes while P1 is off screen
  D3.anim.lift(ST.lid, t, K.belah - 0.1, { dx: -18.5, dy: 0, dur: 1.0, tClose: K.l13 + 0.3, ease: 'inOutCubic' });

  // pump + bore flow (stops after "berhenti"), well cap drops on
  const pumping = t >= K.sumur - 0.2 && t < K.berhenti + 0.4;
  const run = Math.max(0, Math.min(t, K.berhenti) - K.sumur);
  const coast = t > K.berhenti ? Math.min(1.2, t - K.berhenti) * (1 - Math.min(1.2, t - K.berhenti) / 2.4) : 0;
  ST.rotor.rotation.x = (run + coast) * 14;
  ST.wellFlow.update(t, pumping);
  ST.wellCap.position.y = lerp(2.2, 0.82, P(t, K.berhenti + 0.2, 0.7, E.outCubic));
  ST.pamFlow.visible = t >= K.beralih - 0.3;
  ST.pamFlow.update(t, t >= K.beralih - 0.3);

  // building load arrows (line 9), groundwater-free zone sign + lamp (line 18)
  ST.loadArrows.forEach(a => a.update(t, t >= K.beban - 0.1 && t < K.airTanah9 + 0.4));
  const sg = pop(t, K.dilarang, 0.5);
  ST.bldSign.scale.setScalar(Math.max(0.001, sg.s));
  ST.bldSign.visible = t >= K.dilarang;
  D3.anim.flicker(ST.bldLamp, t, { min: 0.4, max: 1.4, freq: 5, seed: 2, active: t >= K.dilarang });
  ST.bldWellCap.position.y = lerp(2.0, 0.56, P(t, K.dilarang + 0.3, 0.7, E.outCubic));

  // magnifier: appears on "spons", water leaves on line 6, platelets close up on "merapat", water returns outside on line 12
  const show = t >= K.spons - 0.3 && t < K.l13 ? pop(t, K.spons - 0.3, 0.6).s : 0;
  ST.mag.scale.setScalar(Math.max(0.001, show));
  ST.mag.visible = show > 0.002;
  ST.link.visible = ST.mag.visible;
  ST.mag.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.05;
  const leave = P(t, K.keluar - 0.1, 2.2, E.inOutCubic);
  const q = P(t, K.merapat - 0.15, 1.3, E.outCubic);
  const back = P(t, K.mengembang - 0.4, 1.4, E.outCubic);
  const sp = lerp(0.33, 0.15, q);
  const y0 = -1.32;
  const dm = new THREE.Object3D();
  ST.plateMeta.forEach((m, i) => {
    const x = -0.9 + m.ix * 0.6 + m.jx, z = -0.9 + m.iz * 0.6 + m.jz;
    dm.position.set(x, y0 + m.iy * sp, z);
    dm.rotation.set(m.rx * (1 - q * 0.8), 0, m.rz * (1 - q * 0.8));
    dm.scale.setScalar(1);
    dm.updateMatrix();
    ST.plates.setMatrixAt(i, dm.matrix);
  });
  ST.plates.instanceMatrix.needsUpdate = true;
  const h = 8 * sp + 0.55;
  ST.magGlass.scale.set(1, h / 3.0, 1);
  ST.magGlass.position.y = y0 - 0.28 + h / 2;
  const wh = Math.max(0.001, (8 * sp + 0.1) * (1 - leave));
  ST.magWater.scale.y = wh;
  ST.magWater.position.y = y0 - 0.1 + wh / 2;
  ST.magWater.visible = wh > 0.01;
  ST.dropMeta.forEach((m, i) => {
    const inside = new THREE.Vector3(-0.6 + m.ix * 0.6, y0 + (m.g + 0.5) * 0.33, -0.6 + m.iz * 0.6);
    const out = new THREE.Vector3(Math.cos(m.ang) * m.rad, m.hy * 0.6 - 0.2, Math.sin(m.ang) * m.rad);
    let p, s;
    if (back > 0) {
      p = out.clone();
      p.y += Math.sin(t * 2 + m.ph) * 0.08;
      s = back;
    } else {
      p = inside.clone().lerp(new THREE.Vector3(inside.x * 2.4, y0 - 0.9, inside.z * 2.4), leave);
      p.y += Math.sin(t * 2.4 + m.ph) * 0.03 * (1 - leave);
      s = 1 - leave;
    }
    dm.position.copy(p);
    dm.rotation.set(0, 0, 0);
    dm.scale.setScalar(Math.max(0.001, s));
    dm.updateMatrix();
    ST.drops.setMatrixAt(i, dm.matrix);
  });
  ST.drops.instanceMatrix.needsUpdate = true;
  ST.outFlow.update(t, t >= K.keluar - 0.1 && t < K.e7);

  // ----- P2: column sinks 1974 -> 2010 -----
  let sink = 0;
  if (t >= K.turunnya - 0.2) {
    const u = clamp((t - (K.turunnya - 0.2)) / Math.max(1, K.e10 - K.turunnya + 0.2));
    const steps = 8, k = Math.min(steps - 1, Math.floor(u * steps)), f = u * steps - k;
    sink = (k + E.inOutCubic(clamp(f * 1.6))) / steps * 1.0;
  }
  sink += 3.0 * P(t, K.l11 + 0.15, Math.max(1.6, K.empat - K.l11 + 0.4), E.inOutCubic);
  ST.column.position.y = -sink;
  ST.ringMats.forEach((mm, m) => { mm.emissiveIntensity = sink >= m - 0.02 ? 1.1 : 0.0; });
  ST.dust2.update(t, K.empat);
  const s10 = pop(t, K.l11 + 0.3, 0.5);
  ST.s2010.visible = t >= K.l11 + 0.3;
  ST.s2010.scale.setScalar(Math.max(0.001, s10.s));

  // ----- P3: tide, flood, wall, pumps, sinking land -----
  const tide = 0.85 * P(t, K.pasang - 0.3, 1.4, E.inOutCubic);
  const seaTop = 0.0 + tide + Math.sin(t * 1.3) * 0.05;
  ST.sea3.scale.y = seaTop + 4.0;
  ST.sea3.position.set(32, (seaTop - 4.0) / 2, 0);
  ST.sea3.material.map.offset.set(t * 0.02, t * 0.01);
  ST.boat.position.y = seaTop + 0.1 + Math.sin(t * 1.7) * 0.06;
  ST.boat.rotation.z = Math.sin(t * 1.3) * 0.05;
  const landDrop = 0.8 * P(t, K.l16 + 0.2, Math.max(2, K.e16 - K.l16 - 0.2), E.inOutCubic);
  ST.land3.position.y = -landDrop;
  const wallUp = P(t, K.tanggul - 0.25, 0.8, E.outBack);
  ST.wall3.position.y = lerp(-2.7, 0.2, wallUp);
  ST.dustWall.update(t, K.tanggul + 0.4);
  // flood sheet spreads from the shore before the wall, then is pumped away
  const spread = P(t, K.masuk - 0.4, 1.6, E.outCubic);
  const drain = P(t, K.buang - 0.2, 2.0, E.inOutCubic);
  const fh = Math.max(0.001, 0.42 * spread * (1 - drain));
  const fl = Math.max(0.01, 11.5 * spread);
  ST.flood.scale.set(fl, fh, 1);
  ST.flood.position.set(1.5 - fl / 2, -0.88 + fh / 2, 0);
  ST.flood.visible = fh > 0.01;
  const pumpOn = t >= K.pompa - 0.2;
  ST.fans.forEach((f, i) => { f.rotation.y = pumpOn ? (t - K.pompa) * (9 + i) : 0; });
  for (let i = 0; i < 3; i++) ST['pipe' + i].update(t + i * 0.13, pumpOn);
  ST.splash.update(t);
  ST.splash.visible = pumpOn;
  ST.waduk.scale.y = lerp(0.6, 0.25, P(t, K.buang, 2.4, E.inOutCubic));
  ST.waduk.position.y = -1.3 + ST.waduk.scale.y / 2;
}

function drawOverlay(t) {
  return '';
}

function cues(D) {
  return [
    [0.15, 'pop'],
    [K.belah - 0.2, 'whoosh'],
    [K.spons - 0.3, 'pop'],
    [K.sumur, 'pop'],
    [K.merapat - 0.1, 'thud'],
    [K.tipis + 0.2, 'thud'],
    [K.l10 - 0.35, 'whoosh'],
    [K.empat, 'thud'],
    [K.l12 - 0.35, 'whoosh'],
    [K.l13 - 0.35, 'whoosh'],
    [K.tanggul - 0.2, 'thud'],
    [K.pompa, 'pop'],
    [K.l17 - 0.35, 'whoosh'],
    [K.beralih, 'ding'],
    [K.dilarang, 'pop'],
    [K.kotamu, 'ding'],
  ];
}

function drawThumbnail() {
  D3.renderThumb(K.e8 + 0.2, { pos: [12.4, 4.8, 16.4], look: [1.6, -3.0, 2.4], fov: 50 });
  return {
    world: '',
    ui: titleText('TANAH JAKARTA\n*TURUN TIAP TAHUN?*', 540, 300, 128, 960, 22) +
        thumbArrow(250, 1180, 430, 1430, { col: '#F5B83D', bend: -80 }),
  };
}
