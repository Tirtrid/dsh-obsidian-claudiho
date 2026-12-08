// ---------------------------------------------------------------------------
// Obsidian Prism v1.0.9-beta.9 Worlds:
// Obsidian Caustics, Liquid Mica, Daylight Blinds, Obsidian Facets,
// Monolith Meridian, and Monochrome Obsidian.
// ---------------------------------------------------------------------------

THEMES.push(
  {
    id: "obsidian-caustics", name: "Obsidian Caustics", light: false,
    grid: "rgba(91,137,214,0.075)", accent: hx("#5B89D6"), shadow: "rgba(0,0,0,0.44)", liftTo: [18, 26, 46],
    bg(ctx, { W, H, t }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#080a10"], [0.55, "#0e1320"], [1, "#121829"]]);
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) {
        const ph = t * (0.28 + i * 0.06) + i * 1.37;
        const cx = W * (0.58 + Math.sin(ph) * 0.16);
        const cy = H * (0.22 + i * 0.16 + Math.cos(ph * 0.85) * 0.07);
        glowAt(ctx, cx, cy, Math.max(W, H) * (0.24 + (i % 2) * 0.10), i % 2 ? "rgba(91,137,214,A)" : "rgba(155,114,203,A)", 0.19);
      }
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      const cols = ["rgba(124,204,255,0.36)", "rgba(91,137,214,0.32)", "rgba(206,222,248,0.26)"];
      for (let i = 0; i < 14; i++) {
        const x = ((hash(i, 11) * W + Math.sin(t * 0.35 + i) * 38) % W + W) % W;
        const y = ((hash(i, 12) * H + t * (8 + (i % 3) * 4)) % H + H) % H;
        glyph(Math.floor(x / cw), Math.floor(y / ch), i % 3 === 0 ? "~" : i % 2 ? "+" : "*", cols[i % 3]);
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 185, life: 1.25, force: 195, alpha: 0.62 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const waves = [
        { x: W * 0.25, y: H * 0.38, r: 96 * k, c1: "#5B89D6", c2: "#7CE2FF" },
        { x: W * 0.72, y: H * 0.44, r: 84 * k, c1: "#9B72CB", c2: "#5B89D6" },
        { x: W * 0.48, y: H * 0.68, r: 72 * k, c1: "#38BDF8", c2: "#1D4ED8" },
      ];
      waves.forEach((w, idx) => {
        const [x, y] = env.body("oc_" + idx, w.x, w.y, "curious", 250 * k, 0.85);
        env.hit("oc_" + idx, x, y, w.r * 1.1, "caustic");
        g.save();
        g.translate(x, y);
        g.rotate(t * (idx % 2 ? -0.14 : 0.16) + idx);
        const grad = lin(g, -w.r, -w.r, w.r, w.r, [[0, w.c2], [0.55, w.c1], [1, "rgba(18,24,41,0.1)"]]);
        ell(g, 0, 0, w.r, w.r * 0.62, 0.4, grad);
        ell(g, w.r * 0.18, -w.r * 0.12, w.r * 0.45, w.r * 0.22, -0.3, "rgba(255,255,255,0.28)");
        g.restore();
      });
    }
  },
  {
    id: "liquid-mica", name: "Liquid Mica", light: false,
    grid: "rgba(122,167,248,0.075)", accent: hx("#7AA7F8"), shadow: "rgba(0,0,0,0.40)", liftTo: [22, 30, 50],
    bg(ctx, { W, H, t }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#0b0e16"], [0.5, "#111726"], [1, "#151c2e"]]);
      ctx.fillRect(0, 0, W, H);
      const blobs = [
        [0.64 + Math.sin(t * 0.32) * 0.05, 0.42 + Math.cos(t * 0.26) * 0.05, 0.34],
        [0.34 + Math.cos(t * 0.25) * 0.06, 0.64 + Math.sin(t * 0.30) * 0.04, 0.28],
      ];
      for (const [bx, by, br] of blobs) {
        glowAt(ctx, W * bx, H * by, Math.min(W, H) * br, "rgba(122,167,248,A)", 0.22);
      }
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      for (let i = 0; i < 12; i++) {
        const x = ((hash(i, 15) * W + Math.sin(t * 0.3 + i * 1.4) * 28) % W + W) % W;
        const y = ((hash(i, 16) * H + Math.cos(t * 0.25 + i) * 20) % H + H) % H;
        glyph(Math.floor(x / cw), Math.floor(y / ch), i % 2 ? "o" : ".", "rgba(196,220,255,0.34)");
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 155, life: 1.3, force: 170, alpha: 0.56 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const lenses = [
        { x: W * 0.30, y: H * 0.40, r: 94 * k, c1: "#A8CBFF", c2: "#4E6FFF" },
        { x: W * 0.68, y: H * 0.54, r: 78 * k, c1: "#C4B5FD", c2: "#7AA7F8" },
      ];
      lenses.forEach((ln, i) => {
        const [bx, by] = env.body("lm_" + i, ln.x, ln.y, "flee", 240 * k, 0.8);
        const y = by + Math.sin(t * 0.8 + i * 1.9) * 12 * k;
        env.hit("lm_" + i, bx, y, ln.r, "lens");
        g.fillStyle = rad(g, bx - ln.r * 0.25, y - ln.r * 0.25, ln.r * 0.08, ln.r, [
          [0, "rgba(255,255,255,0.85)"],
          [0.32, ln.c1],
          [0.78, ln.c2],
          [1, "rgba(78,111,255,0)"],
        ]);
        g.beginPath(); g.arc(bx, y, ln.r, 0, TAU); g.fill();
      });
    }
  },
  {
    id: "daylight-blinds", name: "Daylight Blinds", light: true,
    grid: "rgba(164,122,68,0.075)", accent: hx("#CCA26C"), shadow: "rgba(98,82,62,0.10)", liftTo: [255, 249, 236],
    bg(ctx, { W, H, t }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#f7f2e8"], [0.52, "#efe7d8"], [1, "#e3d6c2"]]);
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.48);
      ctx.rotate(-0.34 + Math.sin(t * 0.15) * 0.01);
      const span = Math.hypot(W, H) * 1.25, pitch = Math.max(46, Math.round(H * 0.105)), band = pitch * 0.54;
      for (let y = -span * 0.65; y < span * 0.65; y += pitch) {
        ctx.fillStyle = lin(ctx, 0, y, 0, y + band, [[0, "rgba(255,248,232,0)"], [0.3, "rgba(255,250,238,0.54)"], [0.72, "rgba(255,245,222,0.44)"], [1, "rgba(255,248,232,0)"]]);
        ctx.fillRect(-span * 0.6, y, span * 1.2, band);
      }
      ctx.restore();
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      for (let i = 0; i < 9; i++) {
        const x = ((hash(i, 19) * W + Math.sin(t * 0.25 + i) * 28) % W + W) % W;
        const y = ((hash(i, 20) * H + t * 8) % H + H) % H;
        glyph(Math.floor(x / cw), Math.floor(y / ch), ".", "rgba(159,123,71,0.36)");
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 150, life: 1.25, force: 150, alpha: 0.42 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const cx0 = W * 0.67, cy0 = H * 0.50;
      const [cx, cy] = env.body("db_0", cx0, cy0, "curious", 220 * k, 0.55);
      const r = Math.min(W, H) * 0.21;
      const sw = Math.max(14 * k, r * 0.28);
      g.save();
      g.strokeStyle = lin(g, cx - r, cy - r, cx + r, cy + r, [[0, "#f4dfb8"], [0.45, "#cfa76b"], [0.85, "#9f7b47"], [1, "#e8cfa0"]]);
      g.lineWidth = sw;
      g.beginPath(); g.arc(cx, cy + Math.sin(t * 0.9) * 6 * k, r, 0, TAU); g.stroke();
      g.restore();
    }
  },
  {
    id: "obsidian-facets", name: "Obsidian Facets", light: false,
    grid: "rgba(148,184,255,0.07)", accent: hx("#4C8DF6"), shadow: "rgba(0,0,0,0.45)", liftTo: [24, 34, 58],
    bg(ctx, { W, H, t }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#090a0f"], [0.55, "#0d111b"], [1, "#131018"]]);
      ctx.fillRect(0, 0, W, H);
      glowAt(ctx, W * 0.34, H * 0.30, Math.min(W, H) * 0.48, "rgba(76,141,246,A)", 0.20);
      glowAt(ctx, W * 0.72, H * 0.68, Math.min(W, H) * 0.40, "rgba(155,114,203,A)", 0.16 + 0.04 * Math.sin(t));
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      for (let i = 0; i < 12; i++) {
        const x = ((hash(i, 21) * W + Math.cos(t * 0.25 + i) * 30) % W + W) % W;
        const y = ((hash(i, 22) * H + t * 9) % H + H) % H;
        glyph(Math.floor(x / cw), Math.floor(y / ch), i % 2 ? "/" : "+", "rgba(164,208,255,0.34)");
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 190, life: 1.2, force: 195, alpha: 0.62 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const shards = [
        { x: W * 0.28, y: H * 0.36, s: 88 * k, c1: "#3b6fd8", c2: "#8ab8ff" },
        { x: W * 0.66, y: H * 0.48, s: 96 * k, c1: "#6d4cb0", c2: "#9b72cb" },
        { x: W * 0.46, y: H * 0.70, s: 72 * k, c1: "#2563eb", c2: "#f2b84b" },
      ];
      shards.forEach((sh, i) => {
        const [x, y] = env.body("of_" + i, sh.x, sh.y, "curious", 260 * k, 0.9);
        g.save();
        g.translate(x, y);
        g.rotate(i * 0.8 + t * 0.12);
        poly(g, [[0, -sh.s], [sh.s * 0.86, sh.s * 0.45], [-sh.s * 0.86, sh.s * 0.45]], sh.c1);
        poly(g, [[0, -sh.s], [sh.s * 0.86, sh.s * 0.45], [0, sh.s * 0.15]], sh.c2);
        g.restore();
      });
    }
  },
  {
    id: "monolith-meridian", name: "Monolith Meridian", light: false,
    grid: "rgba(180,205,255,0.065)", accent: hx("#669DF6"), shadow: "rgba(0,0,0,0.44)", liftTo: [20, 28, 46],
    bg(ctx, { W, H, t }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#07080d"], [0.55, "#0c0f18"], [1, "#131018"]]);
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.46);
      ctx.rotate(-0.27 + Math.sin(t * 0.32) * 0.05);
      ctx.fillStyle = lin(ctx, -W * 0.32, 0, W * 0.32, 0, [
        [0, "rgba(76,141,246,0)"],
        [0.35, "rgba(76,141,246,0.22)"],
        [0.5, "rgba(155,114,203,0.30)"],
        [0.7, "rgba(217,101,112,0.18)"],
        [1, "rgba(242,184,75,0)"],
      ]);
      ctx.fillRect(-W * 0.35, -H * 0.8, W * 0.7, H * 1.6);
      ctx.restore();
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      for (let i = 0; i < 10; i++) {
        const x = ((hash(i, 25) * W + Math.sin(t * 0.2 + i) * 20) % W + W) % W;
        const y = ((hash(i, 26) * H + t * 6) % H + H) % H;
        glyph(Math.floor(x / cw), Math.floor(y / ch), i % 3 ? "+" : "|", "rgba(210,224,255,0.32)");
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 170, life: 1.25, force: 180, alpha: 0.56 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const [cx, cy] = env.body("mm_0", W * 0.50, H * 0.48, "curious", 240 * k, 0.65);
      const sw = Math.min(W * 0.14, 144 * k), sh = H * 0.56;
      rr(g, cx - sw / 2, cy - sh / 2, sw, sh, 12 * k, lin(g, cx, cy - sh / 2, cx, cy + sh / 2, [[0, "#3b5998"], [0.5, "#1f2b46"], [1, "#0d1322"]]));
      [0.21, 0.33, 0.44].forEach((f, i) => {
        const r = Math.min(W, H) * f;
        g.strokeStyle = i === 1 ? "rgba(155,114,203,0.75)" : "rgba(122,167,248,0.68)";
        g.lineWidth = 7 * k;
        const a0 = t * (0.28 - i * 0.08) + i * 1.85;
        g.beginPath(); g.arc(cx, cy, r, a0, a0 + 1.15); g.stroke();
      });
    }
  },
  {
    id: "prism-monochrome", name: "Monochrome Obsidian", light: false,
    grid: "rgba(226,232,240,0.065)", accent: hx("#94A3B8"), shadow: "rgba(0,0,0,0.48)", liftTo: [34, 38, 46],
    bg(ctx, { W, H, t }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#090a0d"], [0.55, "#121318"], [1, "#0b0c10"]]);
      ctx.fillRect(0, 0, W, H);
      glowAt(ctx, W * 0.35 + Math.sin(t * 0.28) * 24, H * 0.36, Math.min(W, H) * 0.44, "rgba(226,232,240,A)", 0.14);
      glowAt(ctx, W * 0.68, H * 0.66, Math.min(W, H) * 0.38, "rgba(148,163,184,A)", 0.12);
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      for (let i = 0; i < 12; i++) {
        const x = ((hash(i, 29) * W + Math.sin(t * 0.32 + i) * 32) % W + W) % W;
        const y = ((hash(i, 30) * H + t * 9) % H + H) % H;
        glyph(Math.floor(x / cw), Math.floor(y / ch), i % 2 ? "+" : ".", "rgba(226,232,240,0.34)");
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 175, life: 1.2, force: 180, alpha: 0.52 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const stones = [
        { x: W * 0.28, y: H * 0.38, s: 78 * k, c1: "#64748b", c2: "#cbd5e1", rot: 0.25 + t * 0.10 },
        { x: W * 0.68, y: H * 0.42, s: 66 * k, c1: "#475569", c2: "#e2e8f0", rot: -0.35 - t * 0.08 },
      ];
      stones.forEach((st, idx) => {
        const [x, y] = env.body("mn_" + idx, st.x, st.y, "curious", 250 * k, 0.85);
        g.save();
        g.translate(x, y);
        g.rotate(st.rot);
        poly(g, [[0, -st.s], [st.s * 0.78, 0], [0, st.s * 0.92], [-st.s * 0.78, 0]], st.c1);
        poly(g, [[0, -st.s], [st.s * 0.78, 0], [0, 0]], st.c2);
        poly(g, [[0, -st.s * 0.45], [st.s * 0.32, 0], [0, st.s * 0.42], [-st.s * 0.32, 0]], "rgba(255,255,255,0.42)");
        g.restore();
      });
    }
  }
);
