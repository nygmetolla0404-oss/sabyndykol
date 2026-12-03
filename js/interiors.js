// Ғимараттардың іші: қабырғалар, есіктер, кабинеттер мен жиһаз
(function () {
  const T = THREE, SK = window.SK, { M, box, cyl, sph, cone, rnd } = SK;
  SK.interiors = []; SK.doors = [];
  const S = (hex, r) => M(hex, { smooth: 1, r: r ?? .7 });
  const GLOW = (hex) => M(hex, { e: hex, ei: 1 });
  const v3 = new T.Vector3();

  function wRect(r, x1, z1, x2, z2) {
    r.updateWorldMatrix(true, false);
    const a = new T.Vector3(x1, 0, z1).applyMatrix4(r.matrixWorld), b = new T.Vector3(x2, 0, z2).applyMatrix4(r.matrixWorld);
    return { x1: Math.min(a.x, b.x), x2: Math.max(a.x, b.x), z1: Math.min(a.z, b.z), z2: Math.max(a.z, b.z) };
  }
  const wY = (r, y) => { r.updateWorldMatrix(true, false); return v3.set(0, y, 0).applyMatrix4(r.matrixWorld).y; };
  SK.room = function (g, x, z) { const r = new T.Group(); r.position.set(x || 0, 0, z || 0); g.add(r); return r; };
  // қабырға: сыртқы түсі + ішкі қаптамасы + соқтығысу
  function wall(r, cx, cz, sx, sz, y0, h, out, inn, solid) {
    box(sx, h, sz, M(out), cx, y0 + h / 2, cz, r);
    if (inn !== undefined && inn !== out) { if (sx > sz) box(sx, h, .04, M(inn), cx, y0 + h / 2, cz - Math.sign(cz) * (sz / 2 + .015), r); else box(.04, h, sz, M(inn), cx - Math.sign(cx) * (sx / 2 + .015), y0 + h / 2, cz, r); }
    if (solid !== false) SK.colliders.push(wRect(r, cx - sx / 2, cz - sz / 2, cx + sx / 2, cz + sz / 2));
  }
  function door(r, x, y0, z, dw, dh, col, alongZ) {
    const piv = new T.Group(); piv.position.set(alongZ ? x : x - dw / 2, y0, alongZ ? z - dw / 2 : z); if (alongZ) piv.rotation.y = -Math.PI / 2; piv.userData.keep = true;
    const d = new T.Group(); box(dw - .06, dh - .04, .07, M(col), dw / 2, dh / 2, 0, d); box(dw - .5, dh * .32, .09, M(0xbfe6ff, { r: .2 }), dw / 2, dh * .68, 0, d); sph(.05, S(0xe9b93c, .3), dw - .18, dh * .46, .07, d); sph(.05, S(0xe9b93c, .3), dw - .18, dh * .46, -.07, d);
    piv.add(d); SK.bake(d); r.add(piv);
    SK.doors.push({ piv, r, lx: x, lz: z, k: 0, base: piv.rotation.y });
  }
  // қуыс ғимарат қорабы; есік +z жағында
  SK.shell = function (r, o) {
    const t = .3, w = o.w, d = o.d, h = o.h, y0 = o.y0, ch = o.ceil || h, dx = o.door.x || 0, dw = o.door.w, dh = o.door.h, inn = o.inner ?? 0xf6f1e4;
    wall(r, 0, -d / 2 + t / 2, w, t, y0, h, o.wall, inn);
    wall(r, -w / 2 + t / 2, 0, t, d - 2 * t, y0, h, o.wall, inn); wall(r, w / 2 - t / 2, 0, t, d - 2 * t, y0, h, o.wall, inn);
    const wl = dx - dw / 2 + w / 2, wr = w / 2 - (dx + dw / 2), zf = d / 2 - t / 2;
    wall(r, -w / 2 + wl / 2, zf, wl, t, y0, h, o.wall, inn); wall(r, w / 2 - wr / 2, zf, wr, t, y0, h, o.wall, inn);
    wall(r, dx, zf, dw, t, y0 + dh, h - dh, o.wall, inn, false); r.children[r.children.length - 1].position.y = y0 + dh + (h - dh) / 2;
    box(w - .1, .12, d - .1, M(o.floor ?? 0xd9cdb8), 0, y0 - .06, 0, r);
    box(w - 2 * t + .02, .1, d - 2 * t + .02, GLOW(0xe4e6e0), 0, y0 + ch - .05, 0, r);
    for (const sx of [-1, 1]) box(.14, dh + .1, t + .08, M(0xffffff), dx + sx * (dw / 2 + .05), y0 + dh / 2, zf, r); box(dw + .3, .14, t + .08, M(0xffffff), dx, y0 + dh + .05, zf, r);
    door(r, dx, y0, zf + .12, dw, dh, o.doorC || 0x1f4c8f);
    // төбе шамдары
    const n = Math.max(1, Math.round(w / 4.5)); for (let i = 0; i < n; i++) { cyl(.34, .34, .06, GLOW(0xfff6d8), (i - (n - 1) / 2) * (w / n), y0 + ch - .13, 0, r, 16); }
    const R = wRect(r, -w / 2, -d / 2, w / 2, d / 2);
    SK.decks.push({ ...wRect(r, -w / 2 - .2, -d / 2 - .2, w / 2 + .2, d / 2 + 1.1), y: wY(r, y0) });
    SK.interiors.push({ ...R, y: wY(r, y0 + ch - .5), name: o.name });
  };
  // ішкі қабырға (z бойымен), есік ойығы бар
  function partition(r, x, z1, z2, y0, h, gz, gw, col) {
    const a = gz - gw / 2, b = gz + gw / 2, t = .16;
    if (a > z1 + .05) wall(r, x, (z1 + a) / 2, t, a - z1, y0, h, col); if (z2 > b + .05) wall(r, x, (b + z2) / 2, t, z2 - b, y0, h, col);
    box(t, h - 2.4, gw, M(col), x, y0 + 2.4 + (h - 2.4) / 2, gz, r);
    for (const s of [a, b]) box(t + .08, 2.4, .1, M(0xffffff), x, y0 + 1.2, s, r);
  }
  // ішкі терезе (жарық түсіп тұрған әйнек)
  function win(r, x, y, z, w, h, alongZ) {
    const g = new T.Group(); g.position.set(x, y, z); if (alongZ) g.rotation.y = Math.PI / 2;
    box(w, h, .03, GLOW(0xcfeeff), 0, 0, 0, g); box(w + .16, .08, .07, M(0xffffff), 0, h / 2, 0, g); box(w + .16, .1, .12, M(0xffffff), 0, -h / 2, 0, g); box(.07, h, .06, M(0xffffff), -w / 2, 0, 0, g); box(.07, h, .06, M(0xffffff), w / 2, 0, 0, g); box(.05, h, .05, M(0xffffff), 0, 0, 0, g);
    r.add(g);
  }
  const sub = (r, x, y, z, ry) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; r.add(g); return g; };
  const blockC = (r, x, z, rad) => { r.updateWorldMatrix(true, false); const p = new T.Vector3(x, 0, z).applyMatrix4(r.matrixWorld); SK.colliders.push({ x: p.x, z: p.z, r: rad }); };
  const poster = (r, text, sub2, w, h, x, y, z, ry, bg, fg) => SK.signBoard(text, w, h, x, y, z, ry, r, bg || '#ffffff', fg || '#0c5c70', sub2);

  // ---------- жиһаз ----------
  const F = SK.F = {
    table(r, x, y, z, w, d, h, top, leg) { const g = sub(r, x, y, z); box(w, .06, d, M(top), 0, h, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.06, h, .06, M(leg || 0x6b4a2b), sx * (w / 2 - .08), h / 2, sz * (d / 2 - .08), g); return g; },
    round(r, x, y, z, rad, h, top) { const g = sub(r, x, y, z); cyl(rad, rad, .05, M(top), 0, h, 0, g, 24); cyl(.05, .07, h, M(0x6b4a2b), 0, h / 2, 0, g, 8); cyl(rad * .5, rad * .55, .04, M(0x6b4a2b), 0, .02, 0, g, 16); return g; },
    chair(r, x, y, z, ry, col) { const g = sub(r, x, y, z, ry); box(.44, .06, .44, M(col), 0, .46, 0, g); box(.44, .5, .05, M(col), 0, .76, -.2, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.04, .46, .04, M(0x3d4a55), sx * .18, .23, sz * .18, g); return g; },
    stool(r, x, y, z, col) { const g = sub(r, x, y, z); cyl(.2, .2, .06, M(col || 0x2f9ad6), 0, .6, 0, g, 16); cyl(.03, .03, .58, M(0x8a8f96), 0, .3, 0, g, 8); cyl(.2, .22, .03, M(0x8a8f96), 0, .02, 0, g, 12); },
    desk(r, x, y, z, ry, col) { const g = sub(r, x, y, z, ry); box(1.5, .06, .7, M(col || 0xc9a36a), 0, .75, 0, g); box(.05, .75, .66, M(0xffffff), -.7, .375, 0, g); box(.42, .72, .64, M(0xffffff), .5, .37, 0, g); for (let i = 0; i < 3; i++) box(.36, .18, .02, M(0xe6e1d6), .5, .14 + i * .23, .33, g);
      box(.56, .36, .03, M(0x1d232b), -.1, 1.1, -.15, g); box(.5, .3, .01, GLOW(0x7fdcff), -.1, 1.1, -.132, g); box(.06, .14, .04, M(0x1d232b), -.1, .86, -.15, g); box(.24, .02, .16, M(0x1d232b), -.1, .79, -.15, g); box(.4, .02, .14, M(0x2b323b), -.1, .79, .12, g); return g; },
    shelf(r, x, y, z, ry, w, h, col, items) { const g = sub(r, x, y, z, ry); box(w, h, .04, M(col), 0, h / 2, -.17, g); for (const sx of [-1, 1]) box(.04, h, .36, M(col), sx * w / 2, h / 2, 0, g); const n = Math.floor(h / .42);
      for (let i = 0; i <= n; i++) { const yy = .04 + i * (h - .08) / n; box(w, .04, .36, M(col), 0, yy, 0, g); if (i < n) for (let k = 0; k < w / .22 - 1; k++) { const px = -w / 2 + .18 + k * .22; if (rnd() < .2) continue; F.item(g, px, yy + .02, rnd(-.06, .06), items); } } return g; },
    item(g, x, y, z, kind) {
      const liq = [0x38c6e8, 0x7ed957, 0xffd23f, 0xff7a59, 0xc77dff, 0x2f9ad6], c = liq[Math.floor(rnd(0, 6))];
      if (kind === 'lab') { const k = rnd(); if (k < .35) { cone(.07, .14, GLOW(c), x, y + .07, z, g, 10); cyl(.022, .022, .08, M(0xeaf6fa), x, y + .17, z, g, 8); } else if (k < .7) { cyl(.05, .05, .18, M(0xeaf6fa), x, y + .09, z, g, 10); cyl(.045, .045, .1, GLOW(c), x, y + .055, z, g, 10); } else { cyl(.06, .06, .16, M(0x7a4a2c), x, y + .08, z, g, 10); cyl(.03, .03, .05, M(0x222222), x, y + .185, z, g, 8); } }
      else if (kind === 'book') { const h = rnd(.2, .3); box(.06, h, .2, M([0xb5533c, 0x2f6fb0, 0x2e8b57, 0xe2b23d, 0x6a4c93][Math.floor(rnd(0, 5))]), x, y + h / 2, z, g); box(.06, h, .2, M([0xf2e6c9, 0x8e1f3c, 0x19b5c4][Math.floor(rnd(0, 3))]), x + .08, y + h / 2, z, g); }
      else if (kind === 'towel') { box(.18, .07, .26, M([0xffffff, 0x9fe0ea, 0xffd9c9][Math.floor(rnd(0, 3))]), x, y + .035, z, g); box(.18, .07, .26, M(0xffffff), x, y + .105, z, g); }
      else { cyl(.07, .07, .2, M(0xdff4ff, { r: .2 }), x, y + .1, z, g, 12); cyl(.064, .064, .13, GLOW(0x5fd0e8), x, y + .075, z, g, 12); cyl(.072, .072, .03, M(0x2d3a45), x, y + .21, z, g, 12); }
    },
    microscope(g, x, y, z, ry) { const m = sub(g, x, y, z, ry), k = S(0x2d3a45, .4), w = S(0xf2f2f2, .4); box(.2, .03, .26, k, 0, .015, 0, m); box(.05, .3, .06, w, 0, .17, -.09, m); const a = box(.05, .06, .2, w, 0, .32, -.02, m); a.rotation.x = -.5; const t = cyl(.028, .028, .18, k, 0, .3, .05, m, 10); t.rotation.x = -.5; cyl(.02, .024, .06, S(0xc9c9c9, .2), 0, .2, .07, m, 8); box(.14, .015, .14, k, 0, .14, .06, m); const e = cyl(.02, .02, .08, k, 0, .42, .0, m, 8); e.rotation.x = -.5; },
    bench(r, x, y, z, ry, w, kind) { const g = sub(r, x, y, z, ry); box(w, .86, .62, M(0xfafaf7), 0, .43, 0, g); box(w + .04, .05, .68, M(0x3d4a55), 0, .885, 0, g); for (let i = 0; i < Math.round(w / .7); i++) { box(.6, .7, .02, M(0xe6eef2), -w / 2 + .38 + i * .7, .43, .32, g); box(.03, .16, .03, M(0x8a8f96), -w / 2 + .6 + i * .7, .52, .34, g); }
      const top = .91;
      if (kind === 'water') { F.microscope(g, -w / 2 + .5, top, 0, .2); for (let i = 0; i < 5; i++) { cyl(.018, .018, .16, M(0xeaf6fa), -.3 + i * .09, top + .1, -.12, g, 8); cyl(.016, .016, .09, GLOW([0x38c6e8, 0x7fdcff, 0x38c6e8, 0xff7ab8, 0xc77dff][i]), -.3 + i * .09, top + .065, -.12, g, 8); } box(.5, .03, .1, M(0xc9a36a), -.12, top + .03, -.12, g);
        F.item(g, .55, top, 0, 'lab'); F.item(g, .8, top, .1, 'lab'); box(.5, .04, .4, M(0xc9d4da), w / 2 - .45, top + .0, 0, g); cyl(.02, .02, .3, S(0xc9c9c9, .2), w / 2 - .45, top + .15, -.2, g, 8); box(.03, .03, .16, S(0xc9c9c9, .2), w / 2 - .45, top + .3, -.13, g);
        cyl(.1, .1, .3, M(0xdff4ff, { r: .2 }), .22, top + .15, .12, g, 14); cyl(.094, .094, .22, GLOW(0x4fc0dc), .22, top + .12, .12, g, 14); }
      else { for (let i = 0; i < 3; i++) { box(.32, .05, .24, M(0xdfe6ee), -w / 2 + .4 + i * .42, top + .025, .05, g); box(.28, .03, .2, M([0x6b4a2b, 0x8a6a48, 0x4a3524][i]), -w / 2 + .4 + i * .42, top + .06, .05, g); }
        box(.3, .06, .3, M(0xf2f2f2), .5, top + .03, 0, g); cyl(.11, .11, .015, S(0xc9c9c9, .2), .5, top + .075, 0, g, 16); box(.12, .05, .02, GLOW(0x7ed957), .5, top + .04, .15, g); F.microscope(g, w / 2 - .5, top, 0, -.3); F.item(g, 1.0, top, -.1, 'lab'); }
      return g; },
    bed(r, x, y, z, ry, col) { const g = sub(r, x, y, z, ry); box(1.5, .3, 2.1, M(0x8a6a48), 0, .22, 0, g); box(1.4, .2, 2.0, M(0xffffff), 0, .46, 0, g); box(1.44, .1, 1.3, M(col), 0, .58, .34, g); box(1.5, .9, .1, M(0x8a6a48), 0, .6, -1.05, g); for (const sx of [-.36, .36]) { const p = SK.mesh(new T.SphereGeometry(1, 12, 8), S(0xffffff), sx, .64, -.72, g); p.scale.set(.28, .09, .18); } box(1.44, .04, .3, M(0xffffff), 0, .635, -.2, g); return g; },
    wardrobe(r, x, y, z, ry, col) { const g = sub(r, x, y, z, ry); box(1.3, 2.1, .56, M(col || 0xa9773f), 0, 1.05, 0, g); for (const sx of [-.33, .33]) { box(.6, 1.95, .03, M(0xc9a36a), sx, 1.06, .285, g); sph(.03, S(0xe9b93c, .3), sx > 0 ? .08 : -.08, 1.05, .31, g); } box(1.36, .06, .6, M(0x6b4a2b), 0, 2.12, 0, g); return g; },
    sofa(r, x, y, z, ry, col) { const g = sub(r, x, y, z, ry); box(1.9, .34, .8, M(col), 0, .27, 0, g); box(1.9, .6, .2, M(col), 0, .64, -.32, g); for (const sx of [-1, 1]) box(.2, .5, .8, M(col), sx * .96, .42, 0, g); for (const sx of [-.45, .45]) box(.82, .12, .56, M(0xf2e6c9), sx, .5, .08, g); const c1 = box(.36, .36, .12, M(0xff7a59), -.6, .72, -.16, g); c1.rotation.x = -.3; const c2 = box(.36, .36, .12, M(0xffd23f), .6, .72, -.16, g); c2.rotation.x = -.3; return g; },
    tv(r, x, y, z, ry) { const g = sub(r, x, y, z, ry); box(1.3, .45, .4, M(0xf2e6c9), 0, .23, 0, g); box(1.1, .64, .05, M(0x15181c), 0, .86, 0, g); box(1.0, .54, .01, GLOW(0x3f8fd0), 0, .86, .03, g); box(.4, .14, .01, GLOW(0x9fe8ff), -.1, .96, .037, g); return g; },
    rug(r, x, y, z, w, d, c1, c2) { box(w, .025, d, M(c1), x, y + .013, z, r); box(w - .4, .03, d - .4, M(c2), x, y + .016, z, r); box(w - .9, .035, d - .9, M(c1), x, y + .018, z, r); },
    plant(r, x, y, z, s) { const g = sub(r, x, y, z); g.scale.setScalar(s || 1); cyl(.2, .15, .34, M(0xc96a42), 0, .17, 0, g, 12); for (let i = 0; i < 7; i++) { const l = SK.mesh(new T.SphereGeometry(1, 8, 6), S([0x2f9a48, 0x3db35a, 0x268a3e][i % 3]), 0, 0, 0, g); const a = i / 7 * 6.283; l.scale.set(.09, .34, .16); l.position.set(Math.cos(a) * .16, .62 + (i % 2) * .16, Math.sin(a) * .16); l.rotation.set(Math.sin(a) * .5, -a, Math.cos(a) * .5); } return g; },
    lamp(r, x, y, z) { const g = sub(r, x, y, z); cyl(.02, .02, 1.4, M(0x3d4a55), 0, .7, 0, g, 6); cyl(.16, .18, .03, M(0x3d4a55), 0, .015, 0, g, 12); cyl(.14, .22, .3, GLOW(0xffe9a8), 0, 1.5, 0, g, 14); },
    night(r, x, y, z) { const g = sub(r, x, y, z); box(.46, .5, .42, M(0xa9773f), 0, .25, 0, g); box(.4, .16, .02, M(0xc9a36a), 0, .34, .21, g); cyl(.06, .08, .1, M(0xffffff), 0, .55, 0, g, 10); cyl(.1, .14, .16, GLOW(0xffe9a8), 0, .7, 0, g, 12); },
    counter(r, x, y, z, ry, w) { const g = sub(r, x, y, z, ry); box(w, 1.05, .55, M(0x0c5c70), 0, .525, 0, g); box(w + .1, .06, .7, M(0xf2e6c9), 0, 1.08, 0, g); box(w - .3, .5, .02, M(0x19b5c4), 0, .6, .285, g); box(.44, .3, .03, M(0x1d232b), -.3, 1.3, -.1, g); box(.38, .24, .01, GLOW(0x7fdcff), -.3, 1.3, -.08, g); cyl(.05, .05, .12, GLOW(0xff6b4a), w / 2 - .3, 1.17, .1, g, 10); box(.3, .02, .22, M(0xffffff), .3, 1.12, .05, g); return g; },
    massage(r, x, y, z, ry) { const g = sub(r, x, y, z, ry); box(.75, .12, 1.95, M(0xf2e6c9), 0, .72, 0, g); box(.7, .06, 1.9, M(0xffffff), 0, .8, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.06, .68, .06, M(0x8a8f96), sx * .3, .34, sz * .85, g); box(.4, .1, .3, M(0x9fe0ea), 0, .88, -.75, g); box(.7, .03, .6, M(0x9fe0ea), 0, .845, .5, g); return g; },
    tub(r, x, y, z, ry) { const g = sub(r, x, y, z, ry); box(.95, .5, 1.9, M(0xffffff), 0, .25, 0, g); box(.74, .06, 1.68, GLOW(0x2fa8dc), 0, .53, 0, g); box(1.0, .05, .12, M(0xf2f2f2), 0, .62, .93, g); box(1.0, .05, .12, M(0xf2f2f2), 0, .62, -.93, g); for (const sx of [-1, 1]) box(.12, .05, 1.9, M(0xf2f2f2), sx * .46, .62, 0, g); cyl(.02, .02, .3, S(0xc9c9c9, .2), 0, .78, -.9, g, 8); box(.03, .03, .18, S(0xc9c9c9, .2), 0, .92, -.82, g); return g; },
    // сүлік салынған шыны банка
    leechJar(r, x, y, z, s) { const g = sub(r, x, y, z); g.scale.setScalar(s || 1); const gl = new T.Mesh(new T.CylinderGeometry(.13, .13, .32, 18, 1, true), new T.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: .32, roughness: .05, side: T.DoubleSide })); gl.position.y = .16; gl.userData.keep = true; g.add(gl);
      cyl(.125, .125, .22, GLOW(0x57bcd6), 0, .12, 0, g, 16).material = M(0x57bcd6, { e: 0x2a8fb0, ei: .5 }); cyl(.135, .135, .03, M(0xf2e6c9), 0, .335, 0, g, 16);
      for (let i = 0; i < 3; i++) { const l = new T.Mesh(new T.TorusGeometry(.06 + i * .012, .016, 6, 14, 3.6), new T.MeshStandardMaterial({ color: 0x2a2410, roughness: .3 })); l.position.set(rnd(-.02, .02), .1 + i * .06, rnd(-.02, .02)); l.rotation.set(Math.PI / 2 + rnd(-.3, .3), 0, rnd(0, 6)); l.userData.keep = true; l.userData.click = { type: 'inspect', key: 'leech' }; g.add(l); }
      SK.clickables.push(g); return g; },
    cabinet(r, x, y, z, ry, w, h, col) { const g = sub(r, x, y, z, ry); box(w, h, .5, M(col), 0, h / 2, 0, g); const n = Math.round(w / .6); for (let i = 0; i < n; i++) { box(w / n - .06, h - .1, .02, M(0xffffff), -w / 2 + (i + .5) * w / n, h / 2, .255, g); box(.03, .16, .03, M(0x8a8f96), -w / 2 + (i + .5) * w / n + .2, h / 2, .28, g); } return g; }
  };

  // ---------- Зертхана: орталық зал + су зертханасы + топырақ зертханасы ----------
  SK.furnishLab = function (r, y0) {
    const zb = -3.1, zf = 3.13;
    partition(r, -2.8, -3.2, 3.2, y0, 3.4, 1.9, 1.5, 0xbfe0e8); partition(r, 2.8, -3.2, 3.2, y0, 3.4, 1.9, 1.5, 0xe6d2a8);
    for (const x of [-5.2, -3.9, 3.9, 5.2]) win(r, x, y0 + 1.7, zf, 1.2, 1.5); win(r, -6.63, y0 + 1.7, -.6, 1.2, 1.5, true); win(r, 6.63, y0 + 1.7, -.6, 1.2, 1.5, true);
    // орталық зал
    F.rug(r, 0, y0, .3, 4.2, 3.4, 0x0c5c70, 0xf2e6c9);
    F.desk(r, 0, y0, -1.9, 0); F.chair(r, 0, y0, -2.6, 0, 0x0c5c70); blockC(r, 0, -1.9, .8);
    poster(r, 'САБЫНДЫКӨЛ СУЫ', 'pH 8,24 · гидрокарбонат 972 мг/дм³ · құрғақ қалдық 1344 мг/дм³', 4.4, 1.0, 0, y0 + 2.5, zb, 0);
    F.plant(r, -2.3, y0, -2.7, 1.3); F.plant(r, 2.3, y0, -2.7, 1.3);
    const t = F.table(r, -1.8, y0, .9, .7, 1.6, .9, 0xffffff, 0x8a8f96); for (let i = 0; i < 3; i++) F.item(t, 0, .93, -.5 + i * .5, 'jar'); poster(r, 'КӨЛ СУЫНЫҢ СЫНАМАЛАРЫ', null, 1.6, .34, -2.68, y0 + 1.9, .9, Math.PI / 2, '#0c5c70', '#ffffff');
    const t2 = F.table(r, 1.8, y0, .9, .7, 1.6, .9, 0xffffff, 0x8a8f96); F.leechJar(t2, 0, .93, -.4, 1.3); F.leechJar(t2, 0, .93, .35, 1.1); poster(r, 'КӨЛ СҮЛІКТЕРІ', null, 1.3, .34, 2.68, y0 + 1.9, .9, -Math.PI / 2, '#0c5c70', '#ffffff');
    F.chair(r, -2.2, y0, 2.6, Math.PI, 0x19b5c4); F.chair(r, 2.2, y0, 2.6, Math.PI, 0x19b5c4);
    // су зертханасы (сол жақ)
    poster(r, 'СУ ЗЕРТХАНАСЫ', 'хаттама №30/10-25', 2.6, .7, -4.75, y0 + 2.6, zb, 0, '#0c5c70', '#ffffff');
    F.bench(r, -4.75, y0, -2.75, 0, 3.4, 'water'); F.bench(r, -6.3, y0, .2, Math.PI / 2, 2.6, 'water');
    F.shelf(r, -3.1, y0, -.9, -Math.PI / 2, 1.6, 2.1, 0xffffff, 'lab'); F.stool(r, -4.6, y0, -1.8); F.stool(r, -5.5, y0, .3);
    poster(r, 'pH 8,24', 'әлсіз сілтілі орта', 1.3, .7, -6.6, y0 + 2.75, -2.2, Math.PI / 2, '#19b5c4', '#ffffff');
    // топырақ зертханасы (оң жақ)
    poster(r, 'ТОПЫРАҚ ЗЕРТХАНАСЫ', 'хаттама №31/10-25', 2.9, .7, 4.75, y0 + 2.6, zb, 0, '#6b4a2b', '#ffffff');
    F.bench(r, 4.75, y0, -2.75, 0, 3.4, 'soil'); F.bench(r, 6.3, y0, .2, -Math.PI / 2, 2.6, 'soil');
    F.shelf(r, 3.1, y0, -.9, Math.PI / 2, 1.6, 2.1, 0xffffff, 'lab'); F.stool(r, 4.6, y0, -1.8, 0xe2b23d);
    const ov = sub(r, 3.25, y0, 2.6, Math.PI / 2); box(.8, 1.3, .7, M(0xdfe6ee), 0, .65, 0, ov); box(.6, .7, .02, M(0x2d3a45), 0, .8, .36, ov); box(.2, .08, .02, GLOW(0xff6b4a), .2, 1.2, .36, ov);
    poster(r, 'pH 8,38', 'сульфат 793 мг/кг', 1.3, .7, 6.6, y0 + 2.75, -2.2, -Math.PI / 2, '#8a6a48', '#ffffff');
  };

  // ---------- Күн энергиясы корпусы: гирудотерапия кабинеті + минералды ванналар ----------
  SK.furnishSolar = function (r, y0) {
    const zb = -3.2, zf = 3.23;
    partition(r, -.6, -3.3, 3.3, y0, 3.2, 1.8, 1.5, 0xbfe0e8);
    for (const x of [-4.2, -2.1]) win(r, x, y0 + 1.7, zf, .95, 1.6); win(r, 4.3, y0 + 1.7, zf, .95, 1.6);
    // гирудотерапия кабинеті (сол жақ)
    poster(r, 'ГИРУДОТЕРАПИЯ КАБИНЕТІ', 'сүлікпен емдеу тек дәрігердің бақылауымен', 3.8, .8, -3, y0 + 2.5, zb, 0, '#0c5c70', '#ffffff');
    F.massage(r, -3.4, y0, -.3, 0); blockC(r, -3.4, -.3, .7);
    const sh = F.shelf(r, -1.0, y0, -1.6, -Math.PI / 2, 1.6, 2.0, 0xffffff, 'jar'); F.desk(r, -3.4, y0, -2.75, 0, 0xffffff); F.chair(r, -3.4, y0, -2.2, Math.PI, 0x19b5c4);
    const tb = F.table(r, -5.1, y0, .8, .6, 1.3, .85, 0xffffff, 0x8a8f96); F.leechJar(tb, 0, .88, -.35, 1.2); F.leechJar(tb, 0, .88, .3, 1.2); F.stool(r, -4.4, y0, .9, 0xff7a59);
    F.plant(r, -5.0, y0, 2.7, 1.2);
    // минералды су ванналары (оң жақ, есік жағы)
    poster(r, 'МИНЕРАЛДЫ СУ ВАННАЛАРЫ', 'Сабындыкөл суы · құрғақ қалдық 1344 мг/дм³', 3.9, .8, 2.5, y0 + 2.5, zb, 0, '#19b5c4', '#ffffff');
    F.tub(r, 1.0, y0, -2.1, 0); F.tub(r, 2.7, y0, -2.1, 0); F.tub(r, 4.4, y0, -2.1, 0);
    F.shelf(r, 5.0, y0, .9, -Math.PI / 2, 1.5, 1.9, 0xf2e6c9, 'towel'); F.chair(r, .1, y0, 2.6, Math.PI, 0xffd23f); F.rug(r, 2.6, y0, .4, 3.6, 1.6, 0x19b5c4, 0xffffff);
    // күн энергиясының инверторы
    const iv = sub(r, 4.6, y0, 2.9, Math.PI); box(.9, 1.2, .25, M(0xf2f2f2), 0, 1.5, 0, iv); box(.5, .3, .02, GLOW(0x7ed957), 0, 1.75, .13, iv); for (let i = 0; i < 4; i++) box(.08, .08, .02, GLOW(i < 3 ? 0x7ed957 : 0xffd23f), -.3 + i * .2, 1.25, .13, iv); box(1.0, .7, .5, M(0x2d3a45), 0, .35, .1, iv);
    poster(r, 'КҮН ЭНЕРГИЯСЫ', null, 1.0, .26, 4.6, y0 + 2.35, 2.7, Math.PI, '#1b2f9c', '#ffffff');
  };

  // ---------- Қабылдау бөлімі ----------
  SK.furnishReception = function (r, y0) {
    win(r, -2, y0 + 1.6, 2.83, .5, 1.7); win(r, -.9, y0 + 1.6, 2.83, .5, 1.7); win(r, -2.83, y0 + 1.7, 0, 1.3, 1.5, true); win(r, 2.83, y0 + 1.7, 0, 1.3, 1.5, true);
    F.counter(r, -.4, y0, -1.5, 0, 3.2); blockC(r, -.4, -1.5, .9); F.chair(r, -.4, y0, -2.3, 0, 0x0c5c70);
    poster(r, 'ҚОШ КЕЛДІҢІЗ!', 'Сабындыкөл шипажайы · қабылдау бөлімі', 4.2, .9, 0, y0 + 2.5, -2.8, 0, '#0c5c70', '#ffffff');
    for (let i = 0; i < 3; i++) F.chair(r, -2.4, y0, .2 + i * .7, Math.PI / 2, 0x19b5c4);
    F.plant(r, 2.3, y0, -2.3, 1.4); F.plant(r, -2.4, y0, 2.4, 1.1); F.rug(r, .3, y0, .9, 3.2, 2.2, 0xe2b23d, 0xf6edd8);
    F.shelf(r, 2.6, y0, .2, -Math.PI / 2, 1.4, 1.7, 0xffffff, 'book');
  };

  // ---------- Демалыс үйі ----------
  SK.furnishHouse = function (r, y0, k) {
    const cols = [0x19b5c4, 0xff7a59, 0x7ed957][k % 3], ch = 3.3;
    win(r, 1.3, y0 + 2.0, 2.43, 1.4, 1.3); win(r, -2.43, y0 + 2.0, 0, 1.4, 1.3, true); win(r, 2.43, y0 + 2.0, 0, 1.4, 1.3, true);
    F.rug(r, 0, y0, .3, 3.2, 2.6, [0x0c5c70, 0x8e1f3c, 0x2e6b3a][k % 3], 0xf2e6c9);
    F.bed(r, 1.55, y0, -1.25, 0, cols); blockC(r, 1.55, -1.25, .85); F.night(r, .45, y0, -2.15);
    F.wardrobe(r, -1.7, y0, -2.1, 0, 0xa9773f);
    F.sofa(r, -1.95, y0, .2, Math.PI / 2, [0x2f6fb0, 0x6a4c93, 0x0c5c70][k % 3]);
    F.tv(r, 2.2, y0, 1.1, -Math.PI / 2);
    const t = F.round(r, .1, y0, .5, .45, .5, 0xc9a36a); cyl(.09, .07, .1, M(0xffffff), .1, .58, 0, t, 10); cyl(.05, .05, .08, M(0xff7a59), -.15, .57, .1, t, 8); blockC(r, .1, .5, .45);
    F.plant(r, 2.1, y0, 2.1, 1.1); F.lamp(r, -2.1, y0, 2.0);
    poster(r, ['КӨЛ', 'ДАЛА', 'ТАУ'][k % 3], 'Сабындыкөл', 1.1, .7, .2, y0 + 2.3, -2.4, 0, ['#19b5c4', '#e2b23d', '#6c7a89'][k % 3], '#ffffff');
  };

  // ---------- Киіз үй ----------
  SK.furnishYurt = function (g, y0) {
    const R = 4.5, keregeT = SK.canvasTex(512, 256, (c, W, H) => { c.fillStyle = '#f3e7cf'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a3262b'; c.lineWidth = 7; for (let i = -8; i < 24; i++) { c.beginPath(); c.moveTo(i * 32, H); c.lineTo(i * 32 + 128, 0); c.stroke(); c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 128, H); c.stroke(); }
      c.fillStyle = '#1c3faa'; c.fillRect(0, 0, W, 26); c.fillStyle = '#e2b23d'; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * 32 + 16, 4); c.lineTo(i * 32 + 28, 13); c.lineTo(i * 32 + 16, 22); c.lineTo(i * 32 + 4, 13); c.fill(); } }, [6, 1]);
    const inw = new T.Mesh(new T.CylinderGeometry(R, R, 2.6, 40, 1, true, .22, 6.283 - .44), new T.MeshStandardMaterial({ map: keregeT, side: T.BackSide, roughness: .9 })); inw.position.y = y0 + 1.3; inw.userData.keep = true; g.add(inw);
    const rugT = SK.canvasTex(512, 512, (c) => { c.fillStyle = '#8e1f3c'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#f2e6c9'; c.lineWidth = 10; for (const rr of [240, 170, 96]) { c.beginPath(); c.arc(256, 256, rr, 0, 6.3); c.stroke(); } c.strokeStyle = '#e2b23d'; c.lineWidth = 7; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = 256 + Math.cos(a) * 205, y = 256 + Math.sin(a) * 205; c.beginPath(); c.arc(x, y, 22, 0, 6.3); c.stroke(); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; c.beginPath(); c.moveTo(256 + Math.cos(a) * 30, 256 + Math.sin(a) * 30); c.quadraticCurveTo(256 + Math.cos(a + .5) * 80, 256 + Math.sin(a + .5) * 80, 256 + Math.cos(a) * 130, 256 + Math.sin(a) * 130); c.stroke(); } c.fillStyle = '#1c3faa'; c.beginPath(); c.arc(256, 256, 24, 0, 6.3); c.fill(); });
    const rug = new T.Mesh(new T.CircleGeometry(R - .15, 40), new T.MeshStandardMaterial({ map: rugT, roughness: .95 })); rug.rotation.x = -Math.PI / 2; rug.position.y = y0 + .02; rug.userData.keep = true; rug.receiveShadow = true; g.add(rug);
    // уықтар мен шаңырақ
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, u = cyl(.025, .025, 4.8, M(0xa3262b), 0, 0, 0, g, 5); const x1 = Math.cos(a) * 4.55, z1 = Math.sin(a) * 4.55, x2 = Math.cos(a) * .95, z2 = Math.sin(a) * .95; u.position.set((x1 + x2) / 2, y0 + 4.25, (z1 + z2) / 2); u.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x2 - x1, 3.3, z2 - z1).normalize()); }
    const sh = new T.Mesh(new T.TorusGeometry(.95, .06, 8, 24), M(0xa3262b)); sh.rotation.x = Math.PI / 2; sh.position.y = y0 + 6.0; g.add(sh); for (const a of [0, Math.PI / 2]) { const b = box(1.9, .05, .05, M(0xa3262b), 0, y0 + 6.05, 0, g); b.rotation.y = a; }
    // дастарқан
    const t = F.round(g, 0, y0, -.2, .95, .34, 0xc9a36a); cyl(.9, .9, .02, M(0xffffff), 0, .37, 0, t, 24);
    cyl(.14, .1, .16, M(0xf2f2f2), 0, .46, 0, t, 12); const sp = cyl(.02, .03, .16, M(0xf2f2f2), .17, .5, 0, t, 6); sp.rotation.z = -1; sph(.04, S(0xe2b23d, .3), 0, .56, 0, t);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; cyl(.09, .05, .06, M(i % 2 ? 0xffffff : 0x1c3faa), Math.cos(a) * .6, .41, Math.sin(a) * .6, t, 10); }
    cyl(.26, .26, .03, M(0xe2b23d), .35, .39, .3, t, 16); for (let i = 0; i < 7; i++) sph(.06, S(0xd9a05b), .35 + rnd(-.14, .14), .44, .3 + rnd(-.14, .14), t, 8, 6);
    blockC(g, 0, -.2, .9);
    // көрпелер мен жастықтар
    for (let i = 0; i < 6; i++) { const a = -2.4 + i * .52 + (i > 2 ? .9 : 0), c = [0x8e1f3c, 0x1c3faa, 0xe2b23d, 0x2e6b3a, 0x8e1f3c, 0x1c3faa][i]; const k = box(1.1, .12, .8, M(c), Math.cos(a) * 1.75, y0 + .08, -.2 + Math.sin(a) * 1.75, g); k.rotation.y = -a + Math.PI / 2; const p = SK.mesh(new T.SphereGeometry(1, 10, 8), S([0xe2b23d, 0x8e1f3c, 0x1c3faa][i % 3]), Math.cos(a) * 2.2, y0 + .28, -.2 + Math.sin(a) * 2.2, g); p.scale.set(.3, .16, .3); }
    // сандық, жүкаяқ, домбыра
    const sd = sub(g, 0, y0, -3.7, 0); box(1.5, .7, .6, M(0x8e1f3c), 0, .35, 0, sd); box(1.54, .1, .64, M(0xe2b23d), 0, .72, 0, sd); for (const sx of [-.45, 0, .45]) box(.3, .36, .02, M(0xe2b23d), sx, .36, .31, sd); for (let i = 0; i < 4; i++) box(1.3, .14, .5, M([0x1c3faa, 0xf2e6c9, 0x2e6b3a, 0xe2b23d][i]), 0, .85 + i * .14, 0, sd);
    const dm = sub(g, -3.3, y0 + 1.5, -2.6, .9); const bd = SK.mesh(new T.SphereGeometry(1, 12, 10), S(0xb07a3e, .4), 0, 0, 0, dm); bd.scale.set(.17, .24, .08); box(.04, .75, .03, M(0x6b4a2b), 0, .55, 0, dm); box(.07, .08, .03, M(0x6b4a2b), 0, .95, 0, dm);
    const tk = sub(g, 3.5, y0, -2.2, -1); box(.5, .9, .5, M(0x6b4a2b), 0, .45, 0, tk); cyl(.2, .26, .5, M(0x4a2c1a), 0, 1.15, 0, tk, 12); cone(.1, .22, M(0x8e1f3c), 0, 1.5, 0, tk, 8);
    SK.decks.push({ x1: g.position.x - 4.5, x2: g.position.x + 4.5, z1: g.position.z - 4.5, z2: g.position.z + 5.4, y: g.position.y + y0 });
    SK.interiors.push({ x1: g.position.x - 4.2, x2: g.position.x + 4.2, z1: g.position.z - 4.2, z2: g.position.z + 4.2, y: g.position.y + y0 + 3.4, name: 'Киіз үй', round: 4.4, cx: g.position.x, cz: g.position.z });
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; if (Math.abs(a - Math.PI / 2) < .26) continue; SK.colliders.push({ x: g.position.x + Math.cos(a) * 4.75, z: g.position.z + Math.sin(a) * 4.75, r: .42 }); }
  };

  // ---------- Ротонда: шипалы су бұрқағы ----------
  SK.furnishRotunda = function (g) {
    const y = 1.25; cyl(1.25, 1.0, .5, M(0xf7ecd0), 0, y + .25, 0, g, 20); cyl(1.1, 1.1, .04, GLOW(0x4fc0dc), 0, y + .5, 0, g, 20); cyl(.16, .22, 1.0, M(0xe9b93c, { r: .45 }), 0, y + 1.0, 0, g, 12); cyl(.5, .3, .14, M(0xf7ecd0), 0, y + 1.5, 0, g, 16); cyl(.42, .42, .03, GLOW(0x4fc0dc), 0, y + 1.57, 0, g, 16);
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .785; const b = sub(g, Math.cos(a) * 2.9, y, Math.sin(a) * 2.9, -a + Math.PI / 2); box(1.3, .08, .4, M(0xc9a36a), 0, .45, 0, b); for (const sx of [-.5, .5]) box(.08, .45, .36, M(0xffffff), sx, .22, 0, b); }
    for (let i = 0; i < 5; i++) { const a = i * 1.26; cyl(.05, .035, .1, M(0xffffff), Math.cos(a) * 1.1, y + .55, Math.sin(a) * 1.1, g, 8); }
    cyl(4.4, 4.4, .06, M(0xf2e6c9), 0, y + .0, 0, g, 28);
    SK.decks.push({ x1: g.position.x - 4.4, x2: g.position.x + 4.4, z1: g.position.z - 4.4, z2: g.position.z + 4.4, y: g.position.y + y + .03 });
    SK.interiors.push({ x1: g.position.x - 4, x2: g.position.x + 4, z1: g.position.z - 4, z2: g.position.z + 4, y: g.position.y + 5, name: 'Шипалы су ротондасы' });
  };

  // есіктер жақындағанда ашылады
  SK.anim.push((t, dt) => {
    const p = SK.pl; if (!p) return;
    for (const d of SK.doors) { if (!d.w) { d.w = new T.Vector3(d.lx, 0, d.lz); d.r.localToWorld(d.w); }
      const near = Math.hypot(p.x - d.w.x, p.z - d.w.z) < 4.2 ? 1 : 0; d.k += (near - d.k) * Math.min(1, dt * 4); d.piv.rotation.y = d.base - d.k * 1.75; }
  });
})();
