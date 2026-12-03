// Тіршілік: адамдар, жануарлар, құстар, сүліктер
(function () {
  const T = THREE, SK = window.SK, { M, box, cyl, sph, cone, rnd } = SK;

  // ---------- адам ----------
  SK.person = function (o) {
    o = o || {}; const g = new T.Group(), s = o.s || 1;
    const skin = M(o.skin || 0xf0c39c, { smooth: 1 }), shirt = M(o.shirt || 0x2f9ad6), pants = M(o.pants || 0x34495e), hair = M(o.hair || 0x1d1512), shoe = M(0x2b2b2b);
    const limb = (x, y, len, r, mat, endMat, endR) => { const p = new T.Group(); p.position.set(x, y, 0); p.userData.keep = true; cyl(r, r * .85, len, mat, 0, -len / 2, 0, p, 8); if (endMat) { const e = sph(endR, endMat, 0, -len - endR * .4, endR > .08 ? .05 : 0, p, 8, 6); if (endR > .08) e.scale.set(1, .7, 1.6); } g.add(p); SK.bake(p); return p; };
    const legL = limb(-.11, .86, .78, .085, o.dress ? skin : pants, shoe, .095), legR = limb(.11, .86, .78, .085, o.dress ? skin : pants, shoe, .095);
    const armL = limb(-.29, 1.42, .58, .062, o.sleeve === false ? skin : shirt, skin, .07), armR = limb(.29, 1.42, .58, .062, o.sleeve === false ? skin : shirt, skin, .07);
    cyl(.2, .24, .66, shirt, 0, 1.17, 0, g, 10);
    if (o.dress) cyl(.22, .4, .62, shirt, 0, .78, 0, g, 12); else cyl(.23, .22, .2, pants, 0, .86, 0, g, 10);
    if (o.coat) { cyl(.25, .3, .7, M(0xffffff), 0, .98, 0, g, 10); }
    if (o.vest) cyl(.215, .245, .5, M(o.vest), 0, 1.22, 0, g, 10);
    cyl(.07, .07, .1, skin, 0, 1.54, 0, g, 8);
    sph(.21, skin, 0, 1.76, 0, g, 16, 12);
    const eye = M(0x1b1b1b, { smooth: 1 }); sph(.028, eye, -.075, 1.79, .19, g, 6, 5); sph(.028, eye, .075, 1.79, .19, g, 6, 5);
    const mouth = box(.09, .018, .02, M(0xb8483d), 0, 1.68, .2, g);
    const h = sph(.222, hair, 0, 1.8, -.035, g, 14, 10); h.scale.set(1, .92, 1);
    if (o.long) { const hl = sph(.2, hair, 0, 1.5, -.13, g, 10, 8); hl.scale.set(.95, 1.7, .5); }
    if (o.hat === 'taqiya') cyl(.17, .2, .13, M(o.hatC || 0x1c3faa), 0, 1.99, 0, g, 12);
    if (o.hat === 'sun') { cyl(.36, .38, .03, M(o.hatC || 0xf2e6c9), 0, 1.96, 0, g, 16); cyl(.18, .2, .14, M(o.hatC || 0xf2e6c9), 0, 2.03, 0, g, 12); }
    if (o.hat === 'cap') { cyl(.21, .22, .1, M(o.hatC || 0xff6b4a), 0, 1.95, 0, g, 12); box(.3, .03, .2, M(o.hatC || 0xff6b4a), 0, 1.92, .22, g); }
    if (o.pack) box(.34, .46, .2, M(o.pack), 0, 1.2, -.3, g);
    if (o.staff) { const st = cyl(.03, .03, 1.9, M(0x7a5230), .36, .95, .15, g, 5); }
    SK.bake(g, true);
    g.scale.setScalar(s); g.userData.parts = { legL, legR, armL, armR }; g.userData.h = s;
    return g;
  };
  function animWalk(g, ph, amp) { const p = g.userData.parts, a = Math.sin(ph) * amp; p.legL.rotation.x = a; p.legR.rotation.x = -a; p.armL.rotation.x = -a * .8; p.armR.rotation.x = a * .8; }

  // тұйық жол бойымен жүру
  function follow(obj, pts, speed, opt) {
    opt = opt || {}; let seg = 0, tt = rnd(0, 1), ph = rnd(0, 6), pause = 0; const n = pts.length;
    obj.position.set(pts[0][0], 0, pts[0][1]);
    SK.anim.push((t, dt) => {
      if (pause > 0) { pause -= dt; if (opt.idle) opt.idle(obj, t); return; }
      const a = pts[seg], b = pts[(seg + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      tt += speed * dt / len; if (tt >= 1) { tt = 0; seg = (seg + 1) % n; if (opt.pause && rnd() < opt.pause) pause = rnd(2, 6); return; }
      const x = a[0] + (b[0] - a[0]) * tt, z = a[1] + (b[1] - a[1]) * tt;
      obj.position.x = x; obj.position.z = z; obj.position.y = (opt.y !== undefined ? opt.y : SK.groundH(x, z)) + (opt.dy || 0);
      const want = Math.atan2(b[0] - a[0], b[1] - a[1]); let d = want - obj.rotation.y; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; obj.rotation.y += d * Math.min(1, dt * 4);
      ph += dt * speed * (opt.stride || 5); if (opt.step) opt.step(obj, ph, t);
    });
  }

  // ---------- төрт аяқты жануар ----------
  SK.quad = function (o) {
    const g = new T.Group(), body = M(o.c), dark = M(o.c2 || o.c), L = o.len, R = o.r, lg = o.leg;
    const b = SK.mesh(new T.SphereGeometry(1, 12, 9), body, 0, lg + R * .9, 0, g); b.scale.set(R, R * .95, L / 2);
    if (o.fluffy) for (let i = 0; i < 7; i++) { const f = SK.mesh(new T.IcosahedronGeometry(R * rnd(.55, .75), 1), body, rnd(-.3, .3) * R, lg + R * rnd(.8, 1.4), rnd(-.45, .45) * L, g); }
    const legs = [];
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const p = new T.Group(); p.position.set(sx * R * .55, lg + R * .35, sz * L * .36); p.userData.keep = true; cyl(o.legR || .06, (o.legR || .06) * .8, lg + R * .3, dark, 0, -(lg + R * .3) / 2, 0, p, 6); if (o.hoof) cyl(.07, .08, .1, M(o.hoof), 0, -(lg + R * .3), 0, p, 6); g.add(p); SK.bake(p); legs.push(p); }
    const neck = new T.Group(); neck.position.set(0, lg + R * 1.35, L * .42); neck.userData.keep = true; neck.rotation.x = o.neckA ?? .5;
    cyl(R * .42, R * .55, o.neck, body, 0, o.neck / 2, 0, neck, 8);
    const head = new T.Group(); head.position.set(0, o.neck, 0); head.rotation.x = o.headA ?? .9;
    const hd = SK.mesh(new T.SphereGeometry(1, 10, 8), o.headC ? M(o.headC) : body, 0, o.head * .35, 0, head); hd.scale.set(R * .42, o.head * .62, R * .46);
    for (const sx of [-1, 1]) { const e = cone(R * .13, R * .4, dark, sx * R * .28, -.02, -R * .32, head, 5); e.rotation.x = -1.2; sph(.03, M(0x111111), sx * R * .33, o.head * .3, R * .1, head, 5, 4); }
    if (o.horns) for (const sx of [-1, 1]) { const hn = cyl(.015, .035, o.horns, M(0x3a2e22), sx * R * .2, -.05, -R * .55, head, 5); hn.rotation.x = -1.3; hn.position.y += 0; }
    if (o.mane) { const mn = box(.06, o.neck * 1.05, .16, M(o.mane), 0, o.neck * .5, -R * .5, neck); }
    neck.add(head); g.add(neck); SK.bake(neck);
    const tail = new T.Group(); tail.position.set(0, lg + R * 1.3, -L * .5); tail.userData.keep = true;
    if (o.tail === 'long') { const tm = cyl(.05, .11, lg * .9, M(o.mane || o.c2 || o.c), 0, -lg * .42, -.08, tail, 6); tm.rotation.x = .2; }
    else if (o.tail === 'bushy') { const tm = SK.mesh(new T.SphereGeometry(1, 8, 6), body, 0, 0, -L * .3, tail); tm.scale.set(R * .4, R * .4, L * .34); const tp = sph(R * .28, M(0xffffff), 0, 0, -L * .58, tail, 6, 5); }
    else sph(R * .22, M(o.c2 || o.c), 0, 0, -.03, tail, 6, 5);
    g.add(tail); SK.bake(tail);
    SK.bake(g, true);
    g.userData.q = { legs, neck, tail, neckA: o.neckA ?? .5 };
    g.scale.setScalar(o.s || 1);
    return g;
  };
  function animQuad(g, ph, amp) { const q = g.userData.q; q.legs[0].rotation.x = Math.sin(ph) * amp; q.legs[3].rotation.x = Math.sin(ph) * amp; q.legs[1].rotation.x = -Math.sin(ph) * amp; q.legs[2].rotation.x = -Math.sin(ph) * amp; q.tail.rotation.z = Math.sin(ph * .7) * .3; }
  function graze(g, t, off) { const q = g.userData.q, k = Math.sin(t * .35 + off); q.neck.rotation.x = q.neckA + (k > 0 ? 1.25 * Math.min(1, k * 2.4) + Math.sin(t * 6 + off) * .04 : 0); q.tail.rotation.z = Math.sin(t * 2 + off) * .4; for (const l of q.legs) l.rotation.x *= .9; }

  const HORSE = (c, mane, s) => SK.quad({ c, c2: c, mane, len: 2.0, r: .46, leg: .95, neck: 1.0, head: .62, neckA: .65, headA: 1.0, tail: 'long', hoof: 0x222222, legR: .075, s });
  const SHEEP = (s) => SK.quad({ c: 0xf4f1e6, c2: 0x3a3028, headC: 0x3a3028, len: 1.1, r: .36, leg: .38, neck: .3, head: .34, neckA: .9, headA: .8, fluffy: 1, legR: .05, s });
  const FOX = () => SK.quad({ c: 0xe8742a, c2: 0x3a2a20, len: 1.0, r: .2, leg: .32, neck: .28, head: .34, neckA: 1.0, headA: .7, tail: 'bushy', legR: .04 });
  const DEER = (s) => SK.quad({ c: 0xb9824a, c2: 0x7a5230, len: 1.3, r: .3, leg: .8, neck: .7, head: .4, neckA: .5, headA: 1.1, horns: .35, legR: .045, s });

  // ---------- құстар ----------
  function waterBird(o) { // үйрек, қаз, аққу, бірқазан
    const g = new T.Group(), body = M(o.c), s = o.s || 1;
    const b = SK.mesh(new T.SphereGeometry(1, 10, 8), body, 0, .16, 0, g); b.scale.set(.2, .17, .36);
    const tl = cone(.1, .28, M(o.c2 || o.c), 0, .24, -.36, g, 5); tl.rotation.x = -1.9;
    for (const sx of [-1, 1]) { const w = SK.mesh(new T.SphereGeometry(1, 8, 6), M(o.c2 || o.c), sx * .16, .2, -.03, g); w.scale.set(.06, .12, .27); }
    const nl = o.neck || .22, segs = o.swan ? 5 : 2; let px = 0, py = .26, pz = .26;
    for (let i = 0; i < segs; i++) { const k = i / segs, a = o.swan ? 1.0 - k * 2.3 : .25; const dy = Math.cos(a) * nl / segs, dz = Math.sin(a) * nl / segs; const c = cyl(.05, .06, nl / segs * 1.25, body, 0, py + dy / 2, pz + dz / 2, g, 6); c.rotation.x = a; py += dy; pz += dz; }
    const hd = sph(.09, o.head ? M(o.head) : body, 0, py + .04, pz + .02, g, 8, 6);
    const bk = cone(o.pel ? .05 : .035, o.pel ? .42 : .16, M(o.beak || 0xf39c12), 0, py + .01, pz + (o.pel ? .28 : .15), g, 5); bk.rotation.x = Math.PI / 2 + (o.pel ? .25 : 0);
    sph(.016, M(0x111111), -.06, py + .07, pz + .06, g, 4, 3); sph(.016, M(0x111111), .06, py + .07, pz + .06, g, 4, 3);
    SK.bake(g, true); g.scale.setScalar(s); return g;
  }
  function heron(white) { // құтан
    const g = new T.Group(), c = M(white ? 0xfdfdfd : 0x4a4f58), lg = M(0x2e2e2e);
    for (const sx of [-.07, .07]) cyl(.018, .018, 1.0, lg, sx, .5, 0, g, 5);
    const b = SK.mesh(new T.SphereGeometry(1, 10, 8), c, 0, 1.15, -.05, g); b.scale.set(.17, .2, .36); b.rotation.x = -.5;
    const neck = new T.Group(); neck.position.set(0, 1.27, .2); neck.userData.keep = true;
    const n1 = cyl(.04, .05, .42, c, 0, .18, .08, neck, 6); n1.rotation.x = .45; const n2 = cyl(.035, .04, .4, c, 0, .52, .1, neck, 6); n2.rotation.x = -.35;
    sph(.07, c, 0, .74, .06, neck, 8, 6); const bk = cone(.03, .34, M(0xf2b632), 0, .73, .28, neck, 5); bk.rotation.x = Math.PI / 2; sph(.014, M(0x111111), -.05, .76, .1, neck, 4, 3); sph(.014, M(0x111111), .05, .76, .1, neck, 4, 3);
    g.add(neck); SK.bake(neck, true); SK.bake(g, true); g.userData.neck = neck; return g;
  }
  function flyer(o) { // шағала, бүркіт
    const g = new T.Group(), c = M(o.c), w2 = M(o.c2 || o.c);
    const b = SK.mesh(new T.SphereGeometry(1, 8, 6), c, 0, 0, 0, g); b.scale.set(.1, .09, .32);
    sph(.075, o.head ? M(o.head) : c, 0, .03, .3, g, 6, 5); const bk = cone(.03, .12, M(0xf2b632), 0, .02, .4, g, 4); bk.rotation.x = Math.PI / 2;
    const tl = box(.16, .02, .22, w2, 0, 0, -.36, g);
    const wings = [];
    for (const sx of [-1, 1]) { const p = new T.Group(); p.userData.keep = true; const sh = new T.Shape(); sh.moveTo(0, -.12); sh.lineTo(sx * .55, -.16); sh.lineTo(sx * 1.05, -.02); sh.lineTo(sx * .6, .12); sh.lineTo(0, .14); sh.closePath(); const wm = new T.Mesh(new T.ShapeGeometry(sh), M(o.c2 || o.c, { side: 1 })); wm.rotation.x = -Math.PI / 2; p.add(wm); g.add(p); wings.push(p); }
    SK.bake(g, true); g.scale.setScalar(o.s || 1); g.userData.wings = wings; return g;
  }
  function circleFly(obj, cx, cz, r, y, speed, flap, off) {
    SK.anim.push((t) => { const a = t * speed + off; obj.position.set(cx + Math.cos(a) * r, y + Math.sin(t * .4 + off) * 2, cz + Math.sin(a) * r * .8); obj.rotation.y = -a + (speed > 0 ? 0 : Math.PI); obj.rotation.z = -.25 * Math.sign(speed);
      const f = flap > 0 ? Math.sin(t * flap + off) * .6 : Math.sin(t * .8 + off) * .08; obj.userData.wings[0].rotation.z = -f; obj.userData.wings[1].rotation.z = f; });
  }
  function butterfly(scene, x, z, col) {
    const g = new T.Group(), m = M(col, { side: 1 }); const wings = [];
    for (const sx of [-1, 1]) { const p = new T.Group(); const w = new T.Mesh(new T.CircleGeometry(.14, 6), m); w.position.x = sx * .12; w.rotation.x = -Math.PI / 2; p.add(w); g.add(p); wings.push(p); }
    scene.add(g); const off = rnd(0, 9);
    SK.anim.push((t) => { g.position.set(x + Math.sin(t * .5 + off) * 3, SK.groundH(x, z) + 1.1 + Math.sin(t * 1.7 + off) * .4, z + Math.cos(t * .37 + off) * 3); g.rotation.y = t * .8 + off; const f = Math.sin(t * 16 + off) * 1.0; wings[0].rotation.z = f; wings[1].rotation.z = -f; });
  }

  // ---------- сүлік ----------
  let leechTex;
  function leechTexture() {
    return leechTex || (leechTex = SK.canvasTex(1024, 256, (g, W, H) => {
      // v бойынша: 0..0.5 — арқасы (ортасы 0.25), 0.5..1 — бауыры
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a3216'); gr.addColorStop(.25, '#241f0e'); gr.addColorStop(.5, '#4a3f1a'); gr.addColorStop(.75, '#8c7230'); gr.addColorStop(1, '#3a3216'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // арқадағы қызғылт-сары жолақтар мен қара дақтар
      for (const v of [.13, .2, .3, .37]) { g.strokeStyle = v === .2 || v === .3 ? '#f08a1e' : '#c9661f'; g.lineWidth = v === .2 || v === .3 ? 15 : 8; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, v * H + Math.sin(x * .09) * 2.5); g.stroke(); }
      g.fillStyle = '#0d0d08'; for (let x = 6; x < W; x += 21) { for (const v of [.2, .3]) { g.beginPath(); g.ellipse(x, v * H, 5, 3.4, 0, 0, 6.3); g.fill(); } g.beginPath(); g.ellipse(x + 10, .25 * H, 3.5, 2.6, 0, 0, 6.3); g.fill(); }
      g.fillStyle = 'rgba(30,26,10,.6)'; for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(rnd(0, W), rnd(.55, .95) * H, rnd(1, 3), 0, 6.3); g.fill(); }
      // сақиналар
      for (let x = 0; x < W; x += 10.24) { g.strokeStyle = 'rgba(0,0,0,.34)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.strokeStyle = 'rgba(255,240,180,.10)'; g.beginPath(); g.moveTo(x + 4, 0); g.lineTo(x + 4, H); g.stroke(); }
    }));
  }
  // rings × sides торы; update(t) денені толқындатады
  SK.makeLeech = function (rings, sides, detail) {
    const tex = leechTexture(), n = rings * (sides + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
    for (let i = 0; i < rings; i++) for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; uv[k * 2] = i / (rings - 1); uv[k * 2 + 1] = 1 - j / sides; if (i < rings - 1 && j < sides) { const a = k, b = k + sides + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const mat = new T.MeshPhysicalMaterial({ map: tex, bumpMap: tex, bumpScale: .01, roughness: .36, metalness: 0, clearcoat: .4, clearcoatRoughness: .3 });
    const mesh = new T.Mesh(geo, mat); mesh.castShadow = true;
    const g = new T.Group(); g.add(mesh);
    // u: 0 — артқы сорғыш, 1 — бас жағы
    const width = (u) => { const m = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, .03 + .95 * u))), .5); let w = .105 * m * (1 - .5 * u); if (u < .1) w = Math.max(w, .075 * Math.sin(u / .1 * Math.PI / 2) + .0); if (u > .93) w = Math.max(w * 1, .03 * Math.cos((u - .93) / .07 * Math.PI / 2) + .004); return w; };
    g.userData.update = function (t, amp, freq, stretch) {
      const len = 1 * (stretch || 1);
      for (let i = 0; i < rings; i++) {
        const u = i / (rings - 1), z = (u - .5) * len, w = width(u) / Math.sqrt(stretch || 1), env = .25 + .75 * u * (1 - u) * 4 * .6 + .3 * (1 - u);
        const y0 = Math.sin(u * freq * 6.283 - t) * amp * env, dy = Math.cos(u * freq * 6.283 - t) * amp * env * freq * 6.283 / len, ca = 1 / Math.sqrt(1 + dy * dy), sa = dy * ca;
        for (let j = 0; j <= sides; j++) { const a = j / sides * 6.283, cx = Math.cos(a) * w, cyv = Math.sin(a) * w * (Math.sin(a) > 0 ? .56 : .4), k = (i * (sides + 1) + j) * 3; pos[k] = -cx; pos[k + 1] = y0 + cyv * ca; pos[k + 2] = z - cyv * sa; }
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
      // тігіс бойындағы нормальдарды теңестіру
      const nr = geo.attributes.normal; for (let i = 0; i < rings; i++) { const a = i * (sides + 1), b = a + sides; const x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), zz = nr.getZ(a) + nr.getZ(b), l = Math.hypot(x, y, zz) || 1; nr.setXYZ(a, x / l, y / l, zz / l); nr.setXYZ(b, x / l, y / l, zz / l); }
      if (g.userData.suck) { const u = 1 / (rings - 1); g.userData.suck.position.set(0, Math.sin(-t) * amp * .55 - .02, -.5 * len + .035); g.userData.eyes.position.set(0, Math.sin(.95 * freq * 6.283 - t) * amp * .34 + width(.95) * .5, .45 * len); }
    };
    if (detail) {
      const suck = new T.Mesh(new T.CylinderGeometry(.06, .05, .022, 20), new T.MeshPhysicalMaterial({ color: 0x5a4a22, roughness: .4, clearcoat: .6 })); suck.rotation.x = Math.PI / 2 - .95; g.add(suck); g.userData.suck = suck;
      const eyes = new T.Group(); for (let i = 0; i < 5; i++) { const a = (i - 2) * .32; const e = new T.Mesh(new T.SphereGeometry(.0045, 6, 5), new T.MeshBasicMaterial({ color: 0x050505 })); e.position.set(Math.sin(a) * .016, 0, Math.cos(a) * .012); eyes.add(e); } g.add(eyes); g.userData.eyes = eyes;
    } else { g.userData.suck = null; }
    g.userData.update(0, .05, 1.5, 1);
    return g;
  };
  function buildLeeches(scene) {
    const L = SK.LAKE; SK.leeches = [];
    for (let i = 0; i < 28; i++) {
      const l = SK.makeLeech(22, 8, false); const s = rnd(.3, .44); l.scale.setScalar(s);
      // көпшілігі шығыс жағалау мен айлақ маңында жүзеді
      const near = i < 18, cx = near ? rnd(-15, -6) : rnd(-80, -20), cz = near ? rnd(-3, 6) : rnd(-36, 20), r = near ? rnd(1.2, 3.4) : rnd(2, 5), sp = rnd(.25, .5) * (i % 2 ? 1 : -1), off = rnd(0, 9), depthK = rnd(.1, .55), rest = i % 6 === 5;
      const hit = new T.Mesh(new T.SphereGeometry(1.5, 8, 6), new T.MeshBasicMaterial({ visible: false })); l.add(hit);
      l.traverse(o => { o.userData.click = { type: 'inspect', key: 'leech' }; }); SK.clickables.push(l);
      scene.add(l); SK.leeches.push(l);
      SK.anim.push((t) => {
        const a = t * sp * (rest ? .05 : 1) + off, x = cx + Math.cos(a) * r, z = cz + Math.sin(a * .83) * r * .7, gh = SK.terrainH(x, z);
        const y = rest ? gh + .06 : Math.min(-.25, gh + .15 + (-gh) * depthK * (.6 + .4 * Math.sin(t * .3 + off)));
        const dx = -Math.sin(a) * r * sp, dz = Math.cos(a * .83) * r * .7 * .83 * sp;
        l.position.set(x, y, z); l.rotation.y = Math.atan2(dx, dz);
        l.userData.update(t * (rest ? 2 : 7) + off, rest ? .02 : .055, 1.4, rest ? .8 + .25 * Math.sin(t * 1.2 + off) : 1.1);
      });
    }
  }

  // ---------- әлемді тіршілікке толтыру ----------
  SK.buildLife = function (scene) {
    const add = (o) => { scene.add(o); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); return o; };
    const step = (g, ph) => animWalk(g, ph, .55), idle = (g, t) => { animWalk(g, 0, 0); g.userData.parts.armR.rotation.x = -.2 + Math.sin(t * 1.5) * .1; };
    // шипажай қонақтары
    const P = [
      [{ shirt: 0xff7a59, pants: 0x2c3e50, hat: 'cap' }, [[78.6, 84], [78.6, 14], [72, 9], [66, 9], [72, 11], [81.4, 16], [81.4, 84]], 1.25],
      [{ shirt: 0x19b5c4, dress: 1, long: 1, hair: 0x2a1a12, hat: 'sun' }, [[82, -34], [82, -4], [86, 5], [118, 5], [121, 20], [123, -12], [118, 7], [88, 7], [79, -4], [79, -38], [50, -39]], 1.1],
      [{ shirt: 0xffffff, pants: 0x2b6cb0, coat: 1, hair: 0x241a14 }, [[46, -46], [46, -40], [78, -39.5], [80, -47], [79, -40.5], [47, -41]], 1.0],
      [{ shirt: 0x8e44ad, pants: 0x3b3b3b, hat: 'taqiya', hatC: 0x1c3faa, vest: 0x1c3faa, hair: 0x555555, skin: 0xe2b48c }, [[114, 55], [84, 55], [80, 30], [80, 54], [100, 57], [116, 57]], .8],
      [{ shirt: 0xf6d23a, pants: 0x27ae60, s: .72, hat: 'cap', hatC: 0x2f9ad6 }, [[66, 30], [40, 31], [35, 18], [40, 6], [64, 6], [66, 17], [80, 28]], 1.7],
      [{ shirt: 0xe84393, dress: 1, long: 1, s: .7, hair: 0x1d1512 }, [[68, 31], [42, 33], [36.5, 18], [42, 4.5], [65, 4.5], [67, 18], [80, 29]], 1.7],
      [{ shirt: 0x2ecc71, pants: 0x6b4a2b, pack: 0xff6b4a, hat: 'sun', hatC: 0xc9b27a }, [[28, -8.6], [70, -8.6], [78, -9], [70, -7.4], [28, -7.4], [3, -7.6], [3, -8.4]], 1.2],
      [{ shirt: 0x3d6fd6, pants: 0x222831, long: 1, hair: 0x3a2416, pack: 0xffd23f }, [[104, -9], [104, 4], [100, 6], [90, 6.5], [104, 5]], .9],
      [{ shirt: 0xd35400, pants: 0x2c3e50, hair: 0x111111 }, [[81, 60], [81, 86], [79, 86], [79, 60]], 1.3],
    ];
    P.forEach(([o, pts, sp]) => { const p = add(SK.person(o)); follow(p, pts, sp, { step, idle, pause: .35, stride: 4.4 / (o.s || 1) }); });
    // бассейндегі жүзушілер
    for (let i = 0; i < 3; i++) {
      const sw = add(SK.person({ shirt: [0xff7a59, 0xffd23f, 0x19b5c4][i], sleeve: false, hair: 0x1d1512, long: i === 1 })); const off = i * 2.1;
      SK.anim.push((t) => { const a = t * .28 + off; sw.position.set(50 + Math.cos(a) * (6.5 - i), .27 + Math.sin(t * 2 + off) * .04, 18 + Math.sin(a) * (3.4 - i * .5)); sw.rotation.y = -a; const p = sw.userData.parts; p.armL.rotation.x = Math.PI + Math.sin(t * 2.6 + off) * 1.2; p.armR.rotation.x = Math.PI - Math.sin(t * 2.6 + off) * 1.2; p.armL.rotation.z = -.3; p.armR.rotation.z = .3; });
    }
    // айлақтағы балықшы, зерттеуші қыз (сынама алып тұр)
    const fisher = add(SK.person({ shirt: 0x6c7a89, pants: 0x34495e, hat: 'sun', hatC: 0x8a7a55, skin: 0xe2b48c })); fisher.position.set(1.2, .84, -7.2); fisher.rotation.y = -Math.PI / 2 - .3;
    const rod = cyl(.015, .03, 3.2, M(0x3a2c1c), 0, 0, 0, null, 5); rod.position.set(-.9, 1.9, -7.9); rod.rotation.z = .9; rod.rotation.y = -.3; scene.add(rod);
    SK.anim.push((t) => { fisher.userData.parts.armR.rotation.x = -1.1 + Math.sin(t * .8) * .05; fisher.userData.parts.armL.rotation.x = -.9; rod.rotation.z = .9 + Math.sin(t * .8) * .03; });
    const res = add(SK.person({ shirt: 0xffffff, pants: 0x1f2d3d, coat: 1, long: 1, hair: 0x1d1512 })); res.position.set(21.2, SK.groundH(21.2, -2.4), -2.4); res.rotation.y = -1.9;
    const tube = cyl(.035, .035, .22, M(0x9fe8ff, { e: 0x38c6e8, ei: .5 }), 0, 0, 0, null, 6); scene.add(tube);
    SK.anim.push((t) => { const p = res.userData.parts; p.armR.rotation.x = -1.2 + Math.sin(t * 1.2) * .25; p.armL.rotation.x = -.5; tube.position.set(res.position.x - .5, res.position.y + 1.15 + Math.sin(t * 1.2) * .1, res.position.z - .32); });
    // шопан мен қой отары
    const shep = add(SK.person({ shirt: 0x6b4a2b, pants: 0x3b3b3b, hat: 'taqiya', hatC: 0x8e1f3c, staff: 1, skin: 0xdba77a, hair: 0x333333 })); shep.position.set(-22, SK.groundH(-22, 74), 74); shep.rotation.y = 2.4; SK.anim.push((t) => { shep.rotation.y = 2.4 + Math.sin(t * .2) * .4; });
    // ғимарат ішіндегі қызметкерлер
    [[{ shirt: 0xffffff, pants: 0x1f2d3d, coat: 1, long: 1, hair: 0x241a14 }, 41.6, -56.4, .6], [{ shirt: 0x19b5c4, pants: 0x1f2d3d, long: 1, hair: 0x1d1512, vest: 0x0c5c70 }, 105.6, -56.3, 0], [{ shirt: 0xffffff, pants: 0x2b6cb0, coat: 1, hair: 0x333333, hat: 'taqiya', hatC: 0xffffff }, 75.9, -55.2, -1.2], [{ shirt: 0xf2e6c9, pants: 0x34495e, dress: 1, long: 1, hair: 0x2a1a12 }, 127.6, 5.6, -1.6]].forEach(([o, x, z, ry], i) => {
      const p = add(SK.person(o)); p.position.set(x, SK.groundH(x, z), z); p.rotation.y = ry; SK.anim.push((t) => { const q = p.userData.parts; q.armR.rotation.x = -.5 + Math.sin(t * 1.3 + i) * .25; q.armL.rotation.x = -.2 + Math.sin(t * .9 + i) * .08; p.rotation.y = ry + Math.sin(t * .4 + i) * .25; });
    });
    SK.buildAnimals(scene); // жануарлар мен құстар — js/animals.js
    // көбелектер (гүлзарларда)
    (SK.beds || []).forEach(([bx, bz], i) => { butterfly(scene, bx, bz, [0xffd23f, 0xffffff, 0xff7ab8, 0x7fdcff][i % 4]); if (i % 2) butterfly(scene, bx + 2, bz - 1, [0xff8c42, 0xc77dff][i % 2]); });
    buildLeeches(scene);
  };

  // ---------- жақыннан қарайтын нысандар ----------
  SK.inspectables = {
    leech: { title: 'Сүлік', sub: 'Сабындыкөлдің шипалы тұрғыны', audio: 'leech', dist: 1.5, bg: [0x0b5f78, 0x04283a],
      make: () => { const l = SK.makeLeech(120, 28, true); l.userData.tick = (t) => l.userData.update(t * 3.2, .045, 1.5, 1 + .12 * Math.sin(t * .9)); l.rotation.y = -1.2; return l; },
      facts: [['Денесі', 'Сақиналы, созылмалы әрі жалпақ. Арқасында қызғылт-сары жолақтары бар.'], ['Сорғыштары', 'Екі ұшында бір-бірден: алдыңғысымен тістейді, артқысымен бекінеді.'], ['Тістеу ізі', 'Үш жақты болғандықтан теріде үш бұрышты із қалады.'], ['Гирудин', 'Сілекейіндегі зат қанды сұйылтып, ұюына жол бермейді.'], ['Нақты өлшемі', 'Табиғатта ұзындығы шамамен 5–12 см. Мұнда анық көрінуі үшін үлкейтілген.'], ['Есте сақтаңыз', 'Сүлікпен емдеу (гирудотерапия) тек дәрігердің бақылауымен жүргізіледі.']] },
    balbal: { title: 'Аютас — көне тас мүсін', sub: 'Сабындыкөл өңірі', audio: 'balbal', dist: 3.4, bg: [0x8fbfe0, 0xe8dcc0], photo: 'balbal',
      make: () => { const b = SK.makeBalbal(); b.position.y = -.9; const w = new T.Group(); w.add(b); return w; },
      facts: [['Не бұл?', 'Ежелгі көшпелілер ата-бабаларының құрметіне орнатқан тас мүсін.'], ['Бейнесі', 'Қасы мен мұрны «Т» әрпіндей қашалған, қолында ыдыс ұстап тұр.'], ['Күйі', 'Ғасырлар бойы жел мен жаңбыр мүжіген, бетін қына басқан.']] },
    torsyk: { title: 'Торсық ескерткіші', sub: 'Шипажайдың орталық алаңы', audio: 'plaza', dist: 8.5, bg: [0x8fd3e8, 0xf2e6c9],
      make: () => { const t = SK.makeTorsyk(); t.position.y = -2.2; const w = new T.Group(); w.add(t); return w; },
      facts: [['Торсық', 'Көшпелілердің сусын сақтайтын тері ыдысы.'], ['Өрнегі', 'Сары түсті «қошқар мүйіз» оюымен безендірілген.'], ['Мағынасы', 'Судың қадірін, көлдің шипасын білдіреді.']] }
  };
  const PT = ['Таутекелер үйірі мен күн бейнесі. Таутеке — ежелгі тайпалар үшін киелі аң.', 'Садақ тартқан аңшы бұғыны көздеп тұр. Төменде қасқыр жортып барады.', 'Екі ат жегілген қос доңғалақты арба — қола дәуірінің белгісі.', 'Түйе мінген адам мен салт атты — көш пен жорықтың көрінісі.', 'Ру таңбалары мен жыртқыш аң бейнесі. Таңба — меншік пен рудың белгісі.'];
  for (let k = 0; k < 5; k++) SK.inspectables['petro' + k] = { title: 'Тастағы шежіре', sub: SK.PETRO[k], audio: 'petro', dist: 4.6, bg: [0x7fb6d8, 0xd9cfae], photo: 'petro' + (k % 4 + 1),
    make: () => { const s = SK.makePetroStone(k, 1); s.position.y = -1.1; const w = new T.Group(); w.add(s); return w; },
    facts: [['Бейнеленгені', PT[k]], ['Қайда?', 'Кіндікті ауылының батысындағы жылтыр қара қойтастарда.'], ['Қалай жасалған?', 'Тасты тас немесе металл құралмен теріп қашаған.'], ['Маңызы', 'Мыңдаған жыл бұрынғы тұрмыс пен нанымнан хабар береді.']] };
})();
