// Compact v3 Diorama 3D Blueprint (~250 lines) — reference implementation for skills/diorama/.
// Showcases: D3.make.skyDome, studioLights, D3.tex (soil/bedrock/brick/water/concrete + clone),
// D3.make.crowd, particles, flowArrows, dustPuffs, wireCube, stickman (1x cameo + userData anim),
// D3.setCamera3D (orbit, whip, locked hold drift:0, seamless loop), phase-grouped Kicker,
// hudCounter, hudTag+D3.project, hudBars, hudChart, hudCtaPill, cite(), and dual-mode drawThumbnail().

let K = {};
let ST = {};

function setup(D) {
  const S = D.scenes;
  K = {
    t0: 0,
    liter: S[0].at('liter'),
    turun: S[1].at('turun'),
    batu: S[1].at('batu'),
    mengalir: S[2].at('mengalir'),
    batuan: S[2].at('batuan'),
    tangki: S[3].at('tangki'),
    kecil: S[4].at('kecil'),
    naik: S[4].at('naik'),
    seimbang: S[5].at('keseimbangan'),
    masuk: S[5].at('masuk'),
    sensor: S[6].at('sensor'),
    batas: S[6].at('batas'),
    penutup: S[7].at('makanya'),
    apa: S[7].at('apa'),
    end: D.total,
  };

  setHeadlines([]);
  // 3 logical phases; Phase 2 toggles scrim ('dark' -> 'light') while keeping `phase: 2` so progress bar stays 02/03
  setChapters([
    { at: 0, phase: 1, eyebrow: 'MISTERI SUMUR', title: 'Ratusan ribu *liter/hari*', tone: 'amber', scrim: 'dark' },
    { at: K.turun - 0.2, phase: 2, eyebrow: 'LAPISAN TANAH', title: 'Meresap lewat *batuan retak*', tone: 'blue', scrim: 'dark' },
    { at: K.tangki - 0.45, phase: 2, eyebrow: 'SKALA VOLUME', title: 'Setara tangki *10 × 10 m*', tone: 'blue', scrim: 'light' },
    { at: K.seimbang - 0.35, phase: 3, eyebrow: 'KESEIMBANGAN', title: 'Air masuk *tetap stabil*', tone: 'green', scrim: 'dark' },
  ]);
}

async function setup3D(D3, D) {
  const scene = D3.scene;
  D3.studioLights('day', { bg: '#D6CEBE', shadowSpan: 24 });
  scene.add(D3.make.skyDome());

  // ---------- ZONE 1 (x = 0): Courtyard + Underground Cutaway ----------
  const z1 = new THREE.Group();
  scene.add(z1);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.35, 14),
    new THREE.MeshStandardMaterial({ color: '#EAE5DA', roughness: 0.78 })
  );
  deck.position.set(0, 0.175, -7);
  deck.receiveShadow = true;
  deck.castShadow = true;
  z1.add(deck);

  // Back courtyard wall + domes for 3-layer depth
  const arcMat = new THREE.MeshStandardMaterial({ color: '#DFD7C8', roughness: 0.82 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 0.6), arcMat);
  backWall.position.set(0, 1.45, -13.4);
  backWall.receiveShadow = true;
  z1.add(backWall);
  for (let i = -6; i <= 6; i += 2.4) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), arcMat);
    dome.position.set(i, 2.55, -13.1);
    dome.castShadow = true;
    z1.add(dome);
  }

  // Stylized courtyard landmark + orbiting crowd
  const monument = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 3.0, 2.4),
    new THREE.MeshStandardMaterial({ color: '#1E222B', roughness: 0.55 })
  );
  monument.position.set(2.8, 1.85, -5.2);
  monument.castShadow = true;
  monument.receiveShadow = true;
  z1.add(monument);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(2.48, 0.28, 2.48),
    new THREE.MeshStandardMaterial({ color: '#D4A543', roughness: 0.35, metalness: 0.45 })
  );
  trim.position.set(2.8, 2.85, -5.2);
  z1.add(trim);

  const rand = D3.seededRand(17);
  const crowd = D3.make.crowd(90, { bodyColor: '#F4F3EF', headColor: '#D6C9BA', scale: 0.85 });
  const palette = ['#F4F3EF', '#E2DDD5', '#2B3344', '#D7E3EE'];
  crowd.setColors(i => palette[i % palette.length]);
  ST.crowdMeta = Array.from({ length: 90 }, () => ({
    ring: 2.3 + rand() * 3.1,
    ang0: rand() * Math.PI * 2,
    spd: 0.22 + rand() * 0.16,
  }));
  ST.crowd = crowd;
  z1.add(crowd);

  // Underground strata: weathered soil + fractured bedrock
  const soilMesh = new THREE.Mesh(
    new THREE.BoxGeometry(16, 3.0, 12),
    new THREE.MeshStandardMaterial({ map: D3.tex.soil({ repeat: [3, 1] }), roughness: 0.92 })
  );
  soilMesh.position.set(0, -1.5, -6);
  soilMesh.receiveShadow = true;
  z1.add(soilMesh);

  const { map: bedMap, bumpMap: bedBump } = D3.tex.bedrock({ repeat: [3, 2], blueGlow: true });
  const rockMesh = new THREE.Mesh(
    new THREE.BoxGeometry(16, 8.2, 12),
    new THREE.MeshStandardMaterial({ map: bedMap, bumpMap: bedBump, bumpScale: 0.14, roughness: 0.88 })
  );
  rockMesh.position.set(0, -7.1, -6);
  rockMesh.receiveShadow = true;
  z1.add(rockMesh);

  // Cutaway brick well shaft (open toward +Z camera in front of soil plane z = 0 so brick lining frames the water)
  const wellShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 10.6, 24, 1, true, Math.PI * 0.38, Math.PI * 1.24),
    new THREE.MeshStandardMaterial({ map: D3.tex.brick({ repeat: [3, 5] }), side: THREE.DoubleSide, roughness: 0.85 })
  );
  wellShaft.position.set(-1.6, -5.1, 0.15);
  z1.add(wellShaft);

  const wellRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.22, 10, 24),
    new THREE.MeshStandardMaterial({ color: '#B7895A', roughness: 0.72 })
  );
  wellRim.rotation.x = Math.PI / 2;
  wellRim.position.set(-1.6, 0.48, 0.15);
  wellRim.castShadow = true;
  z1.add(wellRim);

  ST.waterTex = D3.tex.water({ repeat: [2, 3], clone: true });
  ST.waterCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 7.2, 20),
    new THREE.MeshStandardMaterial({ map: ST.waterTex, color: '#58C4FF', transparent: true, opacity: 0.88, roughness: 0.2 })
  );
  ST.waterCol.position.set(-1.6, -6.7, 0.22);
  z1.add(ST.waterCol);

  ST.bubbles = D3.make.particles(32, { bounds: [1.3, 6.2, 0.8], color: '#D6F3FF', radius: 0.08, speed: 1.4, seed: 71 });
  ST.bubbles.position.set(-1.6, -6.5, 0.72);
  z1.add(ST.bubbles);

  // Marching 3D seepage arrows entering the well from both sides
  ST.flowL = D3.make.flowArrows(4, { color: '#38BDF8', start: [-5.8, -6.2, 0.25], end: [-2.6, -6.6, 0.25], scale: 0.26, speed: 0.75 });
  ST.flowR = D3.make.flowArrows(4, { color: '#38BDF8', start: [2.8, -7.2, 0.25], end: [-0.6, -6.8, 0.25], scale: 0.26, speed: 0.75 });
  z1.add(ST.flowL, ST.flowR);

  ST.glows = [[-4.2, -6.2], [1.6, -7.4], [4.4, -5.6]].map(([gx, gy], idx) => {
    const sp = D3.make.glowSprite('#48C2FF', 3.4, 1.7, 0.7);
    sp.position.set(gx, gy, 0.22);
    z1.add(sp);
    return { sp, idx, baseW: 3.4, baseH: 1.7 };
  });

  // ---------- ZONE 2 (x = 28): Scale Tank + 1x Stickman Cameo ----------
  const z2 = new THREE.Group();
  z2.position.set(28, 0, 0);
  scene.add(z2);

  const studioFloor = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.4, 16),
    new THREE.MeshStandardMaterial({ map: D3.tex.concrete({ repeat: [3, 3] }), roughness: 0.86 })
  );
  studioFloor.position.set(0, -0.2, 0);
  studioFloor.receiveShadow = true;
  z2.add(studioFloor);

  ST.tankGroup = new THREE.Group();
  ST.tankGroup.add(D3.make.wireCube(4.6, 4.6, 4.6, { col: '#2D8CFF', fillOpacity: 0.1 }));
  ST.tankWater = new THREE.Mesh(
    new THREE.BoxGeometry(4.42, 4.42, 4.42),
    new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.62, roughness: 0.18 })
  );
  ST.tankWater.position.y = -2.21;
  ST.tankGroup.add(ST.tankWater);
  ST.tankGroup.position.set(0.4, 2.32, 0);
  z2.add(ST.tankGroup);

  ST.tankDust = D3.make.dustPuffs(14, { color: '#D6CEBE', radius: 0.26, spread: 3.2, rise: 1.1, dur: 1.15, seed: 33 });
  ST.tankDust.position.set(0.4, 0.15, 0);
  z2.add(ST.tankDust);

  // 1x functional scale cameo: green-headed Stickman in lab gear standing clearly in front-left of tank
  ST.stickman = D3.make.stickman({ height: 1.78, gear: 'lab', armPose: 'point', face: 'wow' });
  ST.stickman.position.set(-2.5, 0, 3.0);
  ST.stickman.rotation.y = 0.38;
  z2.add(ST.stickman);

  // ---------- 3D Camera Choreography (orbit + hold + whip + seamless loop) ----------
  const HERO = { pos: [7.5, 8.2, 11.2], look: [0.4, 0.4, -3.5], fov: 38, drift: 0.04 };
  D3.setCamera3D([
    HERO,
    // Gentle circular orbit around courtyard during hook
    { at: 0.4, dur: Math.max(1.2, K.turun - 1.0), look: [0.4, 0.4, -3.5], orbit: { angle: -0.28 } },
    // Plunge to underground cutaway (soil layer)
    { at: K.turun - 0.3, dur: 1.15, pos: [-0.8, -2.2, 13.8], look: [-0.8, -2.4, -0.4], fov: 37, drift: 0.02 },
    // Locked hold (drift: 0) on deep bedrock & marching seepage arrows
    { at: K.mengalir - 0.25, dur: 1.0, pos: [-1.0, -6.4, 13.2], look: [-1.0, -6.5, -0.3], fov: 36, drift: 0 },
    // Whip over to Zone 2 scale tank
    { at: K.tangki - 0.45, dur: 0.85, pos: [25.8, 3.8, 14.8], look: [27.4, 2.1, 0.4], fov: 38, ease: 'whip', drift: 0.02 },
    // Slight circular orbit framing both Stickman scale cameo and rising water inside tank
    { at: K.kecil - 0.2, dur: 1.4, pos: [28.4, 2.7, 13.8], look: [27.1, 2.0, 0.8], fov: 37, orbit: true, drift: 0.02 },
    // Whip back to full Zone 1 cutaway for balance & monitoring
    { at: K.seimbang - 0.4, dur: 0.95, pos: [-0.4, -4.6, 17.0], look: [-0.4, -4.6, -0.4], fov: 38, ease: 'whip', drift: 0.03 },
    { at: K.sensor - 0.1, dur: 1.8, pos: [0.4, -4.0, 15.6], look: [-0.5, -4.4, -0.4], fov: 38, drift: 0.02 },
    // Crane-up through surface before looping back to opening HERO pose on closing CTA
    { at: K.penutup - 0.1, dur: 1.6, pos: [4.2, 3.6, 13.4], look: [0.2, 0.2, -2.5], fov: 38, drift: 0.03 },
    { at: K.apa - 0.2, dur: Math.max(1.2, K.end - K.apa - 0.25), ...HERO, ease: 'inOutCubic' },
  ]);
}

function draw3D(t, D3) {
  ST.crowd.update(t, (i, time) => {
    const m = ST.crowdMeta[i];
    const ang = m.ang0 + time * m.spd;
    return { x: 2.8 + Math.cos(ang) * m.ring, y: 0.35, z: -5.2 + Math.sin(ang) * m.ring, rot: -ang };
  });

  ST.waterTex.offset.y = -t * 0.24;
  ST.waterTex.offset.x = Math.sin(t * 0.8) * 0.06;
  ST.waterCol.position.y = -6.7 + Math.sin(t * 1.6) * 0.1;

  ST.bubbles.update(t);
  const flowOn = t >= K.mengalir - 0.3 && t < K.penutup + 0.5;
  ST.flowL.update(t, flowOn);
  ST.flowR.update(t, flowOn);

  ST.glows.forEach(g => {
    const pulse = 0.88 + 0.16 * Math.sin(t * 2.2 + g.idx * 1.4);
    g.sp.scale.set(g.baseW * pulse, g.baseH * pulse, 1);
    g.sp.material.opacity = 0.52 + 0.25 * Math.sin(t * 1.8 + g.idx);
  });

  // Tank drop + dust burst + water filling up
  const drop = P(t, K.tangki - 0.25, 0.45, E.outCubic);
  ST.tankGroup.position.y = lerp(6.8, 2.32, drop);
  ST.tankDust.update(t, K.tangki + 0.18);

  const fill = 0.08 + 0.84 * P(t, K.tangki + 0.15, 2.6, E.outCubic);
  ST.tankWater.scale.y = fill;
  ST.tankWater.position.y = -2.21 + (4.42 * fill) / 2;

  // Stickman cameo subtle nod & pointing arm life
  const { headGroup, leftArm } = ST.stickman.userData;
  headGroup.rotation.x = Math.sin(t * 2.8) * 0.08;
  leftArm.rotation.z = -1.18 + Math.sin(t * 3.4) * 0.12;
}

function drawOverlay(t) {
  let s = '';

  // Phase 1: Ticking volume counter
  s += hudCounter(t, 0.15, 540, 420, 915300, {
    from: 120000, dur: 2.2, suffix: ' L', label: 'Per hari dari 1 sumur', tOut: K.turun - 0.35,
  });

  // Phase 2: Projected 3D->2D strata & scale tags
  if (t >= K.batu - 0.15 && t < K.mengalir + 0.1) {
    s += hudTag('Batu lapuk', t, K.batu, 760, 560, { target: D3.project(2.0, -1.3, 0), tOut: K.mengalir - 0.2 });
  }
  if (t >= K.batuan - 0.15 && t < K.tangki - 0.4) {
    s += hudTag('Celah batuan retak', t, K.batuan, 720, 980, {
      target: D3.project(1.6, -7.2, 0.2), dotCol: C.cool, tOut: K.tangki - 0.5,
    });
  }
  if (t >= K.tangki && t < K.seimbang - 0.4) {
    s += hudTag('Tangki 10 × 10 m', t, K.tangki + 0.1, 610, 430, {
      target: D3.project(28.4, 4.6, 0), dotCol: C.cool, tOut: K.seimbang - 0.5,
    });
    s += hudTag('Skala 1,78 m', t, K.kecil, 290, 1080, {
      target: D3.project(25.5, 1.35, 3.0), dotCol: C.accent, tOut: K.seimbang - 0.5, size: 26,
    });
  }

  // Phase 3: Balance bars, threshold chart, safe default cite(), and closing CTA pill
  if (t >= K.seimbang - 0.1 && t < K.sensor) {
    const inflow = 0.2 + 0.62 * P(t, K.masuk, 1.1, E.outCubic);
    const draw = 0.2 + 0.58 * P(t, K.masuk + 0.25, 1.1, E.outCubic);
    s += hudBars(t, K.seimbang, 540, 1575, 880, [
      { label: 'Aliran masuk', p: inflow, col: C.cool, sub: 'stabil' },
      { label: 'Disedot', p: draw, col: C.leaf, sub: 'terukur' },
    ], { tOut: K.sensor - 0.2 });
  }
  if (t >= K.sensor - 0.1 && t < K.penutup) {
    s += hudChart(t, K.sensor, 540, 1565, 860, 175, [0.62, 0.58, 0.52, 0.49, 0.53, 0.58, 0.63, 0.65], {
      title: 'Tinggi muka air', dur: 1.5, col: C.cool, limit: 0.36, limitLabel: 'batas aman', tOut: K.penutup - 0.2,
    });
    s += cite('Demo Diorama 3D • Data hidrogeologi ilustratif', t, K.sensor + 0.15, K.penutup - 0.2, 1690);
  }
  if (t >= K.apa - 0.2) {
    s += hudCtaPill('Mau bedah apa lagi? *Tulis di komentar!*', t, K.apa - 0.15, { tOut: K.end - 0.55 });
  }

  return s;
}

function cues(D) {
  return [
    [0.15, 'pop'],
    [K.turun - 0.2, 'whoosh'],
    [K.batu, 'pop'],
    [K.mengalir, 'sparkle'],
    [K.tangki - 0.4, 'whoosh'],
    [K.tangki + 0.18, 'thud'],
    [K.kecil, 'pop'],
    [K.seimbang - 0.35, 'whoosh'],
    [K.seimbang, 'pop'],
    [K.sensor, 'ding'],
    [K.apa - 0.1, 'sparkle'],
  ];
}

function drawThumbnail() {
  if (D.thumbBgData) {
    return {
      world: thumbBg() + thumbTopScrim(),
      ui: titleText('SUMUR INI\n*NGGAK KERING?*', 540, 260, 140, 940, 22) +
          thumbArrow(260, 560, 470, 1020, { col: '#F5B83D', bend: -90 }) +
          brandBadge(D.badge || 'diorama\n3D'),
    };
  }
  D3.renderThumb(K.seimbang + 0.5);
  return {
    world: '',
    ui: titleText('SUMUR INI\n*NGGAK KERING?*', 540, 340, 138, 940, 22) +
        hudTag('Bawah tanah 30 m', 10, 0, 740, 960, { target: D3.project(-1.6, -5.0, 0), dotCol: C.yellow, size: 34 }) +
        brandBadge(D.badge || 'diorama\n3D'),
  };
}
