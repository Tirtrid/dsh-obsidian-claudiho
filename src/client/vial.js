// Obsidian Prism Physical Liquid Context Vial integrated into DeepSeek Harness ContextMeter.
// Strictly non-invasive to React DOM: never moves, wraps, or removes React-owned child nodes.

function dsMountContextVial({ onCompact } = {}) {
  const toHex = (rgb) => "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const toF32 = (rgb) => new Float32Array([rgb[0] / 255, rgb[1] / 255, rgb[2] / 255]);

  const installSkinBridge = () => {
    window.__agPrismCapsuleSkin = {
      readWpVialState() {
        const pal = dsGetPrismPalette();
        if (pal.isLight || (!dsStore.adaptive && !DS_ACCENT_TONES[dsStore.accentTone]) || (!dsStore.on && !DS_ACCENT_TONES[dsStore.accentTone])) {
          return { on: false, sig: "off", base: null, glow: null, hex: null, f32: null };
        }
        const g0 = pal.core;
        const g1 = pal.soft;
        const g2 = pal.wash;
        const base = pal.accent;
        const sig = `${dsStore.theme?.id || "d"}|${dsStore.accentTone}|${base.join(",")}|${g0.join(",")}|${g2.join(",")}`;
        return {
          on: true,
          sig,
          base,
          glow: [g0, g1, g2],
          hex: [toHex(g0), toHex(g1), toHex(g2)],
          f32: { base: toF32(base), g0: toF32(g0), g1: toF32(g1), g2: toF32(g2) },
        };
      },
      invalidateWpCache() {},
    };
  };
  installSkinBridge();

  let activePanel = null;
  let activeCanvas = null;
  let vialInst = null;
  let activePctBadge = null;
  let lastBadgeStr = "";
  let metricTimer = 0;
  let scanQueued = 0;
  let raf = 0;
  let dropTimer = 0;

  let livePct = 0;
  let fillRatio = 0.06;
  let maxTokens = 512000;
  let ratios = [0.22, 0.22, 0.56];
  let hoveredSlice = -1;
  let draggingTilt = false;
  let dragLastX = 0;
  let lastMs = performance.now();
  let lastFillSeen = -1;
  let lastTrig = null;
  let lastTrigPct = "";
  let lastTrigCrit = "";

  function parseTokenCount(str) {
    if (!str) return 0;
    const m = String(str).replace(/[\s,~≈]/g, "").match(/(\d+(?:[.,]\d+)?)(k|m|тыс|млн)?/i);
    if (!m) return 0;
    const num = parseFloat(m[1].replace(",", ".")) || 0;
    const unit = (m[2] || "").toLowerCase();
    if (unit === "m" || unit === "млн") return Math.round(num * 1e6);
    if (unit === "k" || unit === "тыс") return Math.round(num * 1e3);
    return Math.round(num);
  }

  function findTrigger() {
    for (const btn of document.querySelectorAll('button[aria-haspopup="dialog"]')) {
      if (btn.closest("#ds-panel")) continue;
      if (btn.classList.contains("A6Bq1a_trigger") || /_trigger\b/.test(btn.className) || btn.querySelector("circle")) {
        return btn;
      }
    }
    return null;
  }

  function readLiveRatios(panel) {
    let parsedPct = null;

    if (panel && panel.isConnected) {
      const pctEl = panel.querySelector('.A6Bq1a_percent, [class*="_percent"]');
      const pctMatch = pctEl && (pctEl.textContent || "").match(/(\d{1,3}(?:\.\d+)?)\s*%/);
      if (pctMatch) parsedPct = Number(pctMatch[1]);

      const figEl = panel.querySelector('.A6Bq1a_figures, [class*="_figures"]');
      if (figEl) {
        const parts = (figEl.textContent || "").split("/");
        if (parts.length >= 2) {
          const usedT = parseTokenCount(parts[0]);
          const maxT = parseTokenCount(parts[1]);
          if (maxT > 0) maxTokens = maxT;
          if (parsedPct === null && maxT > 0 && usedT >= 0) {
            parsedPct = Math.max(0, Math.min(100, (usedT / maxT) * 100));
          }
        }
      }

      if (parsedPct === null) {
        const hdr = panel.querySelector('.A6Bq1a_header, [class*="_header"]');
        const hm = hdr && (hdr.textContent || "").match(/(\d{1,3}(?:\.\d+)?)\s*%/);
        if (hm) parsedPct = Number(hm[1]);
      }

      const segs = [...panel.querySelectorAll('.A6Bq1a_segment, [class*="_segment"]')];
      if (segs.length > 0) {
        let sSys = 0, sTools = 0, sMsg = 0;
        const unknown = [];
        for (const seg of segs) {
          const w = parseFloat(seg.style.width) || 0;
          const cls = seg.className || "";
          if (/colorSystem/i.test(cls)) sSys += w;
          else if (/colorTools/i.test(cls)) sTools += w;
          else if (/colorMessages/i.test(cls)) sMsg += w;
          else unknown.push(w);
        }
        if (sSys + sTools + sMsg > 0) {
          const sum = sSys + sTools + sMsg;
          ratios = [sSys / sum, sTools / sum, sMsg / sum];
        } else if (unknown.length >= 2) {
          const sum = unknown.reduce((a, b) => a + b, 0) || 1;
          ratios = [(unknown[0] || 0) / sum, (unknown[1] || 0) / sum, (unknown[2] || 0) / sum];
        }
      } else {
        const dds = [...panel.querySelectorAll('.A6Bq1a_rows dd, [class*="_rows"] dd')];
        if (dds.length >= 3) {
          const vals = dds.slice(0, 3).map((d) => parseTokenCount(d.textContent));
          const sum = vals[0] + vals[1] + vals[2];
          if (sum > 0) ratios = [vals[0] / sum, vals[1] / sum, vals[2] / sum];
        }
      }
    }

    if (parsedPct === null) {
      const trig = findTrigger();
      if (trig) {
        const tm = (trig.textContent || "").match(/(\d{1,3}(?:\.\d+)?)\s*%/);
        if (tm) parsedPct = Number(tm[1]);
        else {
          const fillCircle = trig.querySelector('.A6Bq1a_fill, circle:nth-of-type(2)');
          const dash = fillCircle && (fillCircle.getAttribute("stroke-dasharray") || "").split(/\s+/);
          if (dash && dash.length >= 2 && parseFloat(dash[1]) > 0) {
            parsedPct = Math.round((parseFloat(dash[0]) / parseFloat(dash[1])) * 100);
          }
        }
      }
    }

    if (parsedPct !== null && Number.isFinite(parsedPct)) {
      livePct = Math.max(0, Math.min(100, parsedPct));
      fillRatio = livePct <= 0 ? 0.06 : Math.max(0.06, Math.min(0.95, livePct / 100));
    }

    const badgeStr = `${Math.round(livePct)}%`;
    if (activePctBadge && badgeStr !== lastBadgeStr) {
      lastBadgeStr = badgeStr;
      activePctBadge.textContent = badgeStr;
    }
  }

  function syncMetrics() {
    readLiveRatios(activePanel);
    const trig = findTrigger();
    if (trig) {
      if (!trig.classList.contains("ds-vial-trigger")) trig.classList.add("ds-vial-trigger");
      const pctStr = String(Math.round(livePct));
      if (trig !== lastTrig || pctStr !== lastTrigPct) {
        lastTrig = trig;
        lastTrigPct = pctStr;
        trig.style.setProperty("--ds-vial-pct", pctStr);
      }
      const critStr = livePct >= 80 ? "1" : "0";
      if (critStr !== lastTrigCrit || trig !== lastTrig) {
        lastTrigCrit = critStr;
        if (critStr === "1") trig.setAttribute("data-ds-crit", "1");
        else trig.removeAttribute("data-ds-crit");
      }
    }
    if (vialInst && Math.abs(fillRatio - lastFillSeen) > 0.004) {
      lastFillSeen = fillRatio;
      vialInst.setLevel(fillRatio);
      vialInst.spawnDroplet();
      vialInst.agitate(1.3);
    }
  }

  function resolveVialState() {
    const pal = dsGetPrismPalette();
    const toneKey = pal.toneKey === "warm" ? "amber" : pal.toneKey === "default" ? "cobalt" : pal.toneKey;
    return {
      isDark: !pal.isLight,
      lightPreset: dsStore.theme?.id === "prism-alabaster" ? "alabaster" : "crystal",
      accentTone: toneKey,
      palette: pal.toneKey === "warm" ? "warm" : "obsidian",
      camp: dsStore.theme?.id === "claude" ? "claude" : "gemini",
      critical: livePct >= 80,
      fill: fillRatio,
      maxTokens,
      hoveredSlice,
      ratios,
      streaming: true,
    };
  }

  function enhancePanel(panel) {
    if (!panel || panel.dataset.dsVialReady === "1") return;
    const bar = panel.querySelector('.A6Bq1a_bar, [class*="_bar"]');
    const rows = panel.querySelector('.A6Bq1a_rows, [class*="_rows"]');
    if (!bar && !rows) return;

    panel.dataset.dsVialReady = "1";
    panel.classList.add("ds-vial-panel");
    readLiveRatios(panel);

    // Append-only nodes: NEVER reparent React's header, bar, or rows elements!
    const footer = document.createElement("div");
    footer.className = "ds-vial-footer";
    const lbl = document.createElement("span");
    lbl.className = "ds-vial-footer-label";
    lbl.textContent = dsT("vialFooterLabel");

    const pctBadge = document.createElement("span");
    pctBadge.className = "ds-vial-pct-badge";
    lastBadgeStr = `${Math.round(livePct)}%`;
    pctBadge.textContent = lastBadgeStr;
    activePctBadge = pctBadge;

    const compactBtn = document.createElement("button");
    compactBtn.type = "button";
    compactBtn.className = "ds-vial-compact-btn";
    compactBtn.textContent = "/compact";
    compactBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (vialInst) {
        vialInst.spawnDroplet();
        vialInst.agitate(2.2);
      }
      if (typeof onCompact === "function") onCompact();
    });
    footer.append(lbl, pctBadge, compactBtn);

    const rail = document.createElement("aside");
    rail.className = "ds-vial-rail";
    rail.title = dsT("vialWellTip");

    const canvas = document.createElement("canvas");
    canvas.className = "ds-vial-canvas";
    canvas.width = 96;
    canvas.height = 220;
    rail.appendChild(canvas);

    panel.appendChild(footer);
    panel.appendChild(rail);

    rail.addEventListener("pointerdown", (e) => {
      draggingTilt = true;
      dragLastX = e.clientX;
      if (vialInst) vialInst.wake();
    });

    panel.querySelectorAll('.A6Bq1a_row, [class*="_row"]').forEach((el, i) => {
      el.addEventListener("pointerenter", () => {
        hoveredSlice = i % 3;
        if (vialInst) {
          vialInst.agitate(i % 2 === 0 ? 1.15 : -1.15);
          vialInst.wake();
        }
      });
      el.addEventListener("pointerleave", () => {
        hoveredSlice = -1;
        if (vialInst) vialInst.wake();
      });
    });

    activePanel = panel;
    activeCanvas = canvas;
    lastFillSeen = fillRatio;

    const entryFill = Math.max(0.06, Math.min(fillRatio, fillRatio * 0.22));
    try {
      const vialCore = typeof getVialCore === "function"
        ? getVialCore()
        : (typeof VIAL_CORE !== "undefined" ? VIAL_CORE : null);
      if (!vialCore) return;
      vialInst = vialCore.mountPhysicalWaterVial(canvas, {
        isDark: !dsGetPrismPalette().isLight,
        fill: entryFill,
        maxTokens,
        streaming: true,
        getState: resolveVialState,
        onWake: () => {},
      });
      vialInst.setLevel(fillRatio);
      vialInst.tilt(0.18);
      vialInst.agitate(1.45);
      clearTimeout(dropTimer);
      dropTimer = setTimeout(() => {
        if (vialInst && activePanel?.isConnected) vialInst.spawnDroplet();
      }, 130);
      kickLoop();
    } catch (err) {
      console.warn("[DSH-Theme] vial mount error:", err);
      vialInst = null;
    }
  }

  function cleanupActive() {
    clearTimeout(dropTimer);
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (vialInst) {
      try { vialInst.dispose(); } catch {}
      vialInst = null;
    }
    activePanel = null;
    activeCanvas = null;
    activePctBadge = null;
    lastBadgeStr = "";
    hoveredSlice = -1;
  }

  const scanPanels = () => {
    scanQueued = 0;
    if (activePanel && !activePanel.isConnected) {
      cleanupActive();
    }
    for (const p of document.querySelectorAll('[role="dialog"]')) {
      if (p.id === "ds-panel" || p.dataset.dsVialReady === "1") continue;
      if (p.querySelector('.A6Bq1a_bar, .A6Bq1a_rows, [class*="_bar"] + [class*="_rows"]')) {
        enhancePanel(p);
      }
    }
    syncMetrics();
  };

  const scheduleScan = (mutations) => {
    if (mutations) {
      let relevant = false;
      for (const m of mutations) {
        const t = m.target;
        if (t && t.closest && t.closest("#ds-panel, .ds-vial-rail, .ds-vial-footer")) continue;
        relevant = true;
        break;
      }
      if (!relevant) return;
    }
    if (!scanQueued) scanQueued = requestAnimationFrame(scanPanels);
  };

  const onMoveWin = (e) => {
    if (!draggingTilt || !vialInst) return;
    const dx = e.clientX - dragLastX;
    dragLastX = e.clientX;
    if (Math.abs(dx) >= 1) {
      vialInst.impulse(Math.max(-3.2, Math.min(3.2, dx * 0.16)));
    }
  };
  const onUp = () => { draggingTilt = false; };
  addEventListener("pointermove", onMoveWin, true);
  addEventListener("pointerup", onUp, true);

  const loop = (ms) => {
    if (document.hidden || !activePanel || !activeCanvas || !activeCanvas.isConnected || !vialInst) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.035, Math.max(0.004, (ms - (lastMs || ms)) / 1000));
    lastMs = ms;
    try {
      vialInst.step(dt);
    } catch {}
  };

  function kickLoop() {
    if (raf || document.hidden || !activePanel || !activeCanvas || !vialInst) return;
    lastMs = 0;
    raf = requestAnimationFrame(loop);
  }

  const onVis = () => {
    if (document.hidden) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      return;
    }
    kickLoop();
  };

  const observer = new MutationObserver(scheduleScan);
  observer.observe(document.body, { childList: true, subtree: true });
  metricTimer = setInterval(() => {
    if (!document.hidden) syncMetrics();
  }, 450);
  document.addEventListener("visibilitychange", onVis);
  scanPanels();

  return {
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      cancelAnimationFrame(scanQueued);
      clearInterval(metricTimer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      removeEventListener("pointermove", onMoveWin, true);
      removeEventListener("pointerup", onUp, true);
      cleanupActive();
      if (window.__agPrismCapsuleSkin) delete window.__agPrismCapsuleSkin;
    },
    refreshLocale() {
      if (!activePanel || !activePanel.isConnected) return;
      const lbl = activePanel.querySelector(".ds-vial-footer-label");
      const rail = activePanel.querySelector(".ds-vial-rail");
      if (lbl) lbl.textContent = dsT("vialFooterLabel");
      if (rail) rail.title = dsT("vialWellTip");
      if (vialInst) vialInst.wake();
    },
  };
}
