// Шипажай ғимараттары, жолдар, көне тастар, белгілер
(function () {
  const T = THREE, SK = window.SK, { M, box, cyl, sph, cone, mesh, rnd, canvasTex } = SK;
  const G = 1.0; // шипажай алаңының биіктігі

  // ---------- текстуралар ----------
  const TX = SK.TX = {};
  function makeTextures() {
    TX.cobble = canvasTex(256, 256, (g) => {
      g.fillStyle = '#6b5843'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        const x = rnd(0, 256), y = rnd(0, 256), r = rnd(12, 24);
        g.fillStyle = `hsl(${rnd(24, 36)},${rnd(18, 30)}%,${rnd(30, 44)}%)`;
        g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, rr = r * rnd(.75, 1.1); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill();
        g.strokeStyle = 'rgba(30,22,14,.85)'; g.lineWidth = 2.2; g.stroke();
      }
    }, [1, 1]);
    TX.solar = canvasTex(256, 256, (g) => {
      g.fillStyle = '#dfe6ee'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const gr = g.createLinearGradient(i * 64, j * 64, i * 64 + 64, j * 64 + 64); gr.addColorStop(0, '#1b2f9c'); gr.addColorStop(.5, '#2a49c8'); gr.addColorStop(1, '#14227a');
        g.fillStyle = gr; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
        g.strokeStyle = 'rgba(160,190,255,.35)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(i * 64 + 3 + k * 14.5, j * 64 + 3); g.lineTo(i * 64 + 3 + k * 14.5, j * 64 + 61); g.stroke(); }
      }
    }, [1, 1]);
    TX.flag = canvasTex(256, 128, (g) => {
      g.fillStyle = '#19b0d8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffd21f'; g.strokeStyle = '#ffd21f';
      g.beginPath(); g.arc(128, 54, 18, 0, 6.3); g.fill(); g.lineWidth = 2.5;
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(a) * 22, 54 + Math.sin(a) * 22); g.lineTo(128 + Math.cos(a) * 31, 54 + Math.sin(a) * 31); g.stroke(); }
      g.lineWidth = 5; g.beginPath(); g.moveTo(84, 86); g.quadraticCurveTo(108, 100, 128, 88); g.quadraticCurveTo(148, 100, 172, 86); g.stroke();
      g.lineWidth = 6; for (let y = 10; y < 124; y += 18) { g.beginPath(); g.moveTo(16, y); g.lineTo(24, y + 9); g.lineTo(16, y + 18); g.stroke(); }
    });
    // киіз үйдің ою-өрнегі
    TX.oyu = canvasTex(512, 128, (g) => {
      g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#1c3faa'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 14); g.lineTo(512, 14); g.moveTo(0, 114); g.lineTo(512, 114); g.stroke();
      for (let i = 0; i < 8; i++) { const x = i * 64 + 32; koshkar(g, x, 70, 22); }
    }, [3, 1]);
    TX.oyuDome = canvasTex(512, 256, (g) => {
      g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#1c3faa'; g.lineWidth = 6; g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { koshkar(g, i * 128 + 64, 150, 34); }
      g.fillStyle = '#b4232a'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(i * 42.6 + 21, 226, 8, 0, 6.3); g.fill(); }
      g.beginPath(); g.moveTo(0, 60); g.lineTo(512, 60); g.stroke();
    });
    TX.torsyk = canvasTex(512, 256, (g) => {
      g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${rnd(60, 110)},${rnd(30, 60)},20,.25)`; g.fillRect(rnd(0, 512), rnd(0, 256), rnd(2, 9), 2); }
      g.strokeStyle = '#f6cf2e'; g.lineWidth = 8; g.lineCap = 'round';
      for (let i = 0; i < 4; i++) koshkar(g, i * 128 + 64, 150, 36);
      g.strokeStyle = '#fff6e0'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 60); g.lineTo(512, 60); g.moveTo(0, 232); g.lineTo(512, 232); g.stroke();
    });
    TX.lichen = canvasTex(512, 512, (g) => {
      g.fillStyle = '#b3a58c'; g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += rnd(10, 26)) { g.strokeStyle = `rgba(70,60,48,${rnd(.25, .6)})`; g.lineWidth = rnd(1, 4); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + rnd(-4, 4)); g.stroke(); }
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd(60, 220)},${rnd(60, 200)},${rnd(50, 160)},.18)`; g.fillRect(rnd(0, 512), rnd(0, 512), rnd(1, 5), rnd(1, 4)); }
      for (let i = 0; i < 46; i++) blotch(g, rnd(0, 512), rnd(0, 512), rnd(12, 46), `rgba(${rnd(220, 250)},${rnd(96, 140)},${rnd(20, 50)},.85)`);
      for (let i = 0; i < 40; i++) blotch(g, rnd(0, 512), rnd(0, 512), rnd(8, 30), `rgba(${rnd(40, 70)},${rnd(44, 60)},${rnd(40, 55)},.7)`);
      for (let i = 0; i < 30; i++) blotch(g, rnd(0, 512), rnd(0, 512), rnd(6, 22), `rgba(${rnd(190, 220)},${rnd(200, 220)},${rnd(110, 150)},.7)`);
    }, [1, 1]);
    TX.wood = canvasTex(128, 128, (g) => { g.fillStyle = '#a9773f'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(70,40,15,${rnd(.15, .5)})`; g.lineWidth = rnd(1, 3); const y = rnd(0, 128); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + rnd(-6, 6), 90, y + rnd(-6, 6), 128, y); g.stroke(); } }, [2, 1]);
  }
  function blotch(g, x, y, r, col) { g.fillStyle = col; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(x + rnd(-r, r) * .6, y + rnd(-r, r) * .6, r * rnd(.2, .5), 0, 6.3); g.fill(); } }
  // «қошқар мүйіз» өрнегі
  function koshkar(g, x, y, s) {
    g.beginPath(); g.moveTo(x, y + s * 1.2); g.lineTo(x, y - s * .2);
    g.bezierCurveTo(x, y - s * 1.3, x - s * 1.5, y - s * 1.3, x - s * 1.3, y - s * .3); g.bezierCurveTo(x - s * 1.2, y + s * .2, x - s * .55, y + s * .1, x - s * .65, y - s * .4);
    g.moveTo(x, y - s * .2);
    g.bezierCurveTo(x, y - s * 1.3, x + s * 1.5, y - s * 1.3, x + s * 1.3, y - s * .3); g.bezierCurveTo(x + s * 1.2, y + s * .2, x + s * .55, y + s * .1, x + s * .65, y - s * .4);
    g.moveTo(x - s * .8, y + s * 1.2); g.quadraticCurveTo(x, y + s * .5, x + s * .8, y + s * 1.2); g.stroke();
  }

  function sign(text, w, h, bg, fg, sub) {
    return canvasTex(1024, Math.round(1024 * h / w), (g, W, H) => {
      g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = H * (sub ? .42 : .52); g.font = `800 ${fs}px Montserrat, "Segoe UI", Arial, sans-serif`;
      while (g.measureText(text).width > W - 90) { fs -= 4; g.font = `800 ${fs}px Montserrat, "Segoe UI", Arial, sans-serif`; }
      g.fillText(text, W / 2, sub ? H * .38 : H / 2 + 4);
      if (sub) { let f2 = H * .2; g.font = `600 ${f2}px Montserrat, "Segoe UI", Arial, sans-serif`; while (g.measureText(sub).width > W - 80) { f2 -= 2; g.font = `600 ${f2}px Montserrat, "Segoe UI", Arial, sans-serif`; } g.fillText(sub, W / 2, H * .74); }
    });
  }
  function signBoard(text, w, h, x, y, z, ry, parent, bg, fg, sub) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: sign(text, w, h, bg || '#0c5c70', fg || '#ffffff', sub), roughness: .5 }));
    m.position.set(x, y, z); m.rotation.y = ry || 0; m.userData.keep = true; parent.add(m);
    const b = box(w + .25, h + .25, .12, M(0xf3e6c4), x, y, z, parent); b.rotation.y = ry || 0; b.translateZ(-.08);
    return m;
  }
  SK.signBoard = signBoard;

  // әлемдік координаталар бойынша UV (тас жол үшін)
  function worldUV(geo, s) { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / s, p.getZ(i) / s); return geo; }
  let cobbleMat, edgeMat;
  function path(scene, x1, z1, x2, z2, w) {
    const len = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(x2 - x1, z2 - z1);
    const g = new T.PlaneGeometry(w, len + w * .0, 1, Math.max(1, Math.round(len / 4))); g.rotateX(-Math.PI / 2); g.rotateY(a); g.translate((x1 + x2) / 2, 0, (z1 + z2) / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, SK.terrainH(p.getX(i), p.getZ(i)) + .07 + (w > 3.4 ? .01 : 0));
    worldUV(g, 3.4); g.computeVertexNormals();
    const m = new T.Mesh(g, cobbleMat); m.receiveShadow = true; scene.add(m);
    for (const s of [-1, 1]) {
      const e = new T.PlaneGeometry(.28, len, 1, Math.max(1, Math.round(len / 4))); e.rotateX(-Math.PI / 2); e.translate(s * (w / 2 + .1), 0, 0); e.rotateY(a); e.translate((x1 + x2) / 2, 0, (z1 + z2) / 2);
      const q = e.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, SK.terrainH(q.getX(i), q.getZ(i)) + .1);
      const em = new T.Mesh(e, edgeMat); em.receiveShadow = true; scene.add(em);
    }
  }
  function disc(scene, x, z, r, y) {
    const g = new T.CircleGeometry(r, 40); g.rotateX(-Math.PI / 2); g.translate(x, y, z); worldUV(g, 3.4);
    const m = new T.Mesh(g, cobbleMat); m.receiveShadow = true; scene.add(m);
    const e = new T.RingGeometry(r, r + .3, 40); e.rotateX(-Math.PI / 2); e.translate(x, y + .02, z); const em = new T.Mesh(e, edgeMat); em.receiveShadow = true; scene.add(em);
  }
  function rectC(x, z, w, d) { SK.colliders.push({ x1: x - w / 2 - .5, x2: x + w / 2 + .5, z1: z - d / 2 - .5, z2: z + d / 2 + .5 }); }

  // ---------- жалау ----------
  function flag(parent, x, y, z, h, s) {
    const pole = cyl(.06 * s, .07 * s, h, M(0xf2c531, { r: .4, m: .5 }), x, y + h / 2, z, parent, 6);
    const g = new T.PlaneGeometry(1.8 * s, .9 * s, 12, 4); g.translate(.9 * s, 0, 0);
    const f = new T.Mesh(g, new T.MeshStandardMaterial({ map: TX.flag, side: T.DoubleSide, roughness: .8 }));
    f.position.set(x, y + h - .5 * s, z); f.userData.keep = true; f.castShadow = true; parent.add(f);
    const base = g.attributes.position.array.slice();
    SK.anim.push((t) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const bx = base[i * 3]; p.setZ(i, Math.sin(bx * 3.2 / s - t * 5) * .16 * s * (bx / (1.8 * s))); p.setY(i, base[i * 3 + 1] + Math.sin(bx * 2 / s - t * 4) * .05 * s * (bx / (1.8 * s))); } p.needsUpdate = true; });
    return pole;
  }
  function windows(parent, x0, x1, y, z, n, w, h, mat, rows, dy) {
    for (let r = 0; r < (rows || 1); r++) for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (n === 1 ? .5 : i / (n - 1)); box(w, h, .12, mat, x, y + r * (dy || 0), z, parent); box(w + .22, .1, .16, M(0xffffff), x, y + r * (dy || 0) - h / 2 - .05, z, parent); }
  }
  const glassM = () => M(0x16306e, { r: .15, m: .3, e: 0x0a1a44, ei: .6 });

  // ---------- ғимараттар ----------
  function buildLab(scene) { // Зертхана: сары қабырға, көк шатыр, бағаналар, жалау
    const g = new T.Group(), x = 46, z = -54; g.position.set(x, G, z);
    const wall = M(0xf0b93a), roof = M(0x4a9bd4), trim = M(0xe9d08e);
    box(15, .5, 10.5, M(0xcfc6b4), 0, .25, 0, g); box(16.5, .25, 12, M(0xb8ad98), 0, .12, .6, g);
    box(14, 2.6, 7, wall, 0, 5.2, -1.2, g);
    const r = SK.room(g, 0, -1.2); SK.shell(r, { w: 14, d: 7, h: 3.4, y0: .5, wall: 0xf0b93a, inner: 0xf3ead6, floor: 0xc9b99a, door: { x: 0, w: 2.2, h: 3.0 }, doorC: 0x1f4c8f, name: 'Зертхана' }); SK.furnishLab(r, .5);
    box(16.4, .6, 11.4, roof, 0, 6.9, 0, g); box(16.9, .2, 11.9, M(0x3a83bb), 0, 7.25, 0, g);
    for (const cx of [-6.2, -2.1, 2.1, 6.2]) { cyl(.38, .44, 6, trim, cx, 3.5, 3.9, g, 10); box(1.1, .25, 1.1, trim, cx, 6.5, 3.9, g); box(1.1, .3, 1.1, trim, cx, .65, 3.9, g); }
    const gm = glassM();
    windows(g, -5.2, 5.2, 4.9, 2.36, 5, 1.3, 1.5, gm); windows(g, -5.2, -3.2, 2.2, 2.36, 2, 1.3, 1.6, gm); windows(g, 3.2, 5.2, 2.2, 2.36, 2, 1.3, 1.6, gm);
    box(2.8, .2, .3, M(0xffffff), 0, 3.7, 2.4, g);
    for (const sx of [-7.06, 7.06]) for (const zz of [-3, -.2]) { const w = box(.12, 1.5, 1.3, gm, sx, 4.9, zz, g); box(.12, 1.6, 1.3, gm, sx, 2.2, zz, g); }
    for (let i = 0; i < 3; i++) box(6 - i * .0, .2, .6, M(0xd9d2c4), 0, .5 - i * .17, 5.6 + i * .6, g);
    flag(g, 0, 7.3, 0, 4.2, 1.5);
    signBoard('ЗЕРТХАНА', 5.2, 1, 0, 6.05, 4.42, 0, g, '#0c5c70', '#ffffff');
    scene.add(g); SK.bake(g); for (const cx of [-6.2, -2.1, 2.1, 6.2]) SK.colliders.push({ x: x + cx, z: z + 3.9, r: .3 });
  }
  function buildSolar(scene) { // ақ үстіңгі қабаты бар, шатырында күн панельдері
    const g = new T.Group(), x = 78, z = -55; g.position.set(x, G, z);
    box(12.5, .4, 9, M(0xcfc6b4), 0, .2, 0, g);
    const r = SK.room(g, 0, 0); SK.shell(r, { w: 11, d: 7.2, h: 3.2, y0: .4, wall: 0xe8bf55, inner: 0xdcf0f4, floor: 0x9fc9d2, door: { x: 2.1, w: 1.8, h: 2.6 }, doorC: 0x27338f, name: 'Күн энергиясы корпусы' }); SK.furnishSolar(r, .4);
    box(13, 2.6, 9, M(0xf7f7f4), 0, 4.9, 0, g); box(13.3, .25, 9.3, M(0xdde3ea), 0, 6.3, 0, g);
    const gm = glassM(); windows(g, -4.2, -2.1, 2.1, 3.66, 2, 1.0, 1.9, gm); windows(g, 4.3, 4.3, 2.1, 3.66, 1, 1.0, 1.9, gm); windows(g, 0, 0, 2.1, 3.66, 1, 1.0, 1.9, gm);
    for (const sx of [-5.56, 5.56]) for (const zz of [-2, 0, 2]) box(.12, 1.7, .9, gm, sx, 2.1, zz, g);
    const sp = new T.Mesh(new T.BoxGeometry(11.6, .16, 7.6), [M(0xdfe6ee), M(0xdfe6ee), new T.MeshStandardMaterial({ map: TX.solar.clone(), roughness: .18, metalness: .55 }), M(0xdfe6ee), M(0xdfe6ee), M(0xdfe6ee)]);
    sp.material[2].map.repeat.set(1.5, 1); sp.material[2].map.needsUpdate = true; sp.position.set(0, 6.62, 0); sp.rotation.x = .07; sp.userData.keep = true; sp.castShadow = true; g.add(sp);
    box(.3, .5, .3, M(0x8a8f96), -5, 6.4, -3.3, g); box(.3, .5, .3, M(0x8a8f96), 5, 6.4, -3.3, g);
    signBoard('КҮН ЭНЕРГИЯСЫ', 5.6, .9, -2.6, 4.9, 4.52, 0, g, '#f7f7f4', '#1b2f9c');
    scene.add(g); SK.bake(g);
  }
  function buildWhite(scene) { // ақ шағын ғимарат — қабылдау бөлімі
    const g = new T.Group(), x = 106, z = -54; g.position.set(x, G, z);
    box(10, .6, 10, M(0x9fd0e6), 0, .3, 0, g);
    const r = SK.room(g, 0, 0); SK.shell(r, { w: 6.4, d: 6.4, h: 3.4, y0: .6, wall: 0xfafaf7, inner: 0xeef7f9, floor: 0xe6dcc6, door: { x: 1.2, w: 1.4, h: 2.4 }, doorC: 0x1c2fa0, name: 'Қабылдау бөлімі' }); SK.furnishReception(r, .6);
    box(9.4, .45, 8.4, M(0xfafaf7), 0, 4.25, 0, g); box(8.2, .35, 7.2, M(0xeceff2), .3, 4.65, 0, g);
    const bm = M(0x1c2fa0, { r: .25 });
    for (const dx of [-2, -.9]) box(.38, 1.9, .12, bm, dx, 2.2, 3.26, g); box(.34, 1.5, .12, bm, 2.6, 2.4, 3.26, g);
    for (const sx of [-3.26, 3.26]) for (const zz of [-1.5, 0, 1.5]) box(.12, 1.7, .5, bm, sx, 2.3, zz, g);
    signBoard('ҚАБЫЛДАУ БӨЛІМІ', 4.6, .7, 0, 3.6, 3.3, 0, g, '#1c2fa0', '#ffffff');
    scene.add(g); SK.bake(g);
  }
  function buildRotunda(scene) { // көк күмбезді ротонда, тоған ортасында
    const g = new T.Group(), x = 104, z = -22; g.position.set(x, G, z);
    // тоған жиегі (толқынды пішін)
    const sh = new T.Shape(), hole = new T.Path(), N = 40;
    for (let i = 0; i <= N; i++) { const a = i / N * 6.283, r = 10.4 + Math.sin(a * 4) * .6 + Math.sin(a * 2 + 1) * .5; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    for (let i = 0; i <= N; i++) { const a = -i / N * 6.283, r = 9.0 + Math.sin(-a * 4) * .0 + Math.sin(a * 4) * .5 + Math.sin(a * 2 + 1) * .4; hole[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    sh.holes.push(hole);
    const rim = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .55, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 2, curveSegments: 40 }), M(0x79a9cf, { r: .5 }));
    rim.rotation.x = -Math.PI / 2; rim.castShadow = rim.receiveShadow = true; g.add(rim);
    const ws = new T.Shape(); ws.absarc(0, 0, 9.6, 0, 6.283); g.add(SK.poolWater(ws, .42));
    const fl = new T.Mesh(new T.CircleGeometry(9.8, 32), M(0x0e2a7a)); fl.rotation.x = -Math.PI / 2; fl.position.y = .06; g.add(fl);
    // ротонда
    const gold = M(0xe9b93c, { r: .45, m: .2 }), white = M(0xfbfbf9), amber = M(0xff9d2e, { r: .25, e: 0xff7b00, ei: .35 });
    cyl(5.2, 5.4, .7, gold, 0, .6, 0, g, 28); cyl(4.5, 4.5, .3, M(0xf7ecd0), 0, 1.1, 0, g, 28);
    SK.furnishRotunda(g);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; const c = box(.5, 4.5, .42, white, Math.cos(a) * 4.1, 3.45, Math.sin(a) * 4.1, g); c.rotation.y = -a + Math.PI / 2; }
    cyl(4.9, 4.9, .55, gold, 0, 5.95, 0, g, 28); cyl(4.6, 4.9, .25, M(0xf7ecd0), 0, 6.35, 0, g, 28);
    const dome = new T.Mesh(new T.SphereGeometry(4.5, 32, 14, 0, 6.283, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x1c33b4, roughness: .16, metalness: .25, side: T.DoubleSide }));
    dome.scale.y = .62; dome.position.y = 6.45; dome.castShadow = true; dome.userData.keep = true; g.add(dome);
    const ball = sph(.55, M(0xdfe7f2, { r: .15, m: .9, smooth: 1 }), 0, 9.5, 0, g, 16, 12); ball.userData.keep = true;
    // субұрқақ шашырандылары
    const pts = new T.BufferGeometry(), n = 90, arr = new Float32Array(n * 3), seedA = []; for (let i = 0; i < n; i++) seedA.push([rnd(0, 6.283), rnd(0, 1), rnd(.7, 1.3)]);
    pts.setAttribute('position', new T.BufferAttribute(arr, 3));
    const fo = new T.Points(pts, new T.PointsMaterial({ color: 0xe8f6ff, size: .09, transparent: true, opacity: .8 })); fo.userData.keep = true; g.add(fo);
    SK.anim.push((t) => { for (let i = 0; i < n; i++) { const s = seedA[i], k = (t * .55 * s[2] + s[1]) % 1, r = 6.2 + k * 2.2; arr[i * 3] = Math.cos(s[0]) * r; arr[i * 3 + 2] = Math.sin(s[0]) * r; arr[i * 3 + 1] = .5 + Math.sin(k * Math.PI) * 2.2; } pts.attributes.position.needsUpdate = true; });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; cyl(.12, .16, .5, M(0xdfe7f2, { r: .3, m: .6 }), Math.cos(a) * 6.2, .6, Math.sin(a) * 6.2, g, 6); }
    // жаяу көпір
    box(2.4, .25, 6.2, M(0xc9a36a), 0, .95, 7.6, g); for (const sx of [-1.1, 1.1]) { box(.12, .9, 6.2, M(0xffffff), sx, 1.75, 7.6, g); for (let k = 0; k < 4; k++) box(.14, 1, .14, M(0xffffff), sx, 1.5, 5 + k * 1.75, g); }
    scene.add(g); SK.bake(g);
    SK.decks.push({ x1: x - 1.2, x2: x + 1.2, z1: z + 4.3, z2: z + 10.9, y: G + 1.08 });
    SK.colliders.push({ x, z, r: 1.1 });
    SK.pondRing = { x, z, r1: 3.6, r2: 10.8 };
  }
  function buildRestHouses(scene) {
    const cols = [0xf6d23a, 0xe9a23b, 0xf6d23a];
    [-12, 5, 22].forEach((dz, i) => {
      const g = new T.Group(), x = 128, z = dz; g.position.set(x, G, z); g.rotation.y = -Math.PI / 2;
      box(7, .3, 7, M(0xcfc6b4), 0, .15, 0, g);
      const r = SK.room(g, 0, 0); SK.shell(r, { w: 5.6, d: 5.6, h: 4, ceil: 3.3, y0: .3, wall: cols[i], inner: 0xfbf6ea, floor: 0xc9a36a, door: { x: -1.2, w: 1.3, h: 2.3 }, doorC: 0x3b3a1c, name: 'Демалыс үйі' }); SK.furnishHouse(r, .3, i);
      // екі еңісті көк шатыр
      const rs = new T.Shape(); rs.moveTo(-3.4, 0); rs.lineTo(3.4, 0); rs.lineTo(0, 2.5); rs.closePath();
      const roof = new T.Mesh(new T.ExtrudeGeometry(rs, { depth: 6.6, bevelEnabled: false }), M(0x58a8dc)); roof.position.set(0, 4.3, -3.3); roof.castShadow = true; g.add(roof);
      const dk = M(0x3b3a1c, { r: .3 }), gm = glassM();
      box(1.5, 1.4, .12, gm, 1.3, 2.6, 2.86, g); box(1.5, .1, .16, M(0xffffff), 1.3, 2.6, 2.9, g); box(.1, 1.4, .16, M(0xffffff), 1.3, 2.6, 2.9, g);
      for (const sx of [-2.86, 2.86]) { box(.12, 1.4, 1.5, gm, sx, 2.6, 0, g); box(.16, .1, 1.5, M(0xffffff), sx, 2.6, 0, g); box(.16, 1.4, .1, M(0xffffff), sx, 2.6, 0, g); }
      box(.5, 1.2, .5, M(0xb5533c), 1.6, 6.2, -1, g);
      box(2, .2, 1, M(0xd9d2c4), -1.2, .25, 3.4, g);
      scene.add(g); SK.bake(g);
    });
  }
  // ақ «қошқар мүйіз» мүсіні
  function stela(parent, x, z, ry, s) {
    const g = new T.Group(), w = M(0xfafaf7, { r: .6 }); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s);
    const sh = new T.Shape(); sh.moveTo(-.9, 0); sh.lineTo(.9, 0); sh.lineTo(.55, 1.5); sh.lineTo(-.55, 1.5); sh.closePath();
    const hl = new T.Path(); hl.moveTo(-.35, 0); hl.lineTo(-.35, .5); hl.absarc(0, .5, .35, Math.PI, 0, true); hl.lineTo(.35, 0); hl.closePath(); sh.holes.push(hl);
    const ex = { depth: .4, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 };
    const b = new T.Mesh(new T.ExtrudeGeometry(sh, ex), w); b.position.z = -.2; g.add(b);
    box(.68, .95, .3, M(0x10183a), 0, .47, 0, g);
    for (const sx of [-1, 1]) { const tr = new T.Mesh(new T.TorusGeometry(.5, .2, 6, 16, 4.6), w); tr.scale.z = 1.1; tr.position.set(sx * .62, 1.85, 0); tr.rotation.z = sx > 0 ? -1.2 : Math.PI + 1.2 - 4.6 + 6.283; g.add(tr); }
    const ps = new T.Shape(); ps.moveTo(0, 0); ps.bezierCurveTo(.6, .5, .5, 1.2, 0, 1.9); ps.bezierCurveTo(-.5, 1.2, -.6, .5, 0, 0);
    const pet = new T.Mesh(new T.ExtrudeGeometry(ps, ex), w); pet.position.set(0, 1.5, -.2); g.add(pet);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    parent.add(g);
  }
  SK.makeTorsyk = function () { // торсық пішінді ескерткіш
    const g = new T.Group();
    const pts = [[0, 0], [.9, 0], [1.25, .25], [1.45, .8], [1.3, 1.5], [.85, 2.0], [.5, 2.3], [.36, 2.8], [.34, 3.3], [.46, 3.5], [0, 3.5]].map(p => new T.Vector2(p[0], p[1]));
    const body = new T.Mesh(new T.LatheGeometry(pts, 28), new T.MeshStandardMaterial({ map: TX.torsyk, roughness: .45, metalness: .1 }));
    body.scale.z = .62; body.castShadow = true; body.userData.keep = true; g.add(body);
    // екі «иығы» (торсықтың құлақтары)
    for (const sx of [-1, 1]) { const e = cone(.55, 1.5, M(0x4a2c1a, { r: .5 }), sx * 1.25, 1.7, 0, g, 10); e.rotation.z = sx * -.75; e.scale.z = .6; const tipm = sph(.16, M(0xfaf3df), sx * 1.82, 2.28, 0, g); }
    const stop = cone(.42, .9, M(0x8e1f3c, { r: .4 }), 0, 3.95, 0, g, 10); sph(.2, M(0xf6cf2e, { r: .3, m: .5 }), 0, 4.45, 0, g);
    return g;
  };
  function buildPlaza(scene) {
    const x = 80, z = 6; disc(scene, x, z, 10, G + .09);
    const g = new T.Group(); g.position.set(x, G + .1, z);
    cyl(2.6, 2.9, .5, M(0xcbb38a), 0, .25, 0, g, 24);
    const top = new T.Mesh(new T.CylinderGeometry(2.4, 2.4, .12, 24), new T.MeshStandardMaterial({ map: TX.oyu, roughness: .6 })); top.position.y = .56; top.userData.keep = true; g.add(top);
    const t = SK.makeTorsyk(); t.position.y = .6; t.scale.setScalar(1.05); g.add(t);
    t.traverse(o => { if (o.isMesh) o.userData.click = { type: 'inspect', key: 'torsyk' }; }); SK.clickables.push(t);
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .785; stela(g, Math.cos(a) * 6.2, Math.sin(a) * 6.2, -a + Math.PI / 2, 1.35); SK.colliders.push({ x: x + Math.cos(a) * 6.2, z: z + Math.sin(a) * 6.2, r: 1.3 }); }
    scene.add(g); SK.colliders.push({ x, z, r: 3.1 });
    // орындықтар
    for (const a of [.42, 1.15, 1.99, 2.72, -.42, -1.15, -1.99, -2.72]) bench(scene, x + Math.cos(a) * 9.1, z + Math.sin(a) * 9.1, -a - Math.PI / 2);
  }
  function bench(scene, x, z, ry) {
    const g = new T.Group(); g.position.set(x, SK.groundH(x, z) + .1, z); g.rotation.y = ry;
    box(2.2, .12, .6, M(0xb07a3e), 0, .55, 0, g); box(2.2, .5, .1, M(0xb07a3e), 0, 1, -.28, g); for (const sx of [-.9, .9]) box(.12, .55, .6, M(0x3d4a55), sx, .27, 0, g);
    scene.add(g); SK.bake(g);
  }
  SK.bench = bench;
  function lamp(scene, x, z) {
    const g = new T.Group(); g.position.set(x, SK.groundH(x, z), z);
    cyl(.08, .12, 4, M(0x2d3a45), 0, 2, 0, g, 6); sph(.34, M(0xfff3c4, { e: 0xffe9a0, ei: .9, smooth: 1 }), 0, 4.2, 0, g); cyl(.4, .1, .2, M(0x2d3a45), 0, 4.5, 0, g, 8);
    scene.add(g); SK.bake(g);
  }
  function buildPool(scene) { // сопақ бассейн — сауықтыру аймағы
    const g = new T.Group(), x = 50, z = 18; g.position.set(x, G, z);
    const el = (rx, rz, cw) => { const s = cw ? new T.Path() : new T.Shape(); s.absellipse(0, 0, rx, rz, 0, Math.PI * 2, !!cw); return s; };
    const walk = el(15, 10.5); walk.holes.push(el(12.2, 7.7, true));
    const wg = new T.ShapeGeometry(walk, 48); wg.rotateX(-Math.PI / 2); wg.translate(x, G + .09, z); worldUV(wg, 3.4); const wm = new T.Mesh(wg, cobbleMat); wm.receiveShadow = true; scene.add(wm);
    const rimS = el(12.2, 7.7); rimS.holes.push(el(10.6, 6.2, true));
    const rim = new T.Mesh(new T.ExtrudeGeometry(rimS, { depth: .7, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2, curveSegments: 48 }), M(0x6fb6e6, { r: .45 }));
    rim.rotation.x = -Math.PI / 2; rim.castShadow = rim.receiveShadow = true; g.add(rim);
    const fl = new T.Mesh(new T.ShapeGeometry(el(10.7, 6.3), 40), M(0x0e2a7a)); fl.rotation.x = -Math.PI / 2; fl.position.y = .08; g.add(fl);
    g.add(SK.poolWater(el(10.7, 6.3), .62));
    // ақ сатылар
    const wh = M(0xffffff, { r: .25, m: .5 });
    for (const [lx, lz, ry] of [[6.2, -5.1, 0], [-7.4, 4.3, Math.PI]]) {
      const l = new T.Group(); l.position.set(lx, .8, lz); l.rotation.y = ry;
      for (const sx of [-.35, .35]) { const tr = new T.Mesh(new T.TorusGeometry(.5, .06, 6, 14, Math.PI), wh); tr.position.set(sx, .5, 0); tr.rotation.y = Math.PI / 2; l.add(tr); cyl(.06, .06, .9, wh, sx, .05, .5, l, 6); cyl(.06, .06, .5, wh, sx, .25, -.5, l, 6); }
      for (let k = 0; k < 3; k++) box(.7, .05, .12, wh, 0, -.25 + k * .28, .5, l);
      g.add(l);
    }
    // шезлонгтар мен қолшатырлар
    for (const [ux, uz, c] of [[-13.5, -7.8, 0xff7a59], [13.6, 7.6, 0xffd23f], [13.2, -8, 0x19b5c4]]) {
      cyl(.07, .07, 3, M(0xffffff), ux, 1.6, uz, g, 6); const u = cone(2, .8, M(c), ux, 3.3, uz, g, 10);
      box(.8, .2, 2, M(0xffffff), ux + 1.3, .45, uz, g); const bk = box(.8, .12, .9, M(c), ux + 1.3, .8, uz - .9, g); bk.rotation.x = -.8;
    }
    signBoard('САУЫҚТЫРУ АЙМАҒЫ', 5.4, .8, 14, 2.4, 12.5, -.5, g, '#0c5c70', '#ffffff');
    for (const sx of [-2.2, 2.2]) cyl(.08, .08, 2.8, M(0x2d3a45), 14 + sx * Math.cos(.5), 1.4, 12.42 + sx * Math.sin(.5), g, 6);
    scene.add(g); SK.bake(g);
    SK.pool = { x, z, rx: 12.6, rz: 8.1 };
  }
  function buildYurt(scene) { // ақ киіз үй
    const g = new T.Group(), x = 120, z = 50; g.position.set(x, G, z);
    cyl(5.3, 5.5, .25, M(0xcfc6b4), 0, .12, 0, g, 28);
    const wall = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, 2.6, 36, 1, true, .22, 6.283 - .44), new T.MeshStandardMaterial({ map: TX.oyu, roughness: .85 })); wall.position.y = 1.55; wall.castShadow = true; wall.userData.keep = true; g.add(wall);
    const prof = []; for (let i = 0; i <= 12; i++) { const k = i / 12; prof.push(new T.Vector2(4.75 - 3.85 * Math.pow(k, 1.25), 2.85 + 3.3 * Math.sin(k * Math.PI / 2))); }
    const dome = new T.Mesh(new T.LatheGeometry(prof, 36), new T.MeshStandardMaterial({ map: TX.oyuDome, roughness: .85, side: T.DoubleSide })); dome.castShadow = true; dome.userData.keep = true; g.add(dome);
    cyl(.95, .95, .3, M(0x1c3faa), 0, 6.2, 0, g, 16); { const band = new T.Mesh(new T.CylinderGeometry(4.8, 4.8, .22, 36, 1, true), new T.MeshStandardMaterial({ color: 0x1c3faa, side: T.DoubleSide })); band.position.y = 2.9; band.userData.keep = true; g.add(band); }
    const flap = box(1.7, .5, .3, M(0x1f5fb8, { r: .4 }), 0, 2.35, 4.62, g); box(2, .25, .3, M(0xe9b93c), 0, 2.65, 4.58, g); SK.furnishYurt(g, .25); for (const sx of [-.95, .95]) box(.2, 2.4, .3, M(0xe9b93c), sx, 1.4, 4.58, g);
    flag(g, 0, 6.3, 0, 3, 1.1);
    scene.add(g); SK.bake(g);
  }
  function buildPavilion(scene) { // шыны павильон: шатырында күн панелі, ішінде таңбалы тастар
    const g = new T.Group(), x = 100, z = 48; g.position.set(x, G, z);
    box(9, .25, 7, M(0xe2b23d), 0, .13, 0, g);
    const glass = new T.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: .05, metalness: 0, transparent: true, opacity: .28, side: T.DoubleSide });
    for (const [gx, gz] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) { const l = box(.5, 4, .5, glass, gx, 2.2, gz, g); l.userData.keep = true; l.castShadow = false; }
    for (const [gx, gz, w, d] of [[0, -3, 7.5, .1], [-4, 0, .1, 5.5], [4, 0, .1, 5.5]]) { const p = box(w, 2.6, d, glass, gx, 2.9, gz, g); p.userData.keep = true; p.castShadow = false; }
    const roof = new T.Mesh(new T.BoxGeometry(9.4, .2, 7.4), [M(0xdfe6ee), M(0xdfe6ee), new T.MeshStandardMaterial({ map: TX.solar, roughness: .18, metalness: .55 }), M(0xdfe6ee), M(0xdfe6ee), M(0xdfe6ee)]);
    roof.position.y = 4.3; roof.castShadow = true; roof.userData.keep = true; g.add(roof);
    // үш таңбалы тас үлгісі
    [[-2.4, -.4, 0], [0, .3, 2], [2.4, -.5, 4]].forEach(([sx, sz, k]) => { const s = SK.makePetroStone(k, .62); s.position.set(sx, .2, sz); s.rotation.y = rnd(-.3, .3); g.add(s); });
    signBoard('ТАРИХИ-ТАНЫМДЫҚ ОРТАЛЫҚ', 6.6, .8, 0, 4.9, 3.75, 0, g, '#0c5c70', '#ffffff');
    scene.add(g); SK.bake(g);
    for (const [gx, gz] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) SK.colliders.push({ x: x + gx, z: z + gz, r: .6 });
    SK.colliders.push({ x1: x - 4, x2: x + 4, z1: z - 3.4, z2: z - 2.6 });
  }
  function buildGate(scene) {
    const g = new T.Group(), x = 80, z = 88; g.position.set(x, G, z);
    for (const sx of [-5.5, 5.5]) { box(1.4, 6, 1.4, M(0xfafaf7), sx, 3, 0, g); box(1.8, .4, 1.8, M(0x1c9db0), sx, 6.2, 0, g); box(1.8, .5, 1.8, M(0xe2b23d), sx, .25, 0, g); SK.colliders.push({ x: x + sx, z, r: 1.2 }); }
    box(13, 1.9, .8, M(0x0c5c70), 0, 7.3, 0, g);
    signBoard('САБЫНДЫКӨЛ', 11.6, 1.7, 0, 7.3, .5, 0, g, '#0c5c70', '#ffffff', '«Көл суының құпиясы» · шипажай жобасы');
    signBoard('САБЫНДЫКӨЛ', 11.6, 1.7, 0, 7.3, -.5, Math.PI, g, '#0c5c70', '#ffffff', 'Сау болыңыз! Қайта келіңіз');
    scene.add(g); SK.bake(g);
  }
  function buildPier(scene) { // ағаш айлақ пен қоршау
    const g = new T.Group(), wood = new T.MeshStandardMaterial({ map: TX.wood, roughness: .8 }), wd = M(0x9a6a36);
    const x1 = 0, x2 = 24, z = -8, y = .75;
    const deck = new T.Mesh(new T.BoxGeometry(x2 - x1, .18, 3.2), wood); deck.position.set((x1 + x2) / 2, y, z); deck.castShadow = deck.receiveShadow = true; deck.userData.keep = true; g.add(deck);
    for (let px = x1 + .5; px < x2; px += 3) for (const sz of [-1.5, 1.5]) cyl(.16, .16, 4.4, wd, px, y - 1.9, z + sz, g, 6);
    for (const sz of [-1.55, 1.55]) { box(x2 - x1 - 6, .1, .1, wd, (x1 + x2) / 2 - 3, y + 1, z + sz, g); box(x2 - x1 - 6, .1, .1, wd, (x1 + x2) / 2 - 3, y + .55, z + sz, g); for (let px = x1 + .2; px < x2 - 6; px += 2) box(.12, 1.05, .12, wd, px, y + .5, z + sz, g); }
    box(.12, 1.05, 3.2, wd, x1 + .1, y + .5, z, g); box(.1, .1, 3.2, wd, x1 + .1, y + 1, z, g);
    // жағалаудағы ағаш қоршау (макеттегідей)
    for (const [fz1, fz2] of [[-34, -11], [-5, 14]]) for (let fz = fz1; fz < fz2; fz += 2.6) {
      const fx = 24 + Math.sin(fz * .2) * 1.2, h = SK.terrainH(fx, fz);
      box(.16, 1.3, .16, wd, fx, h + .6, fz, g);
      const nx = 24 + Math.sin((fz + 2.6) * .2) * 1.2; if (fz + 2.6 < fz2) for (const hy of [.5, 1.05]) { const r = box(.1, .12, 2.7, wd, (fx + nx) / 2, (h + SK.terrainH(nx, fz + 2.6)) / 2 + hy, fz + 1.3, g); r.rotation.y = Math.atan2(nx - fx, 2.6); }
    }
    // қайық
    const boat = new T.Group(); const hull = new T.Mesh(new T.SphereGeometry(1, 12, 8, 0, 6.283, Math.PI / 2, Math.PI / 2), M(0xd9534f, { side: 1 })); hull.scale.set(1.1, .7, 2.6); boat.add(hull);
    box(1.7, .1, .4, M(0xf2e6c9), 0, -.15, .4, boat); box(1.7, .1, .4, M(0xf2e6c9), 0, -.15, -.9, boat);
    boat.position.set(4, .18, -3.6); boat.rotation.y = .5; boat.userData.keep = true; g.add(boat); boat.traverse(o => { if (o.isMesh) o.castShadow = true; });
    SK.anim.push((t) => { boat.position.y = .2 + Math.sin(t * 1.3) * .05; boat.rotation.z = Math.sin(t * 1.1) * .04; });
    signBoard('САБЫНДЫКӨЛ', 3.6, .9, 26.5, 2.6, -11.6, Math.PI / 2, g, '#0c5c70', '#ffffff', 'айдыны 3,7 км² · суы шипалы');
    cyl(.08, .08, 2.6, M(0x2d3a45), 26.45, 1.6, -11.6, g, 6);
    scene.add(g); SK.bake(g);
    SK.decks.push({ x1: x1 - .2, x2: x2 + 1.5, z1: z - 1.6, z2: z + 1.6, y: y + .09 });
  }
  function flowerBeds(scene) { // макеттегі түрлі-түсті гүлзарлар
    const beds = [[56, -24, 16, 9], [56, -44, 10, 5], [94, -40, 8, 4], [64, -6, 9, 6], [62, 44, 14, 12], [92, 34, 12, 10], [100, 14, 10, 7], [100, -3, 8, 5], [118, 36, 8, 6], [44, -4, 10, 6], [66, 68, 12, 8], [96, 66, 10, 6], [124, 68, 8, 8]];
    const pal = [[0xff4d6d, 0xffd23f, 0xffffff], [0xffd23f, 0xff4d6d, 0xffffff], [0xff6fa3, 0xffffff, 0x7ed957], [0xffd23f, 0xffffff, 0xff8c42]];
    const dm = new T.Object3D(), cc = new T.Color();
    const fm = new T.InstancedMesh(new T.IcosahedronGeometry(.3, 0), new T.MeshStandardMaterial({ roughness: .55, flatShading: true }), 5200); let n = 0;
    const lm = new T.InstancedMesh(new T.ConeGeometry(.3, .45, 5), new T.MeshStandardMaterial({ color: 0x2f9a48, roughness: .9, flatShading: true }), 5200);
    SK.beds = beds;
    beds.forEach(([bx, bz, w, d], bi) => {
      const b = box(w + .6, .18, d + .6, M(0x116b33), bx, G + .09, bz, scene); b.castShadow = false;
      const p = pal[bi % pal.length];
      for (let ix = 0; ix < w / .62; ix++) for (let iz = 0; iz < d / .62; iz++) {
        if (n >= 5200) return;
        const u = ix / (w / .62) - .5, v = iz / (d / .62) - .5, rr = Math.hypot(u, v) * 2;
        // ромб пен жолақты өрнек
        const dmd = Math.abs(u) + Math.abs(v); let ci = dmd < .22 ? 0 : dmd < .38 ? 1 : (Math.sin((u + v) * 14) > .2 ? 2 : -1);
        if (bi % 3 === 1) ci = rr < .35 ? 0 : rr < .62 ? 2 : rr < .9 ? 1 : -1;
        if (ci < 0 || rnd() < .12) continue;
        dm.position.set(bx + u * w + rnd(-.1, .1), G + .5 + rnd(0, .14), bz + v * d + rnd(-.1, .1)); dm.rotation.set(rnd(0, 3), rnd(0, 3), 0); dm.scale.setScalar(rnd(.75, 1.15)); dm.updateMatrix();
        fm.setMatrixAt(n, dm.matrix); fm.setColorAt(n, cc.set(p[ci]));
        dm.position.y = G + .28; dm.rotation.set(0, 0, 0); dm.updateMatrix(); lm.setMatrixAt(n, dm.matrix); n++;
      }
    });
    fm.count = lm.count = n; fm.castShadow = true; scene.add(fm, lm);
  }

  // ---------- көне тастар ----------
  const PETRO = ['Таутекелер үйірі', 'Садақ тартқан аңшы мен бұғы', 'Қос доңғалақты арба', 'Түйе мінген адам мен салт атты', 'Таңбалар мен жыртқыш аң'];
  function drawAnimal(g, x, y, s, kind, flip) {
    g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.lineWidth = .3; g.lineCap = 'round'; g.lineJoin = 'round';
    const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    const leg = kind === 'camel' ? 1.5 : kind === 'wolf' ? .75 : 1.05;
    g.lineWidth = kind === 'wolf' ? .34 : .42; L(-1, 0, 1, 0); g.lineWidth = .2;
    L(-.9, 0, -1.0, leg); L(-.62, 0, -.55, leg); L(.6, 0, .55, leg); L(.9, 0, 1.02, leg);
    if (kind === 'ibex') { L(1, 0, 1.3, -.55, 1.7, -.45); L(-1, 0, -1.2, -.35); g.lineWidth = .16; for (const k of [0, .22]) { g.beginPath(); g.moveTo(1.32, -.58); g.bezierCurveTo(1.25 - k, -1.9 + k, .2 + k, -1.8 + k, .05 + k, -.95 + k * .5); g.stroke(); } L(1.5, -.4, 1.5, -.1); }
    if (kind === 'deer') { L(1, 0, 1.35, -.7, 1.75, -.6); L(-1, 0, -1.15, -.25); g.lineWidth = .13; L(1.35, -.7, 1.15, -1.7); L(1.3, -1.0, 1.65, -1.35); L(1.24, -1.3, 1.55, -1.7); L(1.2, -1.5, .9, -1.9); L(1.4, -.7, .95, -1.5); L(1.15, -1.15, .75, -1.4); }
    if (kind === 'horse') { L(1, 0, 1.4, -.75, 1.8, -.45); L(-1, 0, -1.35, .75); g.lineWidth = .1; for (let k = 0; k < 4; k++) L(1.08 + k * .09, -.15 - k * .16, .92 + k * .09, -.42 - k * .16); L(1.38, -.75, 1.3, -1.0); }
    if (kind === 'camel') { L(1, 0, 1.5, -1.15, 1.95, -1.05); L(-1, 0, -1.2, .5); g.lineWidth = .3; g.beginPath(); g.arc(-.42, -.1, .38, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(.42, -.1, .38, Math.PI, 0); g.stroke(); }
    if (kind === 'wolf') { L(1, 0, 1.45, -.2, 1.8, -.05); g.lineWidth = .14; L(1.4, -.2, 1.35, -.5); L(1.5, -.2, 1.55, -.5); g.beginPath(); g.moveTo(-1, 0); g.bezierCurveTo(-1.6, -.1, -1.8, -.9, -1.3, -1.0); g.stroke(); }
    g.restore();
  }
  function drawMan(g, x, y, s, o) {
    o = o || {}; g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = .2; g.lineCap = 'round';
    const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    g.beginPath(); g.arc(0, -1.55, .22, 0, 6.3); g.fill(); L(0, -1.3, 0, -.3);
    if (!o.rider) { L(0, -.3, -.35, .6); L(0, -.3, .35, .6); } else { L(0, -.3, -.3, .25); L(0, -.3, .3, .25); }
    if (o.bow) { L(0, -1.0, .75, -1.0); L(0, -1.0, .3, -.8); g.lineWidth = .12; g.beginPath(); g.arc(.75, -1.0, .6, -1.3, 1.3); g.stroke(); L(.2, -1.0, 1.9, -1.0); L(1.9, -1.0, 1.7, -1.12); L(1.9, -1.0, 1.7, -.88); }
    else if (o.rider) { L(0, -1.0, .55, -.7); L(0, -1.0, -.4, -.7); }
    else { L(0, -1.0, .5, -.6); L(0, -1.0, -.5, -.6); }
    g.restore();
  }
  function petroCanvas(kind) {
    return (g, W, H) => {
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#454c55'); gr.addColorStop(.5, '#353b44'); gr.addColorStop(1, '#2a2f37'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd(60, 160)},${rnd(70, 165)},${rnd(80, 175)},${rnd(.05, .2)})`; g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 4), rnd(1, 3)); }
      for (let i = 0; i < 9; i++) { const x = rnd(0, W), y = rnd(0, H); const gg = g.createRadialGradient(x, y, 0, x, y, rnd(60, 180)); gg.addColorStop(0, 'rgba(150,165,180,.2)'); gg.addColorStop(1, 'rgba(150,165,180,0)'); g.fillStyle = gg; g.fillRect(0, 0, W, H); }
      // жарықтар
      g.strokeStyle = 'rgba(12,14,18,.8)';
      for (let i = 0; i < 5; i++) { g.lineWidth = rnd(1.5, 4); let x = rnd(0, W), y = 0; g.beginPath(); g.moveTo(x, y); while (y < H) { x += rnd(-40, 40); y += rnd(20, 70); g.lineTo(x, y); } g.stroke(); }
      g.lineWidth = 3; g.beginPath(); g.moveTo(0, H * .86); for (let x = 0; x <= W; x += 50) g.lineTo(x, H * .86 + rnd(-10, 10)); g.stroke();
      // қашалған бейнелер
      const carve = (fn) => { g.strokeStyle = 'rgba(20,20,22,.55)'; g.fillStyle = 'rgba(20,20,22,.55)'; g.save(); g.translate(3, 4); fn(); g.restore(); g.strokeStyle = '#d8ccab'; g.fillStyle = '#d8ccab'; fn(); };
      carve(() => {
        if (kind === 0) { drawAnimal(g, 250, 250, 78, 'ibex'); drawAnimal(g, 640, 200, 62, 'ibex'); drawAnimal(g, 520, 470, 70, 'ibex', true); drawAnimal(g, 820, 430, 46, 'ibex'); drawAnimal(g, 180, 520, 40, 'ibex'); g.beginPath(); g.arc(860, 130, 44, 0, 6.3); g.lineWidth = 9; g.stroke(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.beginPath(); g.moveTo(860 + Math.cos(a) * 56, 130 + Math.sin(a) * 56); g.lineTo(860 + Math.cos(a) * 78, 130 + Math.sin(a) * 78); g.stroke(); } }
        if (kind === 1) { drawMan(g, 220, 420, 110, { bow: 1 }); drawAnimal(g, 690, 330, 92, 'deer'); drawAnimal(g, 760, 580, 50, 'deer', true); drawAnimal(g, 330, 610, 42, 'wolf'); }
        if (kind === 2) { g.lineWidth = 9; for (const cy of [250, 470]) { g.beginPath(); g.arc(300, cy, 78, 0, 6.3); g.stroke(); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; g.beginPath(); g.moveTo(300 - Math.cos(a) * 78, cy - Math.sin(a) * 78); g.lineTo(300 + Math.cos(a) * 78, cy + Math.sin(a) * 78); g.stroke(); } } g.beginPath(); g.moveTo(300, 250); g.lineTo(300, 470); g.moveTo(300, 360); g.lineTo(720, 360); g.stroke(); g.strokeRect(200, 320, 110, 80); drawAnimal(g, 720, 240, 70, 'horse'); drawAnimal(g, 720, 500, 70, 'horse'); drawMan(g, 245, 330, 46, {}); }
        if (kind === 3) { drawAnimal(g, 300, 330, 100, 'camel'); drawMan(g, 300, 300, 78, { rider: 1 }); drawAnimal(g, 740, 420, 84, 'horse'); drawMan(g, 730, 400, 70, { rider: 1 }); drawAnimal(g, 560, 640, 44, 'ibex', true); }
        if (kind === 4) { g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(170, 520); g.lineTo(170, 260); g.lineTo(380, 260); g.lineTo(380, 520); g.moveTo(275, 180); g.lineTo(275, 420); g.stroke(); g.beginPath(); g.arc(560, 470, 90, Math.PI, 0); g.lineTo(650, 600); g.moveTo(470, 470); g.lineTo(470, 600); g.stroke(); g.beginPath(); g.arc(800, 220, 62, 0, 6.3); g.moveTo(738, 220); g.lineTo(862, 220); g.moveTo(800, 158); g.lineTo(800, 282); g.stroke(); drawAnimal(g, 790, 560, 70, 'wolf'); }
      });
      // теріп қашау ізі мен қына
      for (let i = 0; i < 4200; i++) { g.fillStyle = `rgba(48,54,62,${rnd(.25, .6)})`; g.beginPath(); g.arc(rnd(0, W), rnd(0, H), rnd(.8, 2.4), 0, 6.3); g.fill(); }
      for (let i = 0; i < 12; i++) blotch(g, rnd(0, W), rnd(0, H), rnd(8, 26), `rgba(${rnd(170, 215)},${rnd(170, 200)},${rnd(60, 110)},.75)`);
      for (let i = 0; i < 5; i++) blotch(g, rnd(0, W), rnd(0, H), rnd(8, 20), 'rgba(226,110,40,.7)');
    };
  }
  const petroTex = [];
  SK.makePetroStone = function (kind, s) {
    s = s || 1; const g = new T.Group();
    if (!petroTex[kind]) petroTex[kind] = canvasTex(1024, 768, petroCanvas(kind));
    const dark = new T.MeshStandardMaterial({ color: 0x4a525d, roughness: .42, metalness: .12, flatShading: true });
    const rock = new T.Mesh(new T.DodecahedronGeometry(1.5, 0), dark); rock.scale.set(1.2, .8, .42); rock.position.set(.1, .95, -.78); rock.rotation.set(.3, .5 + kind, .2); rock.castShadow = true; rock.userData.keep = true; g.add(rock);
    const face = new T.MeshStandardMaterial({ map: petroTex[kind], bumpMap: petroTex[kind], bumpScale: .035, roughness: .32, metalness: .12 });
    const slab = new T.Mesh(new T.BoxGeometry(2.9, 2.15, .5), [dark, dark, dark, dark, face, dark]); slab.position.set(0, 1.12, 0); slab.rotation.x = -.26; slab.castShadow = true; slab.userData.keep = true; g.add(slab);
    for (let i = 0; i < 4; i++) { const r = new T.Mesh(new T.DodecahedronGeometry(rnd(.3, .6), 0), dark); r.position.set(rnd(-1.6, 1.6), .2, rnd(.2, .9)); r.rotation.set(rnd(0, 3), rnd(0, 3), 0); r.userData.keep = true; r.castShadow = true; g.add(r); }
    g.scale.setScalar(s);
    g.traverse(o => { if (o.isMesh) o.userData.click = { type: 'inspect', key: 'petro' + kind }; }); SK.clickables.push(g);
    return g;
  };
  SK.PETRO = PETRO;
  function buildPetroSite(scene) {
    const cx = -108, cz = 40;
    const sx = -98, sz = 46; // көрермен тұратын жер: тастар соған қарап доға бойымен орналасқан
    [1.1, 1.0, 1.3, 1.05, 1.0].forEach((s, k) => {
      const a = Math.PI + (k - 2) * .44, x = sx + Math.cos(a) * 9.5, z = sz + Math.sin(a) * 9.5, st = SK.makePetroStone(k, s);
      st.position.set(x, SK.terrainH(x, z) - .1, z); st.rotation.y = Math.atan2(sx - x, sz - z); scene.add(st); SK.colliders.push({ x, z, r: 1.6 * s });
    });
    const dark = new T.MeshStandardMaterial({ color: 0x48505a, roughness: .45, metalness: .12, flatShading: true });
    for (let i = 0; i < 34; i++) { const x = cx + rnd(-16, 16), z = cz + rnd(-12, 22), s = rnd(.4, 1.5); if (Math.hypot(x + 98, z - 46) < 12.5) continue; const r = new T.Mesh(new T.DodecahedronGeometry(s, 0), dark); r.position.set(x, SK.terrainH(x, z) + s * .2, z); r.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); r.scale.y = .6; r.castShadow = true; scene.add(r); }
    const sb = new T.Group(); sb.position.set(-92, SK.terrainH(-92, 52), 52); signBoard('ТАСТАҒЫ ШЕЖІРЕ', 3.8, .8, 0, 2, 0, .9, sb, '#3a2c1c', '#f2e6c9', 'көне таңбалы тастар'); cyl(.08, .08, 2, M(0x3a2c1c), 0, 1, -.1, sb, 6); scene.add(sb);
  }
  SK.makeBalbal = function () { // аютас — көне тас мүсін
    const g = new T.Group();
    const tex = canvasTex(1024, 1024, (c, W, H) => {
      c.fillStyle = '#9c9484'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd(60, 200)},${rnd(60, 190)},${rnd(50, 170)},${rnd(.08, .25)})`; c.fillRect(rnd(0, W), rnd(0, H), rnd(1, 5), rnd(1, 4)); }
      for (let i = 0; i < 20; i++) blotch(c, rnd(0, W), rnd(0, H), rnd(12, 40), `rgba(${rnd(200, 235)},${rnd(120, 170)},${rnd(40, 70)},.6)`);
      for (let i = 0; i < 16; i++) blotch(c, rnd(0, W), rnd(0, H), rnd(10, 30), 'rgba(60,66,58,.55)');
      c.strokeStyle = 'rgba(40,36,30,.85)'; c.lineCap = 'round'; c.lineWidth = 9; const x = W / 2;
      const Y = (v) => (1 - v) * H;
      // қас пен мұрын (Т пішіні), көз, мұрт, ауыз
      c.beginPath(); c.moveTo(x - 64, Y(.875)); c.quadraticCurveTo(x - 34, Y(.895), x, Y(.875)); c.quadraticCurveTo(x + 34, Y(.895), x + 64, Y(.875)); c.moveTo(x, Y(.875)); c.lineTo(x, Y(.815)); c.stroke();
      c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 34, Y(.853), 13, 7, 0, 0, 6.3); c.stroke(); }
      c.beginPath(); c.moveTo(x - 40, Y(.795)); c.quadraticCurveTo(x, Y(.81), x + 40, Y(.795)); c.stroke(); c.beginPath(); c.moveTo(x - 18, Y(.775)); c.lineTo(x + 18, Y(.775)); c.stroke();
      // иық сызығы, ыдыс ұстаған қол, белдік
      c.lineWidth = 8; c.beginPath(); c.moveTo(x - 110, Y(.6)); c.quadraticCurveTo(x - 70, Y(.5), x - 10, Y(.5)); c.moveTo(x + 110, Y(.6)); c.quadraticCurveTo(x + 80, Y(.44), x + 20, Y(.42)); c.stroke();
      c.beginPath(); c.moveTo(x - 16, Y(.56)); c.lineTo(x - 22, Y(.47)); c.lineTo(x + 22, Y(.47)); c.lineTo(x + 16, Y(.56)); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(x - 150, Y(.33)); c.lineTo(x + 150, Y(.33)); c.moveTo(x - 150, Y(.3)); c.lineTo(x + 150, Y(.3)); c.stroke();
    });
    const prof = [], R = (y) => y < 1.08 ? .34 + .03 * Math.sin(y * 2.6) : y < 1.2 ? .34 - (y - 1.08) * .6 : y < 1.6 ? .27 + .05 * Math.sin((y - 1.2) / .4 * Math.PI) : .27 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 1.6) / .16, 2)));
    for (let i = 0; i <= 28; i++) { const y = i / 28 * 1.76; prof.push(new T.Vector2(Math.max(.001, R(y)), y)); }
    const geo = new T.LatheGeometry(prof, 20, -Math.PI);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (SK.fbm(p.getX(i) * 4 + 3, p.getY(i) * 4, 2) - .5) * .16; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .74); }
    geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: .02, roughness: .9 })); m.castShadow = true; m.userData.keep = true; g.add(m);
    return g;
  };
  function buildBalbal(scene) {
    const x = -76, z = 72, y = SK.terrainH(x, z), g = new T.Group(); g.position.set(x, y - .12, z); g.rotation.y = .9;
    const b = SK.makeBalbal(); b.rotation.z = .05; g.add(b);
    const st = new T.MeshStandardMaterial({ color: 0x8d8674, roughness: .9, flatShading: true });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = new T.Mesh(new T.DodecahedronGeometry(rnd(.25, .5), 0), st); r.position.set(Math.cos(a) * 2.1, .15, Math.sin(a) * 1.7); r.rotation.set(rnd(0, 3), rnd(0, 3), 0); r.scale.y = .6; r.castShadow = true; g.add(r); }
    g.traverse(o => { if (o.isMesh) o.userData.click = { type: 'inspect', key: 'balbal' }; }); SK.clickables.push(g);
    scene.add(g); SK.colliders.push({ x, z, r: .9 });
  }
  function layeredRock(R, layers, hL) { // қатпарлы жартас
    const g = new T.Group(), mat = new T.MeshStandardMaterial({ map: TX.lichen, roughness: .92, flatShading: true }); let y = 0;
    for (let i = 0; i < layers; i++) {
      const k = i / layers, r = R * Math.sqrt(1 - k * k * .86) * rnd(.9, 1.06), h = hL * rnd(.75, 1.25);
      const geo = new T.CylinderGeometry(r * rnd(.86, .98), r, h, 11, 1); const p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), kk = 1 + (SK.vnoise(Math.cos(a) * 2 + i * 3, Math.sin(a) * 2 + i) - .5) * .5; p.setX(j, p.getX(j) * kk); p.setZ(j, p.getZ(j) * kk); }
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, mat); m.position.set(rnd(-.12, .12) * R, y + h / 2, rnd(-.12, .12) * R); m.rotation.y = rnd(0, 6); m.castShadow = m.receiveShadow = true; g.add(m); y += h * .93;
    }
    g.userData.top = y; return g;
  }
  function buildYurtRocks(scene) {
    [[4, 60, 3.6, 7, .62], [-4, 66, 2.6, 6, .55], [9, 67, 1.7, 4, .5]].forEach(([x, z, R, n, h]) => {
      const r = layeredRock(R, n, h); r.position.set(x, SK.terrainH(x, z) - .2, z); scene.add(r); SK.colliders.push({ x, z, r: R * 1.05 });
      r.traverse(o => { if (o.isMesh) o.userData.click = { type: 'station', id: 'yurtrock' }; }); SK.clickables.push(r);
    });
  }
  function buildZhumbaq(scene) {
    const x = -42, z = 100, r = layeredRock(9, 7, .95); r.position.set(x, SK.terrainH(x, z) - .4, z); r.scale.set(1.25, 1, .9); scene.add(r);
    const mat = new T.MeshStandardMaterial({ map: TX.lichen, roughness: .9, flatShading: true });
    const b = new T.Mesh(new T.DodecahedronGeometry(1.7, 1), mat); b.scale.set(1.2, .85, 1); b.position.set(.6, r.userData.top + 1.1, 0); b.rotation.set(.3, .8, .1); b.castShadow = true; r.add(b);
    const b2 = new T.Mesh(new T.DodecahedronGeometry(1.1, 0), mat); b2.position.set(-4.5, r.userData.top * .62, 1); b2.castShadow = true; r.add(b2);
    r.traverse(o => { if (o.isMesh) o.userData.click = { type: 'station', id: 'zhumbaq' }; }); SK.clickables.push(r);
    SK.colliders.push({ x, z, r: 9.5 });
  }
  function buildSpring(scene) {
    const x = -97, z = -51, y = SK.terrainH(x, z), g = new T.Group(); g.position.set(x, y, z);
    const st = new T.MeshStandardMaterial({ color: 0x7c828a, roughness: .6, flatShading: true });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 5 + 2.2, r = new T.Mesh(new T.DodecahedronGeometry(rnd(.6, 1.3), 0), st); r.position.set(Math.cos(a) * 2.4, .3, Math.sin(a) * 2.4); r.rotation.set(rnd(0, 3), rnd(0, 3), 0); r.castShadow = true; g.add(r); }
    const ws = new T.Shape(); ws.absarc(0, 0, 2.1, 0, 6.283); g.add(SK.poolWater(ws, .16));
    scene.add(g);
    // бұлақтан көлге ағатын жылға
    const pts = [[x + 1.5, z + 1.2], [-92, -46], [-88, -44], [-84, -40], [-80, -37], [-76, -34]], pos = [], idx = [];
    pts.forEach(([px, pz], i) => { const nx = pts[Math.min(i + 1, pts.length - 1)], pv = pts[Math.max(i - 1, 0)], dx = nx[0] - pv[0], dz = nx[1] - pv[1], l = Math.hypot(dx, dz), w = .55 + i * .12; for (const s of [-1, 1]) { const qx = px - dz / l * w * s, qz = pz + dx / l * w * s; pos.push(qx, Math.max(SK.terrainH(qx, qz) + .1, .03), qz); } if (i) idx.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1); });
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setIndex(idx);
    const sm = SK.poolWater(new T.Shape([new T.Vector2(0, 0), new T.Vector2(1, 0), new T.Vector2(0, 1)]), 0); sm.geometry = sg; sm.rotation.x = 0; sm.material.side = T.DoubleSide; scene.add(sm);
    const sb = new T.Group(); sb.position.set(x + 6, SK.terrainH(x + 6, z + 5), z + 5); signBoard('БҰЛАҚ', 2.2, .7, 0, 1.8, 0, 2.4, sb, '#0c5c70', '#ffffff'); cyl(.07, .07, 1.8, M(0x2d3a45), 0, .9, 0, sb, 6); sb.children[0].translateZ(.02); scene.add(sb);
  }

  // ---------- аудиогид белгілері ----------
  function label(text) {
    const tex = canvasTex(512, 112, (g) => {
      g.font = '700 46px Montserrat, "Segoe UI", Arial, sans-serif'; const w = Math.min(492, g.measureText(text).width + 60), x = (512 - w) / 2;
      g.fillStyle = 'rgba(8,60,74,.92)'; g.beginPath(); const r = 44; g.moveTo(x + r, 10); g.arcTo(x + w, 10, x + w, 102, r); g.arcTo(x + w, 102, x, 102, r); g.arcTo(x, 102, x, 10, r); g.arcTo(x, 10, x + w, 10, r); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 46; while (g.measureText(text).width > w - 40) { fs -= 2; g.font = `700 ${fs}px Montserrat, "Segoe UI", Arial, sans-serif`; } g.fillText(text, 256, 58);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.scale.set(8, 1.75, 1); return s;
  }
  SK.buildMarkers = function (scene, guide) {
    const pinM = new T.MeshStandardMaterial({ color: 0xff6b4a, emissive: 0xff5a36, emissiveIntensity: .55, roughness: .3 });
    const ringM = new T.MeshBasicMaterial({ color: 0xff8a66, transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false });
    guide.filter(s => !s.panel).forEach((s, i) => {
      const g = new T.Group(), gy = SK.groundH(s.pos[0], s.pos[2]); g.position.set(s.pos[0], Math.max(gy, 0), s.pos[2]);
      const pin = new T.Group(); pin.position.y = 4.4;
      const b = new T.Mesh(new T.SphereGeometry(.62, 16, 12), pinM), c = new T.Mesh(new T.ConeGeometry(.5, 1.1, 14), pinM); c.rotation.x = Math.PI; c.position.y = -.85;
      const dot = new T.Mesh(new T.SphereGeometry(.26, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); dot.position.z = .5;
      const dot2 = dot.clone(); dot2.position.z = -.5; pin.add(b, c, dot, dot2); g.add(pin);
      const ring = new T.Mesh(new T.RingGeometry(1.5, 1.8, 36), ringM.clone()); ring.rotation.x = -Math.PI / 2; ring.position.y = .22; g.add(ring);
      const lb = label(s.title); lb.position.y = 6.5; g.add(lb);
      const hit = new T.Mesh(new T.SphereGeometry(1.5, 8, 6), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 4.2; g.add(hit);
      g.traverse(o => { o.userData.click = { type: 'station', id: s.id }; }); SK.clickables.push(g);
      scene.add(g); SK.markers[s.id] = { g, pin, ring, lb };
      SK.anim.push((t) => { pin.position.y = 4.4 + Math.sin(t * 2 + i) * .25; pin.rotation.y = t * 1.2; const k = (t * .6 + i * .37) % 1; ring.scale.setScalar(.6 + k * 1.3); ring.material.opacity = .75 * (1 - k); });
    });
  };

  // ---------- бәрін құру ----------
  SK.buildResort = function (scene) {
    makeTextures();
    cobbleMat = new T.MeshStandardMaterial({ map: TX.cobble, roughness: .85 });
    edgeMat = new T.MeshStandardMaterial({ color: 0xc9a25a, roughness: .7 });
    // жолдар
    path(scene, 80, 96, 80, -40, 4.2);      // бас аллея
    path(scene, 38, -40, 112, -40, 3.4);    // солтүстік ғимараттар алды
    path(scene, 46, -40, 46, -48, 3.4); path(scene, 80, -40, 80, -50, 3.4); path(scene, 107, -40, 107, -50.5, 3);
    path(scene, 26, -8, 80, -8, 3.4);       // айлаққа
    path(scene, 64, 10, 80, 10, 3);         // бассейнге
    path(scene, 80, 6, 122, 6, 3.4);        // демалыс үйлеріне
    path(scene, 122, -16, 122, 26, 3.2);
    path(scene, 80, -22, 93, -22, 2.8); path(scene, 104, -11, 104, 6, 2.6);
    path(scene, 80, 56, 116, 56, 3.2);      // тарихи орталыққа
    path(scene, 100, 52, 100, 56, 3); path(scene, 80, 28, 62, 28, 2.6);
    buildLab(scene); buildSolar(scene); buildWhite(scene); buildRotunda(scene); buildRestHouses(scene);
    buildPlaza(scene); buildPool(scene); buildYurt(scene); buildPavilion(scene); buildGate(scene); buildPier(scene);
    flowerBeds(scene);
    for (const [x, z] of [[76, 70], [84, 40], [76, 24], [84, -14], [76, -30], [60, -38], [96, -38], [110, 8], [92, 58], [50, -10], [36, -10]]) lamp(scene, x, z);
    for (const [x, z, r] of [[84, 46, -Math.PI / 2], [76, -18, Math.PI / 2], [60, -11, 0], [113, 59.5, Math.PI], [36, 26, Math.PI / 2]]) bench(scene, x, z, r);
    buildPetroSite(scene); buildBalbal(scene); buildYurtRocks(scene); buildZhumbaq(scene); buildSpring(scene);
  };
})();
