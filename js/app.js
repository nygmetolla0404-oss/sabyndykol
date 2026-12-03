// Басқару, аудиогид, шағын карта, жақыннан қарау
(function () {
  const T = THREE, SK = window.SK, GUIDE = window.GUIDE, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const STN = GUIDE.filter(s => !s.panel), byId = {}; GUIDE.forEach(s => byId[s.id] = s);
  const Q = new URLSearchParams(location.search), TEST = Q.get('test') || '';
  let renderer, scene, camera, sun, hemi, clock = new T.Clock(), time = 0;
  let mode = 'title';
  const pl = { x: 80, z: 96, y: 3, yaw: 0, pitch: -.04, dive: false, run: false, fov: 66, bob: 0 };
  const inp = { f: 0, b: 0, l: 0, r: 0, tl: 0, tr: 0, tu: 0, td: 0, up: 0, dn: 0 }; SK.pl = pl;
  const dr = { x: 60, y: 40, z: 70, yaw: .5, pitch: -.35, vx: 0, vy: 0, vz: 0, obj: null, rot: [] };
  let inLight, inside = null;
  const orbit = { az: .6, el: .42, dist: 215, tx: 12, tz: 2, auto: true };
  const visited = JSON.parse(sessionStorage.getItem('sk_visited') || '{}');
  let autoGuide = true, glide = null, tour = null, underwater = false;
  const FOG = { c: 0xd3eaf4, n: 150, f: 620 }, UFOG = { c: 0x0b6076, n: .3, f: 24 };

  // ---------- іске қосу ----------
  function boot() {
    const canvas = $('#c');
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!TEST });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); scene.fog = new T.Fog(FOG.c, FOG.n, FOG.f);
    camera = new T.PerspectiveCamera(66, 1, .08, 2000); camera.rotation.order = 'YXZ';
    hemi = new T.HemisphereLight(0xcfe8ff, 0x8f8460, .85); scene.add(hemi);
    sun = new T.DirectionalLight(0xfff0d2, 1.75); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -75; sc.right = 75; sc.top = 75; sc.bottom = -75; sc.near = 10; sc.far = 420; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
    scene.add(sun, sun.target);
    SK.buildWorld(scene); SK.buildResort(scene); SK.buildMarkers(scene, GUIDE); SK.buildLife(scene);
    buildBubbles(); buildDrone();
    inLight = new T.PointLight(0xfff1d6, 0, 20, 1.1); scene.add(inLight);
    resize(); addEventListener('resize', resize);
    bindInput(); buildUI(); buildMinimap(); drawMini();
    pl.y = SK.groundH(pl.x, pl.z) + 1.7;
    $('#loader').classList.add('gone');
    if (TEST) runTest();
    renderer.setAnimationLoop(frame);
  }
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }

  // су астындағы көпіршіктер
  let bubbles;
  function buildBubbles() {
    const n = 260, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = SK.rnd(-14, 14); a[i * 3 + 1] = SK.rnd(-3.4, -.1); a[i * 3 + 2] = SK.rnd(-14, 14); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const tex = SK.canvasTex(64, 64, (c) => { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(32, 32, 24, 0, 6.3); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(23, 23, 6, 0, 6.3); c.fill(); });
    bubbles = new T.Points(g, new T.PointsMaterial({ map: tex, size: .16, transparent: true, opacity: .7, depthWrite: false })); bubbles.visible = false; scene.add(bubbles);
  }

  // ---------- кадр ----------
  function frame() {
    const dt = Math.min(clock.getDelta(), .05); time += dt;
    for (const f of SK.anim) f(time, dt);
    if (mode === 'inspect') { inspFrame(dt); return; }
    if (mode === 'walk') walk(dt); else if (mode === 'drone') droneStep(dt); else orbitCam(dt);
    inLight.intensity += ((inside && mode === 'walk' ? .8 : 0) - inLight.intensity) * Math.min(1, dt * 5);
    // күн көлеңкесі ойыншыға ілеседі
    const fx = mode === 'walk' ? pl.x : mode === 'drone' ? dr.x : orbit.tx, fz = mode === 'walk' ? pl.z : mode === 'drone' ? dr.z : orbit.tz;
    sun.target.position.set(fx, 0, fz); sun.position.set(fx + 95, 150, fz - 110);
    SK.sky.position.copy(camera.position); SK.water.material.uniforms.cam.value.copy(camera.position);
    const uw = camera.position.y < -.02 && SK.lakeD(camera.position.x, camera.position.z) < 1.05;
    if (uw !== underwater) setUnderwater(uw);
    if (underwater) { const p = bubbles.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * (.25 + (i % 5) * .08); if (y > -.05) y = -3.4; p.setY(i, y); } p.needsUpdate = true; bubbles.position.set(pl.x, 0, pl.z); }
    renderer.render(scene, camera);
    hudTick(dt);
  }
  function setUnderwater(v) {
    underwater = v; const f = v ? UFOG : FOG; scene.fog.color.set(f.c); scene.fog.near = f.n; scene.fog.far = f.f;
    SK.sky.material.uniforms.under.value = v ? 1 : 0; bubbles.visible = v; SK.sunSprite.visible = !v;
    hemi.intensity = v ? 1.15 : .85; hemi.color.set(v ? 0x8fe6f2 : 0xcfe8ff);
    document.body.classList.toggle('underwater', v);
  }

  // ---------- жаяу жүру ----------
  function collide(x, z) {
    const R = .35;
    for (const c of SK.colliders) {
      if (c.r !== undefined) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + R; if (d < m && d > 1e-4) { x = c.x + dx / d * m; z = c.z + dz / d * m; } }
      else if (x > c.x1 - R && x < c.x2 + R && z > c.z1 - R && z < c.z2 + R) { const a = x - (c.x1 - R), b = (c.x2 + R) - x, e = z - (c.z1 - R), f = (c.z2 + R) - z, m = Math.min(a, b, e, f); if (m === a) x = c.x1 - R; else if (m === b) x = c.x2 + R; else if (m === e) z = c.z1 - R; else z = c.z2 + R; }
    }
    const p = SK.pool; if (p) { const u = (x - p.x) / p.rx, v = (z - p.z) / p.rz, d = Math.hypot(u, v); if (d < 1 && d > 1e-4) { x = p.x + u / d * p.rx; z = p.z + v / d * p.rz; } }
    const pr = SK.pondRing; if (pr) { const dx = x - pr.x, dz = z - pr.z, d = Math.hypot(dx, dz); const onBridge = Math.abs(dx) < 1.0 && dz > 0; if (!onBridge && d > 1e-3) { const k = d < (pr.r1 + pr.r2) / 2 - 2 ? pr.r1 : pr.r2; if ((k === pr.r1 && d > k) || (k === pr.r2 && d < k)) { x = pr.x + dx / d * k; z = pr.z + dz / d * k; } } }
    const rr = Math.hypot(x - 10, z); if (rr > 205) { x = 10 + (x - 10) / rr * 205; z = z / rr * 205; }
    return [x, z];
  }
  function walk(dt) {
    if (glide) { glideStep(dt); }
    else {
      pl.yaw += (inp.tl - inp.tr) * dt * 1.7; pl.pitch = Math.max(-1.35, Math.min(1.35, pl.pitch + (inp.tu - inp.td) * dt * 1.1));
      const mf = inp.f - inp.b, mr = inp.r - inp.l, moving = mf || mr;
      const gh0 = SK.groundH(pl.x, pl.z), inWater = gh0 < -.9;
      if (moving) {
        const sp = (pl.run ? 10.5 : 4.6) * (inWater ? .62 : 1), l = Math.hypot(mf, mr), s = Math.sin(pl.yaw), c = Math.cos(pl.yaw);
        let nx = pl.x + (-s * mf + c * mr) / l * sp * dt, nz = pl.z + (-c * mf - s * mr) / l * sp * dt;
        // тым тік беткейге шығармау
        const gh1 = SK.groundH(nx, nz); if (gh1 - gh0 > sp * dt * 1.6 && gh1 > 6) { nx = pl.x; nz = pl.z; }
        [pl.x, pl.z] = collide(nx, nz); pl.bob += dt * sp * 1.9;
      }
      const gh = SK.groundH(pl.x, pl.z), deep = gh < -.9;
      if (!deep && pl.dive) { pl.dive = false; syncTools(); }
      let ty = deep ? (pl.dive ? Math.max(gh + .75, -2.9) : .38 + Math.sin(time * 1.6) * .05) : gh + 1.7 + (moving ? Math.sin(pl.bob) * .035 : 0);
      pl.y += (ty - pl.y) * Math.min(1, dt * (deep ? 3 : 9));
      $('#b-dive').classList.toggle('show', deep);
    }
    camera.position.set(pl.x, pl.y, pl.z); camera.rotation.set(pl.pitch, pl.yaw, 0);
    if (Math.abs(camera.fov - pl.fov) > .05) { camera.fov += (pl.fov - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix(); }
  }
  function faceTo(x, y, z) { const dx = x - pl.x, dz = z - pl.z; return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2((y || 0) - (pl.y - SK.groundH(pl.x, pl.z) > 5 ? 0 : 1.7), Math.hypot(dx, dz)) * .6 }; }
  function standY(s) { const gh = SK.groundH(s.pos[0], s.pos[2]); return gh < -.9 ? Math.max(gh + .75, -2.9) : gh + 1.7; }
  function goStation(id, smooth) {
    const s = byId[id]; if (!s || s.panel) return;
    setMode('walk'); pl.fov = 66;
    const ty = standY(s), dx = s.look[0] - s.pos[0], dz = s.look[2] - s.pos[2], yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(s.look[1] - 1.7, Math.hypot(dx, dz)) * .8;
    const dive = SK.groundH(s.pos[0], s.pos[2]) < -.9;
    if (smooth) { let dy = yaw - pl.yaw; while (dy > Math.PI) dy -= 6.283; while (dy < -Math.PI) dy += 6.283; const d = Math.hypot(s.pos[0] - pl.x, s.pos[2] - pl.z);
      glide = { t: 0, dur: Math.min(7, Math.max(2.2, d / 22)), x0: pl.x, z0: pl.z, y0: pl.y, yaw0: pl.yaw, p0: pl.pitch, x1: s.pos[0], z1: s.pos[2], y1: ty, yaw1: pl.yaw + dy, p1: pitch, lift: Math.min(26, d * .22), dive }; }
    else { flash(); pl.x = s.pos[0]; pl.z = s.pos[2]; pl.y = ty; pl.yaw = yaw; pl.pitch = pitch; pl.dive = dive; glide = null; syncTools(); }
  }
  function glideStep(dt) {
    const g = glide; g.t += dt / g.dur; const k = Math.min(1, g.t), e = k * k * (3 - 2 * k);
    pl.x = g.x0 + (g.x1 - g.x0) * e; pl.z = g.z0 + (g.z1 - g.z0) * e;
    const base = g.y0 + (g.y1 - g.y0) * e, lift = Math.sin(k * Math.PI) * g.lift;
    let floorY = Math.max(SK.groundH(pl.x, pl.z) + 1.7, .4); if (g.dive) floorY = SK.mix(floorY, g.y1, SK.ss(.55, 1, k));
    pl.y = Math.max(base + lift, floorY);
    pl.yaw = g.yaw0 + (g.yaw1 - g.yaw0) * e; pl.pitch = g.p0 + (g.p1 - g.p0) * e - Math.sin(k * Math.PI) * .12;
    if (k >= 1) { pl.dive = g.dive; glide = null; syncTools(); if (g.done) g.done(); }
  }

  // ---------- дрон ----------
  function buildDrone() {
    const g = new T.Group(), k = SK.M(0x22272e, { r: .4 }), w = SK.M(0xf2f2f2, { r: .4 });
    SK.box(.46, .13, .66, w, 0, 0, 0, g); SK.box(.3, .06, .4, k, 0, .09, 0, g); const cam = SK.sph(.09, SK.M(0x15181c, { r: .2, smooth: 1 }), 0, -.1, -.3, g); SK.sph(.04, SK.M(0x7fdcff, { e: 0x7fdcff }), 0, -.1, -.38, g);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const a = SK.box(.07, .05, .62, k, sx * .3, .02, sz * .3, g); a.rotation.y = sx * sz * .8;
      SK.cyl(.06, .07, .12, k, sx * .5, .06, sz * .5, g, 10); SK.sph(.035, SK.M(sz < 0 ? 0xff4d4d : 0x4dff7a, { e: sz < 0 ? 0xff4d4d : 0x4dff7a }), sx * .5, -.03, sz * .5, g);
      const r = new T.Group(); r.position.set(sx * .5, .14, sz * .5); SK.box(.62, .012, .06, k, 0, 0, 0, r); const d = new T.Mesh(new T.CircleGeometry(.32, 20), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false })); d.rotation.x = -Math.PI / 2; r.add(d); g.add(r); dr.rot.push(r);
      SK.cyl(.012, .012, .2, k, sx * .2, -.16, sz * .22, g, 5);
    }
    for (const sx of [-.2, .2]) { const s = SK.box(.03, .03, .56, k, sx, -.26, 0, g); }
    g.scale.setScalar(1.5); g.visible = false; g.rotation.order = 'YXZ'; scene.add(g); dr.obj = g;
  }
  function droneStep(dt) {
    dr.yaw += (inp.tl - inp.tr) * dt * 1.5; dr.pitch = Math.max(-1.35, Math.min(.5, dr.pitch + (inp.tu - inp.td) * dt * .9));
    const sp = pl.run ? 36 : 17, s = Math.sin(dr.yaw), c = Math.cos(dr.yaw), mf = inp.f - inp.b, mr = inp.r - inp.l, k = Math.min(1, dt * 2.6);
    dr.vx += ((-s * mf + c * mr) * sp - dr.vx) * k; dr.vz += ((-c * mf - s * mr) * sp - dr.vz) * k; dr.vy += ((inp.up - inp.dn) * 11 - dr.vy) * k;
    dr.x += dr.vx * dt; dr.z += dr.vz * dt; dr.y += dr.vy * dt;
    const rr = Math.hypot(dr.x - 10, dr.z); if (rr > 235) { dr.x = 10 + (dr.x - 10) / rr * 235; dr.z = dr.z / rr * 235; }
    let minY = Math.max(SK.groundH(dr.x, dr.z), 0) + 2.2; for (const b of SK.interiors) if (dr.x > b.x1 - 2 && dr.x < b.x2 + 2 && dr.z > b.z1 - 2 && dr.z < b.z2 + 2) minY = Math.max(minY, b.y + 7);
    if (dr.y < minY) dr.y += (minY - dr.y) * Math.min(1, dt * 6); dr.y = Math.min(170, dr.y);
    const o = dr.obj, vf = -(dr.vx * s + dr.vz * c), vr = dr.vx * c - dr.vz * s;
    o.position.set(dr.x, dr.y + Math.sin(time * 2.3) * .06, dr.z); o.rotation.set(-vf / 36 * .55, dr.yaw, -vr / 36 * .55);
    for (const r of dr.rot) r.rotation.y += dt * 60;
    const cp = Math.cos(dr.pitch), dx = -s * cp, dy = Math.sin(dr.pitch), dz = -c * cp, D = 7.5;
    let cx = dr.x - dx * D, cy = dr.y - dy * D + 1.6, cz = dr.z - dz * D; cy = Math.max(cy, SK.groundH(cx, cz) + 1.2, .8);
    camera.position.set(cx, cy, cz); camera.lookAt(dr.x + dx * 5, dr.y + dy * 5 + .7, dr.z + dz * 5);
    if (Math.abs(camera.fov - pl.fov) > .05) { camera.fov += (pl.fov - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix(); }
  }
  function droneHud() { $('#d-alt').textContent = Math.round(dr.y - Math.max(SK.groundH(dr.x, dr.z), 0)) + ' м'; $('#d-spd').textContent = Math.round(Math.hypot(dr.vx, dr.vy, dr.vz)) + ' м/с'; }

  // ---------- жоғарыдан шолу ----------
  function orbitCam(dt) {
    if (orbit.auto) orbit.az += dt * (mode === 'title' ? .045 : .02);
    const el = Math.max(.12, Math.min(1.45, orbit.el)), d = orbit.dist;
    const x = orbit.tx + Math.sin(orbit.az) * Math.cos(el) * d, z = orbit.tz + Math.cos(orbit.az) * Math.cos(el) * d, y = Math.max(Math.sin(el) * d, SK.groundH(x, z) + 4);
    camera.position.set(x, y, z); camera.lookAt(orbit.tx, 2, orbit.tz);
    if (Math.abs(camera.fov - 50) > .05) { camera.fov = 50; camera.updateProjectionMatrix(); }
  }
  function setMode(m) {
    if (mode === m) return; const prev = mode; mode = m; document.body.dataset.mode = m; $('#b-dive').classList.remove('show');
    if (m === 'drone') { if (prev === 'walk') { dr.x = pl.x; dr.z = pl.z; dr.yaw = pl.yaw; dr.y = Math.max(SK.groundH(pl.x, pl.z), 0) + 3; dr.vy = 9; } else { dr.x = 70; dr.z = 96; dr.y = 34; dr.yaw = .45; } dr.pitch = -.3; dr.vx = dr.vz = 0; pl.fov = 66; }
    if (prev === 'drone' && m === 'walk') { flash(); [pl.x, pl.z] = collide(dr.x, dr.z); pl.yaw = dr.yaw; pl.pitch = -.05; pl.y = Math.max(SK.groundH(pl.x, pl.z) + 1.7, .4); pl.dive = false; glide = null; }
    dr.obj.visible = m === 'drone';
    if (m === 'walk') { camera.rotation.order = 'YXZ'; camera.fov = pl.fov; camera.updateProjectionMatrix(); }
    if (m === 'bird') { orbit.auto = false; orbit.dist = 200; orbit.el = .75; orbit.tx = 12; orbit.tz = 2; }
    for (const k in SK.markers) { const q = m === 'walk' ? 1 : m === 'drone' ? 1.8 : 3; SK.markers[k].lb.scale.set(8 * q, 1.75 * q, 1); }
    syncTools();
  }
  function flash() { const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  function syncTools() { $('#b-bird').classList.toggle('on', mode === 'bird'); $('#b-drone').classList.toggle('on', mode === 'drone'); $('#b-drone span').textContent = mode === 'drone' ? 'Дронды қондыру' : 'Дронмен ұшу'; $('#b-run').classList.toggle('on', pl.run); $('#b-dive').classList.toggle('on', pl.dive); $('#b-dive span').textContent = pl.dive ? 'Қалқып шығу' : 'Сүңгу'; $('#zoomv').textContent = '×' + (66 / pl.fov).toFixed(1).replace('.', ','); }
  function zoom(d) { if (mode === 'walk' || mode === 'drone') { pl.fov = Math.max(9, Math.min(66, pl.fov * (d > 0 ? .8 : 1.25))); syncTools(); } else if (mode === 'bird') orbit.dist = Math.max(50, Math.min(330, orbit.dist * (d > 0 ? .85 : 1.18))); else if (mode === 'inspect') insp.dist = Math.max(insp.min, Math.min(insp.max, insp.dist * (d > 0 ? .82 : 1.22))); }

  // ---------- енгізу ----------
  function bindInput() {
    const km = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr' };
    addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Escape') { closeAll(); return; }
      if (mode === 'title' || document.body.classList.contains('modal-open')) return;
      if (km[e.code]) { inp[km[e.code]] = 1; glide = null; e.preventDefault(); }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') pl.run = true;
      if (e.code === 'Space') { e.preventDefault(); if (mode === 'drone') inp.up = 1; else toggleDive(); }
      if (e.code === 'KeyC' || e.code === 'KeyX') inp.dn = 1;
      if (e.code === 'KeyG') setMode(mode === 'drone' ? 'walk' : 'drone');
      if (e.code === 'Enter' || e.code === 'KeyF') { if (near) playGuide(near.id); }
      if (e.code === 'KeyM') setMode(mode === 'bird' ? 'walk' : 'bird');
      if (e.code === 'Equal' || e.code === 'NumpadAdd') zoom(1); if (e.code === 'Minus' || e.code === 'NumpadSubtract') zoom(-1);
      syncTools();
    });
    addEventListener('keyup', (e) => { if (km[e.code]) inp[km[e.code]] = 0; if (e.code === 'Space') inp.up = 0; if (e.code === 'KeyC' || e.code === 'KeyX') inp.dn = 0; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { pl.run = false; syncTools(); } });
    addEventListener('blur', () => { for (const k in inp) inp[k] = 0; });
    // сахнаны сүйреп айналаға қарау
    const cv = $('#c'), ptrs = new Map(); let moved = 0, pinch = 0;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; });
    cv.addEventListener('pointermove', (e) => {
      const p = ptrs.get(e.pointerId); if (!p) { hover(e); return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { if (d > pinch * 1.06) { zoom(1); pinch = d; } else if (d < pinch * .94) { zoom(-1); pinch = d; } } else pinch = d; moved = 99; return; }
      moved += Math.abs(dx) + Math.abs(dy);
      if (mode === 'walk') { const k = .0042 * (pl.fov / 66); pl.yaw -= dx * k; pl.pitch = Math.max(-1.35, Math.min(1.35, pl.pitch - dy * k)); if (moved > 12) glide = null; }
      else if (mode === 'drone') { dr.yaw -= dx * .004; dr.pitch = Math.max(-1.35, Math.min(.5, dr.pitch - dy * .004)); }
      else if (mode === 'bird' || mode === 'title') { orbit.az -= dx * .005; orbit.el += dy * .004; orbit.el = Math.max(.12, Math.min(1.45, orbit.el)); if (mode === 'bird') orbit.auto = false; }
      else if (mode === 'inspect') { insp.az -= dx * .008; insp.el = Math.max(-1.3, Math.min(1.3, insp.el + dy * .006)); insp.auto = false; $('#i-rot').classList.remove('on'); }
    });
    const up = (e) => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (moved < 7) pick(e); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', (e) => ptrs.delete(e.pointerId));
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    // экрандағы батырмалар
    $$('[data-hold]').forEach(b => { const k = b.dataset.hold; const on = (e) => { e.preventDefault(); inp[k] = 1; glide = null; b.classList.add('act'); }, off = () => { inp[k] = 0; b.classList.remove('act'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); b.addEventListener('contextmenu', e => e.preventDefault()); });
  }
  function toggleDive() { if (mode !== 'walk') return; if (SK.groundH(pl.x, pl.z) < -.9) { pl.dive = !pl.dive; syncTools(); } }

  // нысанды басу
  const ray = new T.Raycaster(), nd = new T.Vector2();
  function hit(e) {
    nd.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(nd, camera); ray.far = mode === 'walk' ? 90 : 900; if (mode === 'drone') dr.obj.visible = false;
    const h = ray.intersectObjects(SK.clickables, true); if (mode === 'drone') dr.obj.visible = true;
    for (const i of h) { let o = i.object; while (o && !o.userData.click) o = o.parent; if (o) return o.userData.click; }
    return null;
  }
  function pick(e) {
    if (mode === 'inspect' || mode === 'title') return;
    const c = hit(e); if (!c) return;
    if (c.type === 'station') { if (mode === 'bird' || mode === 'drone' || Math.hypot(byId[c.id].pos[0] - pl.x, byId[c.id].pos[2] - pl.z) > 16) goStation(c.id, mode === 'walk'); playGuide(c.id); }
    if (c.type === 'inspect') openInspect(c.key);
  }
  let hv = 0; function hover(e) { if (mode === 'inspect' || mode === 'title' || time - hv < .08) return; hv = time; $('#c').style.cursor = hit(e) ? 'pointer' : 'grab'; }

  // ---------- аудиогид ----------
  const audio = new Audio(); let playing = null;
  function playGuide(id) {
    const s = byId[id]; if (!s) return;
    playing = id; visited[id] = 1; sessionStorage.setItem('sk_visited', JSON.stringify(visited)); markVisited();
    $('#g-title').textContent = s.title; $('#g-place').textContent = s.place || 'Жоба бойынша түсіндірме'; $('#g-text').textContent = s.text; $('#guide').classList.add('show'); $('#g-text').scrollTop = 0;
    audio.src = 'assets/audio/' + id + '.mp3'; audio.play().then(() => $('#g-play').classList.add('on')).catch(() => $('#g-play').classList.remove('on'));
    $$('.pl-item').forEach(el => el.classList.toggle('now', el.dataset.id === id));
  }
  function stopGuide(hide) { audio.pause(); $('#g-play').classList.remove('on'); if (hide) { $('#guide').classList.remove('show'); playing = null; } }
  audio.addEventListener('timeupdate', () => { if (audio.duration) { $('#g-bar i').style.width = (audio.currentTime / audio.duration * 100) + '%'; const el = $('#g-text'); el.scrollTop = (el.scrollHeight - el.clientHeight) * Math.max(0, audio.currentTime / audio.duration * 1.15 - .1); } });
  audio.addEventListener('ended', () => { $('#g-play').classList.remove('on'); $('#g-bar i').style.width = '100%'; if (tour) setTimeout(tourNext, 900); });
  audio.addEventListener('pause', () => $('#g-play').classList.remove('on')); audio.addEventListener('play', () => $('#g-play').classList.add('on'));

  // автоматты саяхат
  function startTour() { closeAll(); enter(); tour = { i: -1 }; document.body.classList.add('touring'); tourNext(); }
  function tourNext() { if (!tour) return; tour.i++; if (tour.i >= STN.length) { stopTour(); playGuide('conclusion'); return; } const s = STN[tour.i]; $('#t-count').textContent = (tour.i + 1) + ' / ' + STN.length; stopGuide(); goStation(s.id, true); if (glide) glide.done = () => { if (tour) playGuide(s.id); }; else playGuide(s.id); }
  function stopTour() { tour = null; document.body.classList.remove('touring'); }

  // ---------- HUD ----------
  let near = null, hudT = 0;
  function hudTick(dt) {
    hudT += dt; if (hudT < .2) return; hudT = 0;
    drawMini(); if (mode === 'drone') droneHud();
    if (mode !== 'walk') { $('#prompt').classList.remove('show'); inside = null; return; }
    inside = null; for (const b of SK.interiors) if (pl.x > b.x1 && pl.x < b.x2 && pl.z > b.z1 && pl.z < b.z2 && (!b.round || Math.hypot(pl.x - b.cx, pl.z - b.cz) < b.round)) { inside = b; inLight.position.set((b.x1 + b.x2) / 2, b.y, (b.z1 + b.z2) / 2); }
    let best = null, bd = 1e9; for (const s of STN) { const d = Math.hypot(s.pos[0] - pl.x, s.pos[2] - pl.z); if (d < bd) { bd = d; best = s; } }
    near = bd < 14 ? best : null;
    const showP = near && playing !== near.id; $('#prompt').classList.toggle('show', !!showP); if (showP) $('#prompt b').textContent = near.title;
    if (near && autoGuide && !visited[near.id] && !tour && !glide && bd < 10 && (audio.paused || audio.ended)) playGuide(near.id);
    const h = SK.groundH(pl.x, pl.z); $('#where').textContent = inside ? inside.name + ' · ішінде' : underwater ? 'Су астында · тереңдігі ' + Math.abs(pl.y).toFixed(1).replace('.', ',') + ' м' : (SK.inResort(pl.x, pl.z) ? 'Шипажай аумағы' : h < -.2 ? 'Сабындыкөл айдыны' : SK.lakeD(pl.x, pl.z) < 1.3 ? 'Көл жағасы' : pl.y > 9 ? 'Қалба жотасы' : 'Сабындыкөл даласы');
  }
  function markVisited() { let n = 0; $$('.pl-item').forEach(el => { const v = !!visited[el.dataset.id]; el.classList.toggle('seen', v); if (v) n++; }); $('#pl-count').textContent = n + ' / ' + STN.length; }

  // шағын карта
  let miniBase, mctx; const MC = { cx: 0, cz: 6, half: 168, px: 176 };
  function buildMinimap() {
    const c = document.createElement('canvas'); c.width = c.height = MC.px; const g = c.getContext('2d'), im = g.createImageData(MC.px, MC.px);
    for (let j = 0; j < MC.px; j++) for (let i = 0; i < MC.px; i++) {
      const x = MC.cx + (i / MC.px - .5) * 2 * MC.half, z = MC.cz + (j / MC.px - .5) * 2 * MC.half, h = SK.terrainH(x, z), d = SK.lakeD(x, z); let r, gg, b;
      if (h < -.05 && d < 1.1) { const k = SK.ss(0, -3, h); r = 70 - k * 50; gg = 190 - k * 80; b = 215 - k * 30; } else if (h > 7) { const k = Math.min(1, (h - 7) / 28); r = gg = 150 + k * 60; b = 160 + k * 60; } else if (SK.inResort(x, z)) { r = 96; gg = 190; b = 120; } else { r = 196; gg = 208; b = 140; }
      const k = (j * MC.px + i) * 4; im.data[k] = r; im.data[k + 1] = gg; im.data[k + 2] = b; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); miniBase = c; mctx = $('#mini canvas').getContext('2d');
    $('#mini canvas').addEventListener('click', (e) => { const r = e.target.getBoundingClientRect(), x = MC.cx + ((e.clientX - r.left) / r.width - .5) * 2 * MC.half, z = MC.cz + ((e.clientY - r.top) / r.height - .5) * 2 * MC.half; setMode('walk'); flash(); glide = null; [pl.x, pl.z] = collide(x, z); pl.y = Math.max(SK.groundH(pl.x, pl.z) + 1.7, .4); pl.dive = false; });
  }
  const m2 = (x, z) => [(x - MC.cx) / MC.half / 2 * MC.px + MC.px / 2, (z - MC.cz) / MC.half / 2 * MC.px + MC.px / 2];
  function drawMini() {
    const g = mctx; g.drawImage(miniBase, 0, 0);
    for (const s of STN) { const [x, y] = m2(s.pos[0], s.pos[2]); g.beginPath(); g.arc(x, y, 3.4, 0, 6.3); g.fillStyle = visited[s.id] ? '#0e7c8c' : '#ff6b4a'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#fff'; g.stroke(); }
    if (mode === 'walk' || mode === 'drone') { const D = mode === 'drone', [x, y] = m2(D ? dr.x : pl.x, D ? dr.z : pl.z); g.save(); g.translate(x, y); g.rotate(-(D ? dr.yaw : pl.yaw)); g.beginPath(); g.moveTo(0, -8); g.lineTo(5.5, 6); g.lineTo(0, 3); g.lineTo(-5.5, 6); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#083c4a'; g.stroke(); g.restore(); }
  }

  // ---------- жақыннан қарау ----------
  const insp = { scene: null, cam: null, obj: null, az: .6, el: .25, dist: 3, min: 1, max: 6, auto: true, key: null, cache: {} };
  function openInspect(key) {
    const cfg = SK.inspectables[key]; if (!cfg) return;
    if (!insp.scene) {
      insp.scene = new T.Scene(); insp.cam = new T.PerspectiveCamera(42, innerWidth / innerHeight, .01, 100);
      insp.scene.add(new T.HemisphereLight(0xffffff, 0x6f747a, .7)); const d = new T.DirectionalLight(0xfff4e0, 1.5); d.position.set(3, 5, 4); insp.scene.add(d); const r = new T.DirectionalLight(0x9fdcff, .7); r.position.set(-4, 2, -3); insp.scene.add(r);
      insp.holder = new T.Group(); insp.scene.add(insp.holder);
    }
    insp.prev = mode === 'inspect' ? insp.prev : mode; insp.key = key;
    insp.holder.clear(); const o = insp.cache[key] || (insp.cache[key] = cfg.make()); insp.holder.add(o); insp.obj = o;
    insp.scene.background = SK.canvasTex(16, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#' + new T.Color(cfg.bg[0]).getHexString()); gr.addColorStop(1, '#' + new T.Color(cfg.bg[1]).getHexString()); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); });
    insp.dist = cfg.dist; insp.min = cfg.dist * .14; insp.max = cfg.dist * 2; insp.az = .7; insp.el = .28; insp.auto = true;
    $('#i-title').textContent = cfg.title; $('#i-sub').textContent = cfg.sub;
    $('#i-facts').innerHTML = cfg.facts.map(f => `<div class="fact"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('') + (cfg.photo ? `<figure class="i-photo"><img src="assets/img/${cfg.photo}.jpg" alt=""><figcaption>Жобадағы нақты фотосурет</figcaption></figure>` : '');
    $('#i-rot').classList.add('on'); $('#i-zoom').value = 50;
    mode = 'inspect'; document.body.dataset.mode = 'inspect';
    for (const k in inp) inp[k] = 0;
  }
  function closeInspect() { if (mode !== 'inspect') return; mode = insp.prev || 'walk'; document.body.dataset.mode = mode; resize(); }
  function inspFrame(dt) {
    if (insp.auto) insp.az += dt * .35;
    if (insp.obj.userData.tick) insp.obj.userData.tick(time);
    const c = insp.cam, d = insp.dist; c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix();
    c.position.set(Math.sin(insp.az) * Math.cos(insp.el) * d, Math.sin(insp.el) * d, Math.cos(insp.az) * Math.cos(insp.el) * d); c.lookAt(0, 0, 0);
    // мәтін тақтасы сол жақта тұрғандықтан нысанды оңға ығыстырамыз
    if (innerWidth > 900) c.setViewOffset(innerWidth, innerHeight, -innerWidth * .13, 0, innerWidth, innerHeight); else c.clearViewOffset();
    const z = $('#i-zoom'); if (document.activeElement !== z) z.value = 100 - (Math.log(insp.dist / insp.min) / Math.log(insp.max / insp.min)) * 100;
    renderer.render(insp.scene, c);
  }

  // ---------- интерфейс ----------
  function enter() { if (mode === 'title') { $('#title').classList.add('gone'); setMode('walk'); pl.x = 80; pl.z = 96; pl.yaw = 0; pl.pitch = -.03; pl.y = SK.groundH(80, 96) + 1.7; } }
  function closeAll() { if (mode === 'inspect') closeInspect(); SK.closeModal && SK.closeModal(); }
  function buildUI() {
    $('#places-list').innerHTML = STN.map((s, i) => `<button class="pl-item" data-id="${s.id}"><i>${i + 1}</i><span><b>${s.title}</b><small>${s.place}</small></span></button>`).join('');
    $$('.pl-item').forEach(el => el.addEventListener('click', () => { if (tour) stopTour(); goStation(el.dataset.id, false); playGuide(el.dataset.id); if (innerWidth < 900) $('#places').classList.remove('open'); }));
    markVisited(); if (innerWidth < 900) $('#places').classList.remove('open');
    $('#b-start').addEventListener('click', () => { enter(); playGuide('welcome'); });
    $('#b-tour0').addEventListener('click', startTour); $('#b-tour').addEventListener('click', () => tour ? stopTour() : startTour());
    $('#t-next').addEventListener('click', tourNext); $('#t-stop').addEventListener('click', () => { stopTour(); stopGuide(); });
    $('#b-places').addEventListener('click', () => $('#places').classList.toggle('open'));
    $('#b-bird').addEventListener('click', () => setMode(mode === 'bird' ? 'walk' : 'bird'));
    $('#b-drone').addEventListener('click', () => setMode(mode === 'drone' ? 'walk' : 'drone'));
    $('#b-run').addEventListener('click', () => { pl.run = !pl.run; syncTools(); });
    $('#b-dive').addEventListener('click', toggleDive);
    $('#b-zin').addEventListener('click', () => zoom(1)); $('#b-zout').addEventListener('click', () => zoom(-1));
    $('#b-leech').addEventListener('click', () => openInspect('leech'));
    $('#b-auto').addEventListener('click', (e) => { autoGuide = !autoGuide; e.currentTarget.classList.toggle('on', autoGuide); });
    $('#prompt').addEventListener('click', () => near && playGuide(near.id));
    $('#g-play').addEventListener('click', () => audio.paused ? audio.play() : audio.pause());
    $('#g-replay').addEventListener('click', () => { audio.currentTime = 0; audio.play(); });
    $('#g-close').addEventListener('click', () => stopGuide(true));
    $('#g-bar').addEventListener('click', (e) => { const r = e.currentTarget.getBoundingClientRect(); if (audio.duration) audio.currentTime = (e.clientX - r.left) / r.width * audio.duration; });
    $('#i-close').addEventListener('click', closeInspect); $('#i-in').addEventListener('click', () => zoom(1)); $('#i-out').addEventListener('click', () => zoom(-1));
    $('#i-rot').addEventListener('click', (e) => { insp.auto = !insp.auto; e.currentTarget.classList.toggle('on', insp.auto); });
    $('#i-listen').addEventListener('click', () => playGuide(SK.inspectables[insp.key].audio));
    $('#i-zoom').addEventListener('input', (e) => { insp.dist = insp.min * Math.pow(insp.max / insp.min, 1 - e.target.value / 100); });
    $('#b-home').addEventListener('click', () => { closeAll(); stopTour(); stopGuide(true); mode = 'x'; setMode('title'); orbit.auto = true; orbit.dist = 215; orbit.el = .42; $('#title').classList.remove('gone'); });
    document.body.dataset.mode = 'title'; syncTools();
    SK.api = { goStation: (id) => { closeAll(); enter(); goStation(id, false); playGuide(id); }, playGuide, openInspect: (k) => { SK.closeModal(); enter(); openInspect(k); }, startTour, enter };
    SK.initPanels && SK.initPanels();
  }

  // ---------- сынақ режимі (скриншот үшін) ----------
  function runTest() {
    const [k, v] = TEST.split(':'); autoGuide = false; document.documentElement.classList.add('notrans'); $('#title').classList.add('gone');
    if (k === 'title') { $('#title').classList.remove('gone'); orbit.auto = false; orbit.az = +(v || .6); }
    if (k === 'walk') { setMode('walk'); const s = byId[v]; if (s) goStation(v, false); if (Q.get('at')) { const a = Q.get('at').split(',').map(Number); pl.x = a[0]; pl.z = a[1]; pl.yaw = a[2] || 0; pl.pitch = a[3] || 0; pl.y = SK.groundH(pl.x, pl.z) + 1.7; if (a[4]) { pl.dive = true; pl.y = Math.max(SK.groundH(pl.x, pl.z) + .75, -2.9); } } if (Q.get('fov')) { pl.fov = +Q.get('fov'); } if (Q.get('guide')) playGuide(Q.get('guide')); }
    if (k === 'bird') { setMode('bird'); orbit.az = +(v || .6); if (Q.get('el')) orbit.el = +Q.get('el'); if (Q.get('d')) orbit.dist = +Q.get('d'); }
    if (k === 'inspect') { setMode('walk'); openInspect(v); insp.auto = false; if (Q.get('d')) insp.dist = +Q.get('d'); if (Q.get('az')) insp.az = +Q.get('az'); }
    if (k === 'drone') { setMode('drone'); if (Q.get('at')) { const a = Q.get('at').split(',').map(Number); dr.x = a[0]; dr.z = a[1]; dr.y = a[2]; dr.yaw = a[3] || 0; dr.pitch = a[4] || -.3; } }
    if (k === 'tour') { $('#title').classList.remove('gone'); mode = 'title'; startTour(); }
    if (Q.get('keys')) setTimeout(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft' })); }, 200);
    if (k === 'panel') { setMode('walk'); setTimeout(() => SK.openModal(v), 50); }
    time = +(Q.get('t') || 3); setTimeout(() => { hudTick(1); inLight.intensity = inside ? .8 : 0; }, 300);
    if (Q.get('info')) setInterval(() => { $('#where').textContent = renderer.info.render.calls + ' calls · ' + Math.round(renderer.info.render.triangles / 1000) + 'k tri'; }, 300);
  }

  addEventListener('error', (e) => { const el = $('#err'); if (el) { el.textContent = (e.message || 'қате') + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno; el.style.display = 'block'; } });
  addEventListener('DOMContentLoaded', () => setTimeout(() => { try { boot(); } catch (e) { const el = $('#err'); el.textContent = e.message + ' | ' + (e.stack || '').split('\n').slice(0, 3).join(' | '); el.style.display = 'block'; console.error(e); } }, 60));
})();
