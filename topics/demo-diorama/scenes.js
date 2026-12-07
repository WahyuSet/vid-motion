// Reference 3D diorama topic: hybrid Three.js 3D + modern dark-UI SVG HUD.
// Demonstrates: studio lighting + soft shadows, instanced orbiting crowd, multi-layer geological
// cutaway with procedural soil/brick/bedrock/water textures, glowing aquifer pockets, rising bubbles,
// 3D wireframe scale tank + human figure, 3D->2D projected hudTag, hudCounter, hudBars, hudChart.

let K = {};
let ST = {}; // 3D references animated deterministically by draw3D(t, D3)

function setup(D) {
  const S = D.scenes;
  K = {
    t0: 0,
    liter: S[0].at('liter'),
    kering: S[1].at('kering'),
    turun: S[2].at('turun'),
    lapuk: S[2].at('batu'),
    retak: S[3].at('batuan'),
    tangki: S[4].at('tangki'),
    seimbang: S[5].at('keseimbangan'),
    disedot: S[5].at('disedot'),
    sensor: S[6].at('sensor'),
    batas: S[6].at('batas'),
    end: D.total,
  };

  setHeadlines([]);
  setChapters([
    { at: 0, eyebrow: 'SUMUR BAWAH TANAH', title: 'Ratusan ribu *liter/hari*', tone: 'amber', scrim: 'dark' },
    { at: K.turun, eyebrow: 'LAPISAN TANAH', title: 'Turun ke *batu lapuk*', tone: 'blue', scrim: 'dark' },
    { at: K.retak, eyebrow: 'SUMBER AIR', title: 'Meresap lewat *batuan retak*', tone: 'blue', scrim: 'dark' },
    { at: K.tangki - 0.2, eyebrow: 'SKALA VOLUME', title: 'Setara tangki *10 × 10 m*', tone: 'amber', scrim: 'light' },
    { at: K.seimbang - 0.2, eyebrow: 'KESEIMBANGAN', title: 'Air masuk *tetap stabil*', tone: 'green', scrim: 'dark' },
  ]);
}

async function setup3D(D3, D) {
  const scene = D3.scene;
  D3.studioLights('day', { bg: '#D6CEBE', shadowSpan: 24 });

  // ---------- ZONE 1 (x = 0): Architectural courtyard + underground cutaway ----------
  const zone1 = new THREE.Group();
  scene.add(zone1);

  // Surface marble courtyard slab (z from 0 back to -14, cutaway front plane at z = 0)
  const deckGeo = new THREE.BoxGeometry(16, 0.35, 14);
  const deckMat = new THREE.MeshStandardMaterial({ color: '#EAE5DA', roughness: 0.78 });
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, 0.175, -7);
  deck.receiveShadow = true;
  deck.castShadow = true;
  zone1.add(deck);

  // Recessed dark monument cube on the courtyard (right side, like isometric landmark)
  const monGroup = new THREE.Group();
  monGroup.position.set(2.8, 0.35, -5.2);
  const monBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.2, 2.6),
    new THREE.MeshStandardMaterial({ color: '#1E1E22', roughness: 0.55 })
  );
  monBody.position.y = 1.6;
  monBody.castShadow = true;
  monBody.receiveShadow = true;
  monGroup.add(monBody);
  // Subtle warm gold trim band near top + front emblem bars
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(2.66, 0.28, 2.66),
    new THREE.MeshStandardMaterial({ color: '#C69943', roughness: 0.35, metalness: 0.45 })
  );
  trim.position.y = 2.65;
  monGroup.add(trim);
  for (let b = 0; b < 4; b++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.14, 0.06),
      new THREE.MeshStandardMaterial({ color: '#C69943', roughness: 0.35, metalness: 0.45 })
    );
    bar.position.set(0, 0.9 + b * 0.35, 1.32);
    monGroup.add(bar);
  }
  zone1.add(monGroup);

  // Back courtyard colonnade arcade for architectural depth
  const arcMat = new THREE.MeshStandardMaterial({ color: '#DFD7C8', roughness: 0.8 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 0.6), arcMat);
  backWall.position.set(0, 1.45, -13.4);
  backWall.receiveShadow = true;
  zone1.add(backWall);
  for (let i = -6; i <= 6; i += 2) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), arcMat);
    dome.position.set(i, 2.55, -13.1);
    dome.castShadow = true;
    zone1.add(dome);
  }

  // Orbiting stylized crowd on the courtyard (120 capsule figures via InstancedMesh)
  const crowd = D3.make.crowd(120, { scale: 0.85 });
  crowd.setColors(i => (i % 7 === 0 ? '#2C3440' : i % 3 === 0 ? '#E2DDD4' : '#F6F4EF'));
  zone1.add(crowd);
  ST.crowd = crowd;
  ST.crowdMeta = Array.from({ length: 120 }, (_, i) => {
    const r = D3.seededRand(500 + i);
    const ring = 2.0 + r() * 3.8;
    const ang0 = r() * Math.PI * 2;
    const spd = (0.28 + r() * 0.22) * (1.8 / ring);
    return { ring, ang0, spd };
  });

  // Underground geological cutaway block (front face at z = 0, extending back to z = -14)
  // Left & right halves leave a real recessed central vertical shaft at x = -1.6!
  const shaftX = -1.6;
  const strataDefs = [
    { name: 'topSoil', yTop: 0, h: 2.2, mat: () => new THREE.MeshStandardMaterial({ map: D3.tex.soil({ repeat: [3, 1] }), roughness: 0.92 }) },
    { name: 'aquifer', yTop: -2.2, h: 3.2, mat: () => new THREE.MeshStandardMaterial({ map: D3.tex.water({ base: '#5FA6DD', repeat: [3, 1] }), color: '#7BBCEB', roughness: 0.45, metalness: 0.05 }) },
    { name: 'clayBand', yTop: -5.4, h: 0.55, mat: () => new THREE.MeshStandardMaterial({ color: '#A86747', roughness: 0.9 }) },
    { name: 'bedrock', yTop: -5.95, h: 8.5, mat: () => {
      const b = D3.tex.bedrock({ repeat: [2.5, 2.2], blueGlow: true });
      return new THREE.MeshStandardMaterial({ map: b.map, bumpMap: b.bumpMap, bumpScale: 0.14, roughness: 0.94 });
    } },
  ];

  const halfGap = 0.72; // half-width of carved cutaway opening
  strataDefs.forEach(st => {
    const mat = st.mat();
    const cy = st.yTop - st.h / 2;
    // Left slab: from x = -8 to shaftX - halfGap
    const leftW = (shaftX - halfGap) - (-8);
    const leftMesh = new THREE.Mesh(new THREE.BoxGeometry(leftW, st.h, 14), mat);
    leftMesh.position.set(-8 + leftW / 2, cy, -7);
    leftMesh.receiveShadow = true;
    zone1.add(leftMesh);

    // Right slab: from shaftX + halfGap to x = 8
    const rightW = 8 - (shaftX + halfGap);
    const rightMesh = new THREE.Mesh(new THREE.BoxGeometry(rightW, st.h, 14), mat);
    rightMesh.position.set(shaftX + halfGap + rightW / 2, cy, -7);
    rightMesh.receiveShadow = true;
    zone1.add(rightMesh);

    // Back wall behind the shaft so cutaway has real hollow 3D depth!
    const backMesh = new THREE.Mesh(new THREE.BoxGeometry(halfGap * 2 + 0.04, st.h, 12.6), mat);
    backMesh.position.set(shaftX, cy, -7.7);
    backMesh.receiveShadow = true;
    zone1.add(backMesh);
  });

  // Concrete subterranean pump-head chamber right beneath pavement
  const chamberMat = new THREE.MeshStandardMaterial({ color: '#ABA59B', roughness: 0.85 });
  const chBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 0.2), chamberMat);
  chBack.position.set(shaftX, -0.52, -1.25);
  const chLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 1.3), chamberMat);
  chLeft.position.set(shaftX - 1.82, -0.52, -0.6);
  const chRight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 1.3), chamberMat);
  chRight.position.set(shaftX + 1.82, -0.52, -0.6);
  const chFloor = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.3), chamberMat);
  chFloor.position.set(shaftX, -1.04, -0.6);
  zone1.add(chBack, chLeft, chRight, chFloor);

  // Brick-lined upper half-cylinder well shaft (open toward +Z camera)
  const brickTex = D3.tex.brick({ repeat: [3, 2.2] });
  const brickWell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 2.3, 24, 1, true, Math.PI * 0.5, Math.PI),
    new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.88, side: THREE.DoubleSide })
  );
  brickWell.position.set(shaftX, -1.35, -0.65);
  zone1.add(brickWell);

  // Tapered lower well cavity wall in bedrock
  const lowerWell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.36, 9.6, 20, 1, true, Math.PI * 0.5, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#1B5A91', roughness: 0.55, side: THREE.DoubleSide })
  );
  lowerWell.position.set(shaftX, -7.2, -0.65);
  zone1.add(lowerWell);

  // Animated shimmering blue water column inside the shaft
  const waterTex = D3.tex.water({ repeat: [1.5, 4] });
  ST.waterTex = waterTex;
  const waterCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.32, 9.2, 20),
    new THREE.MeshStandardMaterial({
      map: waterTex,
      color: '#349CE8',
      emissive: '#0F4A78',
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.86,
      roughness: 0.18,
    })
  );
  waterCol.position.set(shaftX, -6.9, -0.52);
  zone1.add(waterCol);
  ST.waterCol = waterCol;

  // Dual pump pipes descending from chamber down into the water
  const pipeMat = new THREE.MeshStandardMaterial({ color: '#244A75', roughness: 0.32, metalness: 0.65 });
  [-0.18, 0.16].forEach(dx => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 7.6, 12), pipeMat);
    p.position.set(shaftX + dx, -4.4, -0.15);
    zone1.add(p);
  });
  // Horizontal manifold outlet pipe inside chamber
  const outlet = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 12), pipeMat);
  outlet.rotation.z = Math.PI / 2;
  outlet.position.set(shaftX + 0.65, -0.6, -0.15);
  zone1.add(outlet);

  // Glowing cyan aquifer water pockets (just like the reference glowing pockets!)
  ST.glows = [];
  const glowCoords = [
    [-4.2, -3.5, 0.15, 2.8, 1.1],
    [0.8, -3.7, 0.15, 2.6, 1.0],
    [4.4, -4.1, 0.15, 2.4, 1.0],
    [-3.1, -7.2, 0.15, 2.2, 0.9],
    [1.6, -8.4, 0.15, 2.5, 1.0],
  ];
  glowCoords.forEach(([x, y, z, w, h], idx) => {
    const sp = D3.make.glowSprite('#47C6FF', w, h, 0.72);
    sp.position.set(x, y, z);
    zone1.add(sp);
    ST.glows.push({ sp, idx, baseW: w, baseH: h });
  });

  // Rising water bubbles inside the well shaft
  const bubbles = D3.make.particles(42, { bounds: [0.85, 8.2, 0.45], color: '#D6F3FF', radius: 0.055, speed: 1.4, seed: 88 });
  bubbles.position.set(shaftX, -6.8, -0.05);
  zone1.add(bubbles);
  ST.bubbles = bubbles;

  // ---------- ZONE 2 (x = 28): Clean studio floor + 10x10m Wireframe Scale Tank + Human ----------
  const zone2 = new THREE.Group();
  zone2.position.set(28, 0, 0);
  scene.add(zone2);

  const studioFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 34),
    new THREE.MeshStandardMaterial({ color: '#DCD4C3', roughness: 0.9 })
  );
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.receiveShadow = true;
  zone2.add(studioFloor);

  const tank = D3.make.wireCube(4.8, 4.8, 4.8, { col: '#2265A3', fillOpacity: 0.10, tube: 0.055 });
  tank.position.set(0, 2.4, 0);
  zone2.add(tank);
  ST.tank = tank;

  // Animated water fill rising inside the scale tank
  const tankWater = new THREE.Mesh(
    new THREE.BoxGeometry(4.64, 4.64, 4.64),
    new THREE.MeshStandardMaterial({
      map: D3.tex.water({ repeat: [1, 1] }),
      color: '#38A2EB',
      transparent: true,
      opacity: 0.52,
      roughness: 0.18,
    })
  );
  tankWater.position.set(0, 0.05, 0);
  zone2.add(tankWater);
  ST.tankWater = tankWater;

  // Signature 3D green-headed Stickman in hard hat & work vest next to the giant 10x10m tank
  const human = D3.make.stickman({ height: 0.98, gear: 'proyek', armPose: 'point', face: 'wow' });
  human.position.set(-3.45, 0, 1.55);
  human.rotation.y = 0.55;
  zone2.add(human);

  // ---------- 3D Camera Choreography ----------
  D3.setCamera3D([
    // Hook: isometric courtyard view with monument + orbiting crowd
    { pos: [-5.5, 9.5, 11.5], look: [1.5, 0.6, -4.5], fov: 36, drift: 0.05 },
    // Early subtle orbit during line 1 so the shot breathes within 3 s
    { at: K.liter + 0.5, dur: 2.4, pos: [-4.4, 8.0, 11.0], look: [1.0, 0.4, -4.0], fov: 36 },
    // Gentle push-in during line 2
    { at: K.kering - 0.3, dur: 2.2, pos: [-3.2, 6.2, 10.5], look: [0.4, 0.2, -3.5], fov: 36 },
    // Plunge vertically into underground cutaway ("turun ke bawah tanah")
    { at: K.turun - 0.15, dur: 1.5, pos: [-0.8, -2.5, 11.2], look: [-0.8, -3.2, -0.5], fov: 36 },
    // Pan deeper down to fractured bedrock & aquifer
    { at: K.retak - 0.2, dur: 1.6, pos: [-1.2, -6.5, 12.0], look: [-1.2, -6.6, -0.5], fov: 38 },
    // Sweep cleanly to Zone 2: 3D wireframe scale tank + tiny human framed clearly on floor
    { at: K.tangki - 0.55, dur: 1.15, pos: [20.2, 5.6, 14.5], look: [26.8, 1.9, 0.4], fov: 36 },
    // Slight orbit around tank + human while filling
    { at: K.tangki + 1.4, dur: 2.0, pos: [22.4, 4.9, 15.2], look: [27.0, 2.0, 0.4], fov: 36 },
    // Pull back to full cutaway view showing surface + well + deep rock (for HUD bars & chart)
    { at: K.seimbang - 0.45, dur: 1.25, pos: [-0.4, -4.8, 17.5], look: [-0.4, -4.8, -0.5], fov: 38 },
    // Subtle push during final monitoring beat
    { at: K.sensor - 0.1, dur: 2.2, pos: [0.3, -4.2, 16.0], look: [-0.5, -4.5, -0.5], fov: 38 },
  ]);
}

function draw3D(t, D3) {
  // 1. Orbiting crowd on courtyard
  if (ST.crowd && ST.crowdMeta) {
    ST.crowd.update(t, (i, time) => {
      const m = ST.crowdMeta[i];
      const ang = m.ang0 + time * m.spd;
      return {
        x: 2.8 + Math.cos(ang) * m.ring,
        y: 0.35,
        z: -5.2 + Math.sin(ang) * m.ring,
        rot: -ang,
      };
    });
  }

  // 2. Animated water shimmer & subtle level breathing
  if (ST.waterTex) {
    ST.waterTex.offset.y = -t * 0.22;
    ST.waterTex.offset.x = Math.sin(t * 0.7) * 0.08;
  }
  if (ST.waterCol) {
    const levelOsc = Math.sin(t * 1.4) * 0.08;
    ST.waterCol.position.y = -6.9 + levelOsc;
  }

  // 3. Rising bubbles & pulsing glowing aquifer pockets
  if (ST.bubbles) ST.bubbles.update(t);
  if (ST.glows) {
    ST.glows.forEach(g => {
      const pulse = 0.88 + 0.16 * Math.sin(t * 2.1 + g.idx * 1.3);
      g.sp.scale.set(g.baseW * pulse, g.baseH * pulse, 1);
      g.sp.material.opacity = 0.55 + 0.25 * Math.sin(t * 1.7 + g.idx);
    });
  }

  // 4. Water rising inside the 10x10m scale tank
  if (ST.tankWater) {
    const fill = 0.08 + 0.82 * P(t, K.tangki, 2.2, E.outCubic);
    ST.tankWater.scale.y = fill;
    ST.tankWater.position.y = (4.64 * fill) / 2 + 0.05;
  }
}

function drawOverlay(t) {
  let s = '';

  // Hook ticking counter over isometric courtyard (Chapter 1)
  s += hudCounter(t, 0.15, 540, 420, 915300, {
    from: 120000, dur: 2.4, suffix: ' L', label: 'Per hari dari 1 sumur',
    tOut: K.turun - 0.35,
  });

  // 3D->2D projected callout tags on underground geological strata (Chapters 2-3)
  if (t >= K.lapuk - 0.1 && t < K.retak + 0.1) {
    const ptSoil = D3.project(2.1, -1.3, 0);
    s += hudTag('Batu lapuk', t, K.lapuk, 760, 560, { target: ptSoil, tOut: K.retak - 0.25 });
  }
  if (t >= K.retak - 0.1 && t < K.tangki - 0.5) {
    const ptRock = D3.project(1.6, -7.8, 0);
    s += hudTag('Celah batuan retak', t, K.retak, 720, 980, { target: ptRock, dotCol: C.cool, tOut: K.tangki - 0.7 });
  }

  // 3D->2D projected tag on 10x10m wireframe tank + human scale (Chapter 4)
  if (t >= K.tangki && t < K.seimbang - 0.4) {
    const ptTank = D3.project(28, 4.8, 0);
    const ptHuman = D3.project(24.55, 0.95, 1.55);
    s += hudTag('Tangki 10 × 10 m', t, K.tangki + 0.1, 560, 420, { target: ptTank, dotCol: C.cool, tOut: K.seimbang - 0.65 });
    s += hudTag('Tinggi orang 1,7 m', t, K.tangki + 0.6, 320, 1140, { target: ptHuman, dotCol: C.accent, tOut: K.seimbang - 0.65, size: 26 });
  }

  // Dual balance bars ("Aliran masuk" vs "Disedot") at bottom safe zone (Chapter 5)
  if (t >= K.seimbang - 0.1 && t < K.sensor) {
    const inflow = 0.25 + 0.57 * P(t, K.seimbang, 1.3, E.outCubic);
    const draw = 0.20 + 0.55 * P(t, K.disedot, 1.1, E.outCubic);
    s += hudBars(t, K.seimbang, 540, 1585, 880, [
      { label: 'Aliran masuk', p: inflow, col: C.cool, sub: 'stabil' },
      { label: 'Disedot', p: draw, col: C.leaf, sub: 'terukur' },
    ], { tOut: K.sensor - 0.25 });
  }

  // Threshold monitoring chart with dashed red "batas" line (final beat)
  if (t >= K.sensor - 0.1) {
    const series = [0.62, 0.58, 0.52, 0.48, 0.51, 0.56, 0.61, 0.65, 0.64, 0.67];
    s += hudChart(t, K.sensor, 540, 1600, 860, 210, series, {
      title: 'Tinggi muka air',
      dur: 1.8,
      col: C.cool,
      limit: 0.36,
      limitLabel: 'batas aman',
    });
    s += cite('Demo Diorama 3D • Data hidrogeologi ilustratif', t, K.sensor + 0.2, K.end - 0.3, 1745);
  }

  return s;
}

function cues(D) {
  return [
    [0.15, 'pop'],
    [K.turun - 0.1, 'whoosh'],
    [K.lapuk, 'pop'],
    [K.retak, 'sparkle'],
    [K.tangki - 0.5, 'whoosh'],
    [K.tangki + 0.1, 'pop'],
    [K.seimbang - 0.4, 'whoosh'],
    [K.seimbang, 'pop'],
    [K.sensor, 'ding'],
  ];
}

function drawThumbnail() {
  if (D.thumbBgData) {
    return {
      world: thumbBg(),
      ui: titleText('SUMUR INI\n*NGGAK KERING?*', 540, 340, 138, 940, 22) +
          thumbArrow(280, 620, 480, 1080, { col: '#F25C2A', bend: -90 }) +
          brandBadge(D.badge || 'diorama\n3D'),
    };
  }
  // Mode A: Render dramatic cutaway frame in Three.js for the thumbnail background
  D3.applyCamera(K.seimbang + 0.6);
  draw3D(K.seimbang + 0.6, D3);
  D3.renderer.render(D3.scene, D3.camera);
  const gl = D3.renderer.getContext();
  if (gl && gl.finish) gl.finish();

  const ui =
    titleText('SUMUR INI\n*NGGAK KERING?*', 540, 360, 138, 940, 22) +
    hudTag('Bawah tanah 30 m', 10, 0, 740, 960, { target: D3.project(-1.6, -5.0, 0), dotCol: C.yellow, size: 34 }) +
    brandBadge(D.badge || 'diorama\n3D');
  return { world: '', ui };
}
