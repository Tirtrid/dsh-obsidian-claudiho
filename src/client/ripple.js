// Obsidian Prism Home / New Conversation ASCII Ripple Matrix host for DeepSeek Harness.

/** Draw a lightweight 2D preview tile for ASCII Ripple Matrix themes. */
function dsDrawRippleThumb(canvas, theme) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !theme || !theme.ripple) return;
  const W = canvas.width;
  const H = canvas.height;
  const r = theme.ripple;
  const isLight = Boolean(theme.light);

  ctx.fillStyle = isLight ? "#f4f7fb" : "#08090d";
  ctx.fillRect(0, 0, W, H);

  const grad = ctx.createRadialGradient(W * 0.5, H * 1.05, 4, W * 0.5, H * 1.05, H * 0.88);
  grad.addColorStop(0, r.glow || "#669DF6");
  grad.addColorStop(0.55, isLight ? "rgba(255,255,255,0)" : "rgba(12,15,24,0.35)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = isLight ? 0.32 : 0.42;
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  const chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const cw = 6;
  const ch = 9;
  const ink = r.ink || [146, 148, 156];
  const wave = r.wave || [214, 218, 228];
  ctx.font = "8px ui-monospace, Consolas, monospace";
  ctx.textBaseline = "top";

  for (let row = 0; row * ch < H; row++) {
    for (let col = 0; col * cw < W; col++) {
      const n = Math.sin(col * 0.43 + row * 0.31) * 0.5 + Math.cos(col * 0.21 - row * 0.48) * 0.5;
      const dist = Math.hypot((col * cw - W * 0.58) / (W * 0.35), (row * ch - H * 0.52) / (H * 0.42));
      const crest = Math.max(0, 1 - Math.abs(dist - 0.65) * 3.2);
      const a = isLight
        ? Math.min(0.82, 0.14 + Math.max(0, n) * 0.22 + crest * 0.55)
        : Math.min(0.92, 0.12 + Math.max(0, n) * 0.26 + crest * 0.65);
      const colRgb = crest > 0.25 ? wave : ink;
      ctx.fillStyle = `rgba(${colRgb[0]},${colRgb[1]},${colRgb[2]},${a.toFixed(2)})`;
      const idx = Math.abs((col * 17 + row * 31 + ((n * 19) | 0)) % chars.length);
      ctx.fillText(chars[idx], col * cw + 1, row * ch + 1);
    }
  }
}

/** Create controller managing RIPPLE_CORE glyph field and horizon glow canvases. */
function dsCreateRippleController(anchorCanvas) {
  const host = document.createElement("div");
  host.id = "ds-ripple-host";
  host.setAttribute("aria-hidden", "true");
  host.style.display = "none";

  let glowCanvas = document.createElement("canvas");
  glowCanvas.id = "ds-ripple-glow";
  glowCanvas.setAttribute("aria-hidden", "true");

  let fieldCanvas = document.createElement("canvas");
  fieldCanvas.id = "ds-ripple-field";
  fieldCanvas.setAttribute("aria-hidden", "true");

  host.appendChild(glowCanvas);
  host.appendChild(fieldCanvas);
  if (anchorCanvas && anchorCanvas.parentNode) {
    anchorCanvas.insertAdjacentElement("afterend", host);
  } else {
    document.body.insertBefore(host, document.body.firstChild);
  }

  let waves = null;
  let field = null;
  let glow = null;
  let cols = 0;
  let rows = 0;
  let curW = 0;
  let curH = 0;
  let active = false;
  let prevMove = null;
  let lastMoveAt = 0;
  let carry = 0;
  const aura = { x: 0, y: 0, radius: 240, strength: 0, active: false };

  const getRc = () => (typeof getRippleCore === "function" ? getRippleCore() : (typeof RIPPLE_CORE !== "undefined" ? RIPPLE_CORE : null));

  function ensureEngines(w, h) {
    const rc = getRc();
    if (!rc) return;
    const cw = rc.RIPPLE.cellWidth;
    const ch = rc.RIPPLE.cellHeight;
    const nc = Math.max(8, Math.ceil(w / cw));
    const nr = Math.max(6, Math.ceil(h / ch));
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const glowDpr = Math.min(1.25, devicePixelRatio || 1);

    if (!glow) {
      glow = rc.mountBrandHorizonGlow(glowCanvas, {
        prefer2D: false,
        width: w,
        height: h,
        dpr: glowDpr,
      });
      if (glow && glow.mode === "none") {
        glow = rc.mountBrandHorizonGlow(glowCanvas, { prefer2D: true, width: w, height: h, dpr: glowDpr });
      }
      if (glow && glow.resize) glow.resize(w, h, glowDpr);
    } else if (curW !== w || curH !== h) {
      glow.resize(w, h, glowDpr);
    }

    if (!waves || nc !== cols || nr !== rows) {
      waves = rc.createWaveField(nc, nr);
      cols = nc;
      rows = nr;
      fieldCanvas.style.width = nc * cw + "px";
      fieldCanvas.style.height = nr * ch + "px";
      fieldCanvas.width = Math.max(1, Math.round(nc * cw * dpr));
      fieldCanvas.height = Math.max(1, Math.round(nr * ch * dpr));
      if (!field) {
        field = rc.createGlyphField(fieldCanvas, nc, nr, waves, { prefer2D: false });
        if (field && field.mode === "none") {
          field = rc.createGlyphField(fieldCanvas, nc, nr, waves, { prefer2D: true });
        }
      } else {
        field.resize(nc, nr, waves, dpr);
      }
    }
    curW = w;
    curH = h;
  }

  function resolveEffectiveSpec(theme) {
    const r = theme.ripple || {};
    const toneOv = DS_ACCENT_TONES[dsStore.accentTone];
    if (toneOv) {
      return {
        spectrum: toneOv.toneKey,
        ink: r.ink || (theme.light ? [85, 102, 130] : [146, 148, 156]),
        wave: theme.light ? toneOv.lightAccent : toneOv.accent,
        prism: toneOv.toneKey === "mono" ? 0.20 : 0.42,
      };
    }
    return {
      spectrum: r.spectrum || "default",
      ink: r.ink || (theme.light ? [85, 102, 130] : [146, 148, 156]),
      wave: r.wave || [214, 218, 228],
      prism: r.prism ?? 0.36,
    };
  }

  function teardownEngines() {
    try { if (field && field.dispose) field.dispose(); } catch {}
    try { if (glow && glow.dispose) glow.dispose(); } catch {}
    field = null;
    glow = null;
    waves = null;
    cols = 0;
    rows = 0;
    curW = 0;
    curH = 0;
    prevMove = null;
    lastMoveAt = 0;
    carry = 0;
    aura.active = false;
    aura.strength = 0;
    if (glowCanvas && glowCanvas.parentNode) {
      const freshGlow = document.createElement("canvas");
      freshGlow.id = "ds-ripple-glow";
      freshGlow.setAttribute("aria-hidden", "true");
      glowCanvas.replaceWith(freshGlow);
      glowCanvas = freshGlow;
    }
    if (fieldCanvas && fieldCanvas.parentNode) {
      const freshField = document.createElement("canvas");
      freshField.id = "ds-ripple-field";
      freshField.setAttribute("aria-hidden", "true");
      fieldCanvas.replaceWith(freshField);
      fieldCanvas = freshField;
    }
  }

  return {
    setVisible(on, theme) {
      active = Boolean(on && theme && theme.ripple);
      if (anchorCanvas && anchorCanvas.isConnected && host.previousElementSibling !== anchorCanvas) {
        anchorCanvas.insertAdjacentElement("afterend", host);
      }
      if (!active) {
        host.style.display = "none";
        teardownEngines();
        return;
      }
      host.style.display = "";
      host.style.background = theme.ripple.bgGrad || (theme.light ? "#f4f7fb" : "#090a0d");
      ensureEngines(innerWidth, innerHeight);
    },
    resize(w, h) {
      if (!active) return;
      ensureEngines(w, h);
    },
    onMove(x, y) {
      if (!active || !waves) return;
      const now = performance.now();
      if (prevMove) {
        const dx = x - prevMove.x;
        const dy = y - prevMove.y;
        const dist = Math.hypot(dx, dy);
        const dt = Math.max(0.004, (now - lastMoveAt) / 1000);
        const speed = dist / dt;
        if (speed >= 180) {
          carry += dist;
          if (carry >= 36) {
            carry = Math.min(20, carry - 36);
            const rc = getRc();
            if (rc) {
              const cw = rc.RIPPLE.cellWidth;
              const ch = rc.RIPPLE.cellHeight;
              waves.skimmer(
                Math.floor(x / cw),
                Math.floor(y / ch),
                Math.min(1, Math.max(0.08, (speed - 180) / 1700))
              );
            }
          }
        } else {
          carry *= 0.85;
        }
      }
      prevMove = { x, y };
      lastMoveAt = now;
      aura.x = x;
      aura.y = y;
      aura.active = true;
      aura.strength = 1;
    },
    onLeave() {
      prevMove = null;
      carry = 0;
      aura.active = false;
      aura.strength = 0;
    },
    onDown(x, y) {
      const rc = getRc();
      if (!active || !waves || !rc) return;
      const cw = rc.RIPPLE.cellWidth;
      const ch = rc.RIPPLE.cellHeight;
      waves.disturb(Math.floor(x / cw), Math.floor(y / ch), {
        amplitudeScale: 1.25,
        radiusScale: 1.15,
        duration: 0.45,
        frequency: 5.5,
        loadWeight: 0.25,
      });
    },
    burst(cx, cy) {
      if (!active || !field) return;
      const nx = typeof cx === "number" ? Math.max(0.05, Math.min(0.95, cx / Math.max(1, innerWidth))) : 0.5;
      const ny = typeof cy === "number" ? Math.max(0.05, Math.min(0.95, cy / Math.max(1, innerHeight))) : 0.55;
      try {
        field.triggerLiftoffBurst(nx, ny);
        field.triggerTideSwell();
      } catch {}
    },
    draw(nowMs, dt, theme) {
      if (!active || !theme || !theme.ripple) return;
      if (!host.isConnected && anchorCanvas && anchorCanvas.isConnected) {
        anchorCanvas.insertAdjacentElement("afterend", host);
      }
      ensureEngines(innerWidth, innerHeight);
      if (aura.active && lastMoveAt > 0) {
        const age = nowMs - lastMoveAt;
        if (age >= 1200) {
          aura.active = false;
          aura.strength = 0;
        } else if (age > 750) {
          const u = (1200 - age) / 450;
          aura.strength = u * u * (3 - 2 * u);
        }
      }
      if (waves) waves.advance(Math.min(0.05, Math.max(0, dt)), 12);
      const eff = resolveEffectiveSpec(theme);
      if (glow) {
        glow.draw(nowMs, {
          dark: !theme.light,
          strength: 1,
          reach: 0.47,
          prism: eff.prism,
          ambientIntensity: 1,
          spectrum: eff.spectrum,
        });
      }
      if (field) {
        field.draw(
          nowMs,
          {
            dark: !theme.light,
            ink: eff.ink,
            wave: eff.wave,
            fontFamily: "ui-monospace, Consolas, monospace",
            prismStrength: eff.spectrum === "mono" ? 0.52 : 1,
            ambientIntensity: 1,
            spectrum: eff.spectrum,
            aura,
            alphaScale: 1,
            nebulaLiftScale: 1,
            auraLiftScale: 1,
          },
          false
        );
      }
    },
    stop() {
      teardownEngines();
      host.remove();
    },
  };
}
