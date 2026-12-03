// Сабындыкөл әлемі: жер бедері, аспан, су, өсімдіктер
(function () {
  const T = THREE;
  T.ColorManagement.legacyMode = false;
  const SK = window.SK = { anim: [], colliders: [], decks: [], clickables: [], markers: {} };

  // ---------- шу функциялары ----------
  function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
  function vnoise(x, z) {
    const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, z, o) { let s = 0, a = .5, f = 1; for (let i = 0; i < (o || 4); i++) { s += a * vnoise(x * f, z * f); a *= .5; f *= 2.03; } return s; }
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return a === undefined ? r : a + (b - a) * r; };
  Object.assign(SK, { hash, vnoise, fbm, ss, mix, rnd });

  // ---------- көл пішіні ----------
  const LAKE = SK.LAKE = { x: -40, z: -8, rx: 58, rz: 44, x2: -40, z2: -56, rx2: 25, rz2: 32 };
  function lakeD(x, z) {
    const dx = x - LAKE.x, dz = z - LAKE.z, a = Math.atan2(dz, dx);
    const w = 1 + 0.07 * Math.sin(a * 3 + 1.2) + 0.04 * Math.sin(a * 7);
    const d1 = Math.hypot(dx / LAKE.rx, dz / LAKE.rz) / w;
    const d2 = Math.hypot((x - LAKE.x2) / LAKE.rx2, (z - LAKE.z2) / LAKE.rz2);
    return Math.min(d1, d2);
  }
  SK.lakeD = lakeD;
  const ISLE = SK.ISLE = { x: -52, z: -2 };

  function mountainMask(x, z) {
    const west = ss(-94, -142, x) * ss(46, 14, z);
    const gap = 1 - 0.9 * Math.exp(-Math.pow((x + 40) / 19, 2));
    const north = ss(-60, -108, z) * ss(36, 6, x) * gap;
    return Math.max(west, north);
  }
  function height(x, z) {
    let plain = 0.9 + (fbm(x * .03, z * .03, 3) - .5) * 1.8;
    const rf = ss(16, 30, x) * ss(152, 140, x) * ss(-80, -68, z) * ss(100, 88, z);
    plain = mix(plain, 1.0, rf);
    const M = mountainMask(x, z);
    const mh = M * (14 + 30 * fbm(x * .034 + 7, z * .034 + 3, 4)) + M * 3 * Math.abs(Math.sin(x * .31 + z * .13));
    const r = Math.hypot(x - 10, z);
    const outer = ss(170, 240, r) * (5 + 18 * fbm(x * .018 + 3, z * .018 + 9, 3));
    let h = plain + mh + outer;
    const d = lakeD(x, z);
    if (d < 1.14) {
      const bottom = -0.25 - 3.5 * (1 - ss(0, 0.95, d));
      h = mix(bottom, h, ss(0.84, 1.14, d));
    }
    const ri = Math.hypot(x - ISLE.x, z - ISLE.z);
    if (ri < 16) h += 4.3 * Math.exp(-Math.pow(ri / 5.2, 2));
    return h;
  }
  SK.terrainH = height;
  SK.groundH = function (x, z) {
    let h = height(x, z);
    for (const d of SK.decks) if (x > d.x1 && x < d.x2 && z > d.z1 && z < d.z2) h = Math.max(h, d.y);
    return h;
  };
  SK.inResort = (x, z) => x > 22 && x < 148 && z > -74 && z < 94;

  const C = (hex) => new T.Color(hex);
  SK.C = C;

  // ---------- материалдар мен геометрия көмекшілері ----------
  const mats = {};
  SK.M = function (hex, o) {
    o = o || {};
    const k = hex + '|' + (o.r ?? .75) + '|' + (o.m ?? 0) + '|' + (o.e ?? '') + '|' + (o.o ?? 1) + (o.smooth ? 's' : '') + (o.side ? 'd' : '');
    if (mats[k]) return mats[k];
    const m = new T.MeshStandardMaterial({ color: hex, roughness: o.r ?? .75, metalness: o.m ?? 0, flatShading: !o.smooth });
    if (o.e) { m.emissive = C(o.e); m.emissiveIntensity = o.ei ?? 1; }
    if (o.o !== undefined && o.o < 1) { m.transparent = true; m.opacity = o.o; }
    if (o.side) m.side = T.DoubleSide;
    return mats[k] = m;
  };
  SK.mesh = function (geo, mat, x, y, z, parent) {
    const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m;
  };
  SK.box = (w, h, d, mat, x, y, z, p) => SK.mesh(new T.BoxGeometry(w, h, d), mat, x, y, z, p);
  SK.cyl = (rt, rb, h, mat, x, y, z, p, seg) => SK.mesh(new T.CylinderGeometry(rt, rb, h, seg || 12), mat, x, y, z, p);
  SK.sph = (r, mat, x, y, z, p, ws, hs) => SK.mesh(new T.SphereGeometry(r, ws || 12, hs || 9), mat, x, y, z, p);
  SK.cone = (r, h, mat, x, y, z, p, seg) => SK.mesh(new T.ConeGeometry(r, h, seg || 8), mat, x, y, z, p);

  SK.canvasTex = function (w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  };

  // Топтағы бір түсті торларды бір торға біріктіру (өнімділік үшін)
  const bakeMat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .78, metalness: 0 });
  const bakeMatSmooth = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: 0 });
  const glowMat = new T.MeshBasicMaterial({ vertexColors: true });
  SK.bake = function (group, smooth) {
    group.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(group.matrixWorld).invert();
    const pos = [], nor = [], col = [], rm = [], mm = new T.Matrix4(), gp = [], gc = [];
    (function walk(o) {
      if (o !== group && o.userData.keep) return;
      if (o.isMesh && !o.isInstancedMesh && !o.material.map && !o.material.transparent && !o.material.isShaderMaterial && !o.userData.click && o.material.metalness < .3 && !o.material.emissiveIntensity2) {
        if (o.material.emissive && o.material.emissive.getHex() !== 0) { // жарқырайтын бөліктер бөлек бір торға жиналады
          const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); mm.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(mm);
          const p = g.attributes.position.array, c = o.material.emissive; for (let i = 0; i < p.length; i++) gp.push(p[i]); for (let i = 0; i < p.length / 3; i++) gc.push(c.r, c.g, c.b); rm.push(o); g.dispose();
        }
        else {
          const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
          mm.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(mm);
          if (!g.attributes.normal || smooth === false) g.computeVertexNormals();
          const p = g.attributes.position.array, n = g.attributes.normal.array, c = o.material.color;
          for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
          for (let i = 0; i < p.length / 3; i++) col.push(c.r, c.g, c.b);
          rm.push(o); g.dispose();
        }
      }
      for (const ch of o.children.slice()) walk(ch);
    })(group);
    rm.forEach(o => { if (o.children.length) { o.geometry = new T.BufferGeometry(); o.visible = true; o.material = bakeMat; o.isMesh = false; } else o.parent.remove(o); });
    if (gp.length) { const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); gg.setAttribute('color', new T.Float32BufferAttribute(gc, 3)); group.add(new T.Mesh(gg, glowMat)); }
    if (!pos.length) return group;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const m = new T.Mesh(g, smooth ? bakeMatSmooth : bakeMat); m.castShadow = true; m.receiveShadow = true;
    group.add(m); group.userData.baked = m;
    return group;
  };

  // ---------- әлемді құру ----------
  SK.buildWorld = function (scene) {
    // --- жер бедері ---
    const SIZE = 560, SEG = 280;
    const geo = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG); geo.rotateX(-Math.PI / 2);
    const P = geo.attributes.position, cols = new Float32Array(P.count * 3), c = new T.Color();
    for (let i = 0; i < P.count; i++) P.setY(i, height(P.getX(i), P.getZ(i)));
    geo.computeVertexNormals();
    const N = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ny = N.getY(i), d = lakeD(x, z);
      const n1 = fbm(x * .06, z * .06, 3), n2 = hash(x * 1.3, z * 1.7), M = mountainMask(x, z);
      let r, g, b;
      if (y < -0.12) { const t = ss(-0.1, -3.4, y); r = mix(.80, .10, t); g = mix(.76, .30, t); b = mix(.58, .42, t); }
      else if (d < 1.2 && y < 0.75) { const t = ss(0.75, 0.05, y); r = mix(.74, .96, t); g = mix(.72, .95, t); b = mix(.50, .90, t); }
      else {
        // жасыл шалғын ↔ сарғыш дала
        const dry = ss(.42, .62, n1) * ss(1.25, 2.0, d);
        r = mix(.30, .66, dry); g = mix(.60, .64, dry); b = mix(.22, .30, dry);
        if (SK.inResort(x, z)) { r = .16 + n2 * .04; g = .56 + n2 * .06; b = .24; }
        r += (n2 - .5) * .05; g += (n2 - .5) * .07;
        // тау жынысы: күмістей сұр, қына дақтары бар
        const rock = Math.max(ss(.86, .70, ny), ss(.12, .5, M));
        if (rock > 0) {
          let rr = .50 + n2 * .22, rg = .52 + n2 * .22, rb = .56 + n2 * .22;
          const lich = hash(x * .37, z * .41);
          if (lich > .86) { rr = .78; rg = .66; rb = .22; } else if (lich < .12) { rr = .22; rg = .42; rb = .30; } else if (lich > .78) { rr = .30; rg = .34; rb = .40; }
          r = mix(r, rr, rock); g = mix(g, rg, rock); b = mix(b, rb, rock);
        }
      }
      c.setRGB(r, g, b, T.SRGBColorSpace); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new T.BufferAttribute(cols, 3));
    const terrain = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .92 }));
    terrain.receiveShadow = true; scene.add(terrain); SK.terrain = terrain;

    // --- аспан ---
    const sky = new T.Mesh(new T.SphereGeometry(900, 32, 16), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: C(0x2f7fd8) }, mid: { value: C(0x8cc8f2) }, bot: { value: C(0xe3f3fb) }, under: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vP; uniform vec3 top, mid, bot; uniform float under; void main(){ float h = normalize(vP).y; vec3 c = mix(bot, mid, smoothstep(-0.02, 0.22, h)); c = mix(c, top, smoothstep(0.2, 0.85, h)); c = mix(c, vec3(0.02,0.22,0.3), under); gl_FragColor = vec4(c, 1.0);\n#include <encodings_fragment>\n}'
    }));
    scene.add(sky); SK.sky = sky;
    // күн
    const sunTex = SK.canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(.18, 'rgba(255,244,200,1)'); gr.addColorStop(.3, 'rgba(255,230,150,.45)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
    const sun = new T.Sprite(new T.SpriteMaterial({ map: sunTex, fog: false, depthWrite: false, transparent: true }));
    sun.scale.set(170, 170, 1); sun.position.set(260, 330, -300); scene.add(sun); SK.sunSprite = sun;
    // бұлттар
    const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, emissive: 0xbfd6e8, emissiveIntensity: .35, fog: false });
    SK.clouds = [];
    for (let i = 0; i < 16; i++) {
      const g = new T.Group(), n = 4 + Math.floor(rnd(0, 4));
      for (let j = 0; j < n; j++) { const s = new T.Mesh(new T.IcosahedronGeometry(rnd(9, 18), 1), cloudMat); s.position.set((j - n / 2) * rnd(9, 13), rnd(-3, 4), rnd(-7, 7)); s.scale.y = .62; g.add(s); }
      g.position.set(rnd(-420, 420), rnd(110, 170), rnd(-420, 420)); g.userData.v = rnd(1.2, 3); scene.add(g); SK.clouds.push(g);
    }
    SK.anim.push((t, dt) => { for (const cl of SK.clouds) { cl.position.x += cl.userData.v * dt; if (cl.position.x > 440) cl.position.x = -440; } });

    // --- көл суы ---
    const wgeo = new T.PlaneGeometry(150, 150, 90, 90); wgeo.rotateX(-Math.PI / 2);
    const wmat = new T.ShaderMaterial({
      transparent: true, side: T.DoubleSide, depthWrite: false,
      uniforms: { t: { value: 0 }, cam: { value: new T.Vector3() }, L: { value: new T.Vector4(LAKE.x, LAKE.z, LAKE.rx, LAKE.rz) }, L2: { value: new T.Vector4(LAKE.x2, LAKE.z2, LAKE.rx2, LAKE.rz2) }, shallow: { value: C(0x4fd0d4) }, deep: { value: C(0x0b4fa8) }, skyc: { value: C(0x9fd2ff) } },
      vertexShader: `uniform float t; varying vec3 vW; varying vec3 vN;
        void main(){ vec3 p = position; vec4 w = modelMatrix * vec4(p,1.0);
          float a = w.x*0.32 + t*1.1, b = w.z*0.41 - t*0.9, c2 = (w.x+w.z)*0.18 + t*0.6;
          w.y += sin(a)*0.045 + sin(b)*0.04 + sin(c2)*0.05;
          vN = normalize(vec3(-cos(a)*0.045*0.32 - cos(c2)*0.05*0.18, 1.0, -cos(b)*0.04*0.41 - cos(c2)*0.05*0.18));
          vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float t; uniform vec3 cam; uniform vec4 L, L2; uniform vec3 shallow, deep, skyc; varying vec3 vW; varying vec3 vN;
        float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x), mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x), f.y); }
        void main(){
          vec2 q = vW.xz - L.xy; float ang = atan(q.y, q.x);
          float wv = 1.0 + 0.07*sin(ang*3.0+1.2) + 0.04*sin(ang*7.0);
          float d1 = length(q / L.zw) / wv; float d2 = length((vW.xz - L2.xy) / L2.zw); float d = min(d1, d2);
          vec3 col = mix(deep, shallow, smoothstep(0.35, 0.98, d));
          vec3 V = normalize(cam - vW); float below = step(cam.y, 0.0);
          float fr = pow(1.0 - abs(dot(normalize(vN), V)), 3.0);
          col = mix(col, skyc, fr * 0.42 * (1.0 - below)); float graze = smoothstep(0.04, 0.32, abs(V.y));
          // күн жарқылы мен ақ толқын жолақтары
          float streak = smoothstep(0.90, 1.0, sin(vW.z*0.9 + sin(vW.x*0.13 + t*0.5)*2.2 + t*0.25)) * smoothstep(0.45, 0.75, ns(vW.xz*vec2(0.08,0.6) + vec2(t*0.25, 0.0)));
          float spark = smoothstep(0.82, 1.0, ns(vW.xz*1.6 + vec2(t*0.9, -t*0.7))) * smoothstep(0.5, 0.9, ns(vW.xz*0.35 - t*0.2));
          col += vec3(1.0) * (streak*0.5*graze + spark*0.3*(0.35+0.65*graze)) * (1.0 - below);
          float foam = smoothstep(0.90, 0.99, d + 0.03*sin(ang*40.0 + t*1.5) + 0.02*ns(vW.xz*0.8+t*0.3));
          col = mix(col, vec3(1.0), foam*0.75);
          float alpha = mix(0.80, 0.55, smoothstep(0.75, 1.0, d));
          alpha = mix(alpha, 0.55, below);
          if (d > 1.06) discard;
          gl_FragColor = vec4(col, alpha);
          #include <encodings_fragment>
        }`
    });
    const water = new T.Mesh(wgeo, wmat); water.position.set(-40, 0, -22); water.renderOrder = 2; scene.add(water); SK.water = water;
    SK.anim.push((t) => { wmat.uniforms.t.value = t; });

    buildVegetation(scene);
    buildRocks(scene);
  };

  // шағын су айдындары (бассейн, тоған)
  SK.poolWater = function (shape, y) {
    const m = new T.Mesh(new T.ShapeGeometry(shape, 40), new T.ShaderMaterial({
      transparent: true, uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform float t; varying vec3 vW;
        float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x), mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x), f.y); }
        void main(){ float n = ns(vW.xz*1.4 + vec2(t*0.5, t*0.3)); float n2 = ns(vW.xz*3.0 - vec2(t*0.4, t*0.6));
          vec3 col = mix(vec3(0.006,0.035,0.30), vec3(0.02,0.16,0.55), n); col += vec3(1.0)*smoothstep(0.80,0.96,n*0.6+n2*0.5)*0.35;
          gl_FragColor = vec4(col, 0.88);
#include <encodings_fragment>
}`
    }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.userData.keep = true;
    SK.anim.push((t) => { m.material.uniforms.t.value = t; });
    return m;
  };

  // ---------- өсімдіктер ----------
  SK.fir = function (x, z, s) {
    const g = new T.Group(), dark = SK.M(0x176b3c), mid = SK.M(0x2a8a48), tip = SK.M(0x9bdc5a);
    SK.cyl(.16 * s, .24 * s, 1.2 * s, SK.M(0x6b4a2b), 0, .6 * s, 0, g, 6);
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const r = (1.75 - i * .3) * s, h = 1.5 * s, y = (1.5 + i * .9) * s;
      const cn = SK.cone(r, h, i % 2 ? mid : dark, 0, y, 0, g, 7); cn.rotation.y = i * .5;
      const cp = SK.cone(r * .62, h * .55, tip, 0, y + h * .3, 0, g, 7); cp.rotation.y = i * .5 + .4;
    }
    g.position.set(x, SK.groundH(x, z) - .05, z); g.rotation.y = rnd(0, 6);
    SK.bake(g); return g;
  };
  SK.leafTree = function (x, z, s) {
    const g = new T.Group();
    SK.cyl(.14 * s, .26 * s, 2.6 * s, SK.M(0x8a6a48), 0, 1.3 * s, 0, g, 6);
    const cols = [0x4fae4a, 0x6cc24f, 0x3d9a48];
    for (let i = 0; i < 5; i++) { const b = SK.mesh(new T.IcosahedronGeometry(rnd(.9, 1.4) * s, 1), SK.M(cols[i % 3]), rnd(-.8, .8) * s, (3 + rnd(0, 1.4)) * s, rnd(-.8, .8) * s, g); b.scale.y = .85; }
    g.position.set(x, SK.groundH(x, z) - .05, z); SK.bake(g); return g;
  };

  function buildVegetation(scene) {
    const trees = [];
    // шипажайдың батыс шеті бойындағы шыршалар (макеттегідей)
    const firPos = [[30, -60], [33, -46], [31, -30], [36, -22], [30, -14], [34, 2], [31, 12], [36, 30], [32, 42], [37, 56], [31, 68], [60, -66], [90, -66], [118, -64], [138, -40], [140, 30], [138, 70], [64, 32], [38, 6], [60, -24], [66, -22], [96, 26], [62, 60], [56, 70], [94, 74], [134, -62], [112, -30], [44, -24]];
    for (const [x, z] of firPos) { const f = SK.fir(x + rnd(-1, 1), z + rnd(-1, 1), rnd(1.0, 1.5)); scene.add(f); trees.push(f); SK.colliders.push({ x: f.position.x, z: f.position.z, r: .7 }); }
    const leafPos = [[142, -10], [142, 6], [142, 52], [70, 70], [112, 84], [46, 84], [24, 30], [22, -40], [-6, 52], [-18, 62], [-64, 52], [-80, 60], [18, 84], [-10, 96], [-70, 92], [-112, 62], [-120, 86], [-50, 112]];
    for (const [x, z] of leafPos) { const f = SK.leafTree(x, z, rnd(1.1, 1.7)); scene.add(f); trees.push(f); SK.colliders.push({ x, z, r: .6 }); }
    // тау бөктеріндегі шыршалар
    for (let i = 0; i < 26; i++) {
      const x = rnd(-150, 30), z = rnd(-120, 40); const M = mountainMask(x, z);
      if (M < .08 || M > .5 || lakeD(x, z) < 1.2) continue;
      const f = SK.fir(x, z, rnd(1.2, 2.0)); scene.add(f); trees.push(f);
    }
    SK.anim.push((t) => { for (let i = 0; i < trees.length; i++) { const tr = trees[i]; tr.rotation.z = Math.sin(t * 1.1 + i * 1.7) * .018; tr.rotation.x = Math.cos(t * .9 + i) * .014; } });

    // қамыс пен құрақ (жағалау мен арал)
    const reedGeo = new T.ConeGeometry(.07, 1, 4); reedGeo.translate(0, .5, 0);
    const reedMat = new T.MeshStandardMaterial({ color: 0x7fb04a, roughness: .9, flatShading: true });
    reedMat.onBeforeCompile = (sh) => {
      sh.uniforms.t = SK.windU;
      sh.vertexShader = 'uniform float t;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3][0]*0.35 + instanceMatrix[3][2]*0.27;
          transformed.x += position.y*position.y*sin(t*1.6 + ph)*0.16; transformed.z += position.y*position.y*cos(t*1.3 + ph)*0.10;
        #endif`);
    };
    SK.windU = { value: 0 }; SK.anim.push((t) => { SK.windU.value = t; });
    const reedList = [];
    for (let i = 0; i < 5200 && reedList.length < 2600; i++) {
      const a = rnd(0, 6.283), rr = rnd(.90, 1.04);
      let x = LAKE.x + Math.cos(a) * LAKE.rx * rr, z = LAKE.z + Math.sin(a) * LAKE.rz * rr;
      if (i % 5 === 0) { const a2 = rnd(0, 6.283), r2 = rnd(0, 6.5); x = ISLE.x + Math.cos(a2) * r2; z = ISLE.z + Math.sin(a2) * r2; }
      // топ-топ болып өседі; айлақ пен шығыс жағажай ашық қалады
      if (i % 5 !== 0 && (vnoise(x * .07 + 5, z * .07) < .52 || (x > 2 && z > -30 && z < 18))) continue;
      const h = height(x, z); if (h < -.9 || h > 1.3) continue;
      reedList.push([x, Math.max(h, -.6), z, rnd(1.6, 3.2)]);
    }
    const reeds = new T.InstancedMesh(reedGeo, reedMat, reedList.length), dm = new T.Object3D(), cc = new T.Color();
    reedList.forEach((p, i) => { dm.position.set(p[0], p[1] - .1, p[2]); dm.rotation.set(rnd(-.12, .12), rnd(0, 6), rnd(-.12, .12)); const s = p[3]; dm.scale.set(rnd(1, 1.8), s, rnd(1, 1.8)); dm.updateMatrix(); reeds.setMatrixAt(i, dm.matrix); cc.setHSL(rnd(.2, .29), rnd(.45, .65), rnd(.34, .5)); reeds.setColorAt(i, cc); });
    reeds.castShadow = true; scene.add(reeds);
    // қамыс шашақтары
    const tuftGeo = new T.CylinderGeometry(.04, .05, .34, 6), tuft = new T.InstancedMesh(tuftGeo, new T.MeshStandardMaterial({ color: 0x8a5a2c, roughness: 1 }), Math.floor(reedList.length / 6));
    for (let i = 0; i < tuft.count; i++) { const p = reedList[i * 6]; dm.position.set(p[0], p[1] - .1 + p[3] * .9, p[2]); dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); tuft.setMatrixAt(i, dm.matrix); }
    scene.add(tuft);

    // су асты өсімдіктері
    const weed = new T.InstancedMesh(reedGeo, reedMat, 1500); let wi = 0;
    for (let i = 0; i < 9000 && wi < 1500; i++) {
      const x = rnd(-100, 20), z = rnd(-90, 38), h = height(x, z); if (lakeD(x, z) > .92 || h > -1.1) continue;
      if (vnoise(x * .11 + 9, z * .11) < .5 || Math.hypot(x + 9, z - 2) < 7) continue;
      const s = Math.min(rnd(.5, 1.7), -h - .35); dm.position.set(x, h - .05, z); dm.rotation.set(rnd(-.2, .2), rnd(0, 6), rnd(-.2, .2)); dm.scale.set(rnd(1, 1.8), s, rnd(1, 1.8)); dm.updateMatrix(); weed.setMatrixAt(wi, dm.matrix);
      cc.setHSL(rnd(.25, .42), rnd(.5, .75), rnd(.22, .4)); weed.setColorAt(wi, cc); wi++;
    }
    weed.count = wi; scene.add(weed);
    // шөп шоқтары
    const grassGeo = new T.ConeGeometry(.13, .42, 3); grassGeo.translate(0, .21, 0);
    const grass = new T.InstancedMesh(grassGeo, reedMat, 5200); let gi = 0;
    for (let i = 0; i < 30000 && gi < 5200; i++) {
      const x = rnd(-170, 160), z = rnd(-110, 150); if (lakeD(x, z) < 1.1 || SK.inResort(x, z)) continue;
      const M = mountainMask(x, z); if (M > .25) continue;
      const h = height(x, z); dm.position.set(x, h - .05, z); dm.rotation.set(0, rnd(0, 6), 0); const s = rnd(.7, 1.3); dm.scale.set(s, s * rnd(.8, 1.4), s); dm.updateMatrix(); grass.setMatrixAt(gi, dm.matrix);
      const dry = fbm(x * .06, z * .06, 3) > .5; cc.setHSL(dry ? rnd(.14, .19) : rnd(.26, .31), rnd(.45, .6), dry ? rnd(.42, .52) : rnd(.34, .44)); grass.setColorAt(gi, cc); gi++;
    }
    grass.count = gi; scene.add(grass);

    // дала гүлдері мен жусан бұталары
    const fl = new T.InstancedMesh(new T.IcosahedronGeometry(.16, 0), new T.MeshStandardMaterial({ roughness: .6, flatShading: true }), 900); let fi = 0;
    const fcols = [0xffd23f, 0xff5d73, 0xffffff, 0xc77dff, 0xff9f1c];
    for (let i = 0; i < 6000 && fi < 900; i++) {
      const x = rnd(-160, 150), z = rnd(-100, 140); if (lakeD(x, z) < 1.12 || SK.inResort(x, z) || mountainMask(x, z) > .15) continue;
      if (vnoise(x * .09, z * .09 + 20) < .55) continue;
      dm.position.set(x, height(x, z) + rnd(.25, .5), z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(rnd(.7, 1.3)); dm.updateMatrix(); fl.setMatrixAt(fi, dm.matrix); fl.setColorAt(fi, cc.set(fcols[i % 5])); fi++;
    }
    fl.count = fi; scene.add(fl);
    const bush = new T.InstancedMesh(new T.IcosahedronGeometry(.7, 1), new T.MeshStandardMaterial({ roughness: 1, flatShading: true }), 260); let bi = 0;
    for (let i = 0; i < 3000 && bi < 260; i++) {
      const x = rnd(-170, 160), z = rnd(-115, 150); if (lakeD(x, z) < 1.15 || SK.inResort(x, z) || mountainMask(x, z) > .4) continue;
      dm.position.set(x, height(x, z) + .2, z); dm.rotation.set(0, rnd(0, 6), 0); const s = rnd(.6, 1.5); dm.scale.set(s, s * .7, s); dm.updateMatrix(); bush.setMatrixAt(bi, dm.matrix);
      cc.setHSL(rnd(.2, .36), rnd(.3, .55), rnd(.3, .5)); bush.setColorAt(bi, cc); bi++;
    }
    bush.count = bi; bush.castShadow = true; scene.add(bush);
  }

  // ---------- таудағы тастар ----------
  function buildRocks(scene) {
    const g = new T.IcosahedronGeometry(1, 0), dm = new T.Object3D(), cc = new T.Color();
    const rocks = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: .5, metalness: .25, flatShading: true }), 900); let n = 0;
    for (let i = 0; i < 9000 && n < 520; i++) {
      const x = rnd(-200, 60), z = rnd(-170, 60), M = mountainMask(x, z);
      const nearShore = lakeD(x, z) > 1.02 && lakeD(x, z) < 1.14 && rnd() < .25;
      if (M < .1 && !nearShore) continue;
      const s = nearShore ? rnd(.3, .9) : rnd(.8, 3.6);
      dm.position.set(x, height(x, z) + s * .2, z); dm.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); dm.scale.set(s * rnd(.7, 1.4), s * rnd(.5, 1), s * rnd(.7, 1.4)); dm.updateMatrix(); rocks.setMatrixAt(n, dm.matrix);
      const k = rnd(); if (k > .9) cc.setRGB(.74, .62, .22, T.SRGBColorSpace); else if (k < .08) cc.setRGB(.24, .44, .34, T.SRGBColorSpace); else { const v = rnd(.42, .74); cc.setRGB(v, v * 1.01, v * 1.06, T.SRGBColorSpace); }
      rocks.setColorAt(n, cc); n++;
    }
    // көл түбіндегі малта тастар
    for (let i = 0; i < 6000 && n < 900; i++) {
      const x = rnd(-100, 20), z = rnd(-90, 38), h = height(x, z); if (lakeD(x, z) > .97 || h > -.4) continue;
      const s = rnd(.08, .34); dm.position.set(x, h + s * .2, z); dm.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); dm.scale.set(s * rnd(.8, 1.5), s * .6, s * rnd(.8, 1.5)); dm.updateMatrix(); rocks.setMatrixAt(n, dm.matrix);
      const v = rnd(.35, .8); cc.setRGB(v, v * rnd(.92, 1.02), v * rnd(.8, 1), T.SRGBColorSpace); rocks.setColorAt(n, cc); n++;
    }
    rocks.count = n; rocks.castShadow = true; rocks.receiveShadow = true; scene.add(rocks);
  }
})();
