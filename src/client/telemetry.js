// DSH Telemetry Bridge: observes active orchestrator model, active tools in current chat,
// and running subagents (both inside current session and background/other chats)
// via Cordis ctx.sessions (when available) and scoped DOM observation fallback.

const DS_KNOWN_MODEL_RE = /(deepseek|claude|sonnet|opus|haiku|gemini|hydrogen|helium|gpt|openai|\bo[134]\b|chatgpt|qwen|qwq|tongyi|muse|glimmer|spark|wonder|ember|llama)/i;

function dsNormalizeWorkerActivity(raw) {
  const s = String(raw || "").toLowerCase().trim();
  if (!s) return "running";
  if (/(fail|error|err|abort|cancel|kill|crash|timeout|ошиб|прерв|отмен)/.test(s)) return "failed";
  if (/(done|complete|finish|success|succeed|ready|idle|заверш|готов|выполнен)/.test(s)) return "done";
  if (/(run|work|active|prepar|stream|pend|выполня|работ)/.test(s)) return "running";
  return "running";
}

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
    ? composer.querySelector(
      "button[data-sending], button[aria-busy='true'], button[data-streaming='true'], button[aria-label*='Stop' i], button[aria-label*='Останов' i], button[aria-label*='Прерв' i], button[aria-label*='Cancel' i], button[aria-label*='停止' i]"
    )
    : null;
  const scanRoot = scopeRoot || composer?.closest('[data-slot="conversation.view"], [data-slot="conversation.session"]') || document;
  const anyStop =
    stopBtn ||
    document.querySelector("[data-testid='stop-button'], button[aria-label*='Stop generating' i]") ||
    scanRoot.querySelector("[data-streaming], [data-state='running'], [data-state='preparing']");
  const streaming = Boolean(anyStop);

  // Scope tool scanning to the active conversation host so background chats don't pollute leader state
  const toolRows = scanRoot.querySelectorAll(
    "[class*='ToolRow'], [class*='ProgramCallRow'], [data-testid*='tool-call'], [class*='toolRow']"
  );
  let activeAct = streaming ? "reply" : "idle";
  const workers = [];

  for (let i = Math.max(0, toolRows.length - 12); i < toolRows.length; i++) {
    const row = toolRows[i];
    const cls = String(row.className || "").toLowerCase();
    const txt = String(row.textContent || "").toLowerCase();
    const stateAttr = String(row.getAttribute("data-state") || row.getAttribute("data-status") || "").toLowerCase();
    const isRunning =
      cls.includes("running") ||
      cls.includes("preparing") ||
      stateAttr === "running" ||
      stateAttr === "preparing" ||
      Boolean(row.querySelector("[class*='spinner' i], [class*='running' i], [data-state='running'], [aria-busy='true']"));
    const isFailed =
      cls.includes("error") ||
      cls.includes("failed") ||
      stateAttr === "error" ||
      stateAttr === "failed" ||
      Boolean(row.querySelector("[data-state='error'], [data-state='failed'], [class*='error' i]"));
    const isDone = !isRunning && !isFailed && (cls.includes("done") || cls.includes("complete") || stateAttr === "completed" || stateAttr === "done");

    if (/subagent|spawn_agent|agent_team|субагент/.test(txt + " " + cls)) {
      if (isRunning || isFailed || isDone) {
        const mMatch = txt.match(DS_KNOWN_MODEL_RE);
        const sp = mMatch ? BUSY_STUDIO.resolveSpecies(mMatch[1]) : "whale";
        workers.push({
          id: "dom-" + i,
          species: sp,
          label: mMatch ? mMatch[1] : "Subagent",
          activity: isFailed ? "failed" : isDone ? "done" : "running",
        });
      }
      continue;
    }

    if (!isRunning) continue;

    if (/bash|pwsh|powershell|terminal|command|терминал|команд/.test(txt + " " + cls)) {
      activeAct = "command";
    } else if (/edit|write|patch|replace|str_replace|правк|запис|редакт/.test(txt + " " + cls)) {
      activeAct = "edit";
    } else if (/read|search|grep|glob|find|чтен|поиск/.test(txt + " " + cls)) {
      activeAct = "read";
    } else if (/web|fetch|search_web|поиск в сети|веб/.test(txt + " " + cls)) {
      activeAct = "web";
    } else if (/compact|summarize|сжат/.test(txt + " " + cls)) {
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
    const actAttr = sr.getAttribute("data-activity") || sr.querySelector("[data-activity]")?.getAttribute("data-activity") || "";
    const hasDot = sr.querySelector("[class*='running' i], [data-activity='running']");
    const hasErr = sr.querySelector("[class*='error' i], [class*='failed' i], [data-activity='failed'], [data-activity='error']");
    const hasDone = sr.querySelector("[class*='done' i], [class*='complete' i], [data-activity='done'], [data-activity='completed']");
    const isRunning = Boolean(hasDot) || /\brunning\b|выполняется|в работе/i.test(lower) || dsNormalizeWorkerActivity(actAttr) === "running" && Boolean(actAttr);
    const isFailed = Boolean(hasErr) || /\b(failed|error)\b|ошибк/i.test(lower);
    const isDone = !isRunning && !isFailed && (Boolean(hasDone) || /\b(done|completed)\b|завершен/i.test(lower));

    if (isRunning || isFailed || isDone) {
      if (isRunning) {
        bgSubagentCount++;
        bgKeys.push(txt.slice(0, 20));
      }
      const mMatch = lower.match(DS_KNOWN_MODEL_RE);
      const id = "subcat-" + idx + "-" + txt.slice(0, 16);
      if (!workers.some((w) => w.id === id)) {
        workers.push({
          id,
          species: mMatch ? BUSY_STUDIO.resolveSpecies(mMatch[1]) : "whale",
          label: txt.slice(0, 32) || "Subagent",
          activity: isFailed ? "failed" : isDone ? "done" : "running",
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
  let liveSessions = null;
  let warnedCordis = false;
  const workerMemory = new Map(); // id -> { id, species, label, activity, untilMs }

  try {
    if (cordisCtx && typeof cordisCtx.inject === "function") {
      cordisCtx.inject(["sessions"], (sCtx) => {
        liveSessions = sCtx?.sessions || null;
        return () => { liveSessions = null; };
      });
    }
  } catch (err) {
    console.warn("[DSH-Theme] sessions inject unavailable:", err);
  }

  function mergeWorkerLifecycle(rawWorkers) {
    const now = performance.now();
    const incoming = Array.isArray(rawWorkers) ? rawWorkers : [];
    const seenNow = new Set();

    for (const w of incoming) {
      if (!w || !w.id) continue;
      seenNow.add(w.id);
      const act = dsNormalizeWorkerActivity(w.activity);
      const prev = workerMemory.get(w.id);
      if (act === "running") {
        workerMemory.set(w.id, { ...w, activity: "running", untilMs: Infinity });
      } else if (prev) {
        if (prev.activity === "running") {
          workerMemory.set(w.id, { ...w, activity: act, untilMs: now + 2200 });
        } else if (prev.activity !== act) {
          workerMemory.set(w.id, { ...w, activity: act, untilMs: now + 2200 });
        }
      }
    }

    // Transition previously running workers that vanished abruptly into brief "done" celebration
    for (const [id, entry] of workerMemory.entries()) {
      if (!seenNow.has(id) && entry.activity === "running") {
        workerMemory.set(id, { ...entry, activity: "done", untilMs: now + 2000 });
      } else if (now >= entry.untilMs) {
        workerMemory.delete(id);
      }
    }

    return Array.from(workerMemory.values()).map(({ id, species, label, activity }) => ({
      id,
      species,
      label,
      activity,
    }));
  }

  function readCordisSnapshot() {
    try {
      const sessions =
        liveSessions ||
        (cordisCtx && (cordisCtx.sessions || cordisCtx.root?.sessions || (typeof cordisCtx.get === "function" && cordisCtx.get("sessions"))));
      if (!sessions) return null;
      const listSnap = sessions.list?.getSnapshot?.() || sessions.store?.getSnapshot?.();
      const curId = listSnap?.currentSessionId;
      const summaries = listSnap?.summaries || {};
      const curSum = curId ? summaries[curId] : null;
      const modelObj = curSum?.modelSelection || curSum?.model || curSum?.projectionValues?.modelSelection;
      const leaderModelText = typeof modelObj === "string"
        ? modelObj
        : [modelObj?.provider, modelObj?.model, modelObj?.id].filter(Boolean).join(" ");

      const curStatus = String(curSum?.activity || curSum?.status || "").toLowerCase();
      const compacting = /compact|сжат/.test(curStatus);

      const sessObj = curId && typeof sessions.get === "function" ? sessions.get(curId) : null;
      const cat = sessObj?.projections?.getProjection?.("subagentCatalog") || curSum?.projectionValues?.subagentCatalog;
      const workers = [];
      const bgIds = [];
      if (cat && Array.isArray(cat.entries)) {
        for (const entry of cat.entries) {
          const act = dsNormalizeWorkerActivity(entry.activity || entry.status);
          const childSum = summaries[entry.id];
          const childAct = dsNormalizeWorkerActivity(childSum?.activity || childSum?.status || act);
          const effAct = act !== "running" ? act : childAct;
          if (effAct === "running") bgIds.push(String(entry.id));

          const childModel = childSum?.modelSelection || childSum?.model || entry.model || "";
          const modelStr = typeof childModel === "string"
            ? childModel
            : [childModel?.provider, childModel?.model, childModel?.id].filter(Boolean).join(" ");
          const rawDesc = [modelStr, entry.name, entry.label, childSum?.title].filter(Boolean).join(" ");
          workers.push({
            id: String(entry.id),
            species: BUSY_STUDIO.resolveSpecies(rawDesc),
            label: entry.name || entry.label || modelStr || "Worker",
            activity: effAct,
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
        compacting,
        workers,
        bgSubagentCount: bgIds.length,
        bgSubagentKey: bgIds.join("|"),
      };
    } catch (err) {
      if (!warnedCordis) {
        warnedCordis = true;
        console.warn("[DSH-Theme] readCordisSnapshot failed:", err);
      }
      return null;
    }
  }

  function poll(composer, scopeRoot) {
    if (demoOverride) {
      return {
        streaming: Boolean(demoOverride.leaderAct && demoOverride.leaderAct !== "idle"),
        ...demoOverride,
      };
    }
    const cordis = readCordisSnapshot();
    const domModel = dsExtractDomModel(composer);
    const { activeAct, workers: domWorkers, streaming, bgSubagentCount: domBgCount, bgSubagentKey: domBgKey } =
      dsExtractDomToolAndStream(composer, scopeRoot);

    const leaderRaw = (cordis && cordis.leaderModelText) || domModel || "deepseek";
    const useCordisWorkers = Boolean(
      cordis && cordis.workers && cordis.workers.some((w) => w.activity === "running" || workerMemory.has(w.id))
    );
    const rawWorkers = useCordisWorkers ? cordis.workers : domWorkers;
    const workers = mergeWorkerLifecycle(rawWorkers);
    const bgSubagentCount = Math.max(cordis?.bgSubagentCount || 0, domBgCount || 0);
    const bgSubagentKey = [cordis?.bgSubagentKey || "", domBgKey || ""].filter(Boolean).join(";");

    return {
      leaderSpecies: BUSY_STUDIO.resolveSpecies(leaderRaw),
      leaderRaw,
      leaderAct: cordis && cordis.compacting ? "compact" : activeAct,
      streaming,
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
  } catch (err) {
    console.warn("[DSH-Theme] failed to expose __DS_BUSY_DEMO__:", err);
  }

  return api;
}
