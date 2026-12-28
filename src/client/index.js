// DeepSea v2.0 Master Skin client entrypoint for DeepSeek Harness.

let dsMounted = null;

function dsBoot(cordisCtx) {
  if (dsMounted || !document.body) return;
  dsLoad();
  dsApplyVars();

  let panel = null;
  let stage = null;
  let vial = null;
  const telemetry = typeof dsCreateTelemetry === "function" ? dsCreateTelemetry(cordisCtx) : null;

  const bg = dsMountBackground({
    onVarsChanged: () => {
      if (stage) stage.syncPalettes();
      if (panel) panel.syncAppearanceCard();
    },
  });

  stage = dsMountStage({
    telemetry,
    onSend: () => panel && panel.paint(),
  });

  vial = dsMountContextVial({
    onCompact: () => {
      const ed = document.querySelector('[data-ds-composer] [contenteditable="true"], textarea');
      if (ed) {
        ed.focus();
        if (ed.isContentEditable) {
          document.execCommand("insertText", false, "/compact ");
        } else {
          ed.value = "/compact ";
          ed.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
      if (stage) stage.triggerBurst();
    },
  });

  const reveal = dsMountReveal();
  const caret = dsMountCaret();

  panel = dsMountPanel({
    onTheme: (id, cx, cy) => {
      bg.setTheme(id, cx, cy);
      if (stage) stage.syncPalettes();
    },
    onVars: () => bg.refresh(),
    onPets: (on) => {
      dsStore.pets = Boolean(on);
      dsSave();
      if (stage) stage.syncPets();
    },
    onLocale: () => {
      if (vial) vial.refreshLocale();
    },
  });

  dsMounted = () => {
    reveal.stop();
    caret.stop();
    vial.stop();
    stage.stop();
    bg.stop();
    panel.stop();
    dsMounted = null;
  };
}

/** Start DeepSea once the shell exists; returns the client plugin cleanup. */
function apply(cordisCtx) {
  let onReady = null;
  if (document.body) {
    dsBoot(cordisCtx);
  } else {
    onReady = () => {
      onReady = null;
      dsBoot(cordisCtx);
    };
    addEventListener("DOMContentLoaded", onReady, { once: true });
  }

  return () => {
    if (onReady) {
      removeEventListener("DOMContentLoaded", onReady);
      onReady = null;
    }
    if (dsMounted) dsMounted();
  };
}

exports.apply = apply;
