// DeepSea v2.0 Stage: Cursor-reactive prismatic composer rim + Obsidian Prism DUAL_RIG mascots.

function dsFindComposer() {
  const direct = document.querySelector("[data-composer-card]");
  if (direct) return direct;
  const field = document.querySelector("[contenteditable='true'], textarea");
  if (!field) return null;
  let el = field;
  for (let i = 0; i < 8 && el && el !== document.body; i++, el = el.parentElement) {
    const cs = getComputedStyle(el);
    const radius = parseFloat(cs.borderTopLeftRadius) || 0;
    const rect = el.getBoundingClientRect();
    if (radius >= 12 && rect.width >= 300 && rect.height >= 44) return el;
  }
  return null;
}

let dsOrigPalettes = null;

function dsResolveDualRig() {
  const rig = typeof getDualRig === "function"
    ? getDualRig()
    : (typeof DUAL_RIG !== "undefined" ? DUAL_RIG : null);
  if (rig && !dsOrigPalettes) {
    dsOrigPalettes = {
      clawd: { ...rig.PALETTES.clawd },
      cat: { ...rig.PALETTES.cat },
      dragon: rig.PALETTES.dragon ? { ...rig.PALETTES.dragon } : null,
      whale: rig.PALETTES.whale ? { ...rig.PALETTES.whale } : null,
    };
  }
  return rig;
}

function dsResolveMascotSpec() {
  const p = dsStore.mascotPreset || "busy-auto";
  if (p === "whale") return "r:w1";
  return p;
}

function dsSyncMascotPalettes(rgbArr, washArr) {
  if (dsResolveMascotSpec() === "busy-auto") return;
  const rig = dsResolveDualRig();
  if (!rig || !dsOrigPalettes) return;
  const [r, g, b] = rgbArr || [77, 107, 254];
  const [wr, wg, wb] = washArr || [144, 176, 255];
  const mix = (c, k) => {
    const m = (v, t) => Math.round(v + (t - v) * k);
    return `rgb(${m(c[0], 255)},${m(c[1], 255)},${m(c[2], 255)})`;
  };
  const blend = (a, c, k) => `rgb(${Math.round(a[0] * (1 - k) + c[0] * k)},${Math.round(a[1] * (1 - k) + c[1] * k)},${Math.round(a[2] * (1 - k) + c[2] * k)})`;
  const darkHex = `rgb(${Math.round(r * 0.64)},${Math.round(g * 0.68)},${Math.round(b * 0.78)})`;
  const mainHex = `rgb(${r},${g},${b})`;
  const hiHex = mix([r, g, b], 0.45);
  const brightHex = mix([r, g, b], 0.78);
  const catMain = blend([r, g, b], [wr, wg, wb], 0.35);
  Object.assign(rig.PALETTES.clawd, dsOrigPalettes.clawd, { "#": mainHex, s: darkHex, O: mainHex, q: hiHex, Q: brightHex });
  Object.assign(rig.PALETTES.cat, dsOrigPalettes.cat, { "#": catMain, s: darkHex, O: catMain, k: mix([wr, wg, wb], 0.45), B: mainHex, q: hiHex, Q: brightHex });
  if (dsOrigPalettes.dragon && rig.PALETTES.dragon) {
    const drBody = blend([215, 223, 239], [r, g, b], 0.28);
    const drShade = blend([149, 161, 194], [wr, wg, wb], 0.32);
    Object.assign(rig.PALETTES.dragon, dsOrigPalettes.dragon, { "#": drBody, s: drShade, O: drBody, T: mix([wr, wg, wb], 0.35), q: hiHex, Q: brightHex });
  }
  if (dsOrigPalettes.whale && rig.PALETTES.whale) {
    const whBody = blend([r, g, b], [78, 111, 255], 0.38);
    const whShade = `rgb(${Math.round(r * 0.48)},${Math.round(g * 0.56)},${Math.round(b * 0.80)})`;
    Object.assign(rig.PALETTES.whale, dsOrigPalettes.whale, { "#": whBody, s: whShade, O: whBody, q: hiHex, Q: brightHex, X: mix([wr, wg, wb], 0.35) });
  }
}

function dsMountStage({ onSend, telemetry } = {}) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const stage = document.createElement("canvas");
  stage.id = "ds-stage";
  stage.setAttribute("aria-hidden", "true");
  document.body.appendChild(stage);
  const g = stage.getContext("2d");

  const fit = () => {
    stage.width = Math.round(innerWidth * dpr);
    stage.height = Math.round(innerHeight * dpr);
  };
  fit();

  let prismHost = null;
  let prismStage = null;
  let busyStage = null;
  let activeComposer = null;

  const ensurePrismStage = (composerEl) => {
    if (!composerEl) return;
    if (!dsStore.pets) {
      if (prismStage) { prismStage.dispose(); prismStage = null; }
      if (busyStage) { busyStage.dispose(); busyStage = null; }
      if (prismHost) { prismHost.remove(); prismHost = null; }
      return;
    }
    const spec = dsResolveMascotSpec();
    const useBusy = spec === "busy-auto" && typeof BUSY_STUDIO !== "undefined";
    const winter = Boolean(dsStore.mascotWinter);
    if (!prismHost || !prismHost.isConnected || prismHost.parentElement !== composerEl) {
      if (prismStage) { prismStage.dispose(); prismStage = null; }
      if (busyStage) { busyStage.dispose(); busyStage = null; }
      if (prismHost) prismHost.remove();
      prismHost = document.createElement("div");
      prismHost.id = "ds-prism-host";
      prismHost.setAttribute("aria-hidden", "true");
      composerEl.insertBefore(prismHost, composerEl.firstChild);
    }
    if (useBusy) {
      if (prismStage) { prismStage.dispose(); prismStage = null; }
      if (!busyStage) {
        try {
          busyStage = BUSY_STUDIO.mountBusyStage(prismHost, { winter, nativeColors: true });
        } catch (err) {
          console.warn("[DSH-Theme] busyStage mount error:", err);
          busyStage = null;
        }
      } else {
        busyStage.setState({ winter });
      }
      return;
    }
    if (busyStage) { busyStage.dispose(); busyStage = null; }
    const rig = dsResolveDualRig();
    if (!rig) return;
    if (!prismStage) {
      try {
        syncPalettes();
        prismStage = rig.mountDualMascotStage(prismHost, {
          mascot: spec,
          camp: "deepseek",
          winter,
        });
      } catch (err) {
        console.warn("[DSH-Theme] prismStage mount error:", err);
        prismStage = null;
      }
    } else if (typeof prismStage.setState === "function") {
      syncPalettes();
      prismStage.setState({ mascot: spec, camp: "deepseek", winter });
    }
  };

  const syncPalettes = () => {
    const pal = dsGetPrismPalette();
    dsSyncMascotPalettes(pal.accent, pal.wash);
  };
  syncPalettes();

  let rect = null;
  let pointer = null;
  let near = 0;
  let pulse = 0;
  let sweep = 0;
  let doneBloom = 0;
  let errorPulse = 0;
  let actionBurst = 0;
  let subagentSplash = 0;
  let typingEnergy = 0;
  let streaming = 0;
  let currentAct = "idle";
  let questionMode = 0;
  let phase = 0;
  let raf = 0;
  let stateResetTimer = 0;
  let prevBgKey = "";
  let lastBgSplashAt = 0;
  let lastActiveAt = 0;
  let compactUntil = 0;

  const updateCursorSpotlight = (pt) => {
    if (!activeComposer) return;
    if (!pt) {
      activeComposer.style.setProperty("--mx", "-320px");
      activeComposer.style.setProperty("--my", "-320px");
      return;
    }
    const r = rect ? { left: rect.x, top: rect.y, right: rect.x + rect.w, bottom: rect.y + rect.h } : activeComposer.getBoundingClientRect();
    const pad = 120;
    if (pt.x >= r.left - pad && pt.x <= r.right + pad && pt.y >= r.top - pad && pt.y <= r.bottom + pad) {
      activeComposer.style.setProperty("--mx", (pt.x - r.left).toFixed(1) + "px");
      activeComposer.style.setProperty("--my", (pt.y - r.top).toFixed(1) + "px");
    } else {
      activeComposer.style.setProperty("--mx", "-320px");
      activeComposer.style.setProperty("--my", "-320px");
    }
  };

  const setComposerState = (kind, autoClearMs = 0) => {
    clearTimeout(stateResetTimer);
    if (!activeComposer) return;
    if (!kind || kind === "idle") {
      activeComposer.removeAttribute("data-prism-state");
      if (questionMode === 0 && errorPulse <= 0.02 && prismStage) prismStage.setState({ yieldMode: "none", hasError: false });
      return;
    }
    activeComposer.setAttribute("data-prism-state", kind);
    if (autoClearMs > 0) {
      stateResetTimer = setTimeout(() => {
        if (streaming === 0 && questionMode === 0) setComposerState("idle");
      }, autoClearMs);
    }
  };

  let observedComp = null;
  let observedCenter = null;
  let cachedRadHost = null;
  let cachedRad = 24;
  let lastRectAt = 0;
  let lastRimSig = "";

  const layoutRo = typeof ResizeObserver === "function"
    ? new ResizeObserver(() => {
        fit();
        readRect(true);
        if (busyStage) busyStage.drawFrame(performance.now(), true);
        if (pointer) updateCursorSpotlight(pointer);
      })
    : null;

  const readRect = (forceStyle = false) => {
    const host = dsFindComposer();
    if (!host) { rect = null; return; }
    activeComposer = host;
    host.setAttribute("data-ds-composer", "1");
    ensurePrismStage(host);
    if (layoutRo) {
      if (observedComp !== host) {
        if (observedComp) layoutRo.unobserve(observedComp);
        layoutRo.observe(host);
        observedComp = host;
      }
      const center = host.closest('.mP3x-q_centerCol, [class*="_centerCol"]');
      if (center && observedCenter !== center) {
        if (observedCenter) layoutRo.unobserve(observedCenter);
        layoutRo.observe(center);
        observedCenter = center;
      }
    }
    if (forceStyle || cachedRadHost !== host) {
      cachedRad = parseFloat(getComputedStyle(host).borderTopLeftRadius) || 24;
      cachedRadHost = host;
    }
    const r = host.getBoundingClientRect();
    rect = { x: r.left, y: r.top, w: r.width, h: r.height, r: cachedRad };
    lastRectAt = performance.now();
  };

  const distToRect = (x, y, r) => Math.hypot(Math.max(r.x - x, 0, x - (r.x + r.w)), Math.max(r.y - y, 0, y - (r.y + r.h)));

  const onMove = (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    updateCursorSpotlight(pointer);
  };
  const onLeave = (e) => {
    if (!e || e.relatedTarget) return;
    pointer = null;
    updateCursorSpotlight(null);
  };
  const onResize = () => { fit(); readRect(); };

  const fireSend = () => {
    pulse = 1;
    sweep = 1;
    errorPulse = 0;
    questionMode = 0;
    const ed = activeComposer && activeComposer.querySelector('[contenteditable="true"], textarea');
    const txt = ed ? (ed.value || ed.textContent || "").trim() : "";
    if (/^\/(compact|summarize)\b/i.test(txt)) {
      compactUntil = performance.now() + 2600;
    }
    if (prismStage) {
      prismStage.notify("send");
      prismStage.setState({ hasError: false, yieldMode: "none" });
    }
    if (typeof onSend === "function") onSend();
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey && e.target && e.target.closest && e.target.closest("[data-ds-composer]")) {
      fireSend();
    }
  };
  const onInput = (e) => {
    const f = e.target;
    if (!f || !(f.tagName === "TEXTAREA" || f.isContentEditable)) return;
    if (!f.closest || !f.closest("[data-ds-composer]")) return;
    const text = (f.value || f.textContent || "").trim();
    typingEnergy = text ? 0.65 : 0;
    activeComposer && activeComposer.toggleAttribute("data-ds-typing", text.length > 0);
    if (prismStage) prismStage.notify("activity");
    const slash = text.match(/^\/([a-z]+)/i);
    if (slash) {
      actionBurst = Math.max(actionBurst, 0.45);
      if (prismStage) prismStage.notify("slash-cmd", { cmd: slash[1] });
    }
  };
  const onClick = (e) => {
    if (busyStage && busyStage.handleClick(e.clientX, e.clientY)) return;
    const t = e.target;
    if (t && t.closest) {
      if (t.closest("[data-ds-composer]") && rect && e.clientX > rect.x + rect.w - 74 && e.clientY > rect.y + rect.h - 54) {
        fireSend();
      } else if (t.closest('[class*="copy"], button[aria-label*="Copy"], button[aria-label*="Копир"]')) {
        actionBurst = 0.75;
        if (prismStage) prismStage.notify("code-copied");
      } else if (t.closest(".A6Bq1a_trigger")) {
        actionBurst = 0.7;
        if (prismStage) prismStage.notify("vial-opened");
      }
    }
  };

  addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave, true);
  addEventListener("resize", onResize);
  addEventListener("keydown", onKey, true);
  addEventListener("input", onInput, true);
  addEventListener("click", onClick, true);

  // Observe live chat, QuestionComposer (.wnLwla_card), and Error rows (.LOmM4q_turnErrorRow)
  let watchedHost = null;
  let prevQuestionOpen = false;
  let prevErrorCount = 0;
  let activeConfirmMs = 0;
  let idleAfterActiveMs = 0;
  let liveQueued = 0;

  const checkLiveEvents = () => {
    const hasQ = Boolean(document.querySelector(".wnLwla_card, [class*='QuestionComposer'][class*='_card'], [class*='AskQuestionCard']"));
    if (hasQ && !prevQuestionOpen) {
      prevQuestionOpen = true;
      questionMode = 1;
      streaming = 0;
      activeConfirmMs = 0;
      idleAfterActiveMs = 0;
      doneBloom = 0;
      errorPulse = 0;
      actionBurst = 0.65;
      setComposerState("question");
      if (prismStage) {
        prismStage.setState({ streaming: false, hasError: false, yieldMode: "peek" });
        prismStage.notify("vial-opened");
        prismStage.triggerDemo("bump");
      }
    } else if (!hasQ && prevQuestionOpen) {
      prevQuestionOpen = false;
      questionMode = 0;
      setComposerState("idle");
      if (prismStage) prismStage.setState({ yieldMode: "none" });
    }

    // Scope errors ONLY to the currently viewed conversation host and ONLY right after active work,
    // so switching chats or subagent activity in another chat never triggers a false red error rim.
    if (!watchedHost || !watchedHost.isConnected) {
      prevErrorCount = 0;
      return;
    }
    const errCount = watchedHost.querySelectorAll(".LOmM4q_turnErrorRow, [class*='_turnErrorRow'], [class*='_errorSummary']").length;
    if (errCount > prevErrorCount) {
      prevErrorCount = errCount;
      const recentlyActive = streaming > 0 || (performance.now() - lastActiveAt < 3500);
      if (recentlyActive) {
        streaming = 0;
        activeConfirmMs = 0;
        idleAfterActiveMs = 0;
        doneBloom = 0;
        errorPulse = 0.85;
        setComposerState("error", 2400);
        if (prismStage) {
          prismStage.setState({ streaming: false, hasError: true, yieldMode: "peek" });
          prismStage.notify("streamDone", { error: true });
        }
      }
    } else if (errCount < prevErrorCount) {
      prevErrorCount = errCount;
    }
  };

  const runLiveCheck = () => {
    liveQueued = 0;
    if (!document.hidden) checkLiveEvents();
  };

  const scheduleLiveCheck = (mutations) => {
    if (document.hidden) return;
    if (mutations) {
      let relevant = false;
      for (let i = 0; i < mutations.length; i++) {
        const t = mutations[i].target;
        if (t && t.closest && t.closest("#ds-panel, #ds-prism-host, #ds-caret, #ds-stage")) continue;
        relevant = true;
        break;
      }
      if (!relevant) return;
    }
    if (!liveQueued) liveQueued = requestAnimationFrame(runLiveCheck);
  };

  const watch = new MutationObserver(scheduleLiveCheck);

  const bodyWatcher = new MutationObserver(scheduleLiveCheck);
  bodyWatcher.observe(document.body, { childList: true, subtree: true });

  const attachConv = () => {
    const host = document.querySelector('[data-slot="conversation.view"]') || document.querySelector('[data-slot="conversation.session"]');
    if (!host || host === watchedHost) return;
    watch.disconnect();
    watchedHost = host;
    streaming = 0;
    activeConfirmMs = 0;
    idleAfterActiveMs = 0;
    doneBloom = 0;
    errorPulse = 0;
    lastActiveAt = 0;
    prevErrorCount = host.querySelectorAll(".LOmM4q_turnErrorRow, [class*='_turnErrorRow'], [class*='_errorSummary']").length;
    setComposerState("idle");
    if (prismStage) prismStage.setState({ streaming: false, hasError: false, yieldMode: "none" });
    watch.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-streaming", "data-state"] });
  };
  attachConv();

  const timer = setInterval(() => {
    if (document.hidden) return;
    attachConv();
    const now = performance.now();
    let runningNow = false;
    if (telemetry) {
      const tel = telemetry.poll(activeComposer || dsFindComposer(), watchedHost);
      runningNow = Boolean(tel.streaming);
      const effectiveLeaderAct = errorPulse > 0.05
        ? "error"
        : now < compactUntil
        ? "compact"
        : (tel.leaderAct || "idle");
      currentAct = effectiveLeaderAct;
      const bgCount = tel.bgSubagentCount || 0;
      const bgKey = tel.bgSubagentKey || "";
      if (bgKey && bgKey !== prevBgKey) {
        subagentSplash = 1;
        lastBgSplashAt = now;
      } else if (bgCount > 0 && now - lastBgSplashAt > 2800) {
        subagentSplash = Math.max(subagentSplash, 0.72);
        lastBgSplashAt = now;
      }
      prevBgKey = bgKey;

      if (busyStage) {
        const pal = dsGetPrismPalette();
        busyStage.setState({
          leaderSpecies: tel.leaderSpecies,
          leaderAct: effectiveLeaderAct,
          workers: tel.workers,
          winter: Boolean(dsStore.mascotWinter),
          adaptiveRgb: pal.accent,
          nativeColors: true,
        });
      }
    } else {
      const comp = activeComposer || dsFindComposer();
      runningNow = Boolean(
        comp && comp.querySelector('button[data-sending], button[aria-busy="true"], button[aria-label*="Stop" i]')
      );
    }
    if (runningNow) {
      lastActiveAt = now;
      idleAfterActiveMs = 0;
      activeConfirmMs += 100;
      if (!streaming) {
        streaming = 1;
        doneBloom = 0;
        setComposerState("streaming");
        if (prismStage) prismStage.setState({ streaming: true, streamTier: dsStore.streamTier, hasError: false, yieldMode: "none" });
      }
    } else if (streaming > 0) {
      idleAfterActiveMs += 100;
      if (idleAfterActiveMs >= 1200) {
        streaming = 0;
        if (activeConfirmMs >= 500 && !questionMode && errorPulse <= 0.02) {
          doneBloom = 0.70;
          pulse = Math.max(pulse, 0.35);
          setComposerState("done", 2000);
          if (prismStage) {
            prismStage.setState({ streaming: false, hasError: false, yieldMode: "none" });
            prismStage.notify("streamDone", { error: false });
          }
        } else {
          setComposerState("idle");
          if (prismStage) prismStage.setState({ streaming: false, hasError: false, yieldMode: "none" });
        }
        activeConfirmMs = 0;
        idleAfterActiveMs = 0;
      }
    }
  }, 100);

  const BANDS = [10.5, 8.2, 6.4, 4.8, 3.6, 2.5, 1.7, 1.1, 0.8];

  const frame = (ms) => {
    if (document.hidden) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (ms - (frame.last || ms)) / 1000));
    frame.last = ms;
    if (!stage.isConnected) document.body.appendChild(stage);
    if (stage.width !== Math.round(innerWidth * dpr) || stage.height !== Math.round(innerHeight * dpr)) {
      fit();
      lastRimSig = "";
    }

    if (!rect || !activeComposer || !activeComposer.isConnected || ms - lastRectAt >= (pointer || streaming > 0 ? 48 : 180)) {
      readRect();
    }
    if (busyStage) busyStage.drawFrame(ms);
    pulse = Math.max(0, pulse - dt * 0.75);
    sweep = Math.max(0, sweep - dt * 0.65);
    doneBloom = Math.max(0, doneBloom - dt * 0.60);
    errorPulse = Math.max(0, errorPulse - dt * 0.65);
    actionBurst = Math.max(0, actionBurst - dt * 0.90);
    subagentSplash = Math.max(0, subagentSplash - dt * 0.68);
    typingEnergy = Math.max(0, typingEnergy - dt * 0.38);
    phase += dt;

    const pal = dsGetPrismPalette();
    const rimMul = dsStore.rimIntensity;
    near = pointer && rect ? Math.max(0, 1 - distToRect(pointer.x, pointer.y, rect) / 190) : Math.max(0, near - dt * 1.4);
    const rimActive = Boolean(
      pointer || near > 0.005 || pulse > 0.01 || sweep > 0.01 || doneBloom > 0.01
      || errorPulse > 0.01 || actionBurst > 0.01 || subagentSplash > 0.01
      || typingEnergy > 0.02 || streaming > 0 || questionMode > 0
    );
    const staticSig = rect
      ? `${rect.x.toFixed(1)}:${rect.y.toFixed(1)}:${rect.w.toFixed(1)}:${rect.h.toFixed(1)}:${rect.r}:${pal.toneKey}:${pal.isLight ? 1 : 0}:${rimMul}`
      : "none";
    if (!rimActive && lastRimSig === staticSig) return;
    lastRimSig = rimActive ? "" : staticSig;

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    if (!rect) return;

    // Gentle slow breathing (~6.8s cycle) instead of rapid pulsing
    const breathe = streaming > 0 ? 0.5 + 0.5 * Math.sin(phase * 0.92) : 0;
    const qBreathe = questionMode > 0 ? 0.5 + 0.5 * Math.sin(phase * 0.90) : 0;
    const lit = Math.max(near * 0.72, pulse * 0.6, breathe * 0.42, qBreathe * 0.48, subagentSplash * 0.62, doneBloom * 0.65, errorPulse * 0.75, typingEnergy * 0.72);

    const path = new Path2D();
    path.roundRect(rect.x, rect.y, rect.w, rect.h, Math.min(rect.r, rect.h / 2));

    const coreStr = pal.core.join(", ");
    const washStr = pal.wash.join(", ");
    const accStr = pal.accent.join(", ");

    g.save();
    g.strokeStyle = questionMode > 0
      ? `rgba(245, 158, 11, ${(0.20 + 0.18 * qBreathe).toFixed(3)})`
      : errorPulse > 0.02
      ? `rgba(239, 68, 68, ${(0.20 + 0.34 * errorPulse).toFixed(3)})`
      : `rgba(${coreStr}, ${((pal.isLight ? 0.22 : 0.13) + 0.16 * lit).toFixed(3)})`;
    g.lineWidth = pal.isLight ? 1.35 : 1.1;
    g.stroke(path);

    const paintBands = (style, strength, base = 0.04, slope = 0.28, widthScale = 1) => {
      const scaled = strength * rimMul;
      for (let i = 0; i < BANDS.length; i++) {
        const k2 = (i + 1) / BANDS.length;
        g.save();
        g.strokeStyle = style;
        g.lineWidth = BANDS[i] * widthScale;
        g.globalAlpha = Math.min(1, (base + slope * k2 * k2) * scaled);
        g.stroke(path);
        g.restore();
      }
    };

    if (pointer) {
      const gx = rect.x + Math.max(0, Math.min(rect.w, pointer.x - rect.x));
      const gy = rect.y + Math.max(0, Math.min(rect.h, pointer.y - rect.y));
      const reach = Math.max(rect.w, rect.h) * (0.18 + 0.09 * near);
      const gr = Math.max(54, reach);
      const grad = g.createRadialGradient(gx, gy, 0, gx, gy, gr);
      const k = 0.65 + 0.30 * lit;
      grad.addColorStop(0.00, `rgba(255, 255, 255, ${((pal.isLight ? 0.85 : 0.90) * k).toFixed(3)})`);
      grad.addColorStop(0.22, `rgba(${coreStr}, ${((pal.isLight ? 0.85 : 0.78) * k).toFixed(3)})`);
      grad.addColorStop(0.50, `rgba(${accStr}, ${((pal.isLight ? 0.56 : 0.46) * k).toFixed(3)})`);
      grad.addColorStop(0.78, `rgba(${washStr}, ${((pal.isLight ? 0.28 : 0.20) * k).toFixed(3)})`);
      grad.addColorStop(1.00, `rgba(${washStr}, 0)`);
      paintBands(grad, 0.75 + 0.28 * near);

      if (prismStage && typeof prismStage.setRimLight === "function") {
        prismStage.setRimLight({
          active: near > 0.05 || streaming > 0 || questionMode > 0,
          localX: gx - rect.x - 14,
          strength: Math.min(1.4, Math.max(near, pulse, streaming * 0.5, questionMode * 0.55) * rimMul),
          toneKey: questionMode > 0 ? "amber" : pal.toneKey,
          dark: !pal.isLight,
        });
      }
    }

    if (typingEnergy > 0.02) {
      const tx = rect.x + rect.w * 0.3;
      const tGrad = g.createRadialGradient(tx, rect.y + rect.h * 0.35, 0, tx, rect.y + rect.h * 0.35, rect.w * 0.42);
      tGrad.addColorStop(0, `rgba(${coreStr}, ${(0.45 * typingEnergy).toFixed(3)})`);
      tGrad.addColorStop(0.55, `rgba(${washStr}, ${(0.22 * typingEnergy).toFixed(3)})`);
      tGrad.addColorStop(1, `rgba(${accStr}, 0)`);
      paintBands(tGrad, typingEnergy * 0.65, 0.025, 0.20, 1.1);
    }

    if (pulse > 0.01) paintBands(`rgba(${coreStr}, 1)`, pulse * 0.38, 0.03, 0.24, 1.45);
    if (sweep > 0.01) {
      const sx1 = rect.x + (1 - sweep) * rect.w;
      const sx2 = rect.x + sweep * rect.w;
      for (const [sx, col] of [[sx1, coreStr], [sx2, washStr]]) {
        const sGrad = g.createRadialGradient(sx, rect.y + rect.h * 0.5, 0, sx, rect.y + rect.h * 0.5, 145);
        sGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.72 * sweep).toFixed(3)})`);
        sGrad.addColorStop(0.35, `rgba(${col}, ${(0.52 * sweep).toFixed(3)})`);
        sGrad.addColorStop(1, `rgba(${accStr}, 0)`);
        paintBands(sGrad, sweep * 0.72, 0.04, 0.30, 1.35);
      }
    }

    // Soft smooth streaming glow (no harsh white strobing): differentiates thinking vs active reply/tool
    if (streaming > 0) {
      const isThinking = currentAct === "thinking";
      const ox = rect.x + rect.w * (0.5 + 0.36 * Math.cos(phase * (isThinking ? 0.65 : 1.05)));
      const oy = rect.y + rect.h * (isThinking ? 0.35 : 0.5 + 0.32 * Math.sin(phase * 1.05));
      const oGrad = g.createRadialGradient(ox, oy, 0, ox, oy, Math.max(200, rect.w * 0.36));
      oGrad.addColorStop(0, `rgba(${coreStr}, ${(0.52 + 0.14 * breathe).toFixed(3)})`);
      oGrad.addColorStop(0.45, `rgba(${accStr}, ${(0.34 + 0.10 * breathe).toFixed(3)})`);
      oGrad.addColorStop(0.80, `rgba(${washStr}, 0.16)`);
      oGrad.addColorStop(1, `rgba(${accStr}, 0)`);
      paintBands(oGrad, 0.44 + 0.14 * breathe, 0.03, 0.20, 1.2);
    }

    // Subagent activity splash from underneath the bottom rim of composer (never red error!)
    if (subagentSplash > 0.01) {
      const prog = 1 - subagentSplash;
      const spread = 90 + prog * rect.w * 0.55;
      const sx = rect.x + rect.w * 0.5;
      const sy = rect.y + rect.h + 2;
      const subGrad = g.createRadialGradient(sx, sy, 4, sx, sy, spread);
      subGrad.addColorStop(0, `rgba(${coreStr}, ${(0.82 * subagentSplash).toFixed(3)})`);
      subGrad.addColorStop(0.45, `rgba(${washStr}, ${(0.48 * subagentSplash).toFixed(3)})`);
      subGrad.addColorStop(1, `rgba(${accStr}, 0)`);
      paintBands(subGrad, subagentSplash * 0.85, 0.04, 0.30, 1.4);

      // Soft underglow arc below the composer
      const glow = g.createRadialGradient(sx, sy + 6, 0, sx, sy + 6, spread * 0.85);
      glow.addColorStop(0, `rgba(${coreStr}, ${(0.28 * subagentSplash).toFixed(3)})`);
      glow.addColorStop(0.55, `rgba(${washStr}, ${(0.12 * subagentSplash).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${accStr}, 0)`);
      g.fillStyle = glow;
      g.fillRect(rect.x - 40, rect.y + rect.h - 14, rect.w + 80, 42);
    }

    if (doneBloom > 0.01) paintBands(`rgba(78, 209, 126, 1)`, doneBloom * 0.55, 0.03, 0.24, 1.4);
    if (questionMode > 0) {
      const qx = rect.x + rect.w * (0.5 + 0.28 * Math.sin(phase * 0.9));
      const qGrad = g.createRadialGradient(qx, rect.y, 0, qx, rect.y, 210);
      qGrad.addColorStop(0, `rgba(253, 230, 138, ${(0.58 * (0.65 + 0.35 * qBreathe)).toFixed(3)})`);
      qGrad.addColorStop(0.50, `rgba(247, 173, 49, ${(0.34 * (0.65 + 0.35 * qBreathe)).toFixed(3)})`);
      qGrad.addColorStop(1, `rgba(245, 158, 11, 0)`);
      paintBands(qGrad, 0.56, 0.03, 0.22, 1.3);
    }
    if (errorPulse > 0.01) paintBands(`rgba(242, 90, 90, 1)`, errorPulse * 0.68, 0.04, 0.28, 1.45);
    if (actionBurst > 0.01) {
      const bx = rect.x + (1 - actionBurst) * rect.w * 0.5;
      const bGrad = g.createRadialGradient(bx, rect.y + rect.h, 0, bx, rect.y + rect.h, 130);
      bGrad.addColorStop(0, `rgba(${washStr}, ${(0.70 * actionBurst).toFixed(3)})`);
      bGrad.addColorStop(1, `rgba(${accStr}, 0)`);
      paintBands(bGrad, actionBurst * 0.65, 0.03, 0.24, 1.25);
    }
    g.restore();
  };
  const onVis = () => {
    if (document.hidden) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (liveQueued) {
        cancelAnimationFrame(liveQueued);
        liveQueued = 0;
      }
      return;
    }
    frame.last = 0;
    lastRimSig = "";
    readRect(true);
    scheduleLiveCheck();
    if (busyStage) busyStage.drawFrame(performance.now(), true);
    if (!raf) raf = requestAnimationFrame(frame);
  };
  document.addEventListener("visibilitychange", onVis);
  if (!document.hidden) raf = requestAnimationFrame(frame);

  return {
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      if (liveQueued) {
        cancelAnimationFrame(liveQueued);
        liveQueued = 0;
      }
      clearInterval(timer);
      clearTimeout(stateResetTimer);
      watch.disconnect();
      bodyWatcher.disconnect();
      if (layoutRo) layoutRo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave, true);
      removeEventListener("resize", onResize);
      removeEventListener("keydown", onKey, true);
      removeEventListener("input", onInput, true);
      removeEventListener("click", onClick, true);
      if (prismStage) { prismStage.dispose(); prismStage = null; }
      if (busyStage) { busyStage.dispose(); busyStage = null; }
      if (prismHost) { prismHost.remove(); prismHost = null; }
      stage.remove();
    },
    syncPalettes,
    syncPets() { ensurePrismStage(activeComposer || dsFindComposer()); },
    fireSend,
    triggerBurst() { actionBurst = 0.85; },
  };
}
