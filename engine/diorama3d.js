// Three.js 3D diorama helper for vid-motion.
// A topic opts in by defining setup3D(D3, D) and draw3D(t, D3).
// Every frame is deterministic from t only (parallel workers render out of order).

const D3 = (() => {
  const S = {
    renderer: null,
    scene: null,
    camera: null,
    pmrem: null,
    envRT: null,
    camKeys: [],
    stages: [],
    stageTimeline: [],
    stageBlur: 0,
    active: false,
    canvas: null,
    w: 1080,
    h: 1920,
    _v3: null,
    _vRight: null,
    _vUp: null,
    _vFwd: null,
    _tmpObj: null,
    _texCache: new Map(),
    lights: null,       // { key, rim, hemi, cfg, follow, keyAngle, keyElev, span, fog } from studioLights()
    focusDist: 10,      // depth-of-field focus distance of the current frame (world units)
    post: null,         // post-processing state from setupPost()
  };

  const DEFAULT_FOV = 52;  // vertical; on 9:16 this is ~31 deg horizontal (38 was ~23 deg: telephoto, flat)

  function seededRand(seed = 1) {
    let a = (seed | 0) || 1;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function init(w = 1080, h = 1920) {
    if (S.active) return S;
    if (typeof THREE === 'undefined') throw new Error('three.min.js failed to load');
    const canvas = document.getElementById('gl');
    if (!canvas) throw new Error('#gl canvas missing in engine/index.html');
    canvas.style.display = 'block';
    canvas.width = w;
    canvas.height = h;
    S.canvas = canvas;
    S.w = w;
    S.h = h;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#D9D0BE');

    const camera = new THREE.PerspectiveCamera(DEFAULT_FOV, w / h, 0.1, 400);
    camera.position.set(12, 10, 14);
    camera.lookAt(0, 0, 0);

    // Subtle studio environment map so water, metal and smooth surfaces catch soft light
    if (THREE.RoomEnvironment) {
      S.pmrem = new THREE.PMREMGenerator(renderer);
      S.envRT = S.pmrem.fromScene(new THREE.RoomEnvironment(), 0.04);
      scene.environment = S.envRT.texture;
      scene.environmentIntensity = 0.35;
    }

    S.renderer = renderer;
    S.scene = scene;
    S.camera = camera;
    S._v3 = new THREE.Vector3();
    S._vRight = new THREE.Vector3();
    S._vUp = new THREE.Vector3();
    S._vFwd = new THREE.Vector3();
    S._tmpObj = new THREE.Object3D();
    S.active = true;
    setupPost(w, h);
    return S;
  }

  // ---------- Stage-Cut system (bang-motion Cartoon Stage architecture in 3D) ----------
  function stage(name = '') {
    if (!S.scene) throw new Error('D3.stage() must be called inside setup3D(D3, D)');
    const g = new THREE.Group();
    g.name = name ? `stage:${name}` : `stage_${S.stages.length}`;
    S.scene.add(g);
    S.stages.push(g);
    return g;
  }

  // entries: [{ at, stage, transition?: 'cut' | 'slide', axis?: 'x' | 'y', dist?: 2.6, outDur?: 0.28, inDur?: 0.42, blur?: 9 }, ...]
  function setStages(entries) {
    S.stageTimeline = (entries || []).slice().sort((a, b) => a.at - b.at);
  }

  function evalStage(t, allowBlur = true) {
    if (!S.stageTimeline.length) {
      S.stageBlur = 0;
      return { stage: null, offset: 0, axis: 'x', blur: 0 };
    }
    let idx = 0;
    for (let i = 0; i < S.stageTimeline.length; i++) {
      if (t >= S.stageTimeline[i].at) idx = i;
    }
    const active = S.stageTimeline[idx].stage;
    for (const st of S.stages) st.visible = (st === active);

    let offset = 0, axis = 'x', blur = 0;
    if (allowBlur) {
      for (let i = 1; i < S.stageTimeline.length; i++) {
        const e = S.stageTimeline[i];
        if (e.transition !== 'slide') continue;
        const outDur = e.outDur ?? 0.28;
        const inDur = e.inDur ?? 0.42;
        const dist = e.dist ?? 2.6;
        const maxBlur = Math.min(10, e.blur ?? 9);
        if (t >= e.at - outDur && t < e.at) {
          const q = clamp((t - (e.at - outDur)) / Math.max(0.01, outDur));
          offset = -dist * q * q;
          blur = maxBlur * q * q;
          axis = e.axis || 'x';
          break;
        }
        if (t >= e.at && t <= e.at + inDur) {
          const q = clamp((t - e.at) / Math.max(0.01, inDur));
          const inv = 1 - q;
          offset = dist * inv * inv * inv;
          blur = maxBlur * inv * inv * inv;
          axis = e.axis || 'x';
          break;
        }
      }
    }
    S.stageBlur = blur;
    return { stage: active, offset, axis, blur };
  }

  // ---------- 3D camera keyframes ----------
  // keys: [{ pos: [x,y,z], look: [x,y,z], fov: 52, drift?: 0.04, focus? }, { at, dur, pos?, look?, fov?, drift?, ease?, orbit?, focus? }, ...]
  // Use dur: 0 for an instant hard cut, drift: 0 for a locked hold, orbit: true|{center?, angle?, radius?, y?, dir?} for circular arcs.
  // focus: depth-of-field focus distance in world units (default: distance camera -> look); 'look' eases back to auto.
  function setCamera3D(keys) {
    S.camKeys = keys || [];
  }

  const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  function camera3DAt(t, noDrift = false) {
    if (!S.camKeys.length) {
      return { pos: [12, 10, 14], look: [0, 0, 0], fov: DEFAULT_FOV, drift: 0.10, focus: null };
    }
    const k0 = S.camKeys[0];
    let pos = [...k0.pos];
    let look = [...(k0.look || [0, 0, 0])];
    let fov = k0.fov ?? DEFAULT_FOV;
    let drift = k0.drift ?? 0.10;
    let focus = typeof k0.focus === 'number' ? k0.focus : null;

    for (let i = 1; i < S.camKeys.length; i++) {
      const k = S.camKeys[i];
      if (t < k.at || (t === k.at && (k.dur ?? 0.9) > 0)) break;
      const easeFn = typeof k.ease === 'function' ? k.ease : (E[k.ease] || E.inOutCubic);
      const dur = k.dur ?? 0.9;
      const p = dur <= 0 ? 1 : easeFn(clamp((t - k.at) / dur));
      if (k.orbit) {
        const ob = typeof k.orbit === 'object' ? k.orbit : {};
        const center = ob.center || k.look || look;
        const dx0 = pos[0] - center[0], dz0 = pos[2] - center[2];
        const r0 = Math.hypot(dx0, dz0), a0 = Math.atan2(dz0, dx0);
        let a1, r1, y1;
        if (k.pos) {
          const dx1 = k.pos[0] - center[0], dz1 = k.pos[2] - center[2];
          r1 = Math.hypot(dx1, dz1);
          let da = Math.atan2(dz1, dx1) - a0;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          a1 = a0 + (ob.dir ? Math.sign(ob.dir) * Math.abs(da) : da);
          y1 = k.pos[1];
        } else {
          a1 = a0 + (ob.angle ?? Math.PI * 0.35);
          r1 = ob.radius ?? r0;
          y1 = ob.y ?? pos[1];
        }
        const a = lerp(a0, a1, p), r = lerp(r0, r1, p);
        pos = [center[0] + Math.cos(a) * r, lerp(pos[1], y1, p), center[2] + Math.sin(a) * r];
      } else if (k.pos) {
        pos = [lerp(pos[0], k.pos[0], p), lerp(pos[1], k.pos[1], p), lerp(pos[2], k.pos[2], p)];
      }
      if (k.look) look = [lerp(look[0], k.look[0], p), lerp(look[1], k.look[1], p), lerp(look[2], k.look[2], p)];
      if (k.fov != null) fov = lerp(fov, k.fov, p);
      if (k.drift != null) drift = lerp(drift, k.drift, p);
      if (k.focus != null) {
        const auto = dist3(pos, look);
        const from = focus ?? auto;
        focus = k.focus === 'look' ? (p >= 1 ? null : lerp(from, auto, p)) : lerp(from, k.focus, p);
      }
    }

    // Gentle living breathing drift so static shots still feel cinematic (set drift: 0 for locked hold)
    if (!noDrift && drift > 0) {
      pos[0] += Math.sin(t * 0.65) * drift;
      pos[1] += Math.cos(t * 0.85) * drift * 0.7;
    }
    return { pos, look, fov, drift, focus };
  }

  // Time of the latest hard cut (dur: 0 camera key or stage switch) at or before t. The key light keeps one
  // direction between cuts, so shadows don't swing during an orbit, and re-aims to the new view at each cut.
  function lightAnchor(t) {
    let a = 0;
    for (let i = 1; i < S.camKeys.length; i++) {
      const k = S.camKeys[i];
      if ((k.dur ?? 0.9) <= 0 && k.at <= t && k.at > a) a = k.at;
    }
    for (const e of S.stageTimeline) if (e.at <= t && e.at > a) a = e.at;
    return a;
  }

  // Camera-relative lighting, fog distances and focus for the frame (pos/look are the final camera values)
  function updateRig(t, pos, look, focus) {
    S.focusDist = focus ?? dist3(pos, look);
    const L = S.lights;
    if (!L) return;
    if (L.fog && S.scene.fog) {
      const d = Math.max(0.5, dist3(pos, look));
      S.scene.fog.near = d * L.fog.near;
      S.scene.fog.far = d * L.fog.far;
    }
    if (!L.follow) return;
    const a = camera3DAt(lightAnchor(t), true);
    const camAz = Math.atan2(a.pos[0] - a.look[0], a.pos[2] - a.look[2]);
    const keyAz = camAz + L.keyAngle, el = L.keyElev, dist = 45;
    const dir = S._vFwd.set(-Math.sin(keyAz) * Math.cos(el), -Math.sin(el), -Math.cos(keyAz) * Math.cos(el));
    // Snap the shadow frustum centre to its texel grid (in light space) so shadow edges don't crawl as the camera moves
    const right = S._vRight.crossVectors(dir, S._v3.set(0, 1, 0)).normalize();
    const up = S._vUp.crossVectors(right, dir).normalize();
    const texel = (L.span * 2) / L.key.shadow.mapSize.x;
    const lx = Math.round((look[0] * right.x + look[1] * right.y + look[2] * right.z) / texel) * texel;
    const ly = Math.round((look[0] * up.x + look[1] * up.y + look[2] * up.z) / texel) * texel;
    const lz = look[0] * dir.x + look[1] * dir.y + look[2] * dir.z;
    const tx = right.x * lx + up.x * ly + dir.x * lz;
    const ty = right.y * lx + up.y * ly + dir.y * lz;
    const tz = right.z * lx + up.z * ly + dir.z * lz;
    L.key.target.position.set(tx, ty, tz);
    L.key.position.set(tx - dir.x * dist, ty - dir.y * dist, tz - dir.z * dist);
    L.key.target.updateMatrixWorld();
    // Rim light from behind the subject, on the side opposite the key
    const rimAz = camAz + Math.PI - L.keyAngle * 0.6, rimEl = 0.5;
    L.rim.position.set(tx + Math.sin(rimAz) * Math.cos(rimEl) * dist, ty + Math.sin(rimEl) * dist, tz + Math.cos(rimAz) * Math.cos(rimEl) * dist);
    L.rim.target.position.set(tx, ty, tz);
    L.rim.target.updateMatrixWorld();
  }

  function applyCamera(t, shake = { x: 0, y: 0, z: 0 }, allowBlur = true) {
    const c = camera3DAt(t);
    const st = evalStage(t, allowBlur);
    let px = c.pos[0] + shake.x, py = c.pos[1] + shake.y, pz = c.pos[2] + shake.z;
    let lx = c.look[0], ly = c.look[1], lz = c.look[2];
    if (st.offset) {
      S._vFwd.set(lx - px, ly - py, lz - pz).normalize();
      S._vUp.set(0, 1, 0);
      S._vRight.crossVectors(S._vFwd, S._vUp);
      if (S._vRight.lengthSq() < 1e-5) S._vRight.set(1, 0, 0);
      else S._vRight.normalize();
      S._vUp.crossVectors(S._vRight, S._vFwd).normalize();
      const axisVec = st.axis === 'y' ? S._vUp : S._vRight;
      px += axisVec.x * st.offset; py += axisVec.y * st.offset; pz += axisVec.z * st.offset;
      lx += axisVec.x * st.offset; ly += axisVec.y * st.offset; lz += axisVec.z * st.offset;
    }
    S.camera.position.set(px, py, pz);
    if (Math.abs(S.camera.fov - c.fov) > 0.01) {
      S.camera.fov = c.fov;
      S.camera.updateProjectionMatrix();
    }
    S.camera.lookAt(lx, ly, lz);
    S.camera.updateMatrixWorld();
    updateRig(t, [px, py, pz], [lx, ly, lz], c.focus);
    return c;
  }

  // Project a 3D world coordinate to 1080x1920 SVG screen space
  function project(x, y, z) {
    if (!S.active) return { x: 540, y: 960, z: 0, inDepth: false, visible: false };
    S._v3.set(x, y, z).project(S.camera);
    const px = (S._v3.x * 0.5 + 0.5) * S.w;
    const py = (-S._v3.y * 0.5 + 0.5) * S.h;
    const inDepth = S._v3.z >= -1 && S._v3.z <= 1;
    const inFrame = px >= -40 && px <= S.w + 40 && py >= -40 && py <= S.h + 40;
    return { x: px, y: py, z: S._v3.z, inDepth, visible: inDepth && inFrame };
  }

  // ---------- Lighting presets ----------
  function studioLights(preset = 'day', opts = {}) {
    const presets = {
      day: { bg: '#D8D2C5', hemiSky: '#FFFDF7', hemiGnd: '#8D7D6A', hemiInt: 0.95, keyCol: '#FFF6E5', keyInt: 2.0, keyPos: [14, 24, 16], rimCol: '#A8D4FF', rimInt: 0.55 },
      desert: { bg: '#DFC79F', hemiSky: '#FFF4D8', hemiGnd: '#9B7248', hemiInt: 0.9, keyCol: '#FFE7B8', keyInt: 2.3, keyPos: [18, 22, 12], rimCol: '#7AC4F5', rimInt: 0.4 },
      studio: { bg: '#DDD6C7', hemiSky: '#FFFFFF', hemiGnd: '#A79E8E', hemiInt: 1.05, keyCol: '#FFFBF2', keyInt: 1.85, keyPos: [12, 22, 16], rimCol: '#CFE4FF', rimInt: 0.45 },
      underground: { bg: '#5B6267', hemiSky: '#D7E7F5', hemiGnd: '#3D4449', hemiInt: 0.85, keyCol: '#FFF7EB', keyInt: 1.7, keyPos: [10, 18, 20], rimCol: '#3AA0E8', rimInt: 0.7 },
      night: { bg: '#0F172A', hemiSky: '#3B5998', hemiGnd: '#111827', hemiInt: 0.55, keyCol: '#93C5FD', keyInt: 1.3, keyPos: [12, 20, 14], rimCol: '#F5B83D', rimInt: 0.65 },
    };
    // Modern look: much less fill so the shadow side of every form reads, a stronger key that follows the camera
    // (side light at keyAngle from the view direction), and distance fog. legacy: true restores the old flat setup.
    const legacy = !!opts.legacy;
    const base = presets[preset] || presets.day;
    const modern = legacy ? {} : { hemiInt: base.hemiInt * 0.55, keyInt: base.keyInt * 1.3, rimInt: base.rimInt * 1.25 };
    const cfg = Object.assign({}, base, modern, opts);
    S.scene.background = new THREE.Color(cfg.bg);
    S.scene.environmentIntensity = opts.envIntensity ?? (legacy ? 0.35 : 0.2);

    const group = new THREE.Group();
    group.name = 'studioLights';

    const hemi = new THREE.HemisphereLight(cfg.hemiSky, cfg.hemiGnd, cfg.hemiInt);
    group.add(hemi);

    const key = new THREE.DirectionalLight(cfg.keyCol, cfg.keyInt);
    key.position.set(...cfg.keyPos);
    key.castShadow = true;
    const span = opts.shadowSpan || 22;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = legacy ? 90 : 120;
    key.shadow.camera.left = -span;
    key.shadow.camera.right = span;
    key.shadow.camera.top = span;
    key.shadow.camera.bottom = -span;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    group.add(key, key.target);

    const rim = new THREE.DirectionalLight(cfg.rimCol, cfg.rimInt);
    rim.position.set(-cfg.keyPos[0] * 0.8, cfg.keyPos[1] * 0.5, -cfg.keyPos[2] * 0.7);
    group.add(rim, rim.target);

    S.scene.add(group);

    const follow = legacy ? false : opts.follow ?? true;
    const deg = Math.PI / 180;
    let fog = null;
    if (!legacy && opts.fog !== false) {
      const fo = typeof opts.fog === 'object' ? opts.fog : {};
      fog = { near: fo.near ?? 1.8, far: fo.far ?? 10 };
      S.scene.fog = new THREE.Fog(fo.color || cfg.bg, 20, 80);
    } else {
      S.scene.fog = null;
    }
    S.lights = { group, hemi, key, rim, cfg, follow, span, fog,
      keyAngle: (opts.keyAngle ?? 75) * deg, keyElev: (opts.keyElev ?? 48) * deg };
    return { group, hemi, key, rim, cfg };
  }

  // ---------- Procedural canvas textures (100% offline & deterministic) ----------
  function makeCanvasTex(key, size, drawFn, { repeat = [1, 1], srgb = true, clone = false } = {}) {
    if (S._texCache.has(key)) {
      const cached = S._texCache.get(key);
      if (!clone) return cached;
      const copy = cached.clone();
      copy.needsUpdate = true;
      return copy;
    }
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    drawFn(cv.getContext('2d'), size);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    S._texCache.set(key, tex);
    if (clone) {
      const copy = tex.clone();
      copy.needsUpdate = true;
      return copy;
    }
    return tex;
  }

  const tex = {
    // Weathered sand / alluvium ("Batu lapuk")
    soil({ base = '#CFA972', dark = '#A67C46', light = '#E4CA9E', seed = 11, repeat = [2, 2], clone = false } = {}) {
      const key = `soil_${base}_${dark}_${light}_${seed}_${repeat}`;
      return makeCanvasTex(key, 512, (g, n) => {
        const rand = seededRand(seed);
        g.fillStyle = base;
        g.fillRect(0, 0, n, n);
        // soft mottling
        for (let i = 0; i < 65; i++) {
          const x = rand() * n, y = rand() * n, r = 20 + rand() * 75;
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, i % 2 ? 'rgba(120,78,36,0.14)' : 'rgba(255,238,200,0.14)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        // horizontal sediment streaks
        for (let i = 0; i < 18; i++) {
          const y = rand() * n;
          g.strokeStyle = i % 2 ? 'rgba(110,70,30,0.11)' : 'rgba(255,244,214,0.12)';
          g.lineWidth = 3 + rand() * 8;
          g.beginPath();
          g.moveTo(0, y);
          g.bezierCurveTo(n * 0.33, y + (rand() - 0.5) * 18, n * 0.66, y + (rand() - 0.5) * 18, n, y);
          g.stroke();
        }
        // pebbles and grit speckles
        for (let i = 0; i < 900; i++) {
          g.fillStyle = rand() > 0.45 ? dark : light;
          g.globalAlpha = 0.22 + rand() * 0.38;
          g.beginPath();
          g.arc(rand() * n, rand() * n, 1 + rand() * 3.2, 0, Math.PI * 2);
          g.fill();
        }
        g.globalAlpha = 1;
      }, { repeat, clone });
    },

    // Fractured gray bedrock with organic cracks (returns { map, bumpMap })
    bedrock({ base = '#747B7E', crack = '#383E41', seed = 23, repeat = [2, 2], blueGlow = false, clone = false } = {}) {
      const mapKey = `bed_${base}_${crack}_${seed}_${repeat}_${blueGlow}`;
      const map = makeCanvasTex(mapKey, 512, (g, n) => {
        const rand = seededRand(seed);
        g.fillStyle = base;
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < 80; i++) {
          const x = rand() * n, y = rand() * n, r = 24 + rand() * 90;
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, i % 2 ? 'rgba(25,30,34,0.15)' : 'rgba(215,222,226,0.10)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        // organic fracture fissures
        for (let i = 0; i < 34; i++) {
          let x = rand() * n, y = rand() * n;
          let ang = rand() * Math.PI * 2;
          const steps = 4 + Math.floor(rand() * 7);
          const pts = [[x, y]];
          for (let s = 0; s < steps; s++) {
            ang += (rand() - 0.5) * 1.1;
            const len = 14 + rand() * 28;
            x += Math.cos(ang) * len;
            y += Math.sin(ang) * len;
            pts.push([x, y]);
          }
          if (blueGlow && i % 3 === 0) {
            g.strokeStyle = 'rgba(58,175,245,0.45)';
            g.lineWidth = 5;
            g.lineCap = 'round';
            g.beginPath();
            pts.forEach((p, idx) => (idx ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
            g.stroke();
          }
          g.strokeStyle = crack;
          g.globalAlpha = 0.42 + rand() * 0.35;
          g.lineWidth = 1.2 + rand() * 2.2;
          g.lineCap = 'round';
          g.beginPath();
          pts.forEach((p, idx) => (idx ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          g.stroke();
        }
        // mineral speckles
        for (let i = 0; i < 700; i++) {
          g.fillStyle = rand() > 0.5 ? '#2B3033' : '#A9B1B5';
          g.globalAlpha = 0.15 + rand() * 0.25;
          g.fillRect(rand() * n, rand() * n, 2 + rand() * 2, 2 + rand() * 2);
        }
        g.globalAlpha = 1;
      }, { repeat, clone });

      const bumpKey = `bedbump_${seed}_${repeat}`;
      const bumpMap = makeCanvasTex(bumpKey, 512, (g, n) => {
        const rand = seededRand(seed + 101);
        g.fillStyle = '#808080';
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < 450; i++) {
          const v = Math.floor(95 + rand() * 70);
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.beginPath();
          g.arc(rand() * n, rand() * n, 3 + rand() * 14, 0, Math.PI * 2);
          g.fill();
        }
      }, { repeat, srgb: false, clone });

      return { map, bumpMap };
    },

    // Crisp brick masonry (well casing, masonry wall)
    brick({ base = '#A7724A', mortar = '#59412C', cols = 8, rows = 14, seed = 31, repeat = [2, 2], clone = false } = {}) {
      const key = `brick_${base}_${mortar}_${cols}_${rows}_${seed}_${repeat}`;
      return makeCanvasTex(key, 512, (g, n) => {
        const rand = seededRand(seed);
        g.fillStyle = mortar;
        g.fillRect(0, 0, n, n);
        const bw = n / cols, bh = n / rows, pad = 3;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (bw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const shade = 0.85 + rand() * 0.28;
            const col = new THREE.Color(base).multiplyScalar(shade);
            g.fillStyle = '#' + col.getHexString();
            g.fillRect(c * bw + off + pad, r * bh + pad, bw - pad * 2, bh - pad * 2);
            // top highlight bevel
            g.fillStyle = 'rgba(255,245,225,0.14)';
            g.fillRect(c * bw + off + pad, r * bh + pad, bw - pad * 2, 3);
          }
        }
      }, { repeat, clone });
    },

    // Shimmering water caustics
    water({ base = '#2C90D6', light = '#7ED5FF', seed = 41, repeat = [2, 2], clone = false } = {}) {
      const key = `water_${base}_${light}_${seed}_${repeat}`;
      return makeCanvasTex(key, 512, (g, n) => {
        const rand = seededRand(seed);
        const lc = new THREE.Color(light);
        const lr = Math.round(lc.r * 255), lg = Math.round(lc.g * 255), lb = Math.round(lc.b * 255);
        g.fillStyle = base;
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < 45; i++) {
          const x = rand() * n, y = rand() * n, rx = 26 + rand() * 70, ry = 10 + rand() * 24;
          const gr = g.createRadialGradient(x, y, 0, x, y, rx);
          gr.addColorStop(0, `rgba(${lr},${lg},${lb},0.42)`);
          gr.addColorStop(1, `rgba(${lr},${lg},${lb},0)`);
          g.save();
          g.translate(x, y);
          g.scale(1, ry / rx);
          g.fillStyle = gr;
          g.beginPath();
          g.arc(0, 0, rx, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      }, { repeat, clone });
    },

    // Asphalt road surface with optional lane stripes
    asphalt({ base = '#2A2E35', lines = true, seed = 81, repeat = [4, 1], clone = false } = {}) {
      const key = `asphalt_${base}_${lines}_${seed}_${repeat}`;
      return makeCanvasTex(key, 512, (g, n) => {
        const rand = seededRand(seed);
        g.fillStyle = base;
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < 3000; i++) {
          const v = Math.floor(28 + rand() * 48);
          g.fillStyle = `rgb(${v},${v},${v + 4})`;
          g.fillRect(rand() * n, rand() * n, 2 + rand() * 2, 2 + rand() * 2);
        }
        if (lines) {
          g.fillStyle = 'rgba(238,242,246,0.88)';
          g.fillRect(0, 26, n, 14);
          g.fillRect(0, n - 40, n, 14);
          g.fillStyle = 'rgba(245,184,61,0.9)';
          for (let x = 20; x < n; x += 128) g.fillRect(x, n / 2 - 8, 74, 16);
        }
      }, { repeat, clone });
    },

    // Architectural / structural concrete with subtle formwork mottling
    concrete({ base = '#B7B3AA', seed = 87, repeat = [2, 2], clone = false } = {}) {
      const key = `concrete_${base}_${seed}_${repeat}`;
      return makeCanvasTex(key, 512, (g, n) => {
        const rand = seededRand(seed);
        g.fillStyle = base;
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < 70; i++) {
          const x = rand() * n, y = rand() * n, r = 22 + rand() * 80;
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, i % 2 ? 'rgba(60,62,66,0.09)' : 'rgba(255,255,255,0.09)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        for (let i = 0; i < 1200; i++) {
          const v = rand() > 0.5 ? 70 : 230;
          g.fillStyle = `rgba(${v},${v},${v},${(0.08 + rand() * 0.14).toFixed(2)})`;
          g.fillRect(rand() * n, rand() * n, 1.5 + rand() * 2.5, 1.5 + rand() * 2.5);
        }
        // fine aggregate grain, so close-ups read as a surface rather than painted blotches
        for (let i = 0; i < 5200; i++) {
          const v = rand() > 0.5 ? 40 : 255;
          g.fillStyle = `rgba(${v},${v},${v},${(0.04 + rand() * 0.07).toFixed(2)})`;
          g.fillRect(rand() * n, rand() * n, 1, 1);
        }
      }, { repeat, clone });
    },

    // Brushed or weathered industrial metal
    metal({ base = '#7A8694', rust = false, seed = 93, repeat = [2, 2], clone = false } = {}) {
      const key = `metal_${base}_${rust}_${seed}_${repeat}`;
      return makeCanvasTex(key, 512, (g, n) => {
        const rand = seededRand(seed);
        g.fillStyle = base;
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < 240; i++) {
          const y = rand() * n;
          g.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.08)';
          g.fillRect(0, y, n, 1 + rand() * 2.5);
        }
        if (rust) {
          for (let i = 0; i < 40; i++) {
            const x = rand() * n, y = rand() * n, r = 14 + rand() * 44;
            const gr = g.createRadialGradient(x, y, 0, x, y, r);
            gr.addColorStop(0, 'rgba(150,74,34,0.34)');
            gr.addColorStop(1, 'rgba(150,74,34,0)');
            g.fillStyle = gr;
            g.fillRect(x - r, y - r, r * 2, r * 2);
          }
        }
      }, { repeat, clone });
    },

    // Grayscale multi-scale grain for roughnessMap / bumpMap (mid = average grey, amp = variation)
    grain({ seed = 5, repeat = [2, 2], mid = 160, amp = 60, blobs = 70, dots = 2600, clone = false } = {}) {
      const key = `grain_${seed}_${repeat}_${mid}_${amp}_${blobs}_${dots}`;
      return makeCanvasTex(key, 512, (g, n) => {
        const rand = seededRand(seed);
        g.fillStyle = `rgb(${mid},${mid},${mid})`;
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < blobs; i++) {
          const x = rand() * n, y = rand() * n, r = 18 + rand() * 70;
          const v = Math.round(mid + (rand() - 0.5) * amp);
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, `rgba(${v},${v},${v},0.55)`);
          gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
          g.fillStyle = gr;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        for (let i = 0; i < dots; i++) {
          const v = Math.round(mid + (rand() - 0.5) * amp * 1.6);
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.fillRect(rand() * n, rand() * n, 1 + rand() * 2.5, 1 + rand() * 2.5);
        }
      }, { repeat, srgb: false, clone });
    },

    // Matching { map, roughnessMap, bumpMap } for a surface kind (same seed and repeat, so they line up)
    set(kind = 'concrete', { seed = 7, repeat = [2, 2], color, clone = false } = {}) {
      const o = { seed, repeat, clone };
      if (color) o.base = color;
      const map = kind === 'rock' ? tex.bedrock(o).map
        : kind === 'soil' ? tex.soil(o)
        : kind === 'metal' ? tex.metal(o)
        : kind === 'water' ? tex.water(o)
        : kind === 'brick' ? tex.brick(o)
        : tex.concrete(o);
      const rough = { concrete: [190, 70], rock: [205, 60], soil: [225, 40], metal: [95, 70], water: [30, 20], brick: [200, 60] }[kind] || [170, 60];
      const roughnessMap = tex.grain({ seed: seed + 3, repeat, mid: rough[0], amp: rough[1], clone });
      const bumpMap = kind === 'rock' ? tex.bedrock(o).bumpMap : tex.grain({ seed: seed + 9, repeat, mid: 128, amp: 90, blobs: 40, dots: 4200, clone });
      return { map, roughnessMap, bumpMap };
    },

    // Radial glow texture for sprites
    glow(col = '#4CC3FF') {
      const key = `glow_${col}`;
      return makeCanvasTex(key, 256, (g, n) => {
        const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
        const c = new THREE.Color(col);
        const r = Math.round(c.r * 255), gn = Math.round(c.g * 255), b = Math.round(c.b * 255);
        gr.addColorStop(0, `rgba(${r},${gn},${b},0.92)`);
        gr.addColorStop(0.35, `rgba(${r},${gn},${b},0.48)`);
        gr.addColorStop(1, `rgba(${r},${gn},${b},0)`);
        g.fillStyle = gr;
        g.fillRect(0, 0, n, n);
      });
    },
  };

  // Box with rounded edges (algorithm of three/examples RoundedBoxGeometry, MIT). Edges catch a highlight,
  // which is what makes stylized props read as solid objects instead of flat cards.
  function roundBoxGeometry(w = 1, h = 1, d = 1, { radius = 0.08, segments = 3 } = {}) {
    const seg = Math.max(1, segments) * 2 + 1;
    const r = Math.min(w / 2, h / 2, d / 2, radius);
    const geo = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg).toNonIndexed();
    const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, uv = geo.attributes.uv.array;
    const box = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
    const p = new THREE.Vector3(), n = new THREE.Vector3();
    const half = 0.5 / seg, faceLen = pos.length / 6;
    for (let i = 0, j = 0; i < pos.length; i += 3, j += 2) {
      p.fromArray(pos, i);
      n.set(p.x - Math.sign(p.x) * half, p.y - Math.sign(p.y) * half, p.z - Math.sign(p.z) * half).normalize();
      const x = box.x * Math.sign(p.x) + n.x * r, y = box.y * Math.sign(p.y) + n.y * r, z = box.z * Math.sign(p.z) + n.z * r;
      pos[i] = x; pos[i + 1] = y; pos[i + 2] = z;
      nor[i] = n.x; nor[i + 1] = n.y; nor[i + 2] = n.z;
      // planar UV per face (BoxGeometry order: +x, -x, +y, -y, +z, -z), 0..1 across the face
      const side = Math.floor(i / faceLen);
      if (side < 2) { uv[j] = (side === 0 ? -z : z) / d + 0.5; uv[j + 1] = y / h + 0.5; }
      else if (side < 4) { uv[j] = x / w + 0.5; uv[j + 1] = (side === 2 ? -z : z) / d + 0.5; }
      else { uv[j] = (side === 4 ? x : -x) / w + 0.5; uv[j + 1] = y / h + 0.5; }
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }

  // Material presets with matching colour, roughness and bump maps. kind: concrete | rock | soil | metal |
  // plastic | water | brick. opts: { color, seed, repeat, bump, textured: false, clone, ...any material property }
  function mat(kind = 'concrete', opts = {}) {
    const { color, seed = 7, repeat = [2, 2], bump, textured = true, clone = false, ...props } = opts;
    if (kind === 'plastic') {
      return new THREE.MeshPhysicalMaterial(Object.assign({
        color: color || '#E8E4DC', roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35,
      }, props));
    }
    if (kind === 'water') {
      const m = new THREE.MeshPhysicalMaterial(Object.assign({
        color: color || '#2F8FD0', roughness: 0.07, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08,
        envMapIntensity: 1.6, transparent: true, opacity: 0.9,
      }, props));
      if (textured) m.map = tex.water({ seed, repeat, clone, ...(color ? { base: color } : {}) });
      return m;
    }
    const defaults = {
      concrete: { roughness: 1, metalness: 0, bumpScale: 0.6 },
      rock: { roughness: 1, metalness: 0, bumpScale: 1.4 },
      soil: { roughness: 1, metalness: 0, bumpScale: 1.0 },
      brick: { roughness: 1, metalness: 0, bumpScale: 0.8 },
      metal: { roughness: 0.75, metalness: 0.85, bumpScale: 0.25 },
    }[kind] || { roughness: 1, metalness: 0, bumpScale: 0.6 };
    const m = new THREE.MeshStandardMaterial(Object.assign({}, defaults, bump != null ? { bumpScale: bump } : {}, props));
    if (textured) {
      const s = tex.set(kind, { seed, repeat, color, clone });
      Object.assign(m, { map: s.map, roughnessMap: s.roughnessMap, bumpMap: s.bumpMap });
    } else if (color) {
      m.color.set(color);
    }
    m.needsUpdate = true;
    return m;
  }

  // ---------- Reusable 3D Diorama Builders ----------
  const make = {
    // Rounded-edge box mesh: roundBox(w, h, d, { radius, segments, material, shadow })
    roundBox(w = 1, h = 1, d = 1, { radius = 0.08, segments = 3, material = null, shadow = true } = {}) {
      const mesh = new THREE.Mesh(roundBoxGeometry(w, h, d, { radius, segments }), material || mat('plastic'));
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      return mesh;
    },
    roundBoxGeometry,

    // Soft glowing billboard sprite (underground water pockets, nodes, highlights)
    glowSprite(col = '#48C2FF', w = 3, h = 1.6, opacity = 0.8) {
      const mat = new THREE.SpriteMaterial({
        map: tex.glow(col),
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(w, h, 1);
      return sp;
    },

    // Stylized capsule crowd using InstancedMesh (body + head) for fast deterministic animation
    crowd(count, { bodyColor = '#F2F2F0', headColor = '#D9CFC3', scale = 1 } = {}) {
      const group = new THREE.Group();
      const bodyGeo = new THREE.CapsuleGeometry(0.11 * scale, 0.24 * scale, 4, 8);
      const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.72 });
      const headGeo = new THREE.SphereGeometry(0.095 * scale, 8, 8);
      const headMat = new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.65 });

      const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, count);
      const heads = new THREE.InstancedMesh(headGeo, headMat, count);
      bodies.castShadow = true;
      bodies.receiveShadow = true;
      heads.castShadow = true;
      group.add(bodies, heads);

      const dummy = new THREE.Object3D();
      const col = new THREE.Color();
      group.setColors = (fn) => {
        for (let i = 0; i < count; i++) {
          const c = fn(i);
          if (c) { col.set(c); bodies.setColorAt(i, col); }
        }
        if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
      };
      group.update = (t, placeFn) => {
        for (let i = 0; i < count; i++) {
          const p = placeFn(i, t);
          dummy.position.set(p.x, (p.y || 0) + 0.23 * scale, p.z);
          dummy.rotation.set(0, p.rot || 0, 0);
          const sc = p.s ?? 1;
          dummy.scale.setScalar(sc);
          dummy.updateMatrix();
          bodies.setMatrixAt(i, dummy.matrix);

          dummy.position.set(p.x, (p.y || 0) + 0.52 * scale * sc, p.z);
          dummy.updateMatrix();
          heads.setMatrixAt(i, dummy.matrix);
        }
        bodies.instanceMatrix.needsUpdate = true;
        heads.instanceMatrix.needsUpdate = true;
      };
      return group;
    },

    // Wireframe scale tank (like "Tangki 10 x 10 m") with cast-shadow edges + translucent glass tint
    wireCube(w = 4, h = 4, d = 4, { col = '#2A6EA8', fillOpacity = 0.08, tube = 0.045 } = {}) {
      const group = new THREE.Group();
      const boxGeo = new THREE.BoxGeometry(w, h, d);
      const glass = new THREE.Mesh(
        boxGeo,
        new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: fillOpacity, roughness: 0.2, metalness: 0.1, depthWrite: false })
      );
      group.add(glass);

      // Solid thin bars on all 12 edges so it casts crisp real shadows on the studio floor
      const barMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.2 });
      const hw = w / 2, hh = h / 2, hd = d / 2;
      const edges = [
        // 4 vertical
        [[ -hw, 0, -hd ], [ tube, h, tube ]], [[ hw, 0, -hd ], [ tube, h, tube ]],
        [[ -hw, 0,  hd ], [ tube, h, tube ]], [[ hw, 0,  hd ], [ tube, h, tube ]],
        // 4 X-axis
        [[ 0, -hh, -hd ], [ w, tube, tube ]], [[ 0, hh, -hd ], [ w, tube, tube ]],
        [[ 0, -hh,  hd ], [ w, tube, tube ]], [[ 0, hh,  hd ], [ w, tube, tube ]],
        // 4 Z-axis
        [[ -hw, -hh, 0 ], [ tube, tube, d ]], [[ hw, -hh, 0 ], [ tube, tube, d ]],
        [[ -hw,  hh, 0 ], [ tube, tube, d ]], [[ hw,  hh, 0 ], [ tube, tube, d ]],
      ];
      edges.forEach(([pos, sz]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(...sz), barMat);
        m.position.set(...pos);
        m.castShadow = true;
        group.add(m);
      });
      return group;
    },

    // Stylized low-poly human scale reference figure
    human({ shirt = '#E86A2C', pants = '#25324B', skin = '#E8BE9E', height = 1.7 } = {}) {
      const g = new THREE.Group();
      const sc = height / 1.7;
      const legGeo = new THREE.CapsuleGeometry(0.085, 0.56, 4, 8);
      const legMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.8 });
      [-0.11, 0.11].forEach(x => {
        const l = new THREE.Mesh(legGeo, legMat);
        l.position.set(x, 0.36, 0);
        l.castShadow = true;
        g.add(l);
      });
      const torso = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.18, 0.42, 4, 10),
        new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.7 })
      );
      torso.position.set(0, 1.0, 0);
      torso.castShadow = true;
      g.add(torso);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 12, 12),
        new THREE.MeshStandardMaterial({ color: skin, roughness: 0.65 })
      );
      head.position.set(0, 1.5, 0);
      head.castShadow = true;
      g.add(head);
      g.scale.setScalar(sc);
      return g;
    },

    // Signature 3D green-headed Stickman (#8BD36E) with optional topic gear ('none' | 'proyek' | 'lab')
    stickman({ height = 1.78, gear = 'none', armPose = 'point', face = 'smile' } = {}) {
      if (!['none', 'proyek', 'lab'].includes(gear)) console.warn(`D3.make.stickman: unknown gear "${gear}", using "none"`);
      if (!['point', 'cheer', 'idle'].includes(armPose)) console.warn(`D3.make.stickman: unknown armPose "${armPose}", using "idle"`);
      if (!['smile', 'wow', 'shock'].includes(face)) console.warn(`D3.make.stickman: unknown face "${face}", using "smile"`);
      const g = new THREE.Group();
      const sc = height / 1.78;
      const inkMat = new THREE.MeshStandardMaterial({ color: '#26262E', roughness: 0.65 });
      const headMat = new THREE.MeshStandardMaterial({ color: '#8BD36E', roughness: 0.52 });
      const eyeMat = new THREE.MeshStandardMaterial({ color: '#18181B', roughness: 0.2 });
      const whiteMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });

      // Slim stick legs + boots
      [-0.12, 0.12].forEach(lx => {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.64, 6, 10), inkMat);
        leg.position.set(lx, 0.38, 0);
        leg.rotation.z = lx < 0 ? -0.05 : 0.05;
        leg.castShadow = true;
        g.add(leg);
        const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.08, 6, 8), inkMat);
        foot.rotation.x = Math.PI / 2;
        foot.position.set(lx, 0.04, 0.04);
        g.add(foot);
      });

      // Slim stick torso / neck spine
      const spine = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.62, 6, 10), inkMat);
      spine.position.set(0, 1.03, 0);
      spine.castShadow = true;
      g.add(spine);

      // Optional topic attire on torso
      if (gear === 'proyek') {
        const vestMat = new THREE.MeshStandardMaterial({ color: '#F97316', roughness: 0.58 });
        const stripMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.28, metalness: 0.35 });
        const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.175, 0.44, 16), vestMat);
        vest.scale.set(1.08, 1, 0.72);
        vest.position.set(0, 0.99, 0);
        vest.castShadow = true;
        g.add(vest);
        const zip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.445, 0.03), inkMat);
        zip.position.set(0, 0.99, 0.122);
        g.add(zip);
        [0.88, 1.04].forEach(sy => {
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.172, 0.045, 16), stripMat);
          band.scale.set(1.09, 1, 0.74);
          band.position.set(0, sy, 0);
          g.add(band);
        });
        [-0.08, 0.08].forEach(sx => {
          const strap = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.24, 0.255), stripMat);
          strap.position.set(sx, 1.12, 0);
          g.add(strap);
        });
      } else if (gear === 'lab') {
        const coatMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.62 });
        const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.62, 16), coatMat);
        coat.scale.set(1.06, 1, 0.74);
        coat.position.set(0, 0.92, 0);
        coat.castShadow = true;
        const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.60, 0.03), inkMat);
        lapel.position.set(0, 0.92, 0.13);
        g.add(coat, lapel);
      }

      // Expressive arms with hands locked directly to arm tips
      const leftArm = new THREE.Group();
      leftArm.position.set(-0.18, 1.15, 0);
      const laSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.42, 6, 10), inkMat);
      laSeg.position.set(0, -0.23, 0);
      laSeg.castShadow = true;
      const laHand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), inkMat);
      laHand.position.set(0, -0.46, 0);
      leftArm.add(laSeg, laHand);
      leftArm.rotation.z = armPose === 'point' ? -1.18 : armPose === 'cheer' ? -2.4 : -0.26;
      leftArm.rotation.x = armPose === 'point' ? -0.15 : 0;
      g.add(leftArm);

      const rightArm = new THREE.Group();
      rightArm.position.set(0.18, 1.15, 0);
      const raSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.40, 6, 10), inkMat);
      raSeg.position.set(0, -0.22, 0);
      raSeg.castShadow = true;
      const raHand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), inkMat);
      raHand.position.set(0, -0.44, 0);
      rightArm.add(raSeg, raHand);
      rightArm.rotation.z = armPose === 'cheer' ? 2.4 : 0.26;
      g.add(rightArm);

      // Iconic green head + eyes + expression + optional headgear
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.48, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.245, 20, 18), headMat);
      head.castShadow = true;
      headGroup.add(head);

      [-0.085, 0.085].forEach(ex => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), eyeMat);
        eye.position.set(ex, 0.015, 0.228);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), whiteMat);
        glint.position.set(ex + 0.01, 0.028, 0.256);
        headGroup.add(eye, glint);
      });
      if (face === 'wow' || face === 'shock') {
        const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 16), eyeMat);
        mouth.position.set(0, -0.075, 0.228);
        headGroup.add(mouth);
      } else {
        const smile = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 8, 14, Math.PI * 0.85), eyeMat);
        smile.position.set(0, -0.055, 0.225);
        smile.rotation.z = Math.PI * 1.075;
        headGroup.add(smile);
      }

      if (gear === 'proyek') {
        const hatMat = new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.28, metalness: 0.08 });
        const hatDome = new THREE.Mesh(new THREE.SphereGeometry(0.268, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), hatMat);
        hatDome.position.y = 0.045;
        hatDome.castShadow = true;
        const hatRidge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 0.44), hatMat);
        hatRidge.position.set(0, 0.295, 0);
        const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.295, 0.032, 24), hatMat);
        hatBrim.position.set(0, 0.055, 0.015);
        const hatVisor = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.028, 0.17), hatMat);
        hatVisor.position.set(0, 0.052, 0.26);
        hatVisor.rotation.x = 0.12;
        headGroup.add(hatDome, hatRidge, hatBrim, hatVisor);
      } else if (gear === 'lab') {
        const glassMat = new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.3 });
        const frameMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 });
        const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.06), glassMat);
        goggles.position.set(0, 0.02, 0.235);
        const rim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.03), frameMat);
        rim.position.set(0, 0.02, 0.22);
        headGroup.add(rim, goggles);
      }

      g.add(headGroup);
      g.userData = { headGroup, leftArm, rightArm };
      g.scale.setScalar(sc);
      return g;
    },

    // Rising or falling particles (bubbles, dust, rain), deterministic from t (works for speed > 0 or < 0)
    particles(count, { bounds = [2, 6, 1], color = '#BCE9FF', radius = 0.06, speed = 1.2, seed = 77 } = {}) {
      const rand = seededRand(seed);
      const geo = new THREE.SphereGeometry(radius, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.78 });
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      const meta = Array.from({ length: count }, () => ({
        x: (rand() - 0.5) * bounds[0],
        y0: rand(),
        z: (rand() - 0.5) * bounds[2],
        spd: speed * (0.65 + rand() * 0.7),
        s: 0.5 + rand() * 0.9,
        ph: rand() * Math.PI * 2,
      }));
      const dummy = new THREE.Object3D();
      mesh.update = (t) => {
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          const frac = (((m.y0 + t * m.spd / bounds[1]) % 1) + 1) % 1;
          const py = frac * bounds[1] - bounds[1] / 2;
          const px = m.x + Math.sin(t * 2.2 + m.ph) * 0.08;
          dummy.position.set(px, py, m.z);
          dummy.scale.setScalar(m.s);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
      return mesh;
    },

    // Gradient sky dome eliminating empty void backgrounds
    skyDome({ top = '#6BAEE5', mid = '#C7E2F5', horizon = '#EDE6D8', bottom = '#D2C8B6', radius = 140 } = {}) {
      const key = `sky_${top}_${mid}_${horizon}_${bottom}`;
      const map = makeCanvasTex(key, 256, (g, n) => {
        const gr = g.createLinearGradient(0, 0, 0, n);
        gr.addColorStop(0.0, top);
        gr.addColorStop(0.42, mid);
        gr.addColorStop(0.68, horizon);
        gr.addColorStop(1.0, bottom);
        g.fillStyle = gr;
        g.fillRect(0, 0, n, n);
      });
      map.wrapS = THREE.ClampToEdgeWrapping;
      map.wrapT = THREE.ClampToEdgeWrapping;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 24, 18),
        new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, depthWrite: false, fog: false })
      );
      mesh.renderOrder = -10;
      return mesh;
    },

    // Continuous ballistic 3D sparks (contact friction, impact, welding), deterministic from t
    sparks(count = 16, { color = '#FFB830', radius = 0.045, spread = 1.6, height = 1.4, speed = 2.6, seed = 19 } = {}) {
      const rand = seededRand(seed);
      const geo = new THREE.SphereGeometry(radius, 6, 6);
      const mat = new THREE.MeshBasicMaterial({ color });
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      const meta = Array.from({ length: count }, () => ({
        ang: rand() * Math.PI * 2,
        vx: (0.35 + rand() * 0.85) * spread,
        vy: (0.55 + rand() * 0.7) * height,
        ph: rand(),
        spd: speed * (0.75 + rand() * 0.55),
      }));
      const dummy = new THREE.Object3D();
      mesh.update = (t, active = true) => {
        mesh.visible = !!active;
        if (!active) return;
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          const u = (((m.ph + t * m.spd) % 1) + 1) % 1;
          const r = m.vx * u;
          const y = Math.max(0, m.vy * u - 1.45 * m.vy * u * u);
          dummy.position.set(Math.cos(m.ang) * r, y, Math.sin(m.ang) * r);
          dummy.scale.setScalar(Math.max(0.01, (1 - u) * 1.15));
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
      return mesh;
    },

    // Expanding & rising 3D dust puff burst at t0, deterministic from t
    dustPuffs(count = 12, { color = '#D6CBB8', radius = 0.24, spread = 1.8, rise = 1.2, dur = 1.1, seed = 29 } = {}) {
      const rand = seededRand(seed);
      const geo = new THREE.SphereGeometry(radius, 10, 8);
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.96, transparent: true, opacity: 0.72, depthWrite: false });
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      const meta = Array.from({ length: count }, () => ({
        ang: rand() * Math.PI * 2,
        dist: (0.35 + rand() * 0.75) * spread,
        h: (0.4 + rand() * 0.75) * rise,
        s0: 0.55 + rand() * 0.7,
        delay: rand() * 0.16,
      }));
      const dummy = new THREE.Object3D();
      mesh.update = (t, t0) => {
        const uAll = (t - t0) / dur;
        mesh.visible = uAll > 0 && uAll < 1.25;
        if (!mesh.visible) return;
        mat.opacity = 0.72 * clamp(1 - Math.max(0, uAll - 0.35) / 0.85);
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          const u = clamp((t - t0 - m.delay) / dur);
          const e = E.outCubic(u);
          dummy.position.set(Math.cos(m.ang) * m.dist * e, m.h * e, Math.sin(m.ang) * m.dist * e);
          const sc = u > 0 ? m.s0 * (0.35 + 1.15 * e) * (1 - 0.35 * u) : 0.001;
          dummy.scale.setScalar(Math.max(0.001, sc));
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
      return mesh;
    },

    // Wavy rising heat vapor / steam particles, deterministic from t
    heatVapor(count = 12, { color = '#FF6A3D', bounds = [1.4, 2.2, 0.8], radius = 0.09, speed = 1.1, seed = 43 } = {}) {
      const rand = seededRand(seed);
      const geo = new THREE.SphereGeometry(radius, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false });
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      const meta = Array.from({ length: count }, () => ({
        x: (rand() - 0.5) * bounds[0],
        z: (rand() - 0.5) * bounds[2],
        ph: rand(),
        spd: speed * (0.7 + rand() * 0.6),
        w: 0.1 + rand() * 0.14,
      }));
      const dummy = new THREE.Object3D();
      mesh.update = (t, active = true) => {
        mesh.visible = !!active;
        if (!active) return;
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          const u = (((m.ph + t * m.spd / bounds[1]) % 1) + 1) % 1;
          const py = u * bounds[1];
          const px = m.x + Math.sin(t * 4.2 + m.ph * 12) * m.w;
          const sc = Math.sin(u * Math.PI) * 1.15;
          dummy.position.set(px, py, m.z);
          dummy.scale.set(sc * 0.8, sc * 1.4, sc * 0.8);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
      return mesh;
    },

    // Gravity-bouncing 3D rubble / debris burst at t0, deterministic from t
    rubbleBurst(count = 14, { color = '#9A968E', size = 0.16, spread = 2.2, height = 1.8, groundY = 0, dur = 1.2, seed = 53 } = {}) {
      const rand = seededRand(seed);
      const geo = new THREE.DodecahedronGeometry(size, 0);
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true });
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      mesh.castShadow = true;
      const meta = Array.from({ length: count }, () => ({
        ang: rand() * Math.PI * 2,
        dist: (0.3 + rand() * 0.8) * spread,
        h: (0.45 + rand() * 0.7) * height,
        s: 0.55 + rand() * 0.85,
        rx: (rand() - 0.5) * 9,
        rz: (rand() - 0.5) * 9,
      }));
      const dummy = new THREE.Object3D();
      mesh.update = (t, t0) => {
        const dt = t - t0;
        mesh.visible = dt >= 0;
        if (!mesh.visible) return;
        const u = clamp(dt / dur);
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          const r = m.dist * E.outCubic(u);
          let y;
          if (u < 0.65) {
            const b = u / 0.65;
            y = groundY + m.h * 4 * b * (1 - b);
          } else {
            const b = (u - 0.65) / 0.35;
            y = groundY + m.h * 0.26 * 4 * b * (1 - b);
          }
          dummy.position.set(Math.cos(m.ang) * r, Math.max(groundY + size * 0.5, y), Math.sin(m.ang) * r);
          dummy.rotation.set(m.rx * u, m.ang, m.rz * u);
          dummy.scale.setScalar(m.s);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
      return mesh;
    },

    // Marching 3D directional arrows along start -> end (load transfer, fluid flow, airflow)
    flowArrows(count = 5, { color = '#2D8CFF', start = [0, 1.5, 0], end = [0, -1.5, 0], scale = 0.22, speed = 0.9 } = {}) {
      const group = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.35 });
      const v0 = new THREE.Vector3(...start), v1 = new THREE.Vector3(...end);
      const dir = new THREE.Vector3().subVectors(v1, v0).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const arrows = [];
      for (let i = 0; i < count; i++) {
        const a = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(scale * 0.22, scale * 0.22, scale * 1.4, 8), mat);
        shaft.position.y = -scale * 0.4;
        const head = new THREE.Mesh(new THREE.ConeGeometry(scale * 0.55, scale * 0.95, 10), mat);
        head.position.y = scale * 0.65;
        a.add(shaft, head);
        a.quaternion.copy(quat);
        group.add(a);
        arrows.push(a);
      }
      group.update = (t, active = true) => {
        group.visible = !!active;
        if (!active) return;
        for (let i = 0; i < count; i++) {
          const u = (((i / count + t * speed) % 1) + 1) % 1;
          arrows[i].position.lerpVectors(v0, v1, u);
          const edgeFade = Math.min(1, u * 5, (1 - u) * 5);
          arrows[i].scale.setScalar(Math.max(0.01, edgeFade));
        }
      };
      return group;
    },

    // Flowing droplets/electrons/load along any 3D CatmullRomCurve3 (bent pipes, rivers, cables)
    flowAlong(count = 16, points = [[0, 0, 0], [2, 0, 0]], {
      color = '#38BDF8', radius = 0.1, speed = 0.5, stretch = 1.6,
      closed = false, tubeRadius = 0, tubeColor = '#94A3B8', tubeOpacity = 0.24,
    } = {}) {
      const group = new THREE.Group();
      const pts = points.map(p => (Array.isArray(p) ? new THREE.Vector3(p[0], p[1], p[2]) : p.clone()));
      const curve = new THREE.CatmullRomCurve3(pts, closed);
      if (tubeRadius > 0) {
        const tubeGeo = new THREE.TubeGeometry(curve, Math.max(24, pts.length * 10), tubeRadius, 12, closed);
        const tubeMat = new THREE.MeshStandardMaterial({
          color: tubeColor, transparent: true, opacity: tubeOpacity, roughness: 0.2, metalness: 0.1, depthWrite: false,
        });
        group.add(new THREE.Mesh(tubeGeo, tubeMat));
      }
      const dropGeo = new THREE.SphereGeometry(radius, 10, 8);
      const dropMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.25 });
      const mesh = new THREE.InstancedMesh(dropGeo, dropMat, count);
      group.add(mesh);

      const pos = new THREE.Vector3(), tan = new THREE.Vector3();
      const upY = new THREE.Vector3(0, 1, 0), quat = new THREE.Quaternion(), dummy = new THREE.Object3D();
      group.update = (t, active = true) => {
        mesh.visible = !!active;
        if (!active) return;
        for (let i = 0; i < count; i++) {
          const u = (((i / count + t * speed) % 1) + 1) % 1;
          curve.getPointAt(u, pos);
          curve.getTangentAt(u, tan).normalize();
          quat.setFromUnitVectors(upY, tan);
          const fade = closed ? 1 : Math.min(1, u * 6, (1 - u) * 6);
          dummy.position.copy(pos);
          dummy.quaternion.copy(quat);
          dummy.scale.set(fade, fade * stretch, fade);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      };
      return group;
    },

    // Crisp 3D diegetic signboard living inside the world ("SUMUR TUA", "TURBIN", "10 x 10 m")
    diegeticSign(text, {
      w = 2.4, h = 0.72, depth = 0.08, bg = '#131A2E', color = '#FFFFFF',
      border = '#F5B83D', fontSize = 62, radius = 20,
    } = {}) {
      const key = `dsign_${text}_${w}_${h}_${bg}_${color}_${border}_${fontSize}_${radius}`;
      const cw = 512, ch = Math.max(128, Math.round(512 * (h / w)));
      const map = makeCanvasTex(key, cw, () => {});
      // Rebuild rectangular canvas with exact aspect ratio so text stays crisp
      const cv = document.createElement('canvas');
      cv.width = cw; cv.height = ch;
      const g = cv.getContext('2d');
      const pad = 8, r = Math.min(radius, ch / 2 - pad);
      g.fillStyle = bg;
      g.beginPath();
      g.roundRect(pad, pad, cw - pad * 2, ch - pad * 2, r);
      g.fill();
      if (border) {
        g.strokeStyle = border;
        g.lineWidth = 10;
        g.stroke();
      }
      const lines = String(text).split('\n');
      let fs = fontSize;
      g.font = `900 ${fs}px Nunito, system-ui, sans-serif`;
      const maxW = Math.max(...lines.map(l => g.measureText(l).width));
      if (maxW > cw * 0.84) fs = Math.floor(fs * (cw * 0.84) / maxW);
      if (lines.length * fs * 1.15 > ch * 0.78) fs = Math.floor((ch * 0.78) / (lines.length * 1.15));
      g.font = `900 ${fs}px Nunito, system-ui, sans-serif`;
      g.fillStyle = color;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const lh = fs * 1.15, y0 = ch / 2 - ((lines.length - 1) * lh) / 2;
      lines.forEach((ln, idx) => g.fillText(ln, cw / 2, y0 + idx * lh));
      map.image = cv;
      map.wrapS = THREE.ClampToEdgeWrapping;
      map.wrapT = THREE.ClampToEdgeWrapping;
      map.needsUpdate = true;

      const group = new THREE.Group();
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, depth),
        new THREE.MeshStandardMaterial({ color: bg, roughness: 0.55 })
      );
      frame.castShadow = true;
      frame.receiveShadow = true;
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ map, roughness: 0.42, transparent: true })
      );
      face.position.z = depth / 2 + 0.004;
      group.add(frame, face);
      return group;
    },

    // Displaced low-poly or smooth terrain plane
    terrain(w = 40, d = 40, segs = 36, heightFn = () => 0, { color = '#C8AC7E', flat = true, roughness = 0.92, map = null } = {}) {
      const geo = new THREE.PlaneGeometry(w, d, segs, segs);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, heightFn(pos.getX(i), pos.getZ(i)));
      }
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color, flatShading: flat, roughness, map });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      return mesh;
    },

    // Load optional local .glb asset (e.g. topics/<id>/assets/model.glb)
    loadGLB(url) {
      return new Promise((resolve, reject) => {
        if (!THREE.GLTFLoader) return reject(new Error('GLTFLoader missing'));
        new THREE.GLTFLoader().load(url, gltf => resolve(gltf.scene), undefined, reject);
      });
    },
  };

  // ---------- Deterministic stage mechanical animators (adapted from bang-motion) ----------
  const anim = {
    // Lift wall/casing/lid up for interior reveal (and optionally close at tClose)
    lift(obj, t, t0, { dy = 3.5, dx = 0, dz = 0, dur = 0.85, tClose = Infinity, ease = 'inOutCubic' } = {}) {
      if (!obj.userData._basePos) obj.userData._basePos = [obj.position.x, obj.position.y, obj.position.z];
      const base = obj.userData._basePos;
      const easeFn = typeof ease === 'function' ? ease : (E[ease] || E.inOutCubic);
      const open = P(t, t0, dur, easeFn);
      const close = tClose < Infinity ? P(t, tClose, dur, easeFn) : 0;
      const k = clamp(open * (1 - close));
      obj.position.set(base[0] + dx * k, base[1] + dy * k, base[2] + dz * k);
    },

    // Continuous spin around local axis (fans, wheels, turbines)
    spin(obj, t, { axis = 'z', speed = 2.0, phase = 0, active = true } = {}) {
      obj.rotation[axis] = phase + (active ? t * speed : 0);
    },

    // Periodic harmonic sway (hanging lamps, leaves, valves)
    sway(obj, t, { axis = 'z', amp = 0.08, freq = 1.6, phase = 0 } = {}) {
      if (!obj.userData._baseRot) obj.userData._baseRot = [obj.rotation.x, obj.rotation.y, obj.rotation.z];
      const idx = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
      obj.rotation[axis] = obj.userData._baseRot[idx] + Math.sin(t * freq + phase) * amp;
    },

    // Deterministic machine indicator / status light pulse
    flicker(mat, t, { min = 0.25, max = 1.0, freq = 3.2, seed = 1, active = true } = {}) {
      const wave = 0.5 + 0.5 * Math.sin(t * freq + seed * 1.7) * Math.cos(t * freq * 0.63 + seed);
      const val = active ? lerp(min, max, wave) : 0;
      if ('emissiveIntensity' in mat && mat.emissive && (mat.emissive.r + mat.emissive.g + mat.emissive.b) > 0) {
        mat.emissiveIntensity = val;
      } else {
        mat.opacity = val;
      }
    },
  };

  // ---------- Post-processing: depth AO, depth-of-field + tilt-shift, grade, vignette ----------
  // No EffectComposer in the offline bundle, so this is a small two-pass pipeline. Deterministic: fixed sample
  // kernels and a screen-fixed noise pattern (no temporal jitter), so a frame depends on t only.
  const POST_DEFAULTS = {
    ao: { strength: 0.9, radius: 0.55, bias: 0.02 },
    dof: { focus: 'look', range: 0.45, maxBlur: 7, tilt: 0.55, band: 0.24 },
    vignette: 0.28,
    grade: { sat: 1.0, contrast: 1.04, warmth: 0.012 },
  };

  const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

  const AO_FRAG = `
    #include <packing>
    #define KS 16
    uniform sampler2D tDepth;
    uniform vec2 resolution;
    uniform float cameraNear, cameraFar, radius, bias;
    uniform mat4 proj, projInv;
    uniform vec3 kernel[KS];
    varying vec2 vUv;
    vec3 viewPos(vec2 uv) {
      float d = texture2D(tDepth, uv).x;
      vec4 v = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
      return v.xyz / v.w;
    }
    void main() {
      float d = texture2D(tDepth, vUv).x;
      if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
      vec2 px = 2.0 / resolution;
      vec3 P = viewPos(vUv);
      vec3 Pr = viewPos(vUv + vec2(px.x, 0.0)), Pl = viewPos(vUv - vec2(px.x, 0.0));
      vec3 Pu = viewPos(vUv + vec2(0.0, px.y)), Pd = viewPos(vUv - vec2(0.0, px.y));
      vec3 dx = abs(Pr.z - P.z) < abs(P.z - Pl.z) ? Pr - P : P - Pl;
      vec3 dy = abs(Pu.z - P.z) < abs(P.z - Pd.z) ? Pu - P : P - Pd;
      vec3 N = normalize(cross(dx, dy));
      float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      float ang = ign * 6.2831853;
      vec3 rv = vec3(cos(ang), sin(ang), 0.0);
      vec3 T = normalize(rv - N * dot(rv, N));
      mat3 TBN = mat3(T, cross(N, T), N);
      float occ = 0.0;
      for (int i = 0; i < KS; i++) {
        vec3 Sp = P + (TBN * kernel[i]) * radius;
        vec4 o = proj * vec4(Sp, 1.0);
        vec2 suv = o.xy / o.w * 0.5 + 0.5;
        float sz = perspectiveDepthToViewZ(texture2D(tDepth, suv).x, cameraNear, cameraFar);
        float range = smoothstep(0.0, 1.0, radius / max(1e-4, abs(P.z - sz)));
        occ += (sz >= Sp.z + bias ? 1.0 : 0.0) * range;
      }
      gl_FragColor = vec4(vec3(1.0 - occ / float(KS)), 1.0);
    }`;

  const COMP_FRAG = `
    #include <packing>
    #define DN 28
    uniform sampler2D tColor, tDepth, tAO;
    uniform vec2 resolution;
    uniform float cameraNear, cameraFar;
    uniform float focus, range, maxBlur, tilt, band;
    uniform float aoStrength, vignette, sat, contrast, warmth;
    varying vec2 vUv;
    float linZ(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, cameraNear, cameraFar); }
    float coc(vec2 uv) {
      float c = clamp(abs(linZ(uv) - focus) / max(1e-3, focus * range), 0.0, 1.0);
      float tl = tilt * smoothstep(band, 0.5, abs(uv.y - 0.5));
      return max(c, tl) * maxBlur;
    }
    void main() {
      float c0 = coc(vUv);
      vec3 acc = texture2D(tColor, vUv).rgb;
      float wsum = 1.0;
      if (c0 > 0.35) {
        for (int i = 0; i < DN; i++) {
          float r = sqrt((float(i) + 0.5) / float(DN));
          float a = float(i) * 2.39996323;
          vec2 u = vUv + vec2(cos(a), sin(a)) * r * c0 / resolution;
          float w = clamp(coc(u) - r * c0 + 1.0, 0.0, 1.0);
          acc += texture2D(tColor, u).rgb * w;
          wsum += w;
        }
      }
      vec3 col = acc / wsum;
      if (aoStrength > 0.0) {
        float z0 = linZ(vUv), ao = 0.0, aw = 0.0;
        vec2 st = 2.0 / resolution;
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
          vec2 u = vUv + vec2(float(x), float(y)) * st;
          float w = exp(-abs(linZ(u) - z0) / (0.02 * z0 + 1e-3));
          ao += texture2D(tAO, u).r * w;
          aw += w;
        }
        ao = ao / max(aw, 1e-4);
        col *= mix(1.0, ao, aoStrength * (1.0 - clamp(c0 / max(maxBlur, 1e-3), 0.0, 1.0) * 0.6));
      }
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 g = gl_FragColor.rgb;
      float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
      g = mix(vec3(l), g, sat);
      g = (g - 0.5) * contrast + 0.5;
      g += vec3(warmth, warmth * 0.35, -warmth);
      float vd = length(vUv - 0.5) / 0.7071;
      g *= 1.0 - vignette * smoothstep(0.5, 1.0, vd);
      gl_FragColor = vec4(clamp(g, 0.0, 1.0), 1.0);
    }`;

  function setupPost(w, h) {
    const rt = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: 4,
      depthTexture: new THREE.DepthTexture(w, h),
    });
    const aoRT = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { type: THREE.UnsignedByteType });
    const rand = seededRand(907);
    const kernel = Array.from({ length: 16 }, (_, i) => {
      const v = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 0.85 + 0.15).normalize();
      const s = i / 16;
      return v.multiplyScalar(rand() * (0.1 + 0.9 * s * s) + 0.08);
    });
    const shared = {
      tDepth: { value: rt.depthTexture },
      resolution: { value: new THREE.Vector2(w, h) },
      cameraNear: { value: 0.1 },
      cameraFar: { value: 400 },
    };
    const aoMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: AO_FRAG, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: Object.assign({}, shared, {
        radius: { value: 0.5 }, bias: { value: 0.02 },
        proj: { value: new THREE.Matrix4() }, projInv: { value: new THREE.Matrix4() },
        kernel: { value: kernel },
      }),
    });
    const compMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: COMP_FRAG, depthTest: false, depthWrite: false,
      uniforms: Object.assign({}, shared, {
        tColor: { value: rt.texture }, tAO: { value: aoRT.texture },
        focus: { value: 10 }, range: { value: 0.45 }, maxBlur: { value: 7 }, tilt: { value: 0.5 }, band: { value: 0.24 },
        aoStrength: { value: 0.9 }, vignette: { value: 0.28 },
        sat: { value: 1.06 }, contrast: { value: 1.05 }, warmth: { value: 0.015 },
      }),
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), aoMat);
    quad.frustumCulled = false;
    const quadScene = new THREE.Scene();
    quadScene.add(quad);
    S.post = { enabled: true, cfg: JSON.parse(JSON.stringify(POST_DEFAULTS)), rt, aoRT, aoMat, compMat, quad, quadScene,
      quadCam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }

  // D3.post(false) turns the pass off (plain render); D3.post({ ao, dof, vignette, grade }) overrides parts.
  // ao: { strength 0-1.5, radius (world units), bias } | false; dof: { focus: 'look' | number, range (fraction of
  // focus distance that stays sharp), maxBlur (px), tilt 0-1 (miniature blur at top/bottom), band } | false.
  function post(opts) {
    if (!S.post) throw new Error('D3.post() must be called inside setup3D(D3, D)');
    if (opts === false) { S.post.enabled = false; return; }
    S.post.enabled = true;
    const c = S.post.cfg;
    if (!opts) return c;
    if (opts.ao === false) c.ao.strength = 0; else if (opts.ao) Object.assign(c.ao, opts.ao);
    if (opts.dof === false) { c.dof.maxBlur = 0; c.dof.tilt = 0; } else if (opts.dof) Object.assign(c.dof, opts.dof);
    if (opts.vignette != null) c.vignette = opts.vignette;
    if (opts.grade === false) c.grade = { sat: 1, contrast: 1, warmth: 0 }; else if (opts.grade) Object.assign(c.grade, opts.grade);
    return c;
  }

  function present() {
    if (!S.active) return;
    const P = S.post;
    if (P && P.enabled) {
      const r = S.renderer, cam = S.camera, c = P.cfg;
      r.setRenderTarget(P.rt);
      r.render(S.scene, cam);
      const au = P.aoMat.uniforms, cu = P.compMat.uniforms;
      au.cameraNear.value = cam.near;
      au.cameraFar.value = cam.far;
      if (c.ao.strength > 0) {
        au.radius.value = c.ao.radius;
        au.bias.value = c.ao.bias;
        au.proj.value.copy(cam.projectionMatrix);
        au.projInv.value.copy(cam.projectionMatrixInverse);
        P.quad.material = P.aoMat;
        r.setRenderTarget(P.aoRT);
        r.render(P.quadScene, P.quadCam);
      }
      cu.focus.value = typeof c.dof.focus === 'number' ? c.dof.focus : S.focusDist;
      cu.range.value = c.dof.range;
      cu.maxBlur.value = c.dof.maxBlur;
      cu.tilt.value = c.dof.tilt;
      cu.band.value = c.dof.band;
      cu.aoStrength.value = c.ao.strength;
      cu.vignette.value = c.vignette;
      cu.sat.value = c.grade.sat;
      cu.contrast.value = c.grade.contrast;
      cu.warmth.value = c.grade.warmth;
      P.quad.material = P.compMat;
      r.setRenderTarget(null);
      r.render(P.quadScene, P.quadCam);
    } else {
      S.renderer.setRenderTarget(null);
      S.renderer.render(S.scene, S.camera);
    }
    // Ensure GPU finishes before Chromium screenshot captures the WebGL buffer
    const gl = S.renderer.getContext();
    if (gl && gl.finish) gl.finish();
  }

  function render(t, shake = { x: 0, y: 0, z: 0 }) {
    if (!S.active) return;
    applyCamera(t, shake);
    if (typeof draw3D === 'function') draw3D(t, api);
    present();
  }

  // One-line Mode A thumbnail helper: positions camera (or uses t), runs draw3D, renders & flushes GPU
  function renderThumb(t, { pos = null, look = null, fov = null } = {}) {
    if (!S.active) return;
    evalStage(t, false);
    if (pos || look || fov != null) {
      const base = camera3DAt(t, true);
      const p = pos || base.pos, l = look || base.look, fv = fov ?? base.fov;
      S.camera.position.set(p[0], p[1], p[2]);
      if (Math.abs(S.camera.fov - fv) > 0.01) {
        S.camera.fov = fv;
        S.camera.updateProjectionMatrix();
      }
      S.camera.lookAt(l[0], l[1], l[2]);
      S.camera.updateMatrixWorld();
      updateRig(t, p, l, base.focus);
    } else {
      applyCamera(t, { x: 0, y: 0, z: 0 }, false);
    }
    if (typeof draw3D === 'function') draw3D(t, api);
    present();
  }

  function qaCams() {
    const cams = S.camKeys.slice(1).map(k => [k.at, k.at + (k.dur ?? 0.9)]);
    const stgs = S.stageTimeline.slice(1).map(s => [s.at, s.at + (s.transition === 'slide' ? (s.inDur ?? 0.42) : 0.2)]);
    return cams.concat(stgs);
  }

  function qaCamLoop(total) {
    let dist = 0;
    if (S.camKeys.length) {
      const c0 = camera3DAt(0, true);
      const c1 = camera3DAt(total, true);
      const dp = Math.hypot(c1.pos[0] - c0.pos[0], c1.pos[1] - c0.pos[1], c1.pos[2] - c0.pos[2]);
      const dl = Math.hypot(c1.look[0] - c0.look[0], c1.look[1] - c0.look[1], c1.look[2] - c0.look[2]);
      dist += dp + dl;
    }
    if (S.stageTimeline.length > 1) {
      const s0 = evalStage(0, false).stage;
      const s1 = evalStage(total, false).stage;
      if (s0 !== s1) dist += 10;
    }
    return +dist.toFixed(3);
  }

  const api = {
    get active() { return S.active; },
    get scene() { return S.scene; },
    get camera() { return S.camera; },
    get renderer() { return S.renderer; },
    stageBlur: () => S.stageBlur,
    init,
    stage,
    setStages,
    evalStage,
    setCamera3D,
    camera3DAt,
    applyCamera,
    project,
    studioLights,
    tex,
    make,
    mat,
    anim,
    post,
    present,
    render,
    renderThumb,
    qaCams,
    qaCamLoop,
    seededRand,
  };
  return api;
})();
