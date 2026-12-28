// DeepSea theme-adaptive smooth caret following the Lexical/contenteditable selection.

function dsMountCaret() {
  const style = document.createElement("style");
  style.textContent = `
  [contenteditable="true"] { caret-color: transparent !important; }
  #ds-caret {
    position: fixed; left: 0; top: 0; width: 2px; border-radius: 2px; z-index: 5;
    background: linear-gradient(to bottom, rgb(var(--ds-prism-core, 185, 205, 255)), rgb(var(--ds-accent-rgb, 91, 124, 250)));
    box-shadow: 0 0 8px rgba(var(--ds-accent-rgb, 90, 130, 255), .85), 0 0 18px rgba(var(--ds-prism-core, 70, 110, 250), .45);
    pointer-events: none; opacity: 0; transform: translate3d(-99px, -99px, 0);
    transition: opacity .18s ease, height .12s ease;
  }
  #ds-caret[data-on] { opacity: 1; }
  #ds-caret[data-blink] { animation: ds-caret-blink 1.06s steps(2, jump-none) infinite; }
  #ds-caret[data-typing] { box-shadow: 0 0 12px rgba(var(--ds-prism-core, 140, 175, 255), .95), 0 0 26px rgba(var(--ds-accent-rgb, 80, 120, 255), .6); }
  @keyframes ds-caret-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.15; } }`;
  document.head.appendChild(style);

  const caret = document.createElement("div");
  caret.id = "ds-caret";
  caret.setAttribute("aria-hidden", "true");
  document.body.appendChild(caret);

  const editable = () => {
    const active = document.activeElement;
    if (active && active.getAttribute && active.getAttribute("contenteditable") === "true") return active;
    return document.querySelector('[data-ds-composer] [contenteditable="true"]') || document.querySelector('[contenteditable="true"]');
  };

  let x = 0;
  let y = 0;
  let h = 17;
  let target = null;
  let shown = false;
  let typingUntil = 0;
  let raf = 0;
  let last = 0;

  const measure = () => {
    const ed = editable();
    if (!ed) return null;
    const sel = document.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    if (!sel.isCollapsed) return null;
    const anchor = sel.anchorNode;
    if (!anchor || (anchor !== ed && !ed.contains(anchor))) return null;

    const cs = getComputedStyle(ed);
    const fontSize = parseFloat(cs.fontSize) || 14;
    const glyphH = Math.round(Math.max(14, Math.min(20, fontSize * 1.24)));
    const lineH = parseFloat(cs.lineHeight) || fontSize * 1.4;
    const padL = parseFloat(cs.paddingLeft) || 14;
    const padT = parseFloat(cs.paddingTop) || 0;
    const borderL = parseFloat(cs.borderLeftWidth) || 0;
    const borderT = parseFloat(cs.borderTopWidth) || 0;
    const edBox = ed.getBoundingClientRect();
    const contentLeft = edBox.left + padL + borderL;

    // When empty, align the resting caret directly with the visible placeholder baseline & left edge
    if (!(ed.textContent || "").length && ed.parentElement) {
      const ph = ed.parentElement.querySelector('[class*="placeholder"]');
      if (ph) {
        const phRect = ph.getBoundingClientRect();
        if (phRect && phRect.height > 0) {
          return {
            x: phRect.left - 1,
            y: phRect.top + phRect.height / 2 - glyphH / 2,
            h: glyphH,
          };
        }
      }
    }

    const src = sel.getRangeAt(0);
    const range = src.cloneRange();
    range.collapse(false);
    const rects = range.getClientRects();
    const rect = rects.length ? rects[rects.length - 1] : range.getBoundingClientRect();

    let caretX = null;
    let lineCenterY = null;

    if (rect && rect.height > 0 && (rect.top !== 0 || rect.left !== 0)) {
      caretX = rect.left;
      lineCenterY = rect.top + rect.height / 2;
    } else {
      const node0 = src.startContainer;
      if (node0.nodeType === 1) {
        const cur = node0.childNodes[src.startOffset];
        const prev = src.startOffset > 0 ? node0.childNodes[src.startOffset - 1] : null;
        if (cur && cur.tagName === "BR") {
          const r = cur.getBoundingClientRect();
          const pr = node0.getBoundingClientRect();
          caretX = r.left >= contentLeft - 2 ? r.left : contentLeft;
          lineCenterY = (r.height > 4 ? r.top + r.height / 2 : pr.top + lineH / 2);
        } else if (prev && prev.tagName === "BR") {
          const r = prev.getBoundingClientRect();
          caretX = contentLeft;
          lineCenterY = r.top + lineH + (r.height || lineH) / 2;
        } else {
          let probed = null;
          try {
            if (prev && prev.nodeType === 3) {
              const len = (prev.data || "").length;
              if (len) {
                const pr = document.createRange();
                pr.setStart(prev, len - 1);
                pr.setEnd(prev, len);
                const box = pr.getBoundingClientRect();
                if (box && box.height > 0) probed = box;
              }
            } else if (prev && prev.nodeType === 1) {
              const walker = document.createTreeWalker(prev, NodeFilter.SHOW_TEXT);
              let lastN = null;
              let node;
              while ((node = walker.nextNode())) lastN = node;
              const len = lastN ? (lastN.data || "").length : 0;
              if (len) {
                const pr = document.createRange();
                pr.setStart(lastN, len - 1);
                pr.setEnd(lastN, len);
                const box = pr.getBoundingClientRect();
                if (box && box.height > 0) probed = box;
              }
            }
          } catch {}
          if (probed) {
            caretX = probed.right;
            lineCenterY = probed.top + probed.height / 2;
          } else {
            const r = node0.getBoundingClientRect();
            const isEd = node0 === ed;
            caretX = isEd ? contentLeft : (r.left >= contentLeft - 2 ? r.left : contentLeft);
            lineCenterY = isEd ? (r.top + padT + borderT + lineH / 2) : (r.top + (r.height || lineH) / 2);
          }
        }
      } else {
        const len = (node0.data || "").length;
        if (len > 0 && src.startOffset > 0) {
          const idx = Math.min(len - 1, src.startOffset - 1);
          const pr = document.createRange();
          pr.setStart(node0, idx);
          pr.setEnd(node0, idx + 1);
          const box = pr.getBoundingClientRect();
          if (box && box.height > 0) {
            caretX = box.right;
            lineCenterY = box.top + box.height / 2;
          }
        }
      }
    }

    if (caretX === null || lineCenterY === null) return null;
    if (edBox.width > 0 && Math.abs(caretX - edBox.left) < Math.max(4, padL * 0.5)) caretX = contentLeft;
    return { x: caretX, y: lineCenterY - glyphH / 2, h: glyphH };
  };

  let dirty = true;
  let blinkTimer = 0;

  const setBlink = (on) => {
    if (on) caret.setAttribute("data-blink", "");
    else caret.removeAttribute("data-blink");
  };

  const kick = (bumpTyping = false) => {
    dirty = true;
    if (bumpTyping) typingUntil = performance.now() + 450;
    setBlink(false);
    clearTimeout(blinkTimer);
    if (!raf && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };

  const onInput = (e) => {
    const ed = editable();
    if (ed && (e.target === ed || ed.contains(e.target))) kick(true);
  };
  const onKey = (e) => {
    const ed = editable();
    if (!ed || (e.target !== ed && !ed.contains(e.target))) return;
    if (e.key.length === 1 || e.key === "Backspace" || e.key === "Delete" || e.key === "Enter") kick(true);
    else kick(false);
    if (e.key === "Enter" && !e.shiftKey) shown = false;
  };
  const onSelOrFocus = () => kick(false);
  const onVis = () => {
    if (document.hidden) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      clearTimeout(blinkTimer);
      setBlink(false);
      return;
    }
    kick(false);
  };
  document.addEventListener("input", onInput, true);
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("selectionchange", onSelOrFocus, true);
  document.addEventListener("focusin", onSelOrFocus, true);
  document.addEventListener("focusout", onSelOrFocus, true);
  document.addEventListener("pointerup", onSelOrFocus, true);
  document.addEventListener("scroll", onSelOrFocus, { capture: true, passive: true });
  document.addEventListener("visibilitychange", onVis);

  // Recalibrate immediately when sidebars open/close or center column translates horizontally
  let caretRo = null;
  if (typeof ResizeObserver === "function") {
    caretRo = new ResizeObserver(() => {
      const t = measure();
      if (t) {
        x = t.x;
        y = t.y;
        h = t.h;
      }
      kick(false);
    });
    const center = document.querySelector('.mP3x-q_centerCol, [class*="_centerCol"]') || document.body;
    caretRo.observe(center);
  }

  const frame = (ms) => {
    if (document.hidden) {
      raf = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (ms - (last || ms)) / 1000));
    last = ms;
    const t = measure();
    target = t;
    dirty = false;
    if (!target) {
      shown = false;
      setBlink(false);
      clearTimeout(blinkTimer);
      caret.removeAttribute("data-on");
      caret.removeAttribute("data-typing");
      caret.style.opacity = "0";
      raf = 0;
      return;
    }
    if (!shown) {
      shown = true;
      x = target.x;
      y = target.y;
      h = target.h;
      caret.setAttribute("data-on", "");
    }
    const k = 1 - Math.exp(-dt * 26);
    x += (target.x - x) * k;
    y += (target.y - y) * k;
    h += (target.h - h) * k;
    const typing = ms < typingUntil;
    caret.toggleAttribute("data-typing", typing);
    caret.style.opacity = "";
    caret.style.height = h.toFixed(1) + "px";
    caret.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;

    const settled = Math.abs(target.x - x) < 0.25 && Math.abs(target.y - y) < 0.25 && Math.abs(target.h - h) < 0.25;
    if (settled && !typing) {
      x = target.x;
      y = target.y;
      h = target.h;
      caret.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = 0;
      const waitMs = Math.max(0, typingUntil + 600 - ms);
      if (waitMs > 0) {
        blinkTimer = setTimeout(() => {
          if (shown && !document.hidden) setBlink(true);
        }, waitMs);
      } else {
        setBlink(true);
      }
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  if (!document.hidden) raf = requestAnimationFrame(frame);

  return {
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(blinkTimer);
      if (caretRo) caretRo.disconnect();
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("selectionchange", onSelOrFocus, true);
      document.removeEventListener("focusin", onSelOrFocus, true);
      document.removeEventListener("focusout", onSelOrFocus, true);
      document.removeEventListener("pointerup", onSelOrFocus, true);
      document.removeEventListener("scroll", onSelOrFocus, true);
      document.removeEventListener("visibilitychange", onVis);
      caret.remove();
      style.remove();
    },
  };
}
