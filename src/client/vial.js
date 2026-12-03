// Obsidian Prism Sideways Liquid Vial integrated into DeepSeek Harness ContextMeter.

function dsMountContextVial({ onCompact } = {}) {
  const VIAL_N = 28;
  const waves = new Float32Array(VIAL_N);
  const vels = new Float32Array(VIAL_N);
  const bubbles = Array.from({ length: 14 }, (_, i) => ({
    x: 0.06 + ((i * 0.065) % 0.85),
    y: 0.25 + ((i * 37) % 60) / 100,
    r: 1.1 + (i % 3) * 0.65,
    vx: 0.04 + (i % 4) * 0.014,
    vy: -0.02 - (i % 3) * 0.012,
  }));

  let activePanel = null;
  let activeCanvas = null;
  let activeCtx = null;
  let fillRatio = 0.23;
  let sysRatio = 0.28;
  let toolsRatio = 0.22;
  let hoverSlice = null;
  let dragging = false;
  let lastDragX = null;
  let lastMs = performance.now();
  let raf = 0;

  function splash(normX, force = 3.6) {
    const idx = Math.max(1, Math.min(VIAL_N - 2, Math.round(normX * (VIAL_N - 1))));
    for (let i = -2; i <= 2; i++) {
      const k = idx + i;
      if (k >= 0 && k < VIAL_N) vels[k] += force * (1 - Math.abs(i) * 0.3);
    }
  }

  function readLiveRatios(panel) {
    const pctEl = panel.querySelector('[class*="_percent"], .A6Bq1a_percent, [class*="_headline"]');
    const txt = (pctEl ? pctEl.textContent : panel.textContent) || "";
    const m = txt.match(/(\d{1,3})\s*%/);
    if (m) fillRatio = Math.max(0.06, Math.min(0.98, Number(m[1]) / 100));

    const segs = [...panel.querySelectorAll('[class*="_segment"], .A6Bq1a_segment')];
    if (segs.length >= 2) {
      const ws = segs.map((s) => parseFloat(s.style.width) || 0);
      const sum = ws.reduce((a, b) => a + b, 0) || 1;
      sysRatio = (ws[0] || 0) / sum;
      toolsRatio = (ws[1] || 0) / sum;
    }
  }

  function hideQuotaLines(panel) {
    for (const el of panel.querySelectorAll("div, p, li, dt, dd, span")) {
      if (el.children.length > 2) continue;
      if (/подписк|остат|квот|remaining|subscription|quota/i.test(el.textContent || "")) {
        el.style.display = "none";
      }
    }
  }

  function enhancePanel(panel) {
    if (!panel || panel.dataset.dsVialReady === "1") return;
    const bar = panel.querySelector('[class*="_bar"], .A6Bq1a_bar');
    const rows = panel.querySelector('[class*="_rows"], .A6Bq1a_rows');
    if (!bar && !rows) return;

    panel.dataset.dsVialReady = "1";
    panel.classList.add("ds-vial-panel");
    hideQuotaLines(panel);
    readLiveRatios(panel);

    const well = document.createElement("div");
    well.className = "ds-vial-well";
    well.title = dsT("vialWellTip");
    const canvas = document.createElement("canvas");
    canvas.className = "ds-vial-canvas";
    well.appendChild(canvas);

    const anchor = bar || rows;
    anchor.parentElement.insertBefore(well, anchor);

    const footer = document.createElement("div");
    footer.className = "ds-vial-footer";
    const lbl = document.createElement("span");
    lbl.className = "ds-vial-footer-label";
    lbl.textContent = dsT("vialFooterLabel");
    const compactBtn = document.createElement("button");
    compactBtn.type = "button";
    compactBtn.className = "ds-vial-compact-btn";
    compactBtn.textContent = "/compact";
    compactBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      splash(Math.max(0.1, fillRatio), 5.0);
      if (typeof onCompact === "function") onCompact();
    });
    footer.append(lbl, compactBtn);
    panel.appendChild(footer);

    well.addEventListener("pointerdown", (e) => {
      dragging = true;
      const r = well.getBoundingClientRect();
      lastDragX = (e.clientX - r.left) / Math.max(1, r.width);
      splash(lastDragX, 4.4);
    });
    well.addEventListener("pointermove", (e) => {
      const r = well.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      if (dragging || lastDragX === null || Math.abs(nx - lastDragX) > 0.03) {
        splash(nx, dragging ? 2.6 : 1.1);
        lastDragX = nx;
      }
    });

    panel.querySelectorAll('[class*="_segment"], [class*="_row"]').forEach((el, i) => {
      el.addEventListener("pointerenter", () => {
        hoverSlice = i % 3;
        splash(Math.max(0.08, fillRatio * ((i + 1) / 3)), 2.2);
      });
      el.addEventListener("pointerleave", () => { hoverSlice = null; });
    });

    activePanel = panel;
    activeCanvas = canvas;
    activeCtx = canvas.getContext("2d");
    splash(fillRatio, 4.2);
  }

  const scanPanels = () => {
    for (const p of document.querySelectorAll('[role="dialog"]')) {
      if (p.id === "ds-panel") continue;
      if (p.querySelector('.A6Bq1a_bar, .A6Bq1a_rows, [class*="_bar"] + [class*="_rows"]')) {
        enhancePanel(p);
      }
    }
    if (activePanel && !activePanel.isConnected) {
      activePanel = null;
      activeCanvas = null;
      activeCtx = null;
    }
  };

  const onUp = () => { dragging = false; lastDragX = null; };
  addEventListener("pointerup", onUp);

  const observer = new MutationObserver(scanPanels);
  observer.observe(document.body, { childList: true, subtree: true });

  const loop = (ms) => {
    raf = requestAnimationFrame(loop);
    if (!activeCanvas || !activeCtx || !activeCanvas.isConnected) {
      lastMs = ms;
      return;
    }
    const dt = Math.min(0.035, (ms - lastMs) / 1000);
    lastMs = ms;

    readLiveRatios(activePanel);
    const rect = activeCanvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 16) return;
    const dprV = Math.min(2, devicePixelRatio || 1);
    const tw = Math.round(rect.width * dprV);
    const th = Math.round(rect.height * dprV);
    if (activeCanvas.width !== tw || activeCanvas.height !== th) {
      activeCanvas.width = tw;
      activeCanvas.height = th;
    }
    const W = rect.width;
    const H = rect.height;
    activeCtx.setTransform(dprV, 0, 0, dprV, 0, 0);
    activeCtx.clearRect(0, 0, W, H);

    for (let i = 0; i < VIAL_N; i++) {
      const left = i > 0 ? waves[i - 1] : waves[i];
      const right = i < VIAL_N - 1 ? waves[i + 1] : waves[i];
      const force = -28 * waves[i] + 19 * (left + right - 2 * waves[i]);
      vels[i] = (vels[i] + force * dt) * 0.94;
    }
    for (let i = 0; i < VIAL_N; i++) waves[i] += vels[i] * dt * 18;

    const pal = dsGetPrismPalette();
    const isLight = pal.isLight;
    const padX = 4;
    const padY = 5;
    const bw = W - padX * 2;
    const bh = H - padY * 2;
    const rad = bh / 2;

    activeCtx.save();
    activeCtx.beginPath();
    activeCtx.roundRect(padX, padY, bw, bh, rad);
    activeCtx.clip();

    activeCtx.fillStyle = isLight ? "rgba(255,255,255,0.58)" : "rgba(4,7,14,0.55)";
    activeCtx.fillRect(padX, padY, bw, bh);

    const visualFill = Math.max(0.10, fillRatio);
    const baseFillX = padX + bw * visualFill;
    const sysX = padX + bw * visualFill * sysRatio;
    const toolX = padX + bw * visualFill * (sysRatio + toolsRatio);

    const drawFluidWave = (endX, fillStyle) => {
      activeCtx.beginPath();
      activeCtx.moveTo(padX, padY);
      for (let i = 0; i < VIAL_N; i++) {
        const ky = i / (VIAL_N - 1);
        const y = padY + ky * bh;
        const slosh = Math.sin(ms * 0.0024 + ky * 5.2) * 2.2 + waves[i] * 2.1;
        activeCtx.lineTo(endX + slosh, y);
      }
      activeCtx.lineTo(padX, padY + bh);
      activeCtx.closePath();
      activeCtx.fillStyle = fillStyle;
      activeCtx.fill();
    };

    const gMsg = activeCtx.createLinearGradient(padX, padY, baseFillX + 20, padY + bh);
    gMsg.addColorStop(0, `rgba(${pal.core.join(",")}, 0.92)`);
    gMsg.addColorStop(0.65, `rgba(${pal.accent.join(",")}, 0.88)`);
    gMsg.addColorStop(1, `rgba(${pal.wash.join(",")}, 0.82)`);
    drawFluidWave(baseFillX, gMsg);
    drawFluidWave(toolX, `rgba(${pal.wash.join(",")}, ${hoverSlice === 1 ? 0.95 : 0.55})`);
    drawFluidWave(sysX, `rgba(${pal.core.join(",")}, ${hoverSlice === 0 ? 0.98 : 0.78})`);

    activeCtx.beginPath();
    for (let i = 0; i < VIAL_N; i++) {
      const ky = i / (VIAL_N - 1);
      const y = padY + ky * bh;
      const slosh = Math.sin(ms * 0.0024 + ky * 5.2) * 2.2 + waves[i] * 2.1;
      if (i === 0) activeCtx.moveTo(baseFillX + slosh, y);
      else activeCtx.lineTo(baseFillX + slosh, y);
    }
    activeCtx.strokeStyle = isLight ? "rgba(255,255,255,0.94)" : "rgba(255,255,255,0.75)";
    activeCtx.lineWidth = 1.6;
    activeCtx.stroke();

    bubbles.forEach((b) => {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x > visualFill * 0.92 || b.y < 0.08) {
        b.x = 0.02 + Math.random() * Math.max(0.05, visualFill * 0.5);
        b.y = 0.88;
      }
      activeCtx.beginPath();
      activeCtx.arc(padX + bw * b.x, padY + bh * b.y, b.r, 0, Math.PI * 2);
      activeCtx.fillStyle = "rgba(255,255,255,0.55)";
      activeCtx.fill();
    });

    activeCtx.strokeStyle = isLight ? "rgba(15,23,42,0.22)" : "rgba(255,255,255,0.20)";
    activeCtx.lineWidth = 1;
    for (let t = 1; t < 8; t++) {
      const tx = padX + (bw * t) / 8;
      const len = t % 2 === 0 ? 7 : 4;
      activeCtx.beginPath();
      activeCtx.moveTo(tx, padY + bh);
      activeCtx.lineTo(tx, padY + bh - len);
      activeCtx.stroke();
    }

    const sheen = activeCtx.createLinearGradient(0, padY, 0, padY + bh * 0.45);
    sheen.addColorStop(0, "rgba(255,255,255,0.32)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    activeCtx.fillStyle = sheen;
    activeCtx.fillRect(padX, padY, bw, bh * 0.45);
    activeCtx.restore();

    activeCtx.beginPath();
    activeCtx.roundRect(padX, padY, bw, bh, rad);
    activeCtx.strokeStyle = isLight ? `rgba(${pal.accent.join(",")}, 0.44)` : `rgba(${pal.core.join(",")}, 0.36)`;
    activeCtx.lineWidth = 1.1;
    activeCtx.stroke();
  };
  raf = requestAnimationFrame(loop);

  return {
    stop() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      removeEventListener("pointerup", onUp);
    },
    refreshLocale() {
      if (!activePanel || !activePanel.isConnected) return;
      const lbl = activePanel.querySelector(".ds-vial-footer-label");
      const well = activePanel.querySelector(".ds-vial-well");
      if (lbl) lbl.textContent = dsT("vialFooterLabel");
      if (well) well.title = dsT("vialWellTip");
    },
  };
}
