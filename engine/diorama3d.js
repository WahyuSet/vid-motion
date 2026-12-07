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
    active: false,
    canvas: null,
    w: 1080,
    h: 1920,
    _v3: null,
    _tmpObj: null,
    _texCache: new Map(),
  };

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

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 400);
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
    S._tmpObj = new THREE.Object3D();
    S.active = true;
    return S;
  }

  // ---------- 3D camera keyframes ----------
  // keys: [{ pos: [x,y,z], look: [x,y,z], fov: 38 }, { at, dur, pos, look, fov?, ease? }, ...]
  function setCamera3D(keys) {
    S.camKeys = keys || [];
  }

  function camera3DAt(t) {
    if (!S.camKeys.length) {
      return { pos: [12, 10, 14], look: [0, 0, 0], fov: 38, drift: 0.04 };
    }
    const k0 = S.camKeys[0];
    let pos = [...k0.pos];
    let look = [...(k0.look || [0, 0, 0])];
    let fov = k0.fov ?? 38;
    let drift = k0.drift ?? 0.04;

    for (let i = 1; i < S.camKeys.length; i++) {
      const k = S.camKeys[i];
      if (t <= k.at) break;
      const easeFn = typeof k.ease === 'function' ? k.ease : (E[k.ease] || E.inOutCubic);
      const p = easeFn(clamp((t - k.at) / (k.dur || 0.9)));
      if (k.pos) pos = [lerp(pos[0], k.pos[0], p), lerp(pos[1], k.pos[1], p), lerp(pos[2], k.pos[2], p)];
      if (k.look) look = [lerp(look[0], k.look[0], p), lerp(look[1], k.look[1], p), lerp(look[2], k.look[2], p)];
      if (k.fov != null) fov = lerp(fov, k.fov, p);
      if (k.drift != null) drift = lerp(drift, k.drift, p);
    }

    // Gentle living breathing drift so static shots still feel cinematic
    if (drift > 0) {
      pos[0] += Math.sin(t * 0.65) * drift;
      pos[1] += Math.cos(t * 0.85) * drift * 0.7;
    }
    return { pos, look, fov, drift };
  }

  function applyCamera(t, shake = { x: 0, y: 0, z: 0 }) {
    const c = camera3DAt(t);
    S.camera.position.set(c.pos[0] + shake.x, c.pos[1] + shake.y, c.pos[2] + shake.z);
    if (Math.abs(S.camera.fov - c.fov) > 0.01) {
      S.camera.fov = c.fov;
      S.camera.updateProjectionMatrix();
    }
    S.camera.lookAt(c.look[0], c.look[1], c.look[2]);
    S.camera.updateMatrixWorld();
    return c;
  }

  // Project a 3D world coordinate to 1080x1920 SVG screen space
  function project(x, y, z) {
    if (!S.active) return { x: 540, y: 960, visible: false };
    S._v3.set(x, y, z).project(S.camera);
    return {
      x: (S._v3.x * 0.5 + 0.5) * S.w,
      y: (-S._v3.y * 0.5 + 0.5) * S.h,
      z: S._v3.z,
      visible: S._v3.z >= -1 && S._v3.z <= 1,
    };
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
    const cfg = Object.assign({}, presets[preset] || presets.day, opts);
    S.scene.background = new THREE.Color(cfg.bg);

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
    key.shadow.camera.far = 90;
    key.shadow.camera.left = -span;
    key.shadow.camera.right = span;
    key.shadow.camera.top = span;
    key.shadow.camera.bottom = -span;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    group.add(key);

    const rim = new THREE.DirectionalLight(cfg.rimCol, cfg.rimInt);
    rim.position.set(-cfg.keyPos[0] * 0.8, cfg.keyPos[1] * 0.5, -cfg.keyPos[2] * 0.7);
    group.add(rim);

    S.scene.add(group);
    return { group, hemi, key, rim, cfg };
  }

  // ---------- Procedural canvas textures (100% offline & deterministic) ----------
  function makeCanvasTex(key, size, drawFn, { repeat = [1, 1], srgb = true } = {}) {
    if (S._texCache.has(key)) return S._texCache.get(key);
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
    return tex;
  }

  const tex = {
    // Weathered sand / alluvium ("Batu lapuk")
    soil({ base = '#CFA972', dark = '#A67C46', light = '#E4CA9E', seed = 11, repeat = [2, 2] } = {}) {
      const key = `soil_${base}_${dark}_${seed}_${repeat}`;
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
      }, { repeat });
    },

    // Fractured gray bedrock with organic cracks (returns { map, bumpMap })
    bedrock({ base = '#747B7E', crack = '#383E41', seed = 23, repeat = [2, 2], blueGlow = false } = {}) {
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
      }, { repeat });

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
      }, { repeat, srgb: false });

      return { map, bumpMap };
    },

    // Crisp brick masonry (well casing, masonry wall)
    brick({ base = '#A7724A', mortar = '#59412C', cols = 8, rows = 14, seed = 31, repeat = [2, 2] } = {}) {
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
      }, { repeat });
    },

    // Shimmering water caustics
    water({ base = '#2C90D6', light = '#7ED5FF', seed = 41, repeat = [2, 2] } = {}) {
      const key = `water_${base}_${light}_${seed}_${repeat}`;
      return makeCanvasTex(key, 512, (g, n) => {
        const rand = seededRand(seed);
        g.fillStyle = base;
        g.fillRect(0, 0, n, n);
        for (let i = 0; i < 45; i++) {
          const x = rand() * n, y = rand() * n, rx = 26 + rand() * 70, ry = 10 + rand() * 24;
          const gr = g.createRadialGradient(x, y, 0, x, y, rx);
          gr.addColorStop(0, 'rgba(165,232,255,0.38)');
          gr.addColorStop(1, 'rgba(44,144,214,0)');
          g.save();
          g.translate(x, y);
          g.scale(1, ry / rx);
          g.fillStyle = gr;
          g.beginPath();
          g.arc(0, 0, rx, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      }, { repeat });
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

  // ---------- Reusable 3D Diorama Builders ----------
  const make = {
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

    // Rising water bubbles or drifting dust particles, deterministic from t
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
          const py = ((m.y0 + t * m.spd / bounds[1]) % 1) * bounds[1] - bounds[1] / 2;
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

  function render(t, shake = { x: 0, y: 0, z: 0 }) {
    if (!S.active) return;
    applyCamera(t, shake);
    if (typeof draw3D === 'function') draw3D(t, api);
    S.renderer.render(S.scene, S.camera);
    // Ensure GPU finishes before Chromium screenshot captures the WebGL buffer
    const gl = S.renderer.getContext();
    if (gl && gl.finish) gl.finish();
  }

  function qaCams() {
    return S.camKeys.slice(1).map(k => [k.at, k.at + (k.dur || 0.9)]);
  }

  const api = {
    get active() { return S.active; },
    get scene() { return S.scene; },
    get camera() { return S.camera; },
    get renderer() { return S.renderer; },
    init,
    setCamera3D,
    camera3DAt,
    applyCamera,
    project,
    studioLights,
    tex,
    make,
    render,
    qaCams,
    seededRand,
  };
  return api;
})();
