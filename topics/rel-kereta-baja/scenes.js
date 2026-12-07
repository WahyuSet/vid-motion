// rel-kereta-baja (v3 — Light 82-88s Oral Story + 2-Layer Continuous 3D Mechanical Motion + Comment CTA)
// 4 phases, 3 landscaped/architectural 3D zones (zero empty void backgrounds, Anti-Patung motion):
//   Zone 1 (x = 0)  : Landscaped Indonesian R54 corridor — ACTUALLY ROLLING 6-car + locomotive train,
//                     bouncing coil-spring bogie, 18 continuous 3D contact sparks, dropping & bouncing 3D
//                     gold coin, marching blue load-distribution arrows + trembling 500 ballast rocks.
//   Zone 2 (x = 46) : Architectural Material Testing Lab — 5 dedicated unobstructed rigs + R54 plinth:
//                     (1) Concrete hydraulic press + bouncing rubble + 14 expanding 3D dust puffs
//                     (2) Cast Iron anticipation drop-hammer + metallic fracture sparks
//                     (3) Wrought Iron 2-pass back-and-forth heavy wheel flattening
//                     (4) Aluminum cyclic bouncing roller + 4 growing 3D jagged cracks + snapping end
//                     (5) ACTIVE R260 Steel Flex-and-Rebound Rig (9-slice articulated rail truly bending &
//                         rebounding elastically under heavy wheel load + blue resilience pulse + pearlite disc)
//                     (6) R54 Plinth (x = +23.5) with dropping 54 kg weight & 1x cameo D3.make.stickman
//   Zone 3 (x = 96) : Landscaped parallel rolling-resistance track — steel wheel vs squishing rubber tire
//                     with 12 continuously rising orange-red 3D heat vapor particles.

let K = {};
let ST = {};

function setup(D) {
  const S = D.scenes;
  K = {
    t0: 0,
    napak: S[0].at('napak'),
    koin: S[0].at('koin'),
    ton18: S[1].at('18'),
    numpuk: S[1].at('numpuk'),
    beton: S[2].at('beton'),
    kelindas: S[2].at('kelindas'),
    pecah: S[2].at('pecah'),
    besi: S[3].at('besi'),
    keras: S[3].at('keras'),
    patah: S[3].at('patah'),
    lunak: S[4].at('lunak'),
    penyok: S[4].at('penyok'),
    aluminium: S[5].at('aluminium'),
    getaran: S[5].at('getaran'),
    menjalar: S[5].at('menjalar'),
    putus: S[5].at('putus'),
    baja: S[6].at('baja'),
    melentur: S[6].at('melentur'),
    dihantam: S[7].at('dihantam'),
    membal: S[7].at('membal'),
    kg54: S[8].at('54'),
    bonus: S[9].at('bonus'),
    rodaBaja: S[9].at('roda'),
    karet: S[10].at('karet'),
    panas: S[10].at('panas'),
    sepuluh: S[11].at('sepuluh'),
    lokomotif: S[11].at('lokomotif'),
    bantalan: S[12].at('bantalan'),
    balas: S[12].at('balas'),
    penutup: S[13].at('makanya'),
    apa: S[13].at('apa'),
    end: D.total,
  };

  setHeadlines([]);
  setChapters([
    { at: 0, eyebrow: 'TITIK TEKAN', title: 'Beban 18 ton *sekecil koin*', tone: 'amber', scrim: 'dark' },
    { at: K.beton - 0.3, eyebrow: 'UJI BAHAN', title: 'Beton, besi & *aluminium gagal*', tone: 'red', scrim: 'light' },
    { at: K.baja - 0.3, eyebrow: 'KUNCI BAJA', title: 'Keras tapi *tetap lentur*', tone: 'blue', scrim: 'light' },
    { at: K.bonus - 0.12, eyebrow: 'HEMAT & SISTEM', title: 'Gesekan *10x lebih kecil*', tone: 'green', scrim: 'light' },
    { at: K.bantalan - 0.3, eyebrow: 'HEMAT & SISTEM', title: 'Beban disebar *ke batu balas*', tone: 'green', scrim: 'dark' },
  ]);
}

// ---------- Procedural Textures (100% offline & deterministic) ----------

function makeSkyGradientTex() {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 512;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, '#7AB8E8');
  gr.addColorStop(0.42, '#CBE4F6');
  gr.addColorStop(0.68, '#EFE8DA');
  gr.addColorStop(1.0, '#D7CEBE');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAsphaltTex(seed = 81) {
  const rand = D3.seededRand(seed);
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const g = cv.getContext('2d');
  g.fillStyle = '#2A2E35';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    const v = Math.floor(26 + rand() * 50);
    g.fillStyle = `rgb(${v},${v},${v + 4})`;
    g.fillRect(rand() * 512, rand() * 512, 2 + rand() * 2, 2 + rand() * 2);
  }
  g.fillStyle = 'rgba(238,242,246,0.88)';
  g.fillRect(0, 26, 512, 14);
  g.fillRect(0, 472, 512, 14);
  g.fillStyle = 'rgba(245,184,61,0.9)';
  for (let x = 20; x < 512; x += 128) g.fillRect(x, 248, 74, 16);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(7, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRustSteelTex(seed = 93) {
  const rand = D3.seededRand(seed);
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#6B5C50';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 450; i++) {
    g.fillStyle = rand() > 0.5 ? 'rgba(145,90,52,0.24)' : 'rgba(54,60,68,0.26)';
    g.fillRect(rand() * 256, rand() * 256, 12 + rand() * 38, 2 + rand() * 5);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLabFloorTex() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const g = cv.getContext('2d');
  g.fillStyle = '#E5DFD3';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(120,115,105,0.16)';
  g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePearliteTex() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#B8C6D6';
  g.fillRect(0, 0, 256, 256);
  for (let y = -60; y < 320; y += 14) {
    g.strokeStyle = (y / 14) % 2 === 0 ? '#2D5F9A' : '#E2EDF7';
    g.lineWidth = 5;
    g.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const yy = y + Math.sin(x * 0.045 + y * 0.05) * 6;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Detailed 3D Prop Builders ----------

function makeRailGeometry(length = 24, scale = 1) {
  const s = scale;
  const sh = new THREE.Shape();
  sh.moveTo(-0.21 * s, 0);
  sh.lineTo(0.21 * s, 0);
  sh.lineTo(0.21 * s, 0.052 * s);
  sh.lineTo(0.058 * s, 0.115 * s);
  sh.lineTo(0.048 * s, 0.345 * s);
  sh.lineTo(0.128 * s, 0.382 * s);
  sh.lineTo(0.128 * s, 0.465 * s);
  sh.quadraticCurveTo(0.122 * s, 0.515 * s, 0, 0.515 * s);
  sh.quadraticCurveTo(-0.122 * s, 0.515 * s, -0.128 * s, 0.465 * s);
  sh.lineTo(-0.128 * s, 0.382 * s);
  sh.lineTo(-0.048 * s, 0.345 * s);
  sh.lineTo(-0.058 * s, 0.115 * s);
  sh.lineTo(-0.21 * s, 0.052 * s);
  sh.closePath();

  const geo = new THREE.ExtrudeGeometry(sh, { depth: length, bevelEnabled: false, curveSegments: 10 });
  geo.translate(0, 0, -length / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

function makeDualRail(length = 24, scale = 1, bodyMat, brightMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(makeRailGeometry(length, scale), bodyMat);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(length, 0.032 * scale, 0.21 * scale), brightMat);
  crown.position.y = 0.504 * scale;
  crown.receiveShadow = true;
  g.add(crown);
  return g;
}

function makeSteelWheel(radius = 0.92, width = 0.25, matSteel, matDark) {
  const g = new THREE.Group();
  const r = radius, hw = width / 2;
  const pts = [
    new THREE.Vector2(r * 0.16, -hw * 1.18),
    new THREE.Vector2(r * 0.30, -hw * 1.18),
    new THREE.Vector2(r * 0.32, -hw * 0.62),
    new THREE.Vector2(r * 0.72, -hw * 0.52),
    new THREE.Vector2(r * 0.78, -hw * 0.98),
    new THREE.Vector2(r * 1.07, -hw * 1.02),
    new THREE.Vector2(r * 1.07, -hw * 0.78),
    new THREE.Vector2(r * 1.00, -hw * 0.62),
    new THREE.Vector2(r * 0.98, hw * 0.92),
    new THREE.Vector2(r * 0.94, hw * 1.00),
    new THREE.Vector2(r * 0.78, hw * 1.00),
    new THREE.Vector2(r * 0.72, hw * 0.52),
    new THREE.Vector2(r * 0.32, hw * 0.62),
    new THREE.Vector2(r * 0.30, hw * 1.18),
    new THREE.Vector2(r * 0.16, hw * 1.18),
  ];
  const latheGeo = new THREE.LatheGeometry(pts, 36);
  latheGeo.rotateX(Math.PI / 2);
  const wheelMesh = new THREE.Mesh(latheGeo, matSteel);
  wheelMesh.castShadow = true;
  wheelMesh.receiveShadow = true;
  g.add(wheelMesh);

  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.64, r * 0.64, width * 0.68, 28), matDark);
  rotor.rotation.x = Math.PI / 2;
  g.add(rotor);

  const boltMat = new THREE.MeshStandardMaterial({ color: '#D1D9E3', metalness: 0.85, roughness: 0.2 });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, width * 0.95, 8), boltMat);
    b.rotation.x = Math.PI / 2;
    b.position.set(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, 0);
    g.add(b);
  }
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.055, r * 0.24, 0.025), new THREE.MeshBasicMaterial({ color: '#F5B83D' }));
  mark.position.set(0, r * 0.84, hw + 0.01);
  g.add(mark);
  return g;
}

function makeCoilSpring(r = 0.16, h = 0.48, turns = 5, col = '#2A3444') {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: col, metalness: 0.72, roughness: 0.35 });
  const tGeo = new THREE.TorusGeometry(r, 0.038, 8, 18);
  for (let i = 0; i < turns; i++) {
    const ring = new THREE.Mesh(tGeo, mat);
    ring.rotation.x = Math.PI / 2 + 0.09;
    ring.position.y = -h / 2 + (i / (turns - 1)) * h;
    ring.castShadow = true;
    g.add(ring);
  }
  return g;
}

function makeRailFastener(clipMat, plateMat) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.62), plateMat);
  plate.position.y = 0.015;
  g.add(plate);
  [-0.24, 0.24].forEach(dz => {
    const clip = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.024, 7, 14, Math.PI * 1.4), clipMat);
    clip.position.set(0, 0.075, dz);
    clip.rotation.y = dz > 0 ? Math.PI : 0;
    g.add(clip);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 6), plateMat);
    bolt.position.set(0.11, 0.06, dz * 1.15);
    g.add(bolt);
  });
  return g;
}

function make3DCoin(r = 0.17) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: '#F5C443', metalness: 0.86, roughness: 0.22 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#D49A21', metalness: 0.82, roughness: 0.32 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.032, 24), goldMat);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.94, 0.016, 8, 24), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.012;
  g.add(disc, rim);
  g.castShadow = true;
  return g;
}

function makeStylizedCloud(scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.95, flatShading: true });
  [[0, 0, 0, 1.3], [-1.1, -0.2, 0.1, 0.95], [1.15, -0.25, -0.1, 0.9], [0.4, 0.45, 0, 0.8]].forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 0), mat);
    m.position.set(x * scale, y * scale, z * scale);
    g.add(m);
  });
  return g;
}

function makeDetailedTire(radius = 0.95, width = 0.58) {
  const g = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1B1F26', roughness: 0.9 });
  const treadMat = new THREE.MeshStandardMaterial({ color: '#13161B', roughness: 0.95 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#D0D8E2', metalness: 0.82, roughness: 0.22 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: '#64748B', metalness: 0.75, roughness: 0.35 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 32), tireMat);
  body.rotation.x = Math.PI / 2;
  body.castShadow = true;
  g.add(body);

  [-width * 0.44, width * 0.44].forEach(z => {
    const sw = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.78, 0.14, 10, 28), tireMat);
    sw.position.z = z;
    g.add(sw);
  });

  const lugGeo = new THREE.BoxGeometry(0.14, 0.055, width * 0.88);
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI * 2) / 20;
    const lug = new THREE.Mesh(lugGeo, treadMat);
    lug.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    lug.rotation.z = a + Math.PI / 2;
    g.add(lug);
  }

  const barrel = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.56, 0.05, 8, 24), rimMat);
  barrel.position.z = width * 0.46;
  g.add(barrel);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, width * 0.4, 20), brakeMat);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.11, radius * 0.52, 0.06), rimMat);
    sp.position.set(Math.cos(a) * radius * 0.28, Math.sin(a) * radius * 0.28, width * 0.46);
    sp.rotation.z = a - Math.PI / 2;
    g.add(sp);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, width * 0.98, 16), rimMat);
  cap.rotation.x = Math.PI / 2;
  g.add(cap);
  return g;
}

function makeTestPressFrame(xPos, zSpan = 1.7, accentCol = '#EAB308') {
  const g = new THREE.Group();
  g.position.set(xPos, 0, 0);
  const frameMat = new THREE.MeshStandardMaterial({ color: '#243247', metalness: 0.55, roughness: 0.42 });
  const trimMat = new THREE.MeshStandardMaterial({ color: accentCol, roughness: 0.38 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.9, roughness: 0.14 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.36, zSpan), frameMat);
  base.position.y = 0.18;
  base.receiveShadow = true;
  base.castShadow = true;
  g.add(base);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(4.98, 0.065, zSpan + 0.08), trimMat);
  trim.position.y = 0.04;
  g.add(trim);

  [-2.2, 2.2].forEach(cx => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.7, 14), chromeMat);
    col.position.set(cx, 2.05, -zSpan * 0.28);
    col.castShadow = true;
    g.add(col);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.65), frameMat);
    jaw.position.set(cx * 0.92, 0.54, 0);
    g.add(jaw);
  });
  const head = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.44, 0.75), frameMat);
  head.position.set(0, 3.92, -zSpan * 0.28);
  head.castShadow = true;
  g.add(head);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 16), trimMat);
  cyl.position.set(0, 3.5, 0);
  g.add(cyl);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 16), new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.3 }));
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0.34, 3.58, 0.28);
  g.add(gauge);
  return g;
}

async function setup3D(D3, D) {
  const scene = D3.scene;
  D3.studioLights('day', { bg: '#CBE4F6', shadowSpan: 42, keyPos: [20, 32, 24] });

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(240, 24, 16),
    new THREE.MeshBasicMaterial({ map: makeSkyGradientTex(), side: THREE.BackSide, depthWrite: false })
  );
  skyDome.position.set(48, 0, 0);
  scene.add(skyDome);

  const brightSteelMat = new THREE.MeshStandardMaterial({ color: '#E2E9F1', metalness: 0.88, roughness: 0.15 });
  const rustSteelMat = new THREE.MeshStandardMaterial({ map: makeRustSteelTex(), color: '#8F7E70', metalness: 0.58, roughness: 0.45 });
  const wheelSteelMat = new THREE.MeshStandardMaterial({ color: '#B2BECB', metalness: 0.82, roughness: 0.23 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: '#2D3643', metalness: 0.68, roughness: 0.38 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: '#D0CBC0', roughness: 0.92 });
  const clipMat = new THREE.MeshStandardMaterial({ color: '#222B38', metalness: 0.55, roughness: 0.45 });
  const plateMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.65, roughness: 0.42 });

  // =========================================================================
  // ZONE 1 (x = 0): Landscaped Indonesian R54 Corridor + Actively Rolling Train
  // =========================================================================
  const zone1 = new THREE.Group();
  scene.add(zone1);

  const railZ1 = -0.35;
  const railZ2 = -2.75;
  const railFront = makeDualRail(84, 1.0, rustSteelMat, brightSteelMat);
  railFront.position.set(0, 0, railZ1);
  const railBack = makeDualRail(84, 1.0, rustSteelMat, brightSteelMat);
  railBack.position.set(0, 0, railZ2);
  zone1.add(railFront, railBack);

  const sleeperTopGeo = new THREE.BoxGeometry(0.46, 0.16, 4.05);
  const sleeperBaseGeo = new THREE.BoxGeometry(0.60, 0.20, 4.25);
  for (let sx = -36; sx <= 36; sx += 1.25) {
    const slTop = new THREE.Mesh(sleeperTopGeo, concreteMat);
    slTop.position.set(sx, -0.08, (railZ1 + railZ2) / 2);
    slTop.castShadow = true;
    slTop.receiveShadow = true;
    const slBase = new THREE.Mesh(sleeperBaseGeo, concreteMat);
    slBase.position.set(sx, -0.25, (railZ1 + railZ2) / 2);
    slBase.receiveShadow = true;
    zone1.add(slTop, slBase);
    if (Math.abs(sx) <= 18) {
      [railZ1, railZ2].forEach(rz => {
        const fast = makeRailFastener(clipMat, plateMat);
        fast.position.set(sx, 0, rz);
        zone1.add(fast);
      });
    }
  }

  // Rich underground cutaway strata
  const ballastTex = D3.tex.bedrock({ base: '#8B8780', crack: '#57534E', repeat: [12, 1.6], seed: 12 });
  const subTex = D3.tex.soil({ base: '#C8A370', dark: '#9B7342', repeat: [10, 1], seed: 22 });
  const earthTex = D3.tex.soil({ base: '#8C6B49', dark: '#5F462D', repeat: [9, 2], seed: 33 });
  [
    { y: -0.94, h: 1.28, mat: new THREE.MeshStandardMaterial({ map: ballastTex.map, bumpMap: ballastTex.bumpMap, bumpScale: 0.22, roughness: 0.95 }) },
    { y: -1.62, h: 0.08, mat: new THREE.MeshStandardMaterial({ color: '#3B4859', roughness: 0.85 }) },
    { y: -2.14, h: 0.96, mat: new THREE.MeshStandardMaterial({ map: subTex, roughness: 0.93 }) },
    { y: -4.35, h: 3.5, mat: new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.95 }) },
  ].forEach(st => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(84, st.h, 16), st.mat);
    m.position.set(0, st.y, -7.4);
    m.receiveShadow = true;
    zone1.add(m);
  });

  // 500 multi-tone angular crushed ballast rocks (grouped so they subtly tremble under load wave!)
  const randB = D3.seededRand(701);
  const stoneGeo = new THREE.DodecahedronGeometry(0.135, 0);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#8A857D', roughness: 0.95, flatShading: true });
  const stones = new THREE.InstancedMesh(stoneGeo, stoneMat, 500);
  const dObj = new THREE.Object3D();
  const sCol = new THREE.Color();
  const rockCols = ['#6E6A63', '#827D75', '#969087', '#78746D', '#A39D94'];
  for (let i = 0; i < 500; i++) {
    const isCutFace = i < 180;
    const x = (randB() - 0.5) * 44;
    const y = isCutFace ? -0.35 - randB() * 1.15 : -0.24 + (randB() - 0.5) * 0.16;
    const z = isCutFace ? 0.56 + (randB() - 0.5) * 0.08 : -4.4 + randB() * 5.0;
    dObj.position.set(x, y, z);
    dObj.rotation.set(randB() * 3, randB() * 3, randB() * 3);
    dObj.scale.set(0.65 + randB() * 0.95, 0.48 + randB() * 0.65, 0.65 + randB() * 0.95);
    dObj.updateMatrix();
    stones.setMatrixAt(i, dObj.matrix);
    sCol.set(rockCols[Math.floor(randB() * rockCols.length)]);
    stones.setColorAt(i, sCol);
  }
  stones.instanceMatrix.needsUpdate = true;
  if (stones.instanceColor) stones.instanceColor.needsUpdate = true;
  stones.receiveShadow = true;
  zone1.add(stones);
  ST.stones = stones;

  // Lush rolling hills, meadow, trees, signal mast, clouds
  const meadow = new THREE.Mesh(
    new THREE.BoxGeometry(90, 0.35, 24),
    new THREE.MeshStandardMaterial({ color: '#9BB07C', roughness: 0.94 })
  );
  meadow.position.set(0, -0.42, -16.5);
  meadow.receiveShadow = true;
  zone1.add(meadow);

  const hillBack = D3.make.terrain(96, 26, 28, (x, z) => Math.max(0, Math.sin(x * 0.13) * 2.8 + Math.cos(z * 0.22) * 1.6 + 1.4), { color: '#8FA874', flat: true });
  hillBack.position.set(0, -0.35, -24);
  zone1.add(hillBack);

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6D523C', roughness: 0.92 });
  const leafCols = ['#5E8B4D', '#6E9B59', '#4F7A42'];
  [-22, -14, -7.5, 4.5, 11, 18, 26].forEach((tx, idx) => {
    const tr = new THREE.Group();
    tr.position.set(tx, -0.25, -8.2 - (idx % 3) * 2.4);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.6, 7), trunkMat);
    trunk.position.y = 0.8;
    const lm = new THREE.MeshStandardMaterial({ color: leafCols[idx % 3], roughness: 0.88, flatShading: true });
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (idx % 2) * 0.25, 0), lm);
    c1.position.y = 2.15;
    c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), lm);
    c2.position.set(0.55, 1.85, 0.25);
    tr.add(trunk, c1, c2);
    zone1.add(tr);
  });

  const sigMast = new THREE.Group();
  sigMast.position.set(-7.5, -0.2, -5.6);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6.2, 10), plateMat);
  pole.position.y = 3.1;
  pole.castShadow = true;
  const sigBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.15, 0.34), darkSteelMat);
  sigBox.position.set(0, 5.4, 0.18);
  const lampG = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: '#2EC486' }));
  lampG.position.set(0, 5.65, 0.34);
  const lampR = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), new THREE.MeshStandardMaterial({ color: '#5A1E1E', roughness: 0.4 }));
  lampR.position.set(0, 5.2, 0.34);
  const sigGlow = D3.make.glowSprite('#2EC486', 0.9, 0.9, 0.75);
  sigGlow.position.set(0, 5.65, 0.44);
  ST.sigGlow = sigGlow;
  const relayBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 0.65), new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.7 }));
  relayBox.position.set(1.2, 0.58, -0.1);
  relayBox.castShadow = true;
  sigMast.add(pole, sigBox, lampG, lampR, sigGlow, relayBox);
  zone1.add(sigMast);

  ST.clouds = [];
  [[-12, 10.5, -18, 1.1], [6, 12.0, -22, 1.4], [22, 10.0, -19, 1.0], [88, 10.5, -18, 1.2], [104, 11.8, -20, 1.0]].forEach(([x, y, z, sc], idx) => {
    const cl = makeStylizedCloud(sc);
    cl.position.set(x, y, z);
    scene.add(cl);
    ST.clouds.push({ mesh: cl, x0: x, spd: 0.24 + (idx % 3) * 0.08 });
  });

  // 3D golden coin prop that drops & bounces onto the rail right next to the rolling contact point!
  const coinProp = make3DCoin(0.17);
  coinProp.position.set(-1.35, 0.535, railZ1);
  zone1.add(coinProp);
  ST.coinProp = coinProp;

  // ---------- Hero Bogie (with live suspension bounce!) + 6-Car Train & Locomotive ----------
  const trainGroup = new THREE.Group();
  zone1.add(trainGroup);
  ST.trainGroup = trainGroup;
  ST.wheels = [];
  ST.bogieSprings = [];

  // Sprung upper body group (bounces slightly on coil springs over track joints!)
  const trainBody = new THREE.Group();
  trainGroup.add(trainBody);
  ST.trainBody = trainBody;

  const wheelR = 0.92;
  const railTopY = 0.52;
  const brakeShoeMat = new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.65 });
  const damperMat = new THREE.MeshStandardMaterial({ color: '#F59E0B', roughness: 0.35, metalness: 0.25 });

  [-2.2, 2.2].forEach(wx => {
    const wFront = makeSteelWheel(wheelR, 0.25, wheelSteelMat, darkSteelMat);
    wFront.position.set(wx, railTopY + wheelR, railZ1);
    const wBack = makeSteelWheel(wheelR, 0.25, wheelSteelMat, darkSteelMat);
    wBack.position.set(wx, railTopY + wheelR, railZ2);
    wBack.rotation.y = Math.PI;
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.65, 16), darkSteelMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(wx, railTopY + wheelR, (railZ1 + railZ2) / 2);
    trainGroup.add(wFront, wBack, axle);
    ST.wheels.push(wFront, wBack);

    [railZ1 + 0.22, railZ2 - 0.22].forEach(az => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.28), darkSteelMat);
      box.position.set(wx, railTopY + wheelR, az);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.32, 12), plateMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(wx, railTopY + wheelR, az);
      trainGroup.add(box, cap);
      const sp1 = makeCoilSpring(0.11, 0.36, 5, '#1E293B');
      sp1.position.set(wx - 0.14, railTopY + wheelR + 0.38, az);
      const sp2 = makeCoilSpring(0.11, 0.36, 5, '#1E293B');
      sp2.position.set(wx + 0.14, railTopY + wheelR + 0.38, az);
      trainGroup.add(sp1, sp2);
      ST.bogieSprings.push(sp1, sp2);
    });
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.24), brakeShoeMat);
    shoe.position.set(wx + (wx < 0 ? 0.94 : -0.94), railTopY + wheelR - 0.12, railZ1);
    trainGroup.add(shoe);
  });

  [railZ1 + 0.24, railZ2 - 0.24].forEach(bz => {
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 0.22), darkSteelMat);
    topBar.position.set(0, railTopY + wheelR + 0.62, bz);
    topBar.castShadow = true;
    const midDrop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.42, 0.24), darkSteelMat);
    midDrop.position.set(0, railTopY + wheelR + 0.26, bz);
    const sec1 = makeCoilSpring(0.16, 0.48, 5, '#334155');
    sec1.position.set(-0.42, railTopY + wheelR + 0.56, bz);
    const sec2 = makeCoilSpring(0.16, 0.48, 5, '#334155');
    sec2.position.set(0.42, railTopY + wheelR + 0.56, bz);
    const damper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.68, 12), damperMat);
    damper.position.set(0, railTopY + wheelR + 0.55, bz + (bz > -1 ? 0.14 : -0.14));
    damper.rotation.z = 0.18;
    trainBody.add(topBar, midDrop, sec1, sec2, damper);
    ST.bogieSprings.push(sec1, sec2);
  });

  const carWhite = new THREE.MeshStandardMaterial({ color: '#F4F6F8', roughness: 0.34, metalness: 0.12 });
  const carNavy = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.38, metalness: 0.22 });
  const carOrange = new THREE.MeshStandardMaterial({ color: '#F26B2E', roughness: 0.38 });
  const carBlue = new THREE.MeshStandardMaterial({ color: '#2563EB', roughness: 0.38 });
  const carWin = new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.12, metalness: 0.72 });
  const frameWin = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4 });
  const underMat = new THREE.MeshStandardMaterial({ color: '#1E2430', roughness: 0.72 });

  function buildCarriage(cx, isLoco = false) {
    const car = new THREE.Group();
    car.position.set(cx, railTopY + wheelR + 2.38, (railZ1 + railZ2) / 2);
    const len = 10.6;
    const body = new THREE.Mesh(new THREE.BoxGeometry(len, 2.85, 3.1), carWhite);
    body.castShadow = true;
    body.receiveShadow = true;
    car.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(len - 0.15, 0.32, 2.75), carNavy);
    roof.position.y = 1.56;
    car.add(roof);
    [-2.8, 2.8].forEach(rx => {
      const hvac = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 1.5), plateMat);
      hvac.position.set(rx, 1.82, 0);
      car.add(hvac);
    });
    const st1 = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.26, 3.14), carOrange);
    st1.position.y = -0.64;
    const st2 = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.14, 3.14), carBlue);
    st2.position.y = -0.92;
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(len - 1.2, 0.55, 2.5), underMat);
    skirt.position.y = -1.68;
    car.add(st1, st2, skirt);
    if (cx !== 0) {
      [-3.4, 3.4].forEach(bx => {
        const bg = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 2.8), underMat);
        bg.position.set(bx, -2.15, 0);
        car.add(bg);
      });
    }
    if (isLoco) {
      const nose = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 2.95), carWhite);
      nose.position.set(len / 2 + 0.55, -0.18, 0);
      nose.rotation.z = -0.14;
      const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.92, 2.45), carWin);
      cabWin.position.set(len / 2 + 0.96, 0.45, 0);
      cabWin.rotation.z = -0.14;
      const plow = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 2.85), carOrange);
      plow.position.set(len / 2 + 0.95, -1.62, 0);
      plow.rotation.z = 0.25;
      car.add(nose, cabWin, plow);
      [-0.82, 0.82].forEach(hz => {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 12), new THREE.MeshBasicMaterial({ color: '#FEF08A' }));
        hl.rotation.z = Math.PI / 2;
        hl.position.set(len / 2 + 1.32, -0.55, hz);
        car.add(hl);
      });
    } else {
      for (let wi = -3.6; wi <= 3.6; wi += 1.8) {
        const wf = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.94, 3.14), frameWin);
        wf.position.set(wi, 0.34, 0);
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.80, 3.18), carWin);
        w.position.set(wi, 0.34, 0);
        car.add(wf, w);
      }
      const bellows = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.5, 2.35), underMat);
      bellows.position.set(-len / 2 - 0.4, -0.05, 0);
      car.add(bellows);
    }
    return car;
  }

  [-45.6, -34.2, -22.8, -11.4, 0].forEach(cx => trainBody.add(buildCarriage(cx, false)));
  trainBody.add(buildCarriage(11.4, true));

  // Contact glow + intense red-orange Hertzian stress glow + 18 CONTINUOUS 3D MICRO-SPARKS!
  const contactGlow = D3.make.glowSprite('#F5B83D', 1.2, 0.56, 0.95);
  contactGlow.position.set(-2.2, railTopY + 0.02, railZ1 + 0.22);
  zone1.add(contactGlow);
  ST.contactGlow = contactGlow;

  const hertzGlow = D3.make.glowSprite('#FF4D2E', 1.65, 0.95, 0.0);
  hertzGlow.position.set(-2.2, railTopY - 0.12, railZ1 + 0.26);
  zone1.add(hertzGlow);
  ST.hertzGlow = hertzGlow;

  const sparkGeo = new THREE.BoxGeometry(0.11, 0.022, 0.022);
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#FDE047' });
  const sparksMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, 18);
  const randSp = D3.seededRand(901);
  ST.sparks = {
    mesh: sparksMesh,
    meta: Array.from({ length: 18 }, () => ({
      ph: randSp(),
      vx: -0.9 - randSp() * 1.6,
      vy: 0.35 + randSp() * 0.9,
      vz: (randSp() - 0.5) * 0.65,
      spd: 1.4 + randSp() * 1.1,
    })),
  };
  zone1.add(sparksMesh);

  // Continuously MARCHING blue load-distribution arrows (flow downward from rail -> sleeper -> ballast!)
  ST.flowArrows = [];
  const arrowSpecs = [
    { x0: -2.2, y0: 0.32, dx: 0, dy: -0.58, rotZ: 0, ph: 0.0 },
    { x0: -2.2, y0: -0.25, dx: -0.55, dy: -0.68, rotZ: -0.52, ph: 0.25 },
    { x0: -2.2, y0: -0.25, dx: 0, dy: -0.72, rotZ: 0, ph: 0.25 },
    { x0: -2.2, y0: -0.25, dx: 0.55, dy: -0.68, rotZ: 0.52, ph: 0.25 },
    { x0: -2.6, y0: -0.78, dx: -0.75, dy: -0.72, rotZ: -0.75, ph: 0.55 },
    { x0: -2.35, y0: -0.78, dx: -0.28, dy: -0.78, rotZ: -0.28, ph: 0.55 },
    { x0: -2.05, y0: -0.78, dx: 0.28, dy: -0.78, rotZ: 0.28, ph: 0.55 },
    { x0: -1.8, y0: -0.78, dx: 0.75, dy: -0.72, rotZ: 0.75, ph: 0.55 },
  ];
  arrowSpecs.forEach(sp => {
    const mat = new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.42, 8), mat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.118, 0.23, 8), mat);
    tip.rotation.z = Math.PI;
    tip.position.y = -0.26;
    const g = new THREE.Group();
    g.add(shaft, tip);
    g.rotation.z = sp.rotZ;
    zone1.add(g);
    ST.flowArrows.push({ g, mat, sp });
  });

  // =========================================================================
  // ZONE 2 (x = 46): Architectural Lab — 5 Active Testing Rigs + R54 Plinth
  // =========================================================================
  const zone2 = new THREE.Group();
  zone2.position.set(46, 0, 0);
  scene.add(zone2);

  const labFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(82, 30),
    new THREE.MeshStandardMaterial({ map: makeLabFloorTex(), roughness: 0.85 })
  );
  labFloor.position.set(8, 0, 0);
  labFloor.rotation.x = -Math.PI / 2;
  labFloor.receiveShadow = true;
  zone2.add(labFloor);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#EAE5DA', roughness: 0.9 });
  const dadoMat = new THREE.MeshStandardMaterial({ color: '#CBD3DC', roughness: 0.82 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: '#D6D0C4', roughness: 0.86 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(82, 12, 0.6), wallMat);
  backWall.position.set(8, 6, -6.8);
  backWall.receiveShadow = true;
  const dado = new THREE.Mesh(new THREE.BoxGeometry(82, 2.2, 0.68), dadoMat);
  dado.position.set(8, 1.1, -6.78);
  const safetyLine = new THREE.Mesh(new THREE.BoxGeometry(72, 0.015, 0.14), new THREE.MeshBasicMaterial({ color: '#EAB308' }));
  safetyLine.position.set(8, 0.01, 2.6);
  zone2.add(backWall, dado, safetyLine);

  for (let px = -22; px <= 38; px += 7.5) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.55, 12, 0.9), pillarMat);
    pil.position.set(px, 6, -6.6);
    zone2.add(pil);
    const winPane = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.4, 0.12), new THREE.MeshBasicMaterial({ color: '#E6F2FA' }));
    winPane.position.set(px + 3.75, 6.2, -6.48);
    zone2.add(winPane);
  }

  const specimenGeo = makeRailGeometry(4.2, 1.35);
  const halfSpecGeo = makeRailGeometry(2.05, 1.35);

  // 1) Concrete Hydraulic Press (x = -10, world 36) + Bouncing Rubble + 14 Expanding 3D Dust Puffs!
  zone2.add(makeTestPressFrame(-10, 1.7));
  const concGroup = new THREE.Group();
  concGroup.position.set(-10, 0.36, 0);
  const concMat = new THREE.MeshStandardMaterial({ map: ballastTex.map, color: '#B4AFA7', roughness: 0.96 });
  ST.concLeft = new THREE.Mesh(halfSpecGeo, concMat);
  ST.concLeft.position.set(-1.05, 0, 0);
  ST.concLeft.castShadow = true;
  ST.concRight = new THREE.Mesh(halfSpecGeo, concMat);
  ST.concRight.position.set(1.05, 0, 0);
  ST.concRight.castShadow = true;
  concGroup.add(ST.concLeft, ST.concRight);

  // Early stress crack line appearing BEFORE concrete splits!
  ST.concPreCrack = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.55, 0.42), new THREE.MeshBasicMaterial({ color: '#1F1B18' }));
  ST.concPreCrack.position.set(0, 0.42, 0.05);
  ST.concPreCrack.rotation.z = 0.18;
  ST.concPreCrack.visible = false;
  concGroup.add(ST.concPreCrack);

  ST.rubble = [];
  const randRb = D3.seededRand(311);
  for (let i = 0; i < 20; i++) {
    const rb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065 + randRb() * 0.085, 0), concMat);
    rb.position.set(0, 0.5, 0);
    rb.visible = false;
    concGroup.add(rb);
    ST.rubble.push({ mesh: rb, ang: (i / 20) * Math.PI * 2 + randRb() * 0.4, spd: 0.65 + randRb() * 1.15, up: 0.5 + randRb() * 0.55 });
  }
  // 14 billowing 3D concrete dust puffs
  ST.concDust = [];
  const dustGeo = new THREE.DodecahedronGeometry(0.18, 0);
  const dustMat = new THREE.MeshStandardMaterial({ color: '#D6CFC4', roughness: 1.0, transparent: true, opacity: 0.72, flatShading: true });
  for (let i = 0; i < 14; i++) {
    const df = new THREE.Mesh(dustGeo, dustMat.clone());
    df.visible = false;
    concGroup.add(df);
    ST.concDust.push({ mesh: df, ang: (i / 14) * Math.PI * 2 + 0.2, spd: 0.55 + randRb() * 0.9, vy: 0.55 + randRb() * 0.85, s0: 0.5 + randRb() * 0.7 });
  }

  ST.concPiston = new THREE.Group();
  const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.6, 14), brightSteelMat);
  pistonRod.position.y = 1.18;
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.48), darkSteelMat);
  yoke.position.y = 0.55;
  ST.concWheel = makeSteelWheel(0.72, 0.22, wheelSteelMat, darkSteelMat);
  ST.concPiston.add(pistonRod, yoke, ST.concWheel);
  ST.concPiston.position.set(0, 2.05, 0);
  concGroup.add(ST.concPiston);
  zone2.add(concGroup);

  // 2A) Cast Iron + Anticipation Drop-Hammer + 12 Metallic Fracture Sparks (x = -4.0, world 42.0)
  zone2.add(makeTestPressFrame(-4.0, 1.7));
  const castGroup = new THREE.Group();
  castGroup.position.set(-4.0, 0.36, 0);
  const castMat = new THREE.MeshStandardMaterial({ map: ballastTex.map, color: '#393E46', metalness: 0.48, roughness: 0.65 });
  ST.castLeft = new THREE.Mesh(halfSpecGeo, castMat);
  ST.castLeft.position.set(-1.05, 0, 0);
  ST.castLeft.castShadow = true;
  ST.castRight = new THREE.Mesh(halfSpecGeo, castMat);
  ST.castRight.position.set(1.05, 0, 0);
  ST.castRight.castShadow = true;

  ST.castHammer = new THREE.Group();
  const hamHead = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.65, 0.58), new THREE.MeshStandardMaterial({ color: '#EAB308', roughness: 0.38 }));
  const hamTip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.52), darkSteelMat);
  hamTip.position.y = -0.44;
  const hamRod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 12), brightSteelMat);
  hamRod.position.y = 1.0;
  ST.castHammer.add(hamHead, hamTip, hamRod);
  ST.castHammer.position.set(0, 2.15, 0);
  castGroup.add(ST.castLeft, ST.castRight, ST.castHammer);

  ST.castSparks = [];
  const randCs = D3.seededRand(512);
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: i % 2 ? '#FACC15' : '#FB923C' }));
    sp.visible = false;
    castGroup.add(sp);
    ST.castSparks.push({ mesh: sp, vx: (randCs() - 0.5) * 2.4, vy: 0.7 + randCs() * 1.1, vz: (randCs() - 0.5) * 1.0 });
  }
  zone2.add(castGroup);

  // 2B) Wrought Iron + 2-Pass Back-and-Forth Heavy Rolling Wheel + Friction Glow (x = +2.0, world 48.0)
  zone2.add(makeTestPressFrame(2.0, 1.7));
  const wroughtGroup = new THREE.Group();
  wroughtGroup.position.set(2.0, 0.36, 0);
  const wroughtMat = new THREE.MeshStandardMaterial({ map: makeRustSteelTex(44), color: '#7A6C5F', metalness: 0.42, roughness: 0.58 });
  ST.wroughtBar = new THREE.Mesh(specimenGeo, wroughtMat);
  ST.wroughtBar.castShadow = true;
  ST.wroughtWheel = makeSteelWheel(0.66, 0.24, wheelSteelMat, darkSteelMat);
  ST.wroughtWheel.position.set(-1.3, 1.32, 0);
  ST.wroughtGlow = D3.make.glowSprite('#F59E0B', 1.1, 0.55, 0);
  ST.wroughtGlow.position.set(-1.3, 0.65, 0.35);
  wroughtGroup.add(ST.wroughtBar, ST.wroughtWheel, ST.wroughtGlow);
  zone2.add(wroughtGroup);

  // 3) Aluminum + Cyclic Bouncing Roller + 4 Growing Jagged 3D Cracks + Snapping Right Half (x = +8.0, world 54.0)
  zone2.add(makeTestPressFrame(8.0, 1.7));
  const aluGroup = new THREE.Group();
  aluGroup.position.set(8.0, 0.36, 0);
  const aluMat = new THREE.MeshStandardMaterial({ color: '#DCE5EE', metalness: 0.78, roughness: 0.24 });
  ST.aluLeft = new THREE.Mesh(halfSpecGeo, aluMat);
  ST.aluLeft.position.set(-1.02, 0, 0);
  ST.aluLeft.castShadow = true;
  ST.aluRight = new THREE.Mesh(halfSpecGeo, aluMat);
  ST.aluRight.position.set(1.02, 0, 0);
  ST.aluRight.castShadow = true;
  aluGroup.add(ST.aluLeft, ST.aluRight);

  ST.aluRoller = makeSteelWheel(0.56, 0.20, wheelSteelMat, darkSteelMat);
  ST.aluRoller.position.set(0, 1.28, 0);
  aluGroup.add(ST.aluRoller);

  ST.aluCracks3D = [];
  const crackMat = new THREE.MeshBasicMaterial({ color: '#1F1418' });
  [
    [0.02, 0.62, 0.28, 0.22],
    [-0.04, 0.46, -0.35, 0.20],
    [0.03, 0.32, 0.30, 0.18],
    [-0.02, 0.18, -0.22, 0.18],
  ].forEach(([cx, cy, rz, len]) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.036, len, 0.40), crackMat);
    seg.position.set(cx, cy, 0.04);
    seg.rotation.z = rz;
    seg.scale.y = 0.001;
    seg.visible = false;
    aluGroup.add(seg);
    ST.aluCracks3D.push(seg);
  });

  const sensorBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.28), new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 }));
  sensorBox.position.set(1.25, 0.38, 0.26);
  const sensorLedMat = new THREE.MeshBasicMaterial({ color: '#EF4444' });
  const sensorLed = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), sensorLedMat);
  sensorLed.position.set(1.25, 0.44, 0.42);
  ST.sensorLedMat = sensorLedMat;
  aluGroup.add(sensorBox, sensorLed);
  ST.aluCrack = D3.make.glowSprite('#EF4444', 1.6, 0.9, 0);
  ST.aluCrack.position.set(0, 0.45, 0.42);
  aluGroup.add(ST.aluCrack);
  zone2.add(aluGroup);

  // 4) ACTIVE R260 Steel Flex-and-Rebound Test Rig (x = +16.0, world 62.0) — NO STATIC PODIUM!
  zone2.add(makeTestPressFrame(16.0, 1.9, '#2D8CFF'));
  const flexGroup = new THREE.Group();
  flexGroup.position.set(16.0, 0.36, 0);
  const anvilMat = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.6, roughness: 0.38 });
  [-1.75, 1.75].forEach(ax => {
    const anv = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.44, 0.85), anvilMat);
    anv.position.set(ax, 0.22, 0);
    anv.castShadow = true;
    flexGroup.add(anv);
  });

  // 9 articulated rail slices that truly bend into a smooth elastic curve under wheel load & rebound flat!
  const steelFlexMat = new THREE.MeshStandardMaterial({ color: '#9BA8B6', metalness: 0.86, roughness: 0.20 });
  ST.flexSlices = [];
  const nSlices = 9;
  const totalLen = 4.2;
  const sliceLen = totalLen / nSlices + 0.025;
  const sliceGeo = makeRailGeometry(sliceLen, 1.35);
  for (let i = 0; i < nSlices; i++) {
    const u = (i / (nSlices - 1)) * 2 - 1; // -1 .. +1
    const sg = new THREE.Group();
    const sm = new THREE.Mesh(sliceGeo, steelFlexMat);
    sm.castShadow = true;
    sm.receiveShadow = true;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(sliceLen, 0.044, 0.28), brightSteelMat);
    crown.position.y = 0.68;
    sg.add(sm, crown);
    sg.position.set(u * (totalLen / 2 - sliceLen * 0.42), 0.44, 0);
    flexGroup.add(sg);
    ST.flexSlices.push({ g: sg, u, x0: sg.position.x });
  }

  // Heavy test wheel + hydraulic ram pressing & rebounding on R260 steel
  ST.flexRam = new THREE.Group();
  const fRod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.6, 14), brightSteelMat);
  fRod.position.y = 1.18;
  const fYoke = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.48), darkSteelMat);
  fYoke.position.y = 0.55;
  ST.flexWheel = makeSteelWheel(0.70, 0.24, wheelSteelMat, darkSteelMat);
  ST.flexRam.add(fRod, fYoke, ST.flexWheel);
  ST.flexRam.position.set(0, 2.35, 0);
  flexGroup.add(ST.flexRam);

  ST.flexGlow = D3.make.glowSprite('#38BDF8', 2.8, 1.0, 0);
  ST.flexGlow.position.set(0, 0.72, 0.38);
  flexGroup.add(ST.flexGlow);

  // Expanding blue resilience ring when steel rebounds straight & intact
  ST.reboundRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.04, 10, 28),
    new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0 })
  );
  ST.reboundRing.position.set(0, 0.76, 0.36);
  flexGroup.add(ST.reboundRing);

  // Laminated pearlite cutaway sample medallion mounted on the front-right anvil face
  const pearliteDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.06, 24),
    new THREE.MeshStandardMaterial({ map: makePearliteTex(), roughness: 0.22, metalness: 0.28 })
  );
  pearliteDisc.rotation.x = Math.PI / 2;
  pearliteDisc.position.set(1.75, 0.35, 0.48);
  const pearliteRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.032, 10, 24), new THREE.MeshStandardMaterial({ color: '#2D8CFF', roughness: 0.28 }));
  pearliteRing.position.set(1.75, 0.35, 0.50);
  flexGroup.add(pearliteDisc, pearliteRing);
  zone2.add(flexGroup);

  // 5) R54 Plinth + Dropping 54 kg Weight + 1x Functional Cameo Stickman (x = +24.0, world 70.0)
  const steelHero = new THREE.Group();
  steelHero.position.set(24.0, 0, 0);
  const heroPed = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.32, 4.4), new THREE.MeshStandardMaterial({ color: '#1E293E', roughness: 0.65 }));
  heroPed.position.y = 0.16;
  heroPed.receiveShadow = true;
  const heroBorder = new THREE.Mesh(new THREE.BoxGeometry(7.28, 0.055, 4.48), new THREE.MeshStandardMaterial({ color: '#2D8CFF', roughness: 0.3 }));
  heroBorder.position.y = 0.31;
  steelHero.add(heroPed, heroBorder);

  ST.heroProfile = makeDualRail(3.0, 2.35, steelFlexMat, brightSteelMat);
  ST.heroProfile.position.set(-1.0, 0.33, 0);
  ST.heroProfile.rotation.y = -Math.PI * 0.30;
  const heroPearlite = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.06, 24),
    new THREE.MeshStandardMaterial({ map: makePearliteTex(), roughness: 0.22, metalness: 0.28 })
  );
  heroPearlite.rotation.z = Math.PI / 2;
  heroPearlite.position.set(1.52, 0.88, 0);
  const heroRing = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.038, 10, 24), new THREE.MeshStandardMaterial({ color: '#2D8CFF', roughness: 0.28 }));
  heroRing.rotation.y = Math.PI / 2;
  heroRing.position.set(1.55, 0.88, 0);
  ST.heroProfile.add(heroPearlite, heroRing);
  steelHero.add(ST.heroProfile);

  ST.steelGlow = D3.make.glowSprite('#2D8CFF', 2.8, 1.7, 0.5);
  ST.steelGlow.position.set(-1.0, 1.35, 0.45);
  steelHero.add(ST.steelGlow);

  // 54 kg weight that drops solidly onto plinth at K.kg54!
  const wtGroup = new THREE.Group();
  wtGroup.position.set(0.62, 0.32, 0.72);
  const wtBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 0.62, 18), darkSteelMat);
  wtBody.position.y = 0.31;
  wtBody.castShadow = true;
  const wtHandle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 16, Math.PI), plateMat);
  wtHandle.position.y = 0.62;
  wtGroup.add(wtBody, wtHandle);
  steelHero.add(wtGroup);
  ST.wtGroup = wtGroup;

  // 1x Functional Human-Scale Cameo: green-headed Stickman engineer!
  const stickmanEng = D3.make.stickman({ height: 1.82, gear: 'proyek', armPose: 'point', face: 'smile' });
  stickmanEng.position.set(1.68, 0.32, 0.45);
  stickmanEng.rotation.y = -0.32;
  steelHero.add(stickmanEng);
  ST.engineer = stickmanEng;
  zone2.add(steelHero);

  // =========================================================================
  // ZONE 3 (x = 96): Landscaped Parallel Rolling Track + 12 Rising Heat Vapors
  // =========================================================================
  const zone3 = new THREE.Group();
  zone3.position.set(96, 0, 0);
  scene.add(zone3);

  const laneFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 30),
    new THREE.MeshStandardMaterial({ color: '#DCD4C4', roughness: 0.9 })
  );
  laneFloor.rotation.x = -Math.PI / 2;
  laneFloor.receiveShadow = true;
  zone3.add(laneFloor);

  const retainWall = new THREE.Mesh(new THREE.BoxGeometry(36, 0.9, 0.4), concreteMat);
  retainWall.position.set(0, 0.45, -3.6);
  const grassBank = new THREE.Mesh(new THREE.BoxGeometry(40, 0.85, 16), new THREE.MeshStandardMaterial({ color: '#8FA874', roughness: 0.94 }));
  grassBank.position.set(0, 0.42, -11.6);
  zone3.add(retainWall, grassBank);
  [-11, -3, 5, 12].forEach((tx, idx) => {
    const tr = new THREE.Group();
    tr.position.set(tx, 0.82, -5.8 - (idx % 2) * 2.2);
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.20, 1.5, 7), trunkMat);
    tk.position.y = 0.75;
    const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), new THREE.MeshStandardMaterial({ color: leafCols[idx % 3], roughness: 0.88, flatShading: true }));
    cr.position.y = 2.0;
    cr.castShadow = true;
    tr.add(tk, cr);
    zone3.add(tr);
  });

  const testRail = makeDualRail(26, 1.15, rustSteelMat, brightSteelMat);
  testRail.position.set(0, 0.16, 1.65);
  zone3.add(testRail);
  for (let lx = -11; lx <= 11; lx += 1.35) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 1.1), concreteMat);
    sl.position.set(lx, 0.09, 1.65);
    sl.receiveShadow = true;
    zone3.add(sl);
  }
  const postMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.6 });
  const flagGreen = new THREE.MeshStandardMaterial({ color: '#22B573', roughness: 0.4 });
  [-2.0, 0, 2.0, 4.0].forEach(dx => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 8), postMat);
    p.position.set(dx, 0.36, 2.55);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.04), flagGreen);
    fl.position.set(dx + 0.13, 0.64, 2.55);
    zone3.add(p, fl);
  });

  ST.raceSteel = makeSteelWheel(0.95, 0.25, wheelSteelMat, darkSteelMat);
  ST.raceSteel.position.set(-2.0, 0.16 + 0.59 + 0.95, 1.65);
  zone3.add(ST.raceSteel);

  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.24, 2.35),
    new THREE.MeshStandardMaterial({ map: makeAsphaltTex(), roughness: 0.94 })
  );
  asphalt.position.set(0, 0.12, -1.65);
  asphalt.receiveShadow = true;
  zone3.add(asphalt);
  [-2.92, -0.38].forEach(cz => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(26, 0.30, 0.2), concreteMat);
    curb.position.set(0, 0.15, cz);
    curb.receiveShadow = true;
    zone3.add(curb);
  });

  ST.raceTire = makeDetailedTire(0.95, 0.58);
  ST.raceTire.position.set(-2.0, 0.24 + 0.90, -1.65);
  zone3.add(ST.raceTire);

  ST.heatGlow = D3.make.glowSprite('#FF5A36', 2.4, 0.95, 0.85);
  ST.heatGlow.position.set(-2.0, 0.36, -1.05);
  zone3.add(ST.heatGlow);

  // 12 continuously rising orange-red 3D heat vapor wisps above the hot squishing rubber tire!
  const heatMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshBasicMaterial({ color: '#FB7185', transparent: true, opacity: 0.62 })
  , 12);
  const randHt = D3.seededRand(604);
  ST.heatWisps = {
    mesh: heatMesh,
    meta: Array.from({ length: 12 }, () => ({
      ph: randHt(),
      ox: (randHt() - 0.5) * 0.72,
      oz: (randHt() - 0.5) * 0.45,
      spd: 0.55 + randHt() * 0.55,
      amp: 0.1 + randHt() * 0.12,
    })),
  };
  zone3.add(heatMesh);

  // =========================================================================
  // 3D CAMERA CHOREOGRAPHY (Dynamic tracking + 5 angles + seamless loop!)
  // =========================================================================
  D3.setCamera3D([
    // Line 1 (Hero Anchor 3/4): tracks dead-center alongside actively rolling wheel + bouncing coin!
    { pos: [-0.2, 1.65, 4.95], look: [-1.9, 0.88, -0.35], fov: 36, drift: 0.03 },
    { at: K.napak - 0.2, dur: 2.2, pos: [0.65, 1.68, 5.05], look: [-1.15, 0.86, -0.35], fov: 36 },
    // Line 2 (Pull-back reveal -> low-angle macro): bogie springs + fiery 18-ton contact
    { at: K.ton18 - 0.45, dur: 1.4, pos: [1.4, 2.7, 8.6], look: [0.35, 1.42, -1.2], fov: 37 },
    { at: K.numpuk - 0.3, dur: 1.25, pos: [0.35, 1.04, 3.4], look: [-0.35, 0.56, -0.35], fov: 34 },
    // Line 3 (Whip to Lab Zone 2, x = 36): Hydraulic press crushing Concrete + dust puffs
    { at: K.beton - 0.5, dur: 1.05, ease: 'whip', pos: [35.4, 2.85, 7.6], look: [36.0, 1.25, 0], fov: 36 },
    { at: K.pecah - 0.15, dur: 1.2, pos: [36.2, 2.15, 6.2], look: [36.0, 0.85, 0], fov: 35 },
    // Line 4 (Truck to Cast Iron rig, x = 42): Drop-hammer anticipation lift -> violent snap!
    { at: K.besi - 0.4, dur: 1.05, pos: [41.2, 2.8, 6.9], look: [42.0, 1.0, 0], fov: 36 },
    { at: K.patah - 0.3, dur: 0.85, pos: [41.8, 2.05, 5.9], look: [42.0, 0.85, 0], fov: 35 },
    // Line 5 (Unobstructed side-3/4 truck, x = 48): 2-pass heavy wheel flattening Wrought Iron
    { at: K.lunak - 0.4, dur: 1.05, pos: [48.7, 2.25, 6.1], look: [48.0, 0.82, 0], fov: 35 },
    // Line 6 (Truck to Aluminum rig, x = 54): Cyclic bouncing roller -> 3D cracks -> snapping right half
    { at: K.aluminium - 0.4, dur: 1.1, pos: [53.2, 2.5, 6.8], look: [54.0, 0.88, 0], fov: 35 },
    { at: K.menjalar - 0.35, dur: 1.1, pos: [54.0, 1.55, 4.9], look: [54.0, 0.72, 0], fov: 34 },
    // Line 7 (Whip to ACTIVE R260 Steel Flex Rig, x = 62): Heavy wheel bending articulated R260 steel!
    { at: K.baja - 0.45, dur: 1.05, ease: 'whip', pos: [60.8, 2.65, 7.2], look: [62.0, 0.95, 0], fov: 36 },
    { at: K.melentur - 0.2, dur: 1.35, pos: [62.4, 1.85, 5.6], look: [62.0, 0.86, 0], fov: 35 },
    // Line 8 (Low-angle close-up on elastic rebound!): Wheel lifts -> R260 rebounds straight & intact!
    { at: K.dihantam - 0.3, dur: 1.15, pos: [61.5, 1.52, 5.3], look: [62.0, 0.82, 0], fov: 34 },
    // Line 9 (Pull-back reveal to R54 Plinth, x = 70): 54 kg weight drops + 1x Stickman scale cameo!
    { at: K.kg54 - 0.55, dur: 1.25, pos: [69.9, 2.6, 12.8], look: [69.9, 1.12, 0.2], fov: 36 },
    // Line 10 (Whip to Zone 3, x = 96): Parallel Steel vs Rubber rolling race
    { at: K.bonus - 0.45, dur: 1.05, ease: 'whip', pos: [95.0, 3.05, 14.2], look: [95.3, 0.95, 0], fov: 37 },
    // Line 11 (Wide side-3/4): Both wheels comfortably framed + rising red-orange heat vapor!
    { at: K.karet - 0.35, dur: 1.25, pos: [96.2, 2.75, 15.6], look: [96.2, 0.92, 0], fov: 37 },
    // Line 12 (High-angle wide comparison -> Whip to scenic rolling 6-car locomotive!)
    { at: K.sepuluh - 0.35, dur: 1.1, pos: [96.4, 4.9, 16.5], look: [96.3, 0.85, 0], fov: 38 },
    { at: K.lokomotif - 0.45, dur: 1.05, ease: 'whip', pos: [-9.2, 6.6, 18.2], look: [1.8, 1.9, -1.5], fov: 38 },
    // Line 13 (Pedestal plunge to cutaway): Marching blue load arrows + trembling ballast!
    { at: K.bantalan - 0.5, dur: 1.25, pos: [-1.5, -0.46, 8.8], look: [-1.5, -0.75, -0.8], fov: 37 },
    // Line 14 (Crane-up seamless loop back to Hero Anchor 3/4 opening view + CTA pill!)
    { at: K.penutup + 0.35, dur: 2.2, pos: [-0.2, 1.65, 4.95], look: [-1.9, 0.88, -0.35], fov: 36 },
  ]);
}

function draw3D(t, D3) {
  const dummy = new THREE.Object3D();

  // Drifting clouds + gently pulsing green trackside signal lamp
  if (ST.clouds) {
    ST.clouds.forEach(c => { c.mesh.position.x = c.x0 + Math.sin(t * 0.14 + c.spd * 10) * 4.2; });
  }
  if (ST.sigGlow) {
    ST.sigGlow.material.opacity = 0.62 + 0.3 * Math.sin(t * 4.2);
  }

  // 1. Zone 1: ACTUALLY ROLLING TRAIN + Live Suspension Bounce + Contact Sparks + Bouncing Gold Coin!
  let trainX = 0;
  if (t < K.beton - 0.2) {
    // Bab 1: smooth continuous forward motion 0 -> +1.9 m so rolling wheel + coin stay dead-center!
    const u1 = clamp(t / Math.max(1, K.beton - 0.4));
    trainX = lerp(0, 1.9, E.inOutCubic(u1));
  } else if (t >= K.lokomotif - 0.6 && t < K.bantalan - 0.35) {
    // Line 12: brisk scenic mainline glide — locomotive already heroically framed on entry!
    const u2 = clamp((t - (K.lokomotif - 0.6)) / Math.max(1, (K.bantalan - 0.35) - (K.lokomotif - 0.6)));
    trainX = lerp(-4.5, 8.5, E.inOutCubic(u2));
  } else if (t >= K.penutup - 0.2) {
    // Line 14: rolls smoothly from -2.4 -> 0.0 so final frame matches Frame 0 seamlessly!
    const u3 = clamp((t - (K.penutup - 0.2)) / Math.max(1, (K.end - 0.5) - (K.penutup - 0.2)));
    trainX = lerp(-2.4, 0, E.outCubic(u3));
  }
  if (ST.trainGroup) ST.trainGroup.position.x = trainX;
  if (ST.wheels) ST.wheels.forEach(w => { w.rotation.z = -trainX / 0.92; });

  // Live coil-spring bogie suspension bounce whenever train is rolling!
  const isRolling = (t < K.beton) || (t >= K.lokomotif - 0.6 && t < K.bantalan - 0.3) || (t >= K.penutup - 0.2);
  const suspBounce = isRolling ? Math.sin(t * 9.5) * 0.032 : 0;
  if (ST.trainBody) ST.trainBody.position.y = suspBounce;
  if (ST.bogieSprings) ST.bogieSprings.forEach(sp => { sp.scale.y = 1 + suspBounce * 2.2; });

  // Dropping & bouncing 3D gold coin onto the rail head at K.koin (stays right beside contact wheel!)
  if (ST.coinProp) {
    const coinDropP = P(t, K.koin - 0.45, 0.75);
    const bounceY = t < K.beton && t > 0.2
      ? Math.max(0, Math.abs(Math.sin(coinDropP * Math.PI * 2.5)) * (1 - coinDropP) * 0.85)
      : 0;
    ST.coinProp.position.set(-1.35 + trainX, 0.535 + bounceY, -0.35);
    ST.coinProp.rotation.y = t * 1.4;
  }

  if (ST.contactGlow) {
    ST.contactGlow.position.x = -2.2 + trainX;
    const pulse = 0.9 + 0.2 * Math.sin(t * 6.5);
    ST.contactGlow.scale.set(1.2 * pulse, 0.56 * pulse, 1);
  }
  if (ST.hertzGlow) {
    ST.hertzGlow.position.x = -2.2 + trainX;
    const hOn = P(t, K.numpuk - 0.35, 0.45) * (1 - P(t, K.beton - 0.5, 0.3));
    ST.hertzGlow.material.opacity = 0.95 * hOn * (0.85 + 0.15 * Math.sin(t * 8));
  }

  // 18 continuous 3D contact sparks shooting backward from rolling wheel-rail patch!
  if (ST.sparks) {
    const sparkOn = (t < K.beton - 0.3) || (t >= K.penutup + 0.2);
    ST.sparks.mesh.visible = sparkOn;
    if (sparkOn) {
      ST.sparks.meta.forEach((m, i) => {
        const life = (t * m.spd + m.ph) % 1;
        const px = (-2.2 + trainX) + m.vx * life;
        const py = 0.54 + m.vy * life - 1.35 * life * life;
        const pz = -0.32 + m.vz * life;
        const sc = Math.max(0.01, (1 - life) * 1.15);
        dummy.position.set(px, Math.max(0.42, py), pz);
        dummy.rotation.set(0, 0, Math.atan2(m.vy - 2.7 * life, m.vx));
        dummy.scale.set(sc * 1.4, sc, sc);
        dummy.updateMatrix();
        ST.sparks.mesh.setMatrixAt(i, dummy.matrix);
      });
      ST.sparks.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  // Continuously MARCHING blue load-distribution arrows + subtle trembling ballast stones in Line 13!
  const flowOn = P(t, K.bantalan - 0.25, 0.45) * (1 - P(t, K.penutup + 0.3, 0.4));
  if (ST.flowArrows) {
    ST.flowArrows.forEach(({ g, mat, sp }) => {
      const cycle = (t * 1.35 + sp.ph) % 1;
      g.position.set(sp.x0 + sp.dx * cycle, sp.y0 + sp.dy * cycle, 0.68);
      const env = Math.sin(cycle * Math.PI);
      mat.opacity = 0.95 * flowOn * env;
      g.scale.setScalar(0.85 + 0.22 * env);
    });
  }
  if (ST.stones) {
    ST.stones.position.y = flowOn > 0.05 ? Math.sin(t * 24) * 0.014 * flowOn : 0;
  }

  // 2. Zone 2: Concrete Hydraulic Press (Multi-stage: press -> hairline crack -> shatter + bouncing rubble + 14 dust puffs!)
  const pressP = P(t, K.kelindas - 0.25, 0.65, E.inCubic);
  const crushT = Math.max(0, t - (K.pecah - 0.15));
  const crushP = P(t, K.pecah - 0.15, 0.65, E.outCubic);
  if (ST.concPiston) {
    ST.concPiston.position.y = lerp(2.05, 1.06, pressP);
    if (ST.concWheel) ST.concWheel.rotation.z = -t * 2.2;
  }
  if (ST.concPreCrack) {
    ST.concPreCrack.visible = pressP > 0.55 && crushP < 0.25;
  }
  if (ST.concLeft && ST.concRight) {
    ST.concLeft.position.x = -1.05 - 0.28 * crushP;
    ST.concLeft.rotation.z = 0.18 * crushP;
    ST.concRight.position.x = 1.05 + 0.28 * crushP;
    ST.concRight.rotation.z = -0.18 * crushP;
  }
  if (ST.rubble) {
    ST.rubble.forEach((r, i) => {
      r.mesh.visible = crushT > 0.02 && crushT < 5.5;
      if (r.mesh.visible) {
        const u = clamp(crushT / 1.45);
        // True damped physical floor bounce!
        const bounce = Math.abs(Math.sin(u * Math.PI * 2.3)) * Math.exp(-u * 2.4) * r.up;
        r.mesh.position.set(
          Math.cos(r.ang) * r.spd * E.outCubic(u),
          0.08 + bounce,
          Math.sin(r.ang) * r.spd * 0.58 * E.outCubic(u)
        );
        r.mesh.rotation.set(u * 5 + i, u * 4, i);
      }
    });
  }
  if (ST.concDust) {
    ST.concDust.forEach((d, i) => {
      const du = clamp(crushT / 1.9);
      d.mesh.visible = crushT > 0.02 && du < 0.99;
      if (d.mesh.visible) {
        d.mesh.position.set(
          Math.cos(d.ang) * d.spd * E.outCubic(du),
          0.25 + d.vy * E.outCubic(du),
          0.2 + Math.sin(d.ang) * 0.45 * du
        );
        d.mesh.scale.setScalar(d.s0 * (0.4 + 1.55 * E.outCubic(du)));
        d.mesh.material.opacity = 0.68 * (1 - du);
      }
    });
  }

  // 2A) Cast Iron: Anticipation Lift -> Violent Drop-Hammer Snap + 12 Metallic Fracture Sparks!
  if (ST.castHammer) {
    const liftP = P(t, K.besi - 0.2, 0.55, E.outCubic);
    const dropP = P(t, K.patah - 0.32, 0.28, E.inCubic);
    const yLift = lerp(2.15, 2.75, liftP);
    ST.castHammer.position.y = lerp(yLift, 1.06, dropP);
  }
  const snapP = P(t, K.patah - 0.08, 0.36, E.outBack);
  if (ST.castLeft && ST.castRight) {
    ST.castLeft.position.x = -1.05 - 0.28 * snapP;
    ST.castLeft.rotation.z = 0.16 * snapP;
    ST.castRight.position.x = 1.05 + 0.28 * snapP;
    ST.castRight.rotation.z = -0.16 * snapP;
  }
  const castSparkT = Math.max(0, t - (K.patah - 0.06));
  if (ST.castSparks) {
    ST.castSparks.forEach((sp, i) => {
      const su = clamp(castSparkT / 0.85);
      sp.mesh.visible = castSparkT > 0.01 && su < 0.98;
      if (sp.mesh.visible) {
        sp.mesh.position.set(sp.vx * su, 0.55 + sp.vy * su - 1.5 * su * su, sp.vz * su);
        sp.mesh.rotation.z = su * 8 + i;
        sp.mesh.scale.setScalar(Math.max(0.05, 1 - su));
      }
    });
  }

  // 2B) Wrought Iron: 2 FULL BACK-AND-FORTH ROLLING PASSES staying 100% inside vertical frame!
  const wOn = clamp((t - (K.lunak - 0.2)) / Math.max(1, (K.aluminium - 0.45) - (K.lunak - 0.2)));
  const passPos = -0.92 * Math.cos(wOn * Math.PI * 2.5);
  const dentP = P(t, K.lunak + 0.1, 2.6, E.outCubic);
  if (ST.wroughtWheel) {
    ST.wroughtWheel.position.set(passPos, 1.32 - 0.17 * dentP, 0);
    ST.wroughtWheel.rotation.z = -passPos / 0.66;
  }
  if (ST.wroughtBar) ST.wroughtBar.scale.set(1, 1 - 0.30 * dentP, 1 + 0.28 * dentP);
  if (ST.wroughtGlow) {
    ST.wroughtGlow.position.x = passPos;
    const wgVis = P(t, K.lunak - 0.1, 0.3) * (1 - P(t, K.aluminium - 0.4, 0.3));
    ST.wroughtGlow.material.opacity = 0.72 * wgVis * (0.8 + 0.2 * Math.sin(t * 10));
  }

  // 3) Aluminum: Cyclic Roller + Vibration + 4 Progressive 3D Cracks + Right Half SNAPS Down at K.putus!
  const aluOn = P(t, K.aluminium - 0.1, 0.35) * (1 - P(t, K.baja - 0.4, 0.3));
  const putusP = P(t, K.putus - 0.12, 0.45, E.outBack);
  if (ST.aluRoller) {
    ST.aluRoller.position.y = 1.26 + Math.abs(Math.sin(t * 16)) * 0.16 * aluOn;
    ST.aluRoller.rotation.z = -t * 4.5 * aluOn;
  }
  const vibY = Math.sin(t * 32) * 0.03 * aluOn * (1 - putusP);
  if (ST.aluLeft) ST.aluLeft.position.y = vibY;
  if (ST.aluRight) {
    ST.aluRight.position.y = vibY - 0.08 * putusP;
    ST.aluRight.position.x = 1.02 + 0.14 * putusP;
    ST.aluRight.rotation.z = -0.15 * putusP;
  }
  const crackProg = P(t, K.getaran - 0.1, Math.max(1.2, K.putus - K.getaran + 0.1), E.outCubic);
  if (ST.aluCracks3D) {
    ST.aluCracks3D.forEach((seg, idx) => {
      const segP = clamp(crackProg * 4 - idx);
      seg.visible = segP > 0.02;
      seg.scale.y = Math.max(0.01, segP);
    });
  }
  if (ST.aluCrack) {
    ST.aluCrack.material.opacity = 0.92 * crackProg * (0.7 + 0.3 * Math.sin(t * 12));
  }
  if (ST.sensorLedMat) {
    ST.sensorLedMat.color.set(Math.sin(t * 18) > 0 ? '#EF4444' : '#7F1D1D');
  }

  // 4) ACTIVE R260 STEEL FLEX-AND-REBOUND RIG: truly bends downward under wheel load, then rebounds 100% straight!
  // Load pulse 1 at K.melentur (press & hold flex), Load pulse 2 at K.dihantam -> release & elastic spring rebound at K.membal!
  const load1 = P(t, K.melentur - 0.45, 0.65, E.inOutCubic) * (1 - P(t, K.dihantam - 0.55, 0.45, E.inOutCubic));
  const load2 = P(t, K.dihantam - 0.25, 0.4, E.inCubic) * (1 - P(t, K.membal - 0.22, 0.32, E.outCubic));
  const reboundT = Math.max(0, t - (K.membal - 0.18));
  const springOsc = (reboundT > 0 && reboundT < 2.5)
    ? -Math.exp(-reboundT * 3.4) * Math.sin(reboundT * 18) * 0.065
    : 0;
  const bendAmt = clamp(load1 * 0.20 + load2 * 0.26, 0, 0.28) + springOsc;

  if (ST.flexSlices) {
    ST.flexSlices.forEach(({ g, u }) => {
      const dy = -bendAmt * (1 - u * u);
      const slope = 2 * bendAmt * u * 0.42;
      g.position.y = 0.44 + dy;
      g.rotation.z = slope;
    });
  }
  if (ST.flexRam) {
    const pressDown = clamp(load1 * 0.92 + load2 * 1.0, 0, 1);
    ST.flexRam.position.y = lerp(2.38, 1.80 - Math.max(0, bendAmt), pressDown);
    if (ST.flexWheel) ST.flexWheel.rotation.z = -t * 3.2;
  }
  if (ST.flexGlow) {
    const glowAmt = clamp(Math.abs(bendAmt) * 4.5 + (reboundT > 0 && reboundT < 1.8 ? 0.65 * (1 - reboundT / 1.8) : 0), 0, 1);
    ST.flexGlow.material.opacity = 0.85 * glowAmt;
    ST.flexGlow.scale.set(2.4 + glowAmt * 1.2, 0.9 + glowAmt * 0.35, 1);
  }
  if (ST.reboundRing) {
    const ru = clamp(reboundT / 1.1);
    ST.reboundRing.visible = reboundT > 0.01 && ru < 0.98;
    if (ST.reboundRing.visible) {
      ST.reboundRing.scale.setScalar(0.5 + 2.4 * E.outCubic(ru));
      ST.reboundRing.material.opacity = 0.85 * (1 - ru);
    }
  }

  // 5) R54 Plinth: 54 kg weight drops solidly + 1x cameo Stickman gently gestures
  if (ST.wtGroup) {
    const wtP = P(t, K.kg54 - 0.3, 0.48, E.inCubic);
    const wtBounce = (t > K.kg54 + 0.18 && t < K.kg54 + 0.85)
      ? Math.abs(Math.sin((t - (K.kg54 + 0.18)) * 12)) * Math.exp(-(t - (K.kg54 + 0.18)) * 6) * 0.12
      : 0;
    ST.wtGroup.position.y = lerp(1.65, 0.32, wtP) + wtBounce;
  }
  if (ST.heroProfile) {
    ST.heroProfile.rotation.y = -Math.PI * 0.30 + Math.sin(t * 0.6) * 0.14;
  }
  if (ST.engineer && ST.engineer.userData) {
    ST.engineer.userData.headGroup.rotation.z = Math.sin(t * 1.9) * 0.06;
    ST.engineer.userData.headGroup.rotation.y = Math.sin(t * 1.2) * 0.12;
    ST.engineer.userData.leftArm.rotation.z = -1.18 + Math.sin(t * 2.6) * 0.10;
  }

  // 6) Zone 3: Parallel Steel vs Rubber Rolling Race + 12 Continuously Rising Heat Vapor Wisps!
  const raceDur = Math.max(4, (K.lokomotif - 0.5) - (K.bonus - 0.3));
  const raceU = P(t, K.bonus - 0.3, raceDur, E.outCubic);
  const steelX = lerp(-2.0, 2.05, raceU);
  const tireX = lerp(-2.0, -0.85, P(t, K.bonus - 0.3, raceDur * 0.65, E.outCubic));
  if (ST.raceSteel) {
    ST.raceSteel.position.x = steelX;
    ST.raceSteel.rotation.z = -steelX / 0.95;
  }
  if (ST.raceTire) {
    ST.raceTire.position.x = tireX;
    ST.raceTire.rotation.z = -tireX / 0.95;
    const squish = 0.89 + 0.03 * Math.sin(t * 11);
    ST.raceTire.scale.set(1.09, squish, 1);
  }
  if (ST.heatGlow) {
    ST.heatGlow.position.x = tireX;
    const hVis = P(t, K.karet - 0.25, 0.45);
    ST.heatGlow.material.opacity = 0.9 * hVis * (0.8 + 0.2 * Math.sin(t * 7));
  }
  if (ST.heatWisps) {
    const heatOn = t >= K.bonus - 0.4 && t < K.lokomotif - 0.2;
    ST.heatWisps.mesh.visible = heatOn;
    if (heatOn) {
      ST.heatWisps.meta.forEach((m, i) => {
        const u = (t * m.spd + m.ph) % 1;
        const px = tireX + m.ox + Math.sin(u * Math.PI * 3 + i) * m.amp;
        const py = 0.35 + u * 2.15;
        const pz = -1.55 + m.oz;
        const sc = Math.sin(u * Math.PI) * 1.25;
        dummy.position.set(px, py, pz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sc * 0.85, sc * 1.35, sc * 0.85);
        dummy.updateMatrix();
        ST.heatWisps.mesh.setMatrixAt(i, dummy.matrix);
      });
      ST.heatWisps.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

function drawOverlay(t) {
  let s = '';

  // Crisp physical camera impacts on concrete shatter, cast-iron snap, and 54 kg weight thud!
  if (t >= K.pecah - 0.1 && t < K.pecah + 0.45) impact(t, K.pecah - 0.05, 0.52);
  if (t >= K.patah - 0.1 && t < K.patah + 0.45) impact(t, K.patah - 0.05, 0.58);
  if (t >= K.kg54 + 0.12 && t < K.kg54 + 0.55) impact(t, K.kg54 + 0.16, 0.35);

  // --- BAB 1: Titik Tekan (lines 0-1) — Technical specs live cleanly in HUD while VO stays light! ---
  const curTrainX = t < K.beton - 0.2 ? lerp(0, 1.9, E.inOutCubic(clamp(t / Math.max(1, K.beton - 0.4)))) : 0;
  if (t < K.ton18 - 0.35) {
    const pt = D3.project(-2.2 + curTrainX, 0.52, -0.35);
    s += hudTag('Kontak 1–2 cm² ≈ uang koin', t, K.napak - 0.1, 560, 485, {
      target: pt, dotCol: C.yellow, tOut: K.ton18 - 0.5,
    });
  }
  if (t >= K.ton18 - 0.2 && t < K.numpuk - 0.15) {
    s += hudCounter(t, K.ton18 - 0.1, 540, 445, 18, {
      from: 0, dur: 0.9, suffix: ' ton', label: 'Maks. beban 1 gandar • Jalur Utama',
      tOut: K.numpuk - 0.3,
    });
    s += cite('PM 60 Tahun 2012 • Kemenhub RI', t, K.ton18 + 0.1, K.numpuk - 0.25, 1545);
  }
  if (t >= K.numpuk - 0.15 && t < K.beton - 0.35) {
    s += hudCounter(t, K.numpuk - 0.1, 540, 445, 1200, {
      from: 200, dur: 1.0, suffix: ' MPa', col: '#FF6B4A', label: 'Tekanan kontak puncak roda-rel',
      tOut: K.beton - 0.55,
    });
    s += cite('Wheel-Rail Seminars • DLR', t, K.numpuk + 0.1, K.beton - 0.45, 1545);
  }

  // --- BAB 2: Uji Bahan (lines 2-5) ---
  if (t >= K.beton - 0.1 && t < K.besi - 0.3) {
    const ptConc = D3.project(36, 0.9, 0);
    s += hudTag('Beton: getas & pecah', t, K.pecah - 0.2, 560, 470, {
      target: ptConc, dotCol: '#E5484D', tOut: K.besi - 0.45,
    });
  }
  if (t >= K.keras - 0.15 && t < K.lunak - 0.25) {
    const ptCast = D3.project(42.0, 0.9, 0);
    s += hudTag('Besi cor: terlalu keras & patah', t, K.patah - 0.18, 560, 470, {
      target: ptCast, dotCol: '#E5484D', tOut: K.lunak - 0.45,
    });
  }
  if (t >= K.penyok - 0.35 && t < K.aluminium - 0.3) {
    const ptWrought = D3.project(48.0, 0.85, 0);
    s += hudTag('Besi tempa: lunak & cepat penyok', t, K.penyok - 0.25, 560, 470, {
      target: ptWrought, dotCol: C.yellow, tOut: K.aluminium - 0.45,
    });
  }
  if (t >= K.aluminium - 0.15 && t < K.baja - 0.35) {
    const ptAlu = D3.project(54.0, 0.82, 0);
    s += hudTag('Aluminium: retak lelah menjalar', t, K.getaran - 0.1, 560, 470, {
      target: ptAlu, dotCol: '#E5484D', tOut: K.baja - 0.5,
    });
    const fatigueDrop = [0.92, 0.84, 0.74, 0.65, 0.57, 0.49, 0.41, 0.34, 0.28];
    s += hudChart(t, K.aluminium + 0.25, 540, 1595, 860, 195, fatigueDrop, {
      title: 'Kekuatan lelah aluminium vs siklus getaran',
      dur: 2.2, col: '#F87171', limit: 0.48, limitLabel: 'batas retak',
      tOut: K.baja - 0.5,
    });
  }

  // --- BAB 3: Kunci Baja (lines 6-8) — Technical metallurgy codes neatly in HUD! ---
  if (t >= K.baja - 0.1 && t < K.kg54 - 0.35) {
    const ptFlex = D3.project(62.0, 1.05, 0);
    s += hudTag(t >= K.membal - 0.15 ? 'Membal utuh tanpa retak' : 'EN 13674-1 • Baja R260', t, K.baja - 0.05, 560, 455, {
      target: ptFlex, dotCol: '#2D8CFF', tOut: K.kg54 - 0.5,
    });
    const cVal = 0.72 * P(t, K.baja + 0.15, 0.9);
    const mnVal = 0.88 * P(t, K.baja + 0.3, 0.9);
    s += hudBars(t, K.baja + 0.1, 540, 1585, 880, [
      { label: 'Karbon (C)', p: cVal, col: C.yellow, sub: '0,6–0,8%' },
      { label: 'Mangan (Mn)', p: mnVal, col: '#2D8CFF', sub: '0,65–1,25%' },
    ], { tOut: K.kg54 - 0.45 });
    s += cite('Standar Eropa EN 13674-1 • Struktur Perlit', t, K.melentur, K.kg54 - 0.4, 1700);
  }
  if (t >= K.kg54 - 0.25 && t < K.bonus - 0.35) {
    s += hudCounter(t, K.kg54 - 0.15, 540, 445, 54, {
      from: 0, dur: 0.95, suffix: ' kg/m', label: 'Rel standar R54 jalur utama KAI',
      tOut: K.bonus - 0.5,
    });
    s += cite('PM 60 Tahun 2012 • Standar R54', t, K.kg54 + 0.15, K.bonus - 0.4, 1545);
  }

  // --- BAB 4: Hemat & Sistem + Comment CTA (lines 9-13) ---
  if (t >= K.karet - 0.15 && t < K.sepuluh - 0.2) {
    const ptSteelW = D3.project(96 + (ST.raceSteel ? ST.raceSteel.position.x : 0), 1.6, 1.65);
    const ptRubber = D3.project(96 + (ST.raceTire ? ST.raceTire.position.x : 0), 1.2, -1.65);
    s += hudTag('Karet: gepeng & panas', t, K.karet - 0.1, 300, 485, {
      target: ptRubber, dotCol: '#F26B2E', tOut: K.sepuluh - 0.35, size: 26,
    });
    s += hudTag('Baja: kaku & ringan', t, K.karet + 0.15, 770, 565, {
      target: ptSteelW, dotCol: '#22B573', tOut: K.sepuluh - 0.35, size: 26,
    });
  }
  if (t >= K.sepuluh - 0.15 && t < K.lokomotif - 0.2) {
    const bSteel = 0.12 * P(t, K.sepuluh - 0.1, 0.8);
    const bRubber = 0.92 * P(t, K.sepuluh, 0.8);
    s += hudBars(t, K.sepuluh - 0.1, 540, 1585, 880, [
      { label: 'Rel baja', p: bSteel, col: '#22B573', sub: 'Crr 0,0015' },
      { label: 'Ban aspal', p: bRubber, col: '#F26B2E', sub: 'Crr 0,015' },
    ], { tOut: K.lokomotif - 0.35 });
    s += cite('The Engineering ToolBox • Trains.com', t, K.sepuluh + 0.15, K.lokomotif - 0.3, 1700);
  }
  if (t >= K.bantalan - 0.15 && t < K.penutup + 0.35) {
    const ptSleeper = D3.project(-0.4, -0.15, 0.25);
    const ptBallast = D3.project(-0.4, -0.95, 0.55);
    s += hudTag('Bantalan beton', t, K.bantalan - 0.1, 750, 550, {
      target: ptSleeper, dotCol: C.yellow, tOut: K.penutup + 0.25,
    });
    s += hudTag('Batu balas 30 cm', t, K.balas - 0.1, 740, 960, {
      target: ptBallast, dotCol: '#2D8CFF', tOut: K.penutup + 0.25,
    });
    s += cite('PM 60 Tahun 2012 • Struktur Jalan Rel', t, K.balas + 0.1, K.penutup + 0.25, 1555);
  }

  // Friendly comment-prompting CTA pill at the end ("Besok mau bahas apa lagi?")
  if (t >= K.apa - 0.25 && t < K.end - 0.35) {
    const cp = pop(t, K.apa - 0.2, 0.35);
    const fo = 1 - P(t, K.end - 0.85, 0.45);
    const o = cp.o * fo;
    if (o > 0.02) {
      s += G(T(540, 1590, cp.s), o,
        '<rect x="-355" y="-44" width="710" height="88" rx="44" fill="#131A2E" fill-opacity="0.94" stroke="#F5B83D" stroke-width="4"/>' +
        '<text x="0" y="11" text-anchor="middle" font-family="\'Nunito\',sans-serif" font-weight="900" font-size="34" fill="#FFFFFF">Besok mau bahas apa lagi? <tspan fill="#F5B83D">Komen ya!</tspan></text>'
      );
    }
  }

  return s;
}

function cues(D) {
  return [
    [K.napak - 0.1, 'pop'],
    [K.koin - 0.1, 'click'],
    [K.ton18 - 0.4, 'whoosh'],
    [K.numpuk - 0.15, 'thud'],
    [K.beton - 0.45, 'whoosh'],
    [K.pecah - 0.1, 'thud'],
    [K.besi - 0.3, 'pop'],
    [K.patah - 0.08, 'thud'],
    [K.penyok - 0.1, 'click'],
    [K.aluminium - 0.3, 'whoosh'],
    [K.putus - 0.1, 'thud'],
    [K.baja - 0.4, 'sparkle'],
    [K.melentur - 0.1, 'tick'],
    [K.membal - 0.1, 'ding'],
    [K.kg54 + 0.15, 'thud'],
    [K.bonus - 0.4, 'whoosh'],
    [K.karet, 'pop'],
    [K.sepuluh, 'ding'],
    [K.lokomotif - 0.4, 'whoosh'],
    [K.bantalan - 0.45, 'whoosh'],
    [K.balas, 'pop'],
    [K.apa - 0.1, 'sparkle'],
  ];
}

function drawThumbnail() {
  // Mode B (AI Illustration): full-screen seamless 9:16 Style 1 + dark top readability scrim + bold SVG title, pill & curved arrow
  if (D.thumbBgData) {
    const topScrim =
      '<defs><linearGradient id="thumbTopScrim" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#0B1320" stop-opacity="0.58"/>' +
      '<stop offset="55%" stop-color="#0B1320" stop-opacity="0.18"/>' +
      '<stop offset="100%" stop-color="#0B1320" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      '<rect x="0" y="0" width="1080" height="540" fill="url(#thumbTopScrim)"/>';
    return {
      world: thumbBg() + topScrim,
      ui: titleText('KENAPA REL\n*PAKAI BAJA?*', 540, 230, 146, 960, 22) +
          pill('18 TON DI TITIK SEKOIN!', 540, 465, 34, '#E5484D', '#FFFFFF', 1, 1) +
          thumbArrow(200, 560, 415, 920, { col: '#F5B83D', bend: -95 }),
    };
  }
  // Mode A (By Scene 3D fallback)
  draw3D(K.numpuk + 0.2, D3);
  if (ST.hertzGlow) ST.hertzGlow.material.opacity = 0.92;
  if (ST.contactGlow) ST.contactGlow.material.opacity = 1.0;
  D3.camera.position.set(1.25, 2.35, 7.0);
  D3.camera.fov = 36;
  D3.camera.updateProjectionMatrix();
  D3.camera.lookAt(-1.4, 0.98, -0.5);
  D3.camera.updateMatrixWorld();
  D3.renderer.render(D3.scene, D3.camera);
  const gl = D3.renderer.getContext();
  if (gl && gl.finish) gl.finish();

  const pt = D3.project(-2.2, 0.52, -0.35);
  return {
    world: '',
    ui: titleText('KENAPA REL\n*PAKAI BAJA?*', 540, 355, 142, 940, 22) +
        hudTag('18 ton di titik sekecil koin', 10, 0, 560, 1460, { target: pt, dotCol: C.yellow, size: 34 }),
  };
}
