// Жануарлар мен құстар: нақты 3D модельдер (жылқы, түлкі, құтан, бүркіт) және егжей-тегжейлі су құстары
(function () {
  const T = THREE, SK = window.SK, { box, cyl, sph, cone, rnd } = SK;
  const S = (hex, r) => SK.M(hex, { smooth: 1, r: r ?? .7 });
  const ell = (rx, ry, rz, mat, x, y, z, p, ws, hs) => { const m = SK.mesh(new T.SphereGeometry(1, ws || 20, hs || 14), mat, x, y, z, p); m.scale.set(rx, ry, rz); return m; };
  const tube = (pts, r, mat, p, seg) => { const c = new T.CatmullRomCurve3(pts.map(a => new T.Vector3(a[0], a[1], a[2]))); return SK.mesh(new T.TubeGeometry(c, seg || 18, r, 10, false), mat, 0, 0, 0, p); };
  const turn = (o, want, k) => { let d = want - o.rotation.y; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; o.rotation.y += d * Math.min(1, k); };

  // ---------- GLB модельдерін жүктеу (base64 → file:// арқылы да ашылады) ----------
  function loadGLB() {
    const out = {}, src = window.GLB || {}; if (!T.GLTFLoader) return Promise.resolve(out);
    const L = new T.GLTFLoader();
    return Promise.all(Object.keys(src).map(n => new Promise(res => {
      try { const bin = atob(src[n]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); L.parse(u.buffer, '', g => { out[n] = g; res(); }, () => res()); } catch (e) { res(); }
    }))).then(() => out);
  }
  // модельді қажетті биіктікке келтіріп, табанын жерге қою
  function fit(obj, size, axis, yaw) {
    const w = new T.Group(), b = new T.Box3().setFromObject(obj), s = new T.Vector3(); b.getSize(s); const c = new T.Vector3(); b.getCenter(c);
    const k = size / (axis === 'len' ? Math.max(s.x, s.z) : s.y);
    obj.position.set(-c.x, -b.min.y, -c.z); const h = new T.Group(); h.add(obj); h.scale.setScalar(k); h.rotation.y = yaw || 0; w.add(h);
    w.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
    return w;
  }
  function cloneMorph(gltf, tint, flat) {
    const o = gltf.scene.clone(true);
    o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); if (flat !== undefined) { m.material.vertexColors = false; m.material.color.set(flat); } else if (tint) m.material.color.set(tint); m.material.roughness = .75; m.material.metalness = 0; } });
    return o;
  }

  // ---------- үйрек, қаз, аққу, бірқазан ----------
  function duck(o) {
    const g = new T.Group(), body = S(o.body), wing = S(o.wing), head = S(o.head, o.gloss ? .3 : .7), bill = S(o.bill, .5), dark = S(0x15120e);
    ell(.17, .13, .3, body, 0, .1, 0, g); ell(.15, .12, .16, S(o.chest), 0, .1, .17, g);
    for (const sx of [-1, 1]) { const w = ell(.05, .09, .24, wing, sx * .14, .15, -.04, g); w.rotation.z = sx * .25; if (o.spec) ell(.012, .03, .07, S(o.spec, .3), sx * .182, .14, -.06, g); }
    const tl = ell(.07, .02, .1, S(o.tail), 0, .17, -.32, g); tl.rotation.x = -.5; if (o.curl) { const c = tube([[0, .2, -.36], [0, .27, -.38], [0, .29, -.33]], .012, dark, g, 6); }
    const nl = o.neck || .12, sw = o.swan;
    const pts = sw ? [[0, .16, .22], [0, .34, .36], [0, .6, .34], [0, .78, .22], [0, .86, .28], [0, .84, .38]] : [[0, .16, .22], [0, .16 + nl * .6, .27], [0, .16 + nl, .29]];
    tube(pts, sw ? .042 : (o.neckR || .05), S(o.neckC || o.head), g, sw ? 22 : 8);
    const hy = pts[pts.length - 1][1], hz = pts[pts.length - 1][2];
    if (o.ring) cyl(.054, .056, .02, S(0xffffff), 0, .16 + nl * .45, .262, g, 14);
    ell(.068, .066, .082, head, 0, hy + .03, hz + .02, g, 16, 12);
    if (o.pel) { const b = ell(.03, .028, .2, bill, 0, hy, hz + .26, g); b.rotation.x = .25; const pouch = ell(.028, .06, .15, S(0xffc94d), 0, hy - .06, hz + .2, g); pouch.rotation.x = .25; }
    else { const b = ell(.036, .016, .07, bill, 0, hy + .012, hz + .12, g); if (sw) ell(.018, .018, .02, dark, 0, hy + .04, hz + .085, g, 8, 6); sph(.008, dark, 0, hy + .012, hz + .188, g, 6, 5); }
    for (const sx of [-1, 1]) { sph(.011, dark, sx * .052, hy + .05, hz + .055, g, 8, 6); sph(.004, S(0xffffff), sx * .058, hy + .054, hz + .06, g, 5, 4); }
    if (sw) for (const sx of [-1, 1]) { const w = ell(.04, .13, .26, S(0xfdfdfd), sx * .13, .22, -.06, g); w.rotation.z = sx * .35; w.rotation.x = -.2; }
    SK.bake(g, true); g.scale.setScalar(o.s || 1); return g;
  }
  const MALLARD = { body: 0xb9b3a6, chest: 0x6a3d24, wing: 0x8c8474, head: 0x146b3a, gloss: 1, bill: 0xe8c22e, tail: 0xf2f2f2, curl: 1, ring: 1, spec: 0x2a4fd0, neck: .13, s: 1.7 };
  const HEN = { body: 0x9a7650, chest: 0x8a6642, wing: 0x7a5a3a, head: 0x8a6a48, bill: 0xd9822b, tail: 0x6b4a2b, spec: 0x2a4fd0, neck: .12, s: 1.55 };
  const GOOSE = { body: 0xa9a08f, chest: 0xcfc8b8, wing: 0x8a8272, head: 0x8a8272, neckC: 0x8a8272, bill: 0xff8c42, tail: 0xffffff, neck: .3, neckR: .045, s: 2.3 };
  const SWAN = { body: 0xffffff, chest: 0xffffff, wing: 0xf4f4f4, head: 0xffffff, bill: 0xff6b2d, tail: 0xffffff, swan: 1, s: 2.9 };
  const PELICAN = { body: 0xfdf6ee, chest: 0xfdf6ee, wing: 0xe9dfd0, head: 0xfdf6ee, bill: 0xffb347, tail: 0x2a2a2a, neck: .34, neckR: .05, pel: 1, s: 3.2 };

  // ---------- құтан (қамыс арасында тұрады) ----------
  function heron(white) {
    const g = new T.Group(), c = S(white ? 0xfdfdfd : 0x8f98a6), w2 = S(white ? 0xf1f1f1 : 0x5d6674), leg = S(white ? 0x2a2a2a : 0x8a7a4a), dark = S(0x15161a);
    for (const sx of [-.06, .06]) { tube([[sx, 0, .02], [sx, .5, -.02], [sx, .98, .03]], .014, leg, g, 8); sph(.022, leg, sx, .5, -.02, g, 8, 6); for (const a of [-.5, 0, .5]) { const t = cyl(.006, .01, .12, leg, sx + Math.sin(a) * .05, .012, .05 + Math.cos(a) * .03, g, 5); t.rotation.x = Math.PI / 2; t.rotation.z = -a; } }
    const b = ell(.15, .17, .34, c, 0, 1.12, -.06, g); b.rotation.x = -.45;
    for (const sx of [-1, 1]) { const w = ell(.04, .13, .3, w2, sx * .12, 1.12, -.1, g); w.rotation.x = -.5; }
    const tl = ell(.07, .02, .14, w2, 0, .94, -.36, g); tl.rotation.x = -.7;
    for (let i = 0; i < 5; i++) { const f = cone(.012, .16, c, (i - 2) * .03, 1.12, .2, g, 5); f.rotation.x = 2.6; }
    const neck = new T.Group(); neck.position.set(0, 1.26, .16); neck.userData.keep = true;
    tube([[0, 0, 0], [0, .12, .16], [0, .32, .12], [0, .5, .02], [0, .68, .06], [0, .74, .14]], .034, c, neck, 20);
    ell(.05, .048, .075, c, 0, .76, .17, neck, 14, 10);
    const bk = cone(.022, .3, S(0xf2b632, .5), 0, .75, .38, neck, 8); bk.rotation.x = Math.PI / 2;
    if (!white) { const st = ell(.02, .012, .09, dark, 0, .8, .14, neck, 8, 6); const cr = cone(.008, .2, dark, 0, .8, .0, neck, 5); cr.rotation.x = -1.9; }
    for (const sx of [-1, 1]) { sph(.01, S(0xffd23f, .3), sx * .04, .775, .2, neck, 8, 6); sph(.005, dark, sx * .046, .776, .204, neck, 6, 5); }
    g.add(neck); SK.bake(neck, true); SK.bake(g, true); g.userData.neck = neck; return g;
  }

  // ---------- қой мен елік: тегіс, буынды аяқты денелер ----------
  function quad(o) {
    const g = new T.Group(), body = S(o.c, .85), dk = S(o.c2), L = o.len, R = o.r, lg = o.leg, by = lg + R * .92;
    ell(R, R * .96, L * .5, body, 0, by, 0, g); ell(R * .93, R * .98, L * .26, body, 0, by + R * .04, L * .26, g); ell(R * .95, R, L * .26, body, 0, by + R * .02, -L * .26, g);
    if (o.belly) ell(R * .8, R * .6, L * .42, S(o.belly, .85), 0, by - R * .42, 0, g);
    if (o.wool) for (let i = 0; i < 46; i++) { const a = rnd(0, 6.283), u = rnd(-1, 1), k = Math.sqrt(1 - u * u * .8); ell(R * rnd(.3, .42), R * rnd(.28, .4), R * rnd(.3, .44), body, Math.cos(a) * R * .82 * k, by + Math.sin(a) * R * .8 * k + R * .08, u * L * .5, g, 10, 8); }
    if (o.rump) ell(R * .6, R * .62, R * .3, S(o.rump, .85), 0, by + R * .05, -L * .5, g);
    const legs = [];
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const p = new T.Group(); p.position.set(sx * R * .52, lg + R * .3, sz * L * .34); p.userData.keep = true; const up = (lg + R * .3) * .5, lr = o.legR;
      cyl(lr * 1.55, lr, up, sz > 0 ? body : body, 0, -up / 2, 0, p, 10); sph(lr * 1.02, dk, 0, -up, 0, p, 8, 6); cyl(lr * .95, lr * .75, up * .92, dk, 0, -up * 1.46, 0, p, 8); cyl(lr * .9, lr * 1.05, lr * 1.3, S(0x1c1814, .5), 0, -up * 2 + lr * .6, .01, p, 8);
      g.add(p); SK.bake(p, true); legs.push(p);
    }
    const neck = new T.Group(); neck.position.set(0, by + R * .45, L * .42); neck.userData.keep = true; neck.rotation.x = o.neckA;
    cyl(R * .36, R * .58, o.neck, body, 0, o.neck / 2, 0, neck, 12);
    const head = new T.Group(); head.position.set(0, o.neck, 0); head.rotation.x = o.headA;
    const hc = S(o.headC || o.c, .8); ell(R * .36, o.head * .5, R * .4, hc, 0, o.head * .28, 0, head, 14, 10); ell(R * .24, o.head * .36, R * .27, hc, 0, o.head * .68, .01, head, 12, 9); sph(R * .1, S(0x15120e, .4), 0, o.head * 1.0, .02, head, 8, 6);
    for (const sx of [-1, 1]) { const e = ell(R * .09, R * (o.ear || .3), R * .16, hc, sx * R * .34, -.02, -R * .2, head, 10, 8); e.rotation.z = sx * (o.wool ? 1.3 : .5); e.rotation.x = -.3; sph(R * .075, S(0x15120e, .2), sx * R * .3, o.head * .34, R * .22, head, 8, 6); }
    if (o.horns) for (const sx of [-1, 1]) { tube([[sx * R * .16, -.02, -R * .3], [sx * R * .2, -.02, -R * .3 - o.horns * .6], [sx * R * .3, .02, -R * .3 - o.horns]], .014, S(0x4a3a2a), head, 6); const f = cyl(.008, .012, o.horns * .4, S(0x4a3a2a), sx * R * .2, .05, -R * .3 - o.horns * .55, head, 5); f.rotation.x = .3; }
    neck.add(head); g.add(neck); SK.bake(neck, true);
    const tail = new T.Group(); tail.position.set(0, by + R * .5, -L * .52); tail.userData.keep = true; ell(R * .16, R * .26, R * .14, o.rump ? S(o.rump) : body, 0, -R * .1, -.02, tail, 8, 6); g.add(tail); SK.bake(tail, true);
    SK.bake(g, true); g.userData.q = { legs, neck, tail, neckA: o.neckA }; g.scale.setScalar(o.s || 1); return g;
  }
  const SHEEP = (s) => quad({ c: 0xf2eee2, c2: 0x2e2620, headC: 0x2e2620, len: 1.05, r: .34, leg: .34, legR: .04, neck: .24, head: .3, neckA: .85, headA: .9, wool: 1, ear: .3, s });
  const DEER = (s, horns) => quad({ c: 0xb5793f, c2: 0x7d5530, belly: 0xe6d3b0, rump: 0xf7f1e3, len: 1.2, r: .25, leg: .72, legR: .032, neck: .62, head: .36, neckA: .5, headA: 1.15, ear: .55, horns: horns ? .3 : 0, s });
  function legsSwing(g, ph, amp) { const q = g.userData.q; q.legs[0].rotation.x = q.legs[3].rotation.x = Math.sin(ph) * amp; q.legs[1].rotation.x = q.legs[2].rotation.x = -Math.sin(ph) * amp; }
  function graze(g, t, off) { const q = g.userData.q, k = Math.sin(t * .35 + off); q.neck.rotation.x = q.neckA + (k > 0 ? 1.2 * Math.min(1, k * 2.4) + Math.sin(t * 6 + off) * .04 : 0); q.tail.rotation.z = Math.sin(t * 3 + off) * .5; for (const l of q.legs) l.rotation.x *= .9; }

  function follow(obj, pts, speed, step, y) {
    let seg = 0, tt = rnd(0, 1), ph = rnd(0, 6); const n = pts.length; obj.position.set(pts[0][0], 0, pts[0][1]);
    SK.anim.push((t, dt) => { const a = pts[seg], b = pts[(seg + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; tt += speed * dt / len; if (tt >= 1) { tt = 0; seg = (seg + 1) % n; return; }
      const x = a[0] + (b[0] - a[0]) * tt, z = a[1] + (b[1] - a[1]) * tt; obj.position.set(x, y !== undefined ? y : SK.groundH(x, z), z); turn(obj, Math.atan2(b[0] - a[0], b[1] - a[1]), dt * 3); ph += dt * speed * 5; if (step) step(obj, ph, t); });
  }
  const loop = (cx, cz, rx, rz, n, ph) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + ph; p.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); } return p; };

  // ---------- сахнаға орналастыру ----------
  SK.buildAnimals = function (scene) {
    const add = (o) => { scene.add(o); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); return o; };
    const bob = (g, ph, t) => { g.position.y = -.035 + Math.sin(t * 2 + ph) * .02; g.rotation.z = Math.sin(t * 1.6 + ph) * .03; };
    // су құстары
    for (let i = 0; i < 7; i++) follow(add(duck(i % 3 === 1 ? HEN : MALLARD)), loop(-20, 14, 11 + i * 1.5, 7 + i * 1.1, 14, i * .5), .65, bob, 0);
    for (let i = 0; i < 4; i++) follow(add(duck(GOOSE)), loop(-66, -20, 14 + i * 2, 9 + i * 1.5, 12, i * .5 + 1), .6, bob, 0);
    for (let i = 0; i < 3; i++) follow(add(duck(SWAN)), loop(-42, -40, 10 + i * 3, 13 + i * 2, 12, i * 2.2), .5, bob, 0);
    follow(add(duck(PELICAN)), loop(-74, 8, 10, 12, 12, 0), .45, bob, 0); follow(add(duck(PELICAN)), loop(-70, 4, 7, 9, 12, 2), .4, bob, 0);
    // құтандар
    [[-26.5, 33.5, 1, .5], [-64, 30.5, 0, 2.2], [-50, -4.5, 1, 4], [8.6, 22.5, 0, 3.6], [-14, 34.2, 0, 1.2], [-86, 14, 1, 5]].forEach(([x, z, w, ry], i) => {
      const h = add(heron(w)); h.scale.setScalar(.66); h.position.set(x, Math.max(SK.terrainH(x, z), -.45), z); h.rotation.y = ry;
      SK.anim.push((t) => { const k = Math.sin(t * .4 + i * 2); h.userData.neck.rotation.x = k > .7 ? (k - .7) * 3.4 : Math.sin(t * .9 + i) * .05; h.userData.neck.rotation.y = Math.sin(t * .3 + i * 1.3) * .5; });
    });
    // қой отары
    for (let i = 0; i < 10; i++) { const sh = add(SHEEP(rnd(.9, 1.15))); const cx = -30 + rnd(-10, 10), cz = 82 + rnd(-8, 8), off = rnd(0, 9), r = rnd(1.5, 4); let lx = cx, lz = cz;
      SK.anim.push((t, dt) => { const a = t * .1 + off, x = cx + Math.cos(a) * r, z = cz + Math.sin(a * 1.3) * r; sh.position.set(x, SK.groundH(x, z), z); const dx = x - lx, dz = z - lz; if (dx * dx + dz * dz > 1e-7) turn(sh, Math.atan2(dx, dz), dt * 2); lx = x; lz = z; legsSwing(sh, t * 4 + off, .2); graze(sh, t, off); }); }
    // еліктер
    [[-128, 48, 1, 1], [-134, 54, .92, 0], [-124, 56, .62, 0], [-112, 70, .95, 0]].forEach(([x, z, s, hn], i) => { const d = add(DEER(s, hn)); d.position.set(x, SK.groundH(x, z), z); d.rotation.y = 1 + i * 1.4; SK.anim.push((t) => { graze(d, t * 1.1, i * 2); d.userData.q.legs.forEach(l => l.rotation.x = 0); }); });

    loadGLB().then((G) => {
      const mixers = []; SK.anim.push((t, dt) => { for (const m of mixers) m.update(dt); });
      const play = (root, gltf, name) => { const mx = new T.AnimationMixer(root), clip = name ? T.AnimationClip.findByName(gltf.animations, name) : gltf.animations[0]; const a = mx.clipAction(clip || gltf.animations[0]); a.play(); mixers.push(mx); return a; };
      // --- жылқылар: шауып жүрген үйір және көл жағасында жайылып жүргендер ---
      if (G.horse) {
        const coats = [null, 0xe8c9a0, 0x8f6a4f, 0xffffff, 0xc7a27a, 0x9c8a80, 0xf2dfc0];
        const mk = (i, h) => { const m = cloneMorph(G.horse, coats[i % coats.length]); const w = fit(m, h, 'h', 0); add(w); const act = play(m, G.horse); act.time = rnd(0, 1); return { w, act }; };
        // шауып жүрген үйір
        const herd = [[-70, 118], [-10, 128], [44, 118], [60, 104], [20, 100], [-40, 110], [-100, 100], [-124, 84], [-104, 100]];
        for (let i = 0; i < 5; i++) { const { w, act } = mk(i, i === 4 ? 1.35 : rnd(1.85, 2.05)); const off = [(i % 2 ? 1 : -1) * (1.5 + i * .9), -i * 2.6]; act.timeScale = 1.05;
          follow(w, herd.map(([x, z]) => [x + off[0], z + off[1] * .5]), 9.5); }
        // көл жағасындағы жылқылар: баяу жүреді, тоқтап тұрады
        [[-8, 30, 5, 2.0], [-14, 37, 6, 1.9], [-3, 40, 0, 2.05], [-11, 33, 4, 1.3]].forEach(([x, z, ci, h], i) => {
          const { w, act } = mk(ci, h); let wx = x, wz = z, tx = x, tz = z, wait = rnd(2, 6); w.position.set(x, SK.groundH(x, z), z); w.rotation.y = rnd(0, 6);
          SK.anim.push((t, dt) => { wait -= dt; if (wait < 0) { tx = x + rnd(-14, 14); tz = z + rnd(-5, 12); wait = rnd(8, 16); }
            const dx = tx - wx, dz = tz - wz, d = Math.hypot(dx, dz);
            if (d < .6) { wait = -1; return; }
            wx += dx / d * dt * 3.4; wz += dz / d * dt * 3.4; w.position.set(wx, SK.groundH(wx, wz), wz); turn(w, Math.atan2(dx, dz), dt * 2); act.timeScale = .6; });
        });
      }
      // --- түлкі ---
      if (G.fox) { const w = fit(G.fox.scene, 1.35, 'len', 0); G.fox.scene.traverse(m => { if (m.isMesh) { m.material.roughness = .8; m.material.metalness = 0; } }); add(w); const a = play(G.fox.scene, G.fox, 'Run'); a.timeScale = 1.1;
        follow(w, [[-60, 104], [-20, 116], [20, 104], [10, 92], [-30, 110], [-66, 96], [-90, 84]], 4.2); }
      // --- ұшып жүрген ақ құтандар мен шағалалар ---
      if (G.stork) for (let i = 0; i < 8; i++) {
        const small = i >= 3, m = cloneMorph(G.stork, small ? 0xffffff : null), w = fit(m, small ? 1.5 : 3.0, 'len', 0); add(w); const a = play(m, G.stork); a.time = rnd(0, 1); a.timeScale = small ? 1.7 : 1;
        const cx = -40 + rnd(-24, 24), cz = -10 + rnd(-14, 14), r = rnd(20, 48), y = small ? rnd(8, 18) : rnd(20, 34), sp = rnd(.16, .26) * (i % 2 ? 1 : -1), off = i * 1.3;
        SK.anim.push((t) => { const an = t * sp + off; w.position.set(cx + Math.cos(an) * r, y + Math.sin(t * .4 + off) * 1.6, cz + Math.sin(an) * r * .8); w.rotation.y = Math.atan2(-Math.sin(an) * sp, Math.cos(an) * .8 * sp); w.rotation.z = 0; });
      }
      // --- бүркіт пен күйкентай (жыртқыш құстар) ---
      if (G.parrot) [[-110, -40, 50, 64, .1, 4.4, 0x4a3524], [20, 60, 30, 32, -.15, 2.2, 0x9a5a34], [-60, 70, 40, 46, .12, 3.4, 0x3a2a20]].forEach(([cx, cz, r, y, sp, size, col], i) => {
        const m = cloneMorph(G.parrot, null, col), w = fit(m, size, 'len', 0); add(w); const a = play(m, G.parrot); a.timeScale = .55;
        SK.anim.push((t) => { const an = t * sp + i * 2; w.position.set(cx + Math.cos(an) * r, y + Math.sin(t * .3 + i) * 2, cz + Math.sin(an) * r * .8); w.rotation.y = Math.atan2(-Math.sin(an) * sp, Math.cos(an) * .8 * sp); });
      });
      SK.animalsReady = true;
    });
  };
})();
