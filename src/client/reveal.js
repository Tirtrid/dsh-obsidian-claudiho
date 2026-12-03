// Smooth adaptive character appearance for streaming answers using CSS Highlights.

const DS_FADE_STEPS = 9;
const DS_FADE_STEP_MS = 17;
const DS_FADE_TINTS = [0.65, 0.69, 0.73, 0.77, 0.81, 0.85, 0.89, 0.92, 0.96];
const DS_FADE_MAX_RANGES = 60;

function dsMountReveal() {
  const hasHighlights = typeof CSS !== "undefined" && CSS.highlights && typeof Highlight === "function";
  const style = document.createElement("style");
  style.id = "ds-fade-style";
  if (hasHighlights) {
    style.textContent = DS_FADE_TINTS.map(
      (a, i) => `::highlight(ds-fade-${i}) { text-shadow: 0 0 ${Math.max(2, 10 - i)}px rgba(var(--ds-accent-soft-rgb, 120, 160, 255), ${(0.72 - i * 0.07).toFixed(2)}); opacity: ${a}; }`,
    ).join("\n");
  }
  document.head.appendChild(style);
  if (!hasHighlights) return { stop() { style.remove(); } };

  const steps = DS_FADE_TINTS.map(() => []);
  const lens = new WeakMap();
  let dirty = false;
  let raf = 0;
  let lastStep = 0;

  const paint = () => {
    dirty = false;
    for (let i = 0; i < steps.length; i++) {
      if (!steps[i].length) {
        CSS.highlights.delete(`ds-fade-${i}`);
        continue;
      }
      CSS.highlights.set(`ds-fade-${i}`, new Highlight(...steps[i]));
    }
  };

  const shift = () => {
    for (let i = steps.length - 1; i > 0; i--) steps[i] = steps[i - 1];
    steps[0] = [];
  };

  const loop = (ts) => {
    raf = requestAnimationFrame(loop);
    if (ts - lastStep >= DS_FADE_STEP_MS) {
      lastStep = ts;
      shift();
      dirty = true;
    }
    if (dirty) paint();
    const idle = !dirty && steps.every((b) => b.length === 0);
    if (idle) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const kick = () => {
    if (raf) return;
    lastStep = 0;
    raf = requestAnimationFrame(loop);
  };

  const push = (range) => {
    const bucket = steps[0];
    bucket.push(range);
    if (bucket.length > DS_FADE_MAX_RANGES) bucket.shift();
    dirty = true;
    kick();
  };

  const pushText = (node) => {
    if (!node || node.nodeType !== 3) return;
    const len = (node.data ?? node.nodeValue ?? "").length;
    if (!len) return;
    try {
      const range = document.createRange();
      range.setStart(node, 0);
      range.setEnd(node, len);
      push(range);
    } catch {}
  };

  const observer = new MutationObserver((records) => {
    for (const m of records) {
      if (m.type === "characterData") {
        const target = m.target;
        if (!target || target.nodeType !== 3) continue;
        const now = (target.data ?? target.nodeValue ?? "").length;
        const before = lens.get(target) ?? 0;
        lens.set(target, now);
        if (now <= before) continue;
        try {
          const range = document.createRange();
          range.setStart(target, before);
          range.setEnd(target, now);
          push(range);
        } catch {}
        continue;
      }
      for (const added of m.addedNodes || []) {
        if (added.nodeType === 3) {
          pushText(added);
        } else if (added.nodeType === 1) {
          const walker = document.createTreeWalker(added, NodeFilter.SHOW_TEXT);
          let node;
          let guard = 0;
          while ((node = walker.nextNode()) && guard++ < 40) {
            const len = (node.data ?? "").length;
            if (len) lens.set(node, len);
            pushText(node);
          }
        }
      }
    }
  });

  const attach = () => {
    const host = document.querySelector('[data-slot="conversation.view"]') || document.querySelector('[data-slot="conversation.session"]');
    if (!host) return false;
    observer.observe(host, { childList: true, subtree: true, characterData: true });
    return true;
  };
  const poll = setInterval(() => {
    if (attach()) clearInterval(poll);
  }, 500);
  attach();

  return {
    stop() {
      clearInterval(poll);
      observer.disconnect();
      cancelAnimationFrame(raf);
      if (hasHighlights) for (let i = 0; i < steps.length; i++) CSS.highlights.delete(`ds-fade-${i}`);
      style.remove();
    },
  };
}
