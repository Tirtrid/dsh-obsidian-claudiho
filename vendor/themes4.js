// ---------------------------------------------------------------------------
// Obsidian Prism Themes: Obsidian Prism, Warm Obsidian, Crystal Daylight,
// Alabaster Studio — powered by the Claudinho engine helpers.
// ---------------------------------------------------------------------------

THEMES.push(
  {
    id: "prism-obsidian", name: "Obsidian Prism", light: false,
    grid: "rgba(155,114,203,0.08)", accent: hx("#4285F4"), shadow: "rgba(0,0,0,0.4)", liftTo: [18, 22, 34],
    bg(ctx, { W, H, t, k }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#09090b"], [0.55, "#0e0e14"], [1, "#090b12"]]);
      ctx.fillRect(0, 0, W, H);
      glowAt(ctx, W * 0.28 + Math.sin(t * 0.35) * 35 * k, H * 0.32, Math.min(W, H) * 0.42, "rgba(66,133,244,A)", 0.24);
      glowAt(ctx, W * 0.72 + Math.cos(t * 0.28) * 30 * k, H * 0.62, Math.min(W, H) * 0.38, "rgba(155,114,203,A)", 0.22);
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      const colors = ["rgba(66,133,244,0.34)", "rgba(155,114,203,0.30)", "rgba(251,188,4,0.28)"];
      for (let i = 0; i < 12; i++) {
        const x = ((hash(i, 1) * W + Math.sin(t * 0.4 + i) * 40) % W + W) % W;
        const y = ((hash(i, 2) * H + t * (10 + (i % 3) * 5)) % H + H) % H;
        glyph(Math.floor(x / cw), Math.floor(y / ch), i % 2 ? "+" : "*", colors[i % 3]);
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 180, life: 1.2, force: 190, alpha: 0.6 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const shards = [
        { x: W * 0.24, y: H * 0.34, s: 78 * k, c1: "#4285F4", c2: "#9B72CB", rot: 0.35 + t * 0.14 },
        { x: W * 0.74, y: H * 0.30, s: 66 * k, c1: "#9B72CB", c2: "#EA4335", rot: -0.45 - t * 0.11 },
        { x: W * 0.50, y: H * 0.64, s: 58 * k, c1: "#FBBC04", c2: "#4285F4", rot: 0.15 + t * 0.09 },
      ];
      shards.forEach((sh, idx) => {
        const [x, y] = env.body("op_" + idx, sh.x, sh.y, "curious", 260 * k, 0.9);
        env.hit("op_" + idx, x, y, sh.s * 1.15, "crystal");
        const h = env.hovered("op_" + idx);
        const pulse = h >= 0 ? 1 + Math.sin(h * 10) * 0.12 * Math.exp(-h * 1.4) : 1;
        g.save();
        g.translate(x, y);
        g.rotate(sh.rot);
        g.scale(pulse, pulse);
        const r = sh.s;
        poly(g, [[0, -r], [r * 0.78, 0], [0, r * 0.92], [-r * 0.78, 0]], sh.c1);
        poly(g, [[0, -r], [r * 0.78, 0], [0, 0]], sh.c2);
        poly(g, [[0, -r * 0.48], [r * 0.34, 0], [0, r * 0.45], [-r * 0.34, 0]], "rgba(255,255,255,0.45)");
        g.restore();
      });
    }
  },
  {
    id: "prism-warm", name: "Warm Obsidian", light: false,
    grid: "rgba(246,189,96,0.08)", accent: hx("#F6BD60"), shadow: "rgba(0,0,0,0.42)", liftTo: [30, 22, 18],
    bg(ctx, { W, H, t, k }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#10100f"], [0.5, "#171310"], [1, "#0f0d0c"]]);
      ctx.fillRect(0, 0, W, H);
      glowAt(ctx, W * 0.65, H * 0.35 + Math.sin(t * 0.4) * 20 * k, Math.min(W, H) * 0.45, "rgba(246,189,96,A)", 0.22);
      glowAt(ctx, W * 0.3, H * 0.68, Math.min(W, H) * 0.36, "rgba(217,119,87,A)", 0.18);
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      for (let i = 0; i < 14; i++) {
        const x = ((hash(i, 5) * W + Math.sin(t * 0.6 + i) * 24) % W + W) % W;
        const y = H - (((t * (18 + (i % 4) * 6) + hash(i, 6) * H) % H + H) % H);
        glyph(Math.floor(x / cw), Math.floor(y / ch), i % 3 ? "." : "*", "rgba(246,189,96,0.42)");
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 150, life: 1.3, force: 165, alpha: 0.55 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const orbs = [
        { x: W * 0.32, y: H * 0.42, r: 92 * k, c1: "#F6BD60", c2: "#D97757" },
        { x: W * 0.68, y: H * 0.52, r: 74 * k, c1: "#F0A37E", c2: "#B45309" },
      ];
      orbs.forEach((o, i) => {
        const [bx, by] = env.body("wo_" + i, o.x, o.y, "flee", 240 * k, 0.75);
        const x = bx, y = by + Math.sin(t * 0.9 + i * 2) * 14 * k;
        env.hit("wo_" + i, x, y, o.r, "orb");
        g.fillStyle = rad(g, x - o.r * 0.25, y - o.r * 0.25, o.r * 0.1, o.r, [[0, "#fff4db"], [0.35, o.c1], [0.85, o.c2], [1, "rgba(217,119,87,0)"]]);
        g.beginPath(); g.arc(x, y, o.r, 0, TAU); g.fill();
      });
    }
  },
  {
    id: "prism-crystal", name: "Crystal Daylight", light: true,
    grid: "rgba(37,99,235,0.08)", accent: hx("#2563EB"), shadow: "rgba(15,23,42,0.08)", liftTo: [244, 247, 251],
    bg(ctx, { W, H, t, k }) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, "#dbeafe"], [0.5, "#eef4fc"], [1, "#f6f9fe"]]);
      ctx.fillRect(0, 0, W, H);
      glowAt(ctx, W * 0.35 + Math.cos(t * 0.3) * 25 * k, H * 0.26, Math.min(W, H) * 0.42, "rgba(124,226,255,A)", 0.45);
      glowAt(ctx, W * 0.72, H * 0.68, Math.min(W, H) * 0.38, "rgba(56,189,248,A)", 0.28);
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      for (let i = 0; i < 10; i++) {
        const x = ((hash(i, 7) * W + t * 14) % W + W) % W;
        const y = H * (0.14 + 0.72 * hash(i, 8)) + Math.sin(t * 1.4 + i) * 8;
        glyph(Math.floor(x / cw), Math.floor(y / ch), i % 2 ? "+" : "o", "rgba(37,99,235,0.34)");
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 170, life: 1.2, force: 160, alpha: 0.45 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const facets = [
        { x: W * 0.26, y: H * 0.38, s: 76 * k, c1: "#38BDF8", c2: "#2563EB" },
        { x: W * 0.72, y: H * 0.34, s: 64 * k, c1: "#7CE2FF", c2: "#3B82F6" },
        { x: W * 0.48, y: H * 0.70, s: 56 * k, c1: "#93C5FD", c2: "#1D4ED8" },
      ];
      facets.forEach((f, idx) => {
        const [x, y] = env.body("cd_" + idx, f.x, f.y, "curious", 250 * k, 0.8);
        g.save();
        g.translate(x, y);
        g.rotate(t * (idx % 2 ? -0.1 : 0.12) + idx);
        poly(g, [[0, -f.s], [f.s * 0.82, 0], [0, f.s], [-f.s * 0.82, 0]], f.c1);
        poly(g, [[0, -f.s], [f.s * 0.82, 0], [0, 0]], f.c2);
        poly(g, [[0, -f.s * 0.5], [f.s * 0.36, 0], [0, f.s * 0.5], [-f.s * 0.36, 0]], "rgba(255,255,255,0.68)");
        g.restore();
      });
    }
  },
  {
    id: "prism-alabaster", name: "Alabaster Studio", light: true,
    grid: "rgba(146,64,14,0.07)", accent: hx("#B45309"), shadow: "rgba(120,70,20,0.08)", liftTo: [246, 244, 238],
    bg(ctx, { W, H, t, k }) {
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, "#ebe4d6"], [0.55, "#f5f1e8"], [1, "#faf8f3"]]);
      ctx.fillRect(0, 0, W, H);
      glowAt(ctx, W * 0.62, H * 0.28 + Math.sin(t * 0.25) * 18 * k, Math.min(W, H) * 0.44, "rgba(253,230,138,A)", 0.55);
      glowAt(ctx, W * 0.28, H * 0.72, Math.min(W, H) * 0.36, "rgba(217,119,6,A)", 0.18);
    },
    ambient({ W, H, t, cw, ch }, glyph) {
      for (let i = 0; i < 8; i++) {
        const x = ((hash(i, 2) * W + Math.sin(t * 0.3 + i) * 35) % W + W) % W;
        const y = ((hash(i, 9) * H + t * 9) % H + H) % H;
        glyph(Math.floor(x / cw), Math.floor(y / ch), ".", "rgba(146,64,14,0.34)");
      }
    },
    click(x, y, t, R) { R.add(ripple(x, y, t, { speed: 145, life: 1.25, force: 145, alpha: 0.4 })); },
    scene(g, env) {
      const { W, H, t, k } = env;
      const arches = [
        { x: W * 0.28, y: H * 0.64, w: 140 * k, h: 190 * k, c: "#d97706" },
        { x: W * 0.72, y: H * 0.62, w: 165 * k, h: 220 * k, c: "#b45309" },
      ];
      arches.forEach((a, i) => {
        const [bx, by] = env.body("al_" + i, a.x, a.y - a.h * 0.4, "flee", 220 * k, 0.5);
        const x = bx, y = a.y + (by - (a.y - a.h * 0.4)) * 0.5;
        g.save();
        g.fillStyle = lin(g, x, y - a.h, x, y, [[0, i ? "#f59e0b" : "#fbbf24"], [1, a.c]]);
        rr(g, x - a.w / 2, y - a.h, a.w, a.h, a.w * 0.48, g.fillStyle);
        ell(g, x, y - a.h * 0.52 + Math.sin(t + i) * 6 * k, a.w * 0.24, a.w * 0.24, 0, "#fffbeb");
        g.restore();
      });
    }
  }
);
