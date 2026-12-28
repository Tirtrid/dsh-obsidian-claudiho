// DeepSea v2.0 Panel, Appearance Studio, Profile footer rename, EN/RU switcher, and Drag/Close UX.

function dsMountPanel({ onTheme, onVars, onPets, onLocale } = {}) {
  const doc = document;
  const style = doc.createElement("style");
  style.id = "ds-panel-style";
  style.textContent = `
  #ds-panel {
    position: fixed; right: 16px; bottom: 58px; z-index: 1150; width: 492px; max-height: 82vh; overflow: hidden;
    padding: 15px; border-radius: 16px; color: #f2f2f5; font: 13px/1.45 var(--dsw-font-family, system-ui);
    background:
      radial-gradient(120% 100% at 10% 0%, rgba(var(--ds-prism-core), 0.20), transparent 55%),
      radial-gradient(100% 120% at 92% 100%, rgba(var(--ds-prism-wash), 0.15), transparent 58%),
      linear-gradient(165deg, rgba(10, 10, 12, var(--ds-menu-veil)), rgba(5, 5, 7, calc(var(--ds-menu-veil) + 0.10)));
    border: 1px solid rgba(var(--ds-prism-core), 0.28);
    -webkit-backdrop-filter: blur(var(--ds-menu-blur)) saturate(1.45);
    backdrop-filter: blur(var(--ds-menu-blur)) saturate(1.45);
    box-shadow: inset 0 1px 0 rgba(var(--ds-prism-core), 0.28), 0 24px 64px rgba(0, 0, 0, .74), 0 0 38px rgba(var(--ds-accent-rgb), 0.20);
    display: none;
  }
  #ds-panel[data-open] { display: flex; flex-direction: column; animation: dsPanelIn 0.2s var(--ds-ease-in-out) both; }
  #ds-panel[data-dragging="1"] { animation: none !important; transition: none !important; }
  html[data-theme-light="1"] #ds-panel {
    background:
      radial-gradient(120% 110% at 14% 0%, rgba(var(--ds-prism-core), 0.24), transparent 58%),
      radial-gradient(100% 120% at 90% 100%, rgba(var(--ds-prism-wash), 0.16), transparent 62%),
      linear-gradient(165deg, rgba(255, 255, 255, calc(0.66 + var(--ds-menu-veil) * 0.28)), rgba(246, 249, 255, calc(0.60 + var(--ds-menu-veil) * 0.30)));
    border-color: rgba(var(--ds-accent-rgb), 0.26);
    color: #0f172a;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 20px 54px rgba(15, 23, 42, 0.18), 0 0 26px rgba(var(--ds-accent-rgb), 0.14);
  }
  @keyframes dsPanelIn { from { opacity: 0; transform: translateY(6px) scale(0.965); } to { opacity: 1; transform: translateY(0) scale(1); } }

  .ds-panel-head {
    display: flex; align-items: center; justify-content: space-between;
    margin: -4px -4px 10px; padding: 4px; border-radius: 10px; cursor: grab; user-select: none;
  }
  #ds-panel[data-dragging="1"] .ds-panel-head, .ds-panel-head:active { cursor: grabbing; }
  .ds-panel-head h4 { margin: 0; font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 6px; }
  .ds-drag-grip { opacity: 0.45; font-size: 12px; letter-spacing: -1px; }
  .ds-head-actions { display: flex; align-items: center; gap: 6px; }
  .ds-lang-seg {
    display: inline-flex; align-items: center; border-radius: 999px;
    border: 1px solid rgba(var(--ds-prism-core), 0.28); background: rgba(var(--ds-accent-rgb), 0.08);
    overflow: hidden; flex: none;
  }
  .ds-lang-seg button {
    border: none; background: transparent; color: #b5c3e0; font: 600 10.5px/1 inherit;
    padding: 4px 8px; cursor: pointer; transition: background 0.14s ease, color 0.14s ease;
  }
  .ds-lang-seg button + button { border-left: 1px solid rgba(var(--ds-prism-core), 0.22); }
  .ds-lang-seg button[data-active="1"] { background: rgba(var(--ds-accent-rgb), 0.78); color: #fff; }
  html[data-theme-light="1"] .ds-lang-seg button { color: #334155; }
  html[data-theme-light="1"] .ds-lang-seg button[data-active="1"] { color: #fff; }
  .ds-reset-btn {
    border: 1px solid rgba(var(--ds-prism-core), 0.24); border-radius: 8px;
    padding: 3px 9px; font-size: 11px; color: inherit; background: rgba(var(--ds-accent-rgb), 0.10); cursor: pointer;
  }
  .ds-reset-btn:hover { background: rgba(var(--ds-accent-rgb), 0.24); }
  .ds-ver-tag {
    font-size: 11px; padding: 2px 8px; border-radius: 999px;
    background: rgba(var(--ds-accent-rgb), 0.20); border: 1px solid rgba(var(--ds-accent-soft-rgb), 0.34);
    color: inherit; white-space: nowrap;
  }
  .ds-controls-scroll {
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; margin-bottom: 10px;
  }
  .ds-group {
    min-width: 0;
    padding: 8px 10px; border-radius: 10px; background: rgba(var(--ds-accent-rgb), 0.05);
    border: 1px solid rgba(var(--ds-prism-core), 0.14);
  }
  .ds-group.ds-span2 { grid-column: 1 / -1; }
  html[data-theme-light="1"] .ds-group { background: rgba(var(--ds-accent-rgb), 0.05); border-color: rgba(var(--ds-accent-rgb), 0.14); }
  .ds-group-title { font-size: 11.5px; font-weight: 600; margin-bottom: 5px; }
  .ds-mini-row { display: flex; align-items: center; gap: 6px; font-size: 11px; margin-top: 3px; min-width: 0; }
  .ds-mini-row label { flex: 0 0 56px; opacity: 0.78; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ds-mini-row input[type="range"] { flex: 1; min-width: 0; width: 100%; accent-color: var(--ds-accent-hex); cursor: pointer; }
  .ds-mini-row b { flex: 0 0 34px; text-align: right; font-variant-numeric: tabular-nums; font-size: 11px; white-space: nowrap; }
  .ds-toggles-row { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; flex-wrap: wrap; }
  .ds-switch { display: flex; align-items: center; gap: 7px; cursor: pointer; font-size: 12px; opacity: 0.9; }
  .ds-switch input { accent-color: var(--ds-accent-hex); }
  .ds-tone-bar {
    display: flex; align-items: center; gap: 4px; padding: 3px; border-radius: 10px;
    background: rgba(var(--ds-accent-rgb), 0.06); border: 1px solid rgba(var(--ds-prism-core), 0.16);
    margin: 0 0 8px;
  }
  .ds-tone-btn {
    flex: 1 1 auto; min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
    padding: 5px 7px; border-radius: 7px; border: 1px solid transparent; background: transparent;
    color: inherit; font: 500 11px/1.1 inherit; cursor: pointer; white-space: nowrap; overflow: hidden;
    transition: background 0.14s ease, border-color 0.14s ease;
  }
  .ds-tone-btn:hover { background: rgba(var(--ds-accent-rgb), 0.12); }
  .ds-tone-btn[data-active="1"] {
    background: rgba(var(--ds-accent-rgb), 0.22);
    border-color: rgba(var(--ds-prism-core), 0.36);
    font-weight: 600;
  }
  .ds-tone-dot { width: 7px; height: 7px; border-radius: 999px; flex: none; }
  .ds-grid {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;
    overflow-y: auto; max-height: 248px; padding-right: 4px;
  }
  .ds-grid::-webkit-scrollbar { width: 5px; }
  .ds-grid::-webkit-scrollbar-thumb { background: rgba(var(--ds-prism-core), 0.25); border-radius: 5px; }
  #ds-panel button.tile {
    padding: 0; border-radius: 10px; overflow: hidden; cursor: pointer; color: inherit;
    background: rgba(16, 16, 20, 0.88); border: 1px solid rgba(var(--ds-prism-core), 0.18);
    font: inherit; text-align: left; transition: transform 0.16s ease, border-color 0.16s ease;
  }
  html[data-theme-light="1"] #ds-panel button.tile { background: rgba(255, 255, 255, 0.78); border-color: rgba(15, 23, 42, 0.14); }
  #ds-panel button.tile:hover { transform: translateY(-1px); border-color: rgba(var(--ds-accent-soft-rgb), 0.55); }
  #ds-panel button.tile canvas { display: block; width: 100%; aspect-ratio: 16 / 9; }
  #ds-panel button.tile span { display: block; padding: 5px 7px; font-size: 11px; opacity: 0.88; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #ds-panel button.tile[data-active] { border-color: var(--ds-accent-hex); box-shadow: 0 0 0 1px var(--ds-accent-hex) inset, 0 0 14px rgba(var(--ds-accent-rgb), 0.35); }
  #ds-panel button.tile[data-active] span { opacity: 1; font-weight: 600; }

  /* Settings -> Appearance Studio Card */
  .ds-appearance-card {
    margin-top: 14px; padding: 14px; border-radius: 14px;
    background: linear-gradient(135deg, rgba(var(--ds-accent-rgb), 0.14), rgba(var(--ds-prism-wash), 0.10));
    border: 1px solid rgba(var(--ds-prism-core), 0.24);
    display: flex; flex-direction: column; gap: 10px;
  }
  .ds-appearance-hero { display: flex; align-items: center; gap: 14px; }
  .ds-appearance-hero canvas {
    width: 112px; height: 64px; border-radius: 9px; flex: none;
    border: 1px solid rgba(var(--ds-prism-core), 0.35);
  }
  .ds-appearance-row {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 9px 12px; border-radius: 10px;
    background: rgba(var(--ds-accent-rgb), 0.06); border: 1px solid rgba(var(--ds-prism-core), 0.14);
  }
  .ds-appearance-row strong { display: block; font-size: 13px; font-weight: 500; }
  .ds-appearance-row span { font-size: 11.5px; opacity: 0.72; }
  .ds-appearance-select {
    padding: 5px 9px; border-radius: 8px; border: 1px solid rgba(var(--ds-prism-core), 0.24);
    background: rgba(10, 10, 12, 0.88); color: inherit; font: 12px inherit;
  }
  html[data-theme-light="1"] .ds-appearance-select { background: rgba(255, 255, 255, 0.85); color: #0f172a; }
  `;
  doc.head.appendChild(style);

  const panel = doc.createElement("div");
  panel.id = "ds-panel";
  panel.setAttribute("role", "dialog");
  panel.innerHTML = `
    <div class="ds-panel-head" id="ds-panel-head">
      <h4><span class="ds-drag-grip" aria-hidden="true">⋮⋮</span><span data-ds-i18n="panelTitle"></span></h4>
      <div class="ds-head-actions">
        <div class="ds-lang-seg" role="group" aria-label="Language">
          <button type="button" data-ds-lang="en">EN</button>
          <button type="button" data-ds-lang="ru">RU</button>
        </div>
        <button type="button" class="ds-reset-btn" id="ds-btn-reset" data-ds-i18n="resetBtn"></button>
        <span class="ds-ver-tag" data-ds-i18n="verTag"></span>
      </div>
    </div>
    <div class="ds-controls-scroll">
      <div class="ds-group">
        <div class="ds-group-title" data-ds-i18n="grpComposer"></div>
        <div class="ds-mini-row"><label data-ds-i18n="lblBlur"></label><input data-ds-dial="composerBlur" type="range" min="0" max="60" step="1"/><b></b></div>
        <div class="ds-mini-row"><label data-ds-i18n="lblVeil"></label><input data-ds-dial="composerVeil" type="range" min="0" max="95" step="1"/><b></b></div>
      </div>
      <div class="ds-group">
        <div class="ds-group-title" data-ds-i18n="grpChat"></div>
        <div class="ds-mini-row"><label data-ds-i18n="lblBlur"></label><input data-ds-dial="chatBlur" type="range" min="0" max="60" step="1"/><b></b></div>
        <div class="ds-mini-row"><label data-ds-i18n="lblVeil"></label><input data-ds-dial="chatVeil" type="range" min="0" max="90" step="1"/><b></b></div>
      </div>
      <div class="ds-group">
        <div class="ds-group-title" data-ds-i18n="grpCode"></div>
        <div class="ds-mini-row"><label data-ds-i18n="lblBlur"></label><input data-ds-dial="codeBlur" type="range" min="0" max="48" step="1"/><b></b></div>
        <div class="ds-mini-row"><label data-ds-i18n="lblVeil"></label><input data-ds-dial="codeVeil" type="range" min="0" max="85" step="1"/><b></b></div>
      </div>
      <div class="ds-group">
        <div class="ds-group-title" data-ds-i18n="grpMenu"></div>
        <div class="ds-mini-row"><label data-ds-i18n="lblBlur"></label><input data-ds-dial="menuBlur" type="range" min="0" max="48" step="1"/><b></b></div>
        <div class="ds-mini-row"><label data-ds-i18n="lblVeil"></label><input data-ds-dial="menuVeil" type="range" min="15" max="92" step="1"/><b></b></div>
      </div>
    </div>
    <div class="ds-toggles-row">
      <label class="ds-switch"><input id="ds-chk-pets" type="checkbox"/><span data-ds-i18n="chkPets"></span></label>
      <label class="ds-switch"><input id="ds-chk-winter" type="checkbox"/><span data-ds-i18n="chkWinter"></span></label>
      <label class="ds-switch"><input id="ds-chk-adaptive" type="checkbox"/><span data-ds-i18n="chkAdaptive"></span></label>
    </div>
    <div class="ds-mini-row" style="margin:-2px 0 8px">
      <label style="flex:0 0 auto;font-size:11.5px;opacity:.85" data-ds-i18n="lblMascotPreset"></label>
      <select class="ds-appearance-select" id="ds-sel-mascot" style="flex:1;min-width:0">
        <option value="busy-auto" data-ds-i18n="mascotBusy"></option>
        <option value="quad" data-ds-i18n="mascotQuad"></option>
        <option value="quad-minis" data-ds-i18n="mascotQuadMinis"></option>
        <option value="crab" data-ds-i18n="mascotCrab"></option>
        <option value="minis" data-ds-i18n="mascotMinis"></option>
        <option value="whale" data-ds-i18n="mascotWhale"></option>
      </select>
    </div>
    <div class="ds-tone-bar" id="ds-tone-bar" role="group">
      <button type="button" class="ds-tone-btn" data-ds-tone="follow"><i class="ds-tone-dot" style="background:#7c98ff;box-shadow:0 0 6px #7c98ff"></i><span data-ds-i18n="toneFollow"></span></button>
      <button type="button" class="ds-tone-btn" data-ds-tone="cobalt"><i class="ds-tone-dot" style="background:#3186ff;box-shadow:0 0 6px #3186ff"></i><span data-ds-i18n="toneCobalt"></span></button>
      <button type="button" class="ds-tone-btn" data-ds-tone="iris"><i class="ds-tone-dot" style="background:#8b5cf6;box-shadow:0 0 6px #8b5cf6"></i><span data-ds-i18n="toneIris"></span></button>
      <button type="button" class="ds-tone-btn" data-ds-tone="amber"><i class="ds-tone-dot" style="background:#f59e0b;box-shadow:0 0 6px #f59e0b"></i><span data-ds-i18n="toneAmber"></span></button>
      <button type="button" class="ds-tone-btn" data-ds-tone="mono"><i class="ds-tone-dot" style="background:#94a3b8;box-shadow:0 0 6px #94a3b8"></i><span data-ds-i18n="toneMono"></span></button>
    </div>
    <div class="ds-grid" id="ds-theme-grid"></div>
  `;
  doc.body.appendChild(panel);

  const grid = panel.querySelector("#ds-theme-grid");
  const items = [{ id: DS_OFF, name: dsT("noWallpaper") }].concat(THEMES.map((t) => ({ id: t.id, name: t.name })));
  const tiles = items.map((item) => {
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "tile";
    if (item.id === DS_OFF) {
      const blank = doc.createElement("canvas");
      blank.width = 176; blank.height = 100;
      const c = blank.getContext("2d");
      if (c) { c.fillStyle = "#0a0d14"; c.fillRect(0, 0, 176, 100); c.fillStyle = "#5b6a86"; c.font = "20px monospace"; c.fillText("∅", 82, 56); }
      btn.appendChild(blank);
    } else {
      btn.appendChild(dsThumb(THEMES.find((t) => t.id === item.id)));
    }
    const sp = doc.createElement("span");
    sp.textContent = item.name;
    btn.appendChild(sp);
    btn.addEventListener("click", () => {
      const r = btn.getBoundingClientRect();
      if (typeof onTheme === "function") onTheme(item.id, r.left + r.width / 2, r.top + r.height / 2);
      paint();
      syncAppearanceCard();
    });
    grid.appendChild(btn);
    return { btn, id: item.id };
  });

  const syncDials = () => {
    panel.querySelectorAll("[data-ds-dial]").forEach((inp) => {
      const k = inp.dataset.dsDial;
      const v = dsStore[k];
      inp.value = String(v);
      inp.nextElementSibling.textContent = v + (k.endsWith("Blur") ? "px" : "%");
    });
    panel.querySelector("#ds-chk-pets").checked = dsStore.pets;
    panel.querySelector("#ds-chk-winter").checked = dsStore.mascotWinter;
    panel.querySelector("#ds-sel-mascot").value = dsStore.mascotPreset || "busy-auto";
    panel.querySelector("#ds-chk-adaptive").checked = dsStore.adaptive;
    panel.querySelectorAll("[data-ds-tone]").forEach((b) => {
      b.setAttribute("data-active", b.dataset.dsTone === (dsStore.accentTone || "follow") ? "1" : "0");
    });
  };

  panel.querySelectorAll("[data-ds-dial]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const k = inp.dataset.dsDial;
      dsStore[k] = Number(inp.value);
      inp.nextElementSibling.textContent = dsStore[k] + (k.endsWith("Blur") ? "px" : "%");
      if (typeof onVars === "function") onVars();
    });
  });

  panel.querySelector("#ds-chk-pets").addEventListener("change", (e) => {
    dsStore.pets = e.target.checked;
    if (typeof onPets === "function") onPets(dsStore.pets);
    syncAppearanceCard();
  });
  panel.querySelector("#ds-chk-winter").addEventListener("change", (e) => {
    dsStore.mascotWinter = e.target.checked;
    dsSave();
    if (typeof onPets === "function") onPets(dsStore.pets);
    syncAppearanceCard();
  });
  panel.querySelector("#ds-sel-mascot").addEventListener("change", (e) => {
    dsStore.mascotPreset = e.target.value || "busy-auto";
    dsSave();
    if (typeof onPets === "function") onPets(dsStore.pets);
    syncAppearanceCard();
  });
  panel.querySelector("#ds-chk-adaptive").addEventListener("change", (e) => {
    dsStore.adaptive = e.target.checked;
    if (typeof onVars === "function") onVars();
    syncAppearanceCard();
  });
  panel.querySelectorAll("[data-ds-tone]").forEach((b) => {
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      dsStore.accentTone = b.dataset.dsTone || "follow";
      syncDials();
      if (typeof onVars === "function") onVars();
      syncAppearanceCard();
    });
  });
  panel.querySelector("#ds-btn-reset").addEventListener("click", () => {
    const keepLang = dsStore.langOverride;
    Object.assign(dsStore, DS_V2_DEFAULTS, { langOverride: keepLang });
    if (typeof window.__DS_BUSY_DEMO__ === "function") window.__DS_BUSY_DEMO__(null);
    syncDials();
    if (typeof onPets === "function") onPets(dsStore.pets);
    if (typeof onVars === "function") onVars();
    syncAppearanceCard();
  });

  const paint = () => {
    tiles.forEach(({ btn, id }) => btn.toggleAttribute("data-active", dsStore.on ? id === dsStore.theme.id : id === DS_OFF));
  };

  // Drag & Drop panel via header
  const head = panel.querySelector("#ds-panel-head");
  let customPos = null;
  let dragState = null;
  const clampPos = (left, top) => {
    const pr = panel.getBoundingClientRect();
    return {
      left: Math.round(Math.max(8, Math.min(innerWidth - pr.width - 8, left))),
      top: Math.round(Math.max(38, Math.min(innerHeight - pr.height - 8, top))),
    };
  };
  head.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || (e.target && e.target.closest && e.target.closest("button, input, select, .ds-lang-seg"))) return;
    e.preventDefault();
    const pr = panel.getBoundingClientRect();
    dragState = { dx: e.clientX - pr.left, dy: e.clientY - pr.top };
    panel.setAttribute("data-dragging", "1");
    head.setPointerCapture(e.pointerId);
  });
  head.addEventListener("pointermove", (e) => {
    if (!dragState) return;
    const pos = clampPos(e.clientX - dragState.dx, e.clientY - dragState.dy);
    customPos = pos;
    panel.style.left = pos.left + "px";
    panel.style.top = pos.top + "px";
  });
  const stopDrag = (e) => {
    if (!dragState) return;
    dragState = null;
    panel.removeAttribute("data-dragging");
    if (head.hasPointerCapture(e.pointerId)) head.releasePointerCapture(e.pointerId);
  };
  head.addEventListener("pointerup", stopDrag);
  head.addEventListener("pointercancel", stopDrag);

  const dsFindLauncherAnchor = () => {
    const candidates = [
      ...doc.querySelectorAll('[data-slot="settings.launcher"] button, [data-slot="settings.launcher"] [role="button"], [data-slot="settings.launcher"]'),
    ];
    return candidates.find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }) || doc.body;
  };

  const openMenu = (anchor) => {
    const open = !panel.hasAttribute("data-open");
    panel.toggleAttribute("data-open", open);
    if (open) {
      panel.style.right = "auto";
      panel.style.bottom = "auto";
      const pr = panel.getBoundingClientRect();
      let left, top;
      if (customPos) {
        ({ left, top } = clampPos(customPos.left, customPos.top));
      } else {
        const trig = (anchor && anchor.getBoundingClientRect().width > 0 ? anchor : null) || dsFindLauncherAnchor();
        const r = trig.getBoundingClientRect();
        const rawL = r.left > innerWidth / 2 ? r.right - pr.width : r.left;
        const rawT = r.top > innerHeight / 2 ? r.top - pr.height - 10 : r.bottom + 8;
        ({ left, top } = clampPos(rawL, rawT));
      }
      panel.style.left = left + "px";
      panel.style.top = top + "px";
    }
  };

  // Click anywhere outside closes #ds-panel (capture phase)
  const onDocDown = (e) => {
    if (!panel.hasAttribute("data-open")) return;
    if (panel.contains(e.target)) return;
    if (e.target && e.target.closest && e.target.closest("[data-ds-menu-entry], #ds-appearance-open-wallpapers")) return;
    panel.removeAttribute("data-open");
  };
  doc.addEventListener("pointerdown", onDocDown, true);

  // Localization + Profile Footer rename + Account Menu + Appearance Studio Card
  const dsRenameFooter = () => {
    const scope = doc.querySelector('[data-slot="settings.launcher"]');
    if (!scope) return;
    const targetText = dsT("profileLauncher");
    const walker = doc.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const val = (node.nodeValue || "").trim();
      if (/^(Вошёл|Вошел) в DeepSeek$|^Signed in to DeepSeek$|^Настройки$|^Профиль$|^Profile$|^Settings$/i.test(val)) {
        if (val !== targetText) node.nodeValue = targetText;
      }
    }
  };

  const applyLocale = () => {
    const lang = dsGetLang();
    panel.querySelectorAll("[data-ds-i18n]").forEach((el) => {
      el.textContent = dsT(el.dataset.dsI18n);
    });
    head.title = dsT("dragTip");
    panel.querySelectorAll("[data-ds-lang]").forEach((b) => b.setAttribute("data-active", b.dataset.dsLang === lang ? "1" : "0"));
    const offTile = tiles.find((t) => t.id === DS_OFF);
    if (offTile) offTile.btn.querySelector("span").textContent = dsT("noWallpaper");
    for (const entry of doc.querySelectorAll("[data-ds-menu-entry]")) {
      const lbl = entry.querySelector('[data-ds-entry-label="1"]') || entry.querySelector('[class*="_itemLabel"]') || entry;
      if (lbl) lbl.textContent = dsT("menuWallpapers");
    }
    dsRenameFooter();
    syncAppearanceCard();
    if (typeof onLocale === "function") onLocale(lang);
  };

  panel.querySelectorAll("[data-ds-lang]").forEach((b) => {
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      dsStore.langOverride = b.dataset.dsLang;
      dsSave();
      applyLocale();
    });
  });

  // Watch <html lang> changes in Settings -> General
  const langObserver = new MutationObserver(() => {
    dsStore.langOverride = "";
    dsSave();
    applyLocale();
  });
  langObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // Sync or inject Appearance Studio Card inside Settings -> Appearance
  let appMiniRenderer = null;
  let appMiniCanvas = null;
  let warnedPreviewErr = false;

  const syncAppearanceCard = () => {
    const card = doc.getElementById("ds-appearance-card");
    if (!card) return;
    card.querySelectorAll("[data-ds-app-i18n]").forEach((el) => { el.textContent = dsT(el.dataset.dsAppI18n); });
    const nameEl = card.querySelector("#ds-app-theme-name");
    const toneEl = card.querySelector("#ds-app-theme-tone");
    const pal = dsGetPrismPalette();
    if (nameEl) nameEl.textContent = dsStore.on ? dsStore.theme.name : dsT("noWallpaper");
    if (toneEl) toneEl.textContent = !dsStore.adaptive ? dsT("toneFixed") : (pal.isLight ? dsT("toneLight") : dsT("toneDark"));
    const cAdaptive = card.querySelector("#ds-app-chk-adaptive");
    const cPets = card.querySelector("#ds-app-chk-pets");
    const sPreset = card.querySelector("#ds-app-sel-preset");
    const sRim = card.querySelector("#ds-app-sel-rim");
    if (cAdaptive) cAdaptive.checked = dsStore.adaptive;
    if (cPets) cPets.checked = dsStore.pets;
    if (sPreset) {
      sPreset.value = dsStore.mascotPreset || "busy-auto";
      sPreset.querySelectorAll("option[data-ds-app-i18n]").forEach((opt) => {
        opt.textContent = dsT(opt.dataset.dsAppI18n);
      });
    }
    if (sRim) {
      sRim.value = String(dsStore.rimIntensity);
      sRim.options[0].textContent = dsT("rimSoft");
      sRim.options[1].textContent = dsT("rimStd");
      sRim.options[2].textContent = dsT("rimBright");
    }
    const prev = card.querySelector("#ds-app-preview");
    if (prev) {
      const ctx = prev.getContext("2d");
      if (!ctx) return;
      if (!dsStore.on) {
        ctx.fillStyle = "#0a0d14"; ctx.fillRect(0, 0, prev.width, prev.height);
        ctx.fillStyle = "#7a8bb0"; ctx.font = "600 18px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("OFF", prev.width / 2, prev.height / 2);
      } else if (dsStore.theme && dsStore.theme.ripple && typeof dsDrawRippleThumb === "function") {
        try {
          dsDrawRippleThumb(prev, dsStore.theme);
        } catch (err) {
          if (!warnedPreviewErr) { warnedPreviewErr = true; console.warn("[DSH-Theme] ripple preview error:", err); }
        }
      } else {
        try {
          if (!appMiniRenderer || appMiniCanvas !== prev) {
            appMiniRenderer = Renderer(prev, { cw: 7, ch: 9, ss: 2, dpr: 1 });
            appMiniRenderer.resize(prev.width, prev.height);
            appMiniCanvas = prev;
          }
          appMiniRenderer.frame(dsStore.theme, 0.9, 0.016, null);
        } catch (err) {
          if (!warnedPreviewErr) { warnedPreviewErr = true; console.warn("[DSH-Theme] preview error:", err); }
        }
      }
    }
  };

  const injectAppearanceCard = () => {
    const appGroup = doc.querySelector(".Iwzhua_group, [class*='AppearanceRow'][class*='_group']");
    if (!appGroup || !appGroup.parentElement) return;
    if (appGroup.parentElement.querySelector("#ds-appearance-card")) return;

    const card = doc.createElement("div");
    card.className = "ds-appearance-card";
    card.id = "ds-appearance-card";
    card.innerHTML = `
      <div class="ds-appearance-hero">
        <canvas id="ds-app-preview" width="224" height="128"></canvas>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
            <strong id="ds-app-theme-name" style="font-size:13.5px"></strong>
            <span class="ds-ver-tag" id="ds-app-theme-tone"></span>
          </div>
          <div style="font-size:11.5px;opacity:0.74;margin-bottom:8px" data-ds-app-i18n="appearanceCardTitle"></div>
          <button type="button" class="ds-reset-btn" id="ds-appearance-open-wallpapers" data-ds-app-i18n="appearanceOpenBtn" style="padding:5px 12px;font-size:12px"></button>
        </div>
      </div>
      <div class="ds-appearance-row">
        <div><strong data-ds-app-i18n="setAdaptiveTitle"></strong><span data-ds-app-i18n="setAdaptiveSub"></span></div>
        <label class="ds-switch"><input id="ds-app-chk-adaptive" type="checkbox"/></label>
      </div>
      <div class="ds-appearance-row">
        <div><strong data-ds-app-i18n="setPetsTitle"></strong><span data-ds-app-i18n="setPetsSub"></span></div>
        <label class="ds-switch"><input id="ds-app-chk-pets" type="checkbox"/></label>
      </div>
      <div class="ds-appearance-row">
        <div><strong data-ds-app-i18n="lblMascotPreset"></strong></div>
        <select class="ds-appearance-select" id="ds-app-sel-preset">
          <option value="busy-auto" data-ds-app-i18n="mascotBusy"></option>
          <option value="quad" data-ds-app-i18n="mascotQuad"></option>
          <option value="quad-minis" data-ds-app-i18n="mascotQuadMinis"></option>
          <option value="crab" data-ds-app-i18n="mascotCrab"></option>
          <option value="minis" data-ds-app-i18n="mascotMinis"></option>
          <option value="whale" data-ds-app-i18n="mascotWhale"></option>
        </select>
      </div>
      <div class="ds-appearance-row">
        <div><strong data-ds-app-i18n="setRimTitle"></strong></div>
        <select class="ds-appearance-select" id="ds-app-sel-rim">
          <option value="0.7"></option>
          <option value="1"></option>
          <option value="1.35"></option>
        </select>
      </div>
    `;

    appGroup.parentElement.insertBefore(card, appGroup.nextSibling);
    card.querySelector("#ds-appearance-open-wallpapers").addEventListener("click", (e) => {
      e.stopPropagation();
      const closeBtn = doc.querySelector('[role="dialog"] button[aria-label*="Close"], [role="dialog"] button[aria-label*="Закрыть"], [role="dialog"] [class*="_close"]');
      if (closeBtn) closeBtn.click();
      else doc.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
      requestAnimationFrame(() => openMenu(dsFindLauncherAnchor()));
    });
    card.querySelector("#ds-app-chk-adaptive").addEventListener("change", (e) => {
      dsStore.adaptive = e.target.checked;
      syncDials();
      if (typeof onVars === "function") onVars();
      syncAppearanceCard();
    });
    card.querySelector("#ds-app-chk-pets").addEventListener("change", (e) => {
      dsStore.pets = e.target.checked;
      syncDials();
      if (typeof onPets === "function") onPets(dsStore.pets);
      syncAppearanceCard();
    });
    card.querySelector("#ds-app-sel-preset").addEventListener("change", (e) => {
      dsStore.mascotPreset = e.target.value || "busy-auto";
      syncDials();
      if (typeof onPets === "function") onPets(dsStore.pets);
      if (typeof onVars === "function") onVars();
      syncAppearanceCard();
    });
    card.querySelector("#ds-app-sel-rim").addEventListener("change", (e) => {
      dsStore.rimIntensity = Number(e.target.value) || 1;
      if (typeof onVars === "function") onVars();
    });
    syncAppearanceCard();
  };

  // Account menu entry + Appearance card observer (trailing schedule never drops portal mounts)
  let scanTimer = 0;
  const runScan = () => {
    scanTimer = 0;
    dsRenameFooter();
    injectAppearanceCard();

    for (const m of doc.querySelectorAll('[role="menu"], [class*="_menu"]')) {
      if (m.querySelector("[data-ds-menu-entry]")) continue;
      if (!/Обратная связь|Выйти|Feedback|Sign out|Log out/i.test(m.textContent || "")) continue;
      const rows = [...m.querySelectorAll("button, [role='menuitem'], a")].filter((r) => /Настройки|Settings|Обратная связь|Feedback/i.test(r.textContent || ""));
      const template = rows[0];
      const item = template ? template.cloneNode(true) : doc.createElement("button");
      item.removeAttribute("data-ds-menu-entry");
      item.setAttribute("data-ds-menu-entry", "1");
      for (const hint of item.querySelectorAll("kbd, [class*='hint'], [class*='shortcut'], [class*='Shortcut']")) hint.remove();
      const svg = item.querySelector("svg");
      if (svg) {
        svg.outerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="2.5" width="12" height="11" rx="2"/><circle cx="5.5" cy="6" r="1"/><path d="m2.5 11.5 3.3-3.2 2.4 2.3 2-2 3.3 2.9"/></svg>';
      }
      const w = doc.createTreeWalker(item, NodeFilter.SHOW_TEXT);
      let replaced = false;
      let tNode;
      while ((tNode = w.nextNode())) {
        const s = (tNode.nodeValue || "").trim();
        if (!s) continue;
        if (/Ctrl\+|⌘|Alt\+/i.test(s)) { tNode.nodeValue = ""; continue; }
        if (!replaced) {
          if (tNode.parentElement) tNode.parentElement.setAttribute("data-ds-entry-label", "1");
          tNode.nodeValue = dsT("menuWallpapers");
          replaced = true;
        }
      }
      if (!replaced) {
        const sp = doc.createElement("span");
        sp.setAttribute("data-ds-entry-label", "1");
        sp.textContent = dsT("menuWallpapers");
        item.appendChild(sp);
      }
      item.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        doc.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
        requestAnimationFrame(() => openMenu(dsFindLauncherAnchor()));
      });
      if (template && template.parentElement) template.parentElement.insertBefore(item, template.nextSibling);
      else m.appendChild(item);
    }
  };
  const scheduleScan = () => {
    if (document.hidden) return;
    if (!scanTimer) scanTimer = setTimeout(runScan, 25);
  };
  const observer = new MutationObserver(scheduleScan);

  syncDials();
  paint();
  applyLocale();
  runScan();
  const renameTimer = setInterval(() => {
    if (!document.hidden) runScan();
  }, 900);
  observer.observe(doc.body, { childList: true, subtree: true });

  return {
    stop() {
      observer.disconnect();
      langObserver.disconnect();
      clearTimeout(scanTimer);
      clearInterval(renameTimer);
      doc.removeEventListener("pointerdown", onDocDown, true);
      doc.querySelectorAll("[data-ds-menu-entry], #ds-appearance-card").forEach((n) => n.remove());
      panel.remove();
      style.remove();
    },
    paint,
    syncAppearanceCard,
  };
}
