// DSH Telemetry Bridge: observes active orchestrator model, active tools in current chat,
// and running subagents (both inside current session and background/other chats)
// via Cordis ctx.sessions (when available) and scoped DOM observation fallback.

const DS_KNOWN_MODEL_RE = /(deepseek|claude|sonnet|opus|haiku|gemini|hydrogen|helium|gpt|openai|\bo[134]\b|chatgpt|qwen|qwq|tongyi|muse|glimmer|spark|wonder|ember|llama)/i;

function dsExtractDomModel(composer) {
  if (composer) {
    const btns = composer.querySelectorAll("button, [role='button']");
    for (const b of btns) {
      const txt = (b.textContent || "").trim();
      if (!txt || txt.length > 96) continue;
      if (DS_KNOWN_MODEL_RE.test(txt)) return txt;
    }
  }
  const headerBtns = document.querySelectorAll("header button, [class*='header'] button, [class*='model'] button");
  for (const b of headerBtns) {
    const txt = (b.textContent || "").trim();
    if (txt && txt.length <= 96 && DS_KNOWN_MODEL_RE.test(txt)) return txt;
  }
  return "";
}

function dsExtractDomToolAndStream(composer, scopeRoot) {
  const stopBtn = composer
    ? composer.querySelector("button[aria-label*='Stop' i], button[aria-label*='Останов' i], button[aria-label*='Cancel' i], button[data-streaming='true']")
    : null;
  const anyStop = stopBtn || document.querySelector("[data-testid='stop-button'], button[aria-label*='Stop generating' i]");
  const streaming = Boolean(anyStop);

  // Scope tool scanning to the active conversation host so background chats don't pollute leader state
  const scanRoot = scopeRoot || composer?.closest('[data-slot="conversation.view"], [data-slot="conversation.session"]') || document;
  const toolRows = scanRoot.querySelectorAll(
    "[class*='ToolRow'], [class*='ProgramCallRow'], [data-testid*='tool-call'], [class*='toolRow']"
  );
  let activeAct = streaming ? "reply" : "idle";
  const workers = [];

  for (let i = Math.max(0, toolRows.length - 12); i < toolRows.length; i++) {
    const row = toolRows[i];
    const cls = String(row.className || "").toLowerCase();
    const txt = String(row.textContent || "").toLowerCase();
    const isRunning =
      cls.includes("running") ||
      cls.includes("preparing") ||
      Boolean(row.querySelector("[class*='spinner' i], [class*='running' i], [data-state='running'], [aria-busy='true']"));

    if (!isRunning) continue;

    if (/subagent|spawn_agent|agent_team|субагент/.test(txt + " " + cls)) {
      const mMatch = txt.match(DS_KNOWN_MODEL_RE);
      const sp = mMatch ? BUSY_STUDIO.resolveSpecies(mMatch[1]) : "whale";
      workers.push({
        id: "dom-" + i,
        species: sp,
        label: mMatch ? mMatch[1] : "Subagent",
        activity: "running",
      });
    } else if (/bash|pwsh|powershell|terminal|command|терминал|команд/.test(txt + " " + cls)) {
      activeAct = "command";
    } else if (/edit|write|patch|replace|str_replace|правк|запис|редакт/.test(txt + " " + cls)) {
      activeAct = "edit";
    } else if (/read|search|grep|glob|find|чтен|поиск/.test(txt + " " + cls)) {
      activeAct = "read";
    } else if (/web|fetch|search_web|поиск в сети|веб/.test(txt + " " + cls)) {
      activeAct = "web";
    } else if (/compact|сжат/.test(txt + " " + cls)) {
      activeAct = "compact";
    } else if (streaming) {
      activeAct = "thinking";
    }
  }

  // Check sidebar / subagent catalog / other-chat running indicators
  let bgSubagentCount = 0;
  const bgKeys = [];

  const subRows = document.querySelectorAll("[class*='dcrjZG_row'], [data-testid*='subagent-row']");
  subRows.forEach((sr, idx) => {
    const txt = String(sr.textContent || "").trim();
    const lower = txt.toLowerCase();
    const hasDot = sr.querySelector("[class*='running' i], [data-activity='running']");
    if (hasDot || /\brunning\b|выполняется|в работе/i.test(lower)) {
      bgSubagentCount++;
      bgKeys.push(txt.slice(0, 20));
      const mMatch = lower.match(DS_KNOWN_MODEL_RE);
      const id = "subcat-" + idx + "-" + txt.slice(0, 16);
      if (!workers.some((w) => w.id === id)) {
        workers.push({
          id,
          species: mMatch ? BUSY_STUDIO.resolveSpecies(mMatch[1]) : "whale",
          label: txt.slice(0, 32) || "Subagent",
          activity: "running",
        });
      }
    }
  });

  // Also detect running sessions / subagents in sidebar session list (outside current active view)
  const sidebar = document.querySelector("[data-slot='sidebar'], .wtg9ga_root");
  if (sidebar) {
    const activeItems = sidebar.querySelectorAll("[data-activity='running'], [data-state='running'], [class*='running' i], [class*='spinner' i]");
    activeItems.forEach((el, idx) => {
      const row = el.closest("a, button, [role='treeitem'], [role='listitem']");
      if (!row || row.getAttribute("aria-current") === "page" || row.hasAttribute("data-active")) return;
      bgSubagentCount++;
      bgKeys.push("sb-" + idx + "-" + (row.textContent || "").trim().slice(0, 16));
    });
  }

  return { activeAct, workers, streaming, bgSubagentCount, bgSubagentKey: bgKeys.join("|") };
}

function dsCreateTelemetry(cordisCtx) {
  let demoOverride = null;

  function readCordisSnapshot() {
    try {
      const sessions = cordisCtx && (cordisCtx.sessions || cordisCtx.root?.sessions || (typeof cordisCtx.get === "function" && cordisCtx.get("sessions")));
      if (!sessions) return null;
      const listSnap = sessions.list?.getSnapshot?.() || sessions.store?.getSnapshot?.();
      const curId = listSnap?.currentSessionId;
      const summaries = listSnap?.summaries || {};
      const curSum = curId ? summaries[curId] : null;
      const modelObj = curSum?.modelSelection || curSum?.model || curSum?.projectionValues?.modelSelection;
      const leaderModelText = typeof modelObj === "string"
        ? modelObj
        : [modelObj?.provider, modelObj?.model, modelObj?.id].filter(Boolean).join(" ");

      const sessObj = curId && typeof sessions.get === "function" ? sessions.get(curId) : null;
      const cat = sessObj?.projections?.getProjection?.("subagentCatalog") || curSum?.projectionValues?.subagentCatalog;
      const workers = [];
      const bgIds = [];
      if (cat && Array.isArray(cat.entries)) {
        for (const entry of cat.entries) {
          if (entry.activity !== "running") continue;
          bgIds.push(String(entry.id));
          const childSum = summaries[entry.id];
          const childModel = childSum?.modelSelection || childSum?.model || entry.model || "";
          const modelStr = typeof childModel === "string"
            ? childModel
            : [childModel?.provider, childModel?.model, childModel?.id].filter(Boolean).join(" ");
          const rawDesc = [modelStr, entry.name, entry.label, childSum?.title].filter(Boolean).join(" ");
          workers.push({
            id: String(entry.id),
            species: BUSY_STUDIO.resolveSpecies(rawDesc),
            label: entry.name || entry.label || modelStr || "Worker",
            activity: "running",
          });
        }
      }

      // Check other sessions (subagents / parallel chats) running in background
      for (const [sid, sum] of Object.entries(summaries)) {
        if (sid === curId || !sum) continue;
        const timing = sum.projectionValues?.subagentTiming;
        const act = sum.activity || sum.status || (timing?.active ? "running" : "");
        if (act === "running" || Boolean(timing?.active)) {
          if (!bgIds.includes(sid)) bgIds.push(sid);
        }
      }

      return {
        leaderModelText,
        workers,
        bgSubagentCount: bgIds.length,
        bgSubagentKey: bgIds.join("|"),
      };
    } catch {
      return null;
    }
  }

  function poll(composer, scopeRoot) {
    if (demoOverride) return demoOverride;
    const cordis = readCordisSnapshot();
    const domModel = dsExtractDomModel(composer);
    const { activeAct, workers: domWorkers, bgSubagentCount: domBgCount, bgSubagentKey: domBgKey } =
      dsExtractDomToolAndStream(composer, scopeRoot);

    const leaderRaw = (cordis && cordis.leaderModelText) || domModel || "deepseek";
    const workers = (cordis && cordis.workers && cordis.workers.length) ? cordis.workers : domWorkers;
    const bgSubagentCount = Math.max(cordis?.bgSubagentCount || 0, domBgCount || 0);
    const bgSubagentKey = [cordis?.bgSubagentKey || "", domBgKey || ""].filter(Boolean).join(";");

    return {
      leaderSpecies: BUSY_STUDIO.resolveSpecies(leaderRaw),
      leaderRaw,
      leaderAct: activeAct,
      workers,
      bgSubagentCount,
      bgSubagentKey,
    };
  }

  const api = {
    poll,
    setDemo(stateOrNull) {
      demoOverride = stateOrNull;
    },
  };

  try {
    window.__DS_BUSY_DEMO__ = (state) => { demoOverride = state || null; };
  } catch {}

  return api;
}
