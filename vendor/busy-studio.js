// Busy Studio Engine for DeepSeek Harness (dsh-obsidian-claudiho v1.3.0)
// Scene choreography & pixel engine inspired by github.com/samyin999/busy-clawd (MIT),
// combined with Obsidian Prism sprites (clawd, cat, dragon, whale) plus Blue Fox (Qwen) and Glimmer (Muse).
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.__dsBusyStudio = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  "use strict";

  const M = Math;
  const { max, min, round, floor, abs, sin, cos, PI } = M;

  const PX = 2.25;
  const HEIGHT = 48;
  const LEADER_W = 88;
  const HELPER_W = 38;
  const MOST_HELPERS = 5;

  const C = {
    ink: "#141418",
    paper: "#f4f1ea",
    line: "#8b98a8",
    termBg: "#0d1117",
    termGreen: "#5fd38a",
    termGray: "#7d8996",
    lapDark: "#1c2230",
    lapFrame: "#475569",
    lapLight: "#cbd5e1",
    gold: "#f2bd4b",
    red: "#e5484d",
    blue: "#60a5fa",
    mint: "#7dff9b",
    amber: "#f59e0b",
    butterfly: "#a78bfa",
    coffee: "#8b5e3c",
  };

  // Native palettes for the 6 model species
  const SPECIES_PAL = {
    whale: {
      main: "#4e6fff", shade: "#3450cf", hi: "#86a2ff", bright: "#c7d6ff",
      belly: "#e5f0ff", trim: "#38bdf8", label: "DeepSeek",
    },
    dragon: {
      main: "#d7dfef", shade: "#95a1c2", hi: "#edf1fc", bright: "#ffffff",
      belly: "#edf1fc", trim: "#818ab2", wing: "#a3a5d6", flame: "#f59e0b", label: "ChatGPT",
    },
    clawd: {
      main: "#d97757", shade: "#bf5f3e", hi: "#e8a88e", bright: "#f1cbbb",
      belly: "#d97757", trim: "#bf5f3e", label: "Claude",
    },
    cat: {
      main: "#947fd6", shade: "#735eb5", hi: "#b6a7e6", bright: "#d9cff6",
      belly: "#a89fc4", trim: "#6a8fd6", label: "Gemini",
    },
    qwen: {
      main: "#623ae7", shade: "#4624b8", hi: "#8b6df2", bright: "#dcd2ff",
      belly: "#f3efff", trim: "#a78bfa", tip: "#e9d5ff", label: "Qwen",
    },
    muse: {
      main: "#006cfd", shade: "#004ab5", hi: "#4d9bff", bright: "#dbeafe",
      belly: "#38bdf8", trim: "#818cf8", label: "Muse",
    },
  };

  function resolveSpecies(raw) {
    const s = String(raw || "").trim().toLowerCase();
    if (!s) return "whale";
    if (s === "whale" || s === "dragon" || s === "clawd" || s === "cat" || s === "qwen" || s === "muse") return s;
    if (/\bqwen\b|tongyi|qwq/.test(s)) return "qwen";
    if (/\bmuse\b|glimmer|wonder|spark|ember|llama|\bmeta\b/.test(s)) return "muse";
    if (/gpt|openai|\bo1\b|\bo3\b|\bo4\b|chatgpt|codex/.test(s)) return "dragon";
    if (/claude|clawd|anthropic|sonnet|opus|haiku/.test(s)) return "clawd";
    if (/gemini|google|hydrogen|helium|bard/.test(s)) return "cat";
    if (/deepseek|\br1\b|\bv3\b|\bv4\b|reasoner/.test(s)) return "whale";
    return "whale";
  }

  function hexRgb(hex) {
    const s = String(hex).replace("#", "");
    if (s.length !== 6) return [78, 111, 255];
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  function blendHex(aHex, bHex, k) {
    const a = hexRgb(aHex), b = hexRgb(bHex);
    const m = (i) => round(a[i] * (1 - k) + b[i] * k);
    return `rgb(${m(0)},${m(1)},${m(2)})`;
  }

  function getPal(species, adaptiveRgb) {
    const base = SPECIES_PAL[species] || SPECIES_PAL.whale;
    if (!adaptiveRgb) return base;
    const acc = `rgb(${adaptiveRgb[0]},${adaptiveRgb[1]},${adaptiveRgb[2]})`;
    return {
      ...base,
      main: blendHex(base.main, "#" + adaptiveRgb.map((n) => n.toString(16).padStart(2, "0")).join(""), 0.55),
      trim: acc,
    };
  }

  // Pixel accumulator helper
  function createPainter() {
    const parts = [];
    const r = (x, y, w, h, color) => {
      if (w > 0 && h > 0 && color) parts.push([x, y, w, h, color]);
    };
    const stamp = (ox, oy, rows, pal, scale = 1) => {
      for (let y = 0; y < rows.length; y++) {
        const row = rows[y];
        for (const m of row.matchAll(/([^.])\1*/g)) {
          const ch = m[1];
          const col = pal[ch];
          if (col) r(ox + m.index * scale, oy + y * scale, m[0].length * scale, scale, col);
        }
      }
    };
    return { parts, r, stamp };
  }

  function ease(t, a, b) {
    const p = max(0, min(1, (t - a) / max(1e-4, b - a)));
    return (1 - cos(p * PI)) * 0.5;
  }

  // ---------------------------------------------------------------------------
  // Parametric Species Renderer: Leader (24px grid) & Mini Worker (14px grid)
  // Uses exact silhouettes from Obsidian Prism + Qwen Blue Fox + Muse Glimmer
  // ---------------------------------------------------------------------------
  function drawEyes(P, lx, y, gap, look, isDarkEye = C.ink) {
    const drawOne = (ex, isR) => {
      if (look === "open") {
        P.r(ex, y, 2, 3, isDarkEye);
      } else if (look === "shut") {
        P.r(ex - 0.5, y + 1.5, 3, 1, isDarkEye);
      } else if (look === "happy") {
        P.r(ex - 1, y + 1.5, 1.5, 1.5, isDarkEye);
        P.r(ex + 0.5, y, 1.5, 1.5, isDarkEye);
        P.r(ex + 2, y + 1.5, 1.5, 1.5, isDarkEye);
      } else if (look === "peek") {
        if (isR) P.r(ex, y, 2, 3, isDarkEye);
        else P.r(ex - 0.5, y + 1.5, 3, 1, isDarkEye);
      }
    };
    drawOne(lx, false);
    drawOne(lx + gap, true);
  }

  function drawMiniEyes(P, lx, y, gap, look) {
    const drawOne = (ex) => {
      if (look === "happy") {
        P.r(ex - 0.5, y + 1, 1, 1, C.ink);
        P.r(ex + 0.5, y, 1, 1, C.ink);
        P.r(ex + 1.5, y + 1, 1, 1, C.ink);
      } else if (look === "shut") {
        P.r(ex, y + 1, 2, 0.8, C.ink);
      } else {
        P.r(ex, y, 1.2, 2.2, C.ink);
      }
    };
    drawOne(lx);
    drawOne(lx + gap);
  }

  /** Draw main orchestrator at (ox, baseY) in pixel coords (baseY is rim floor = HEIGHT). */
  function drawLeaderSprite(P, species, pal, ox, baseY, pose) {
    const {
      dip = 0, lean = 0, hop = 0, look = "open", sleep = false,
      waveL = 0, waveR = 0, shrug = 0, typeTick = 0, back = false,
      tailPhase = 0, earTwitch = 0, winter = false,
    } = pose;

    const sx = round(ox + lean);
    const by = round(baseY - hop);
    const bodyH = sleep ? 8 : max(9, 13 - dip);
    const bodyTop = sleep ? by - 10 : by - 4 - bodyH;
    const isWhale = species === "whale";
    const isDragon = species === "dragon";
    const isCat = species === "cat";
    const isQwen = species === "qwen";
    const isMuse = species === "muse";
    const isClawd = species === "clawd";

    // Ground shadow
    P.r(ox + 2, baseY - 1, 20, 1, "rgba(0,0,0,0.28)");

    // Legs (whale rests low on belly, others have 4 legs)
    if (!isWhale && !sleep) {
      const legStride = pose.walking ? (sin(typeTick * 0.9) > 0 ? 1 : -1) : 0;
      const ly = by - 5;
      P.r(sx + 3, ly, 2, 5 + (legStride > 0 ? -1 : 0), pal.main);
      P.r(sx + 7, ly, 2, 5 + (legStride < 0 ? -1 : 0), pal.main);
      P.r(sx + 15, ly, 2, 5 + (legStride < 0 ? -1 : 0), pal.main);
      P.r(sx + 19, ly, 2, 5 + (legStride > 0 ? -1 : 0), pal.main);
    }

    // Tail (dragon, cat, whale, qwen)
    const sway = tailPhase % 2 === 0 ? 0 : 1;
    if (isWhale) {
      P.r(sx + 21, bodyTop + 3 - sway, 3, 4, pal.main);
      P.r(sx + 23, bodyTop + 1 - sway, 2, 2, pal.main);
      P.r(sx + 23, bodyTop + 5 - sway, 2, 2, pal.shade);
    } else if (isDragon) {
      P.r(sx + 22, bodyTop + 6 - sway, 3, 2, pal.main);
      P.r(sx + 24, bodyTop + 4 - sway, 2, 2, pal.trim);
    } else if (isCat) {
      P.r(sx + 22, bodyTop + 5 - sway, 2, 4, pal.main);
      P.r(sx + 23, bodyTop + 3 - sway, 2, 2, pal.hi);
    } else if (isQwen) {
      // Fluffy blue fox tail with bright cyan tip
      P.r(sx + 22, bodyTop + 5 - sway, 3, 4, pal.main);
      P.r(sx + 24, bodyTop + 3 - sway, 3, 3, pal.trim);
      P.r(sx + 26, bodyTop + 2 - sway, 2, 2, pal.tip);
    }

    // Body silhouette (authentic to Prism sprites + Glimmer dome)
    if (isWhale) {
      P.r(sx + 2, bodyTop, 18, 2, pal.main);
      P.r(sx + 1, bodyTop + 2, 20, bodyH - 2, pal.main);
      P.r(sx + 4, bodyTop + bodyH - 5, 14, 4, pal.belly);
      P.r(sx + 5, bodyTop + bodyH - 1, 12, 2, pal.trim);
    } else if (isMuse) {
      // Muse Glimmer: rounded dome silhouette with luminescent core
      P.r(sx + 5, bodyTop, 14, 2, pal.main);
      P.r(sx + 3, bodyTop + 2, 18, 2, pal.main);
      P.r(sx + 1, bodyTop + 4, 22, bodyH - 4, pal.main);
      P.r(sx + 7, bodyTop + 1, 10, 2, pal.bright);
      // Glowing core on chest
      if (!back) {
        P.r(sx + 8, bodyTop + bodyH - 5, 8, 3, pal.shade);
        P.r(sx + 9, bodyTop + bodyH - 4, 6, 2, pal.belly);
        P.r(sx + 10, bodyTop + bodyH - 4, 4, 1, pal.bright);
      }
    } else {
      P.r(sx + 2, bodyTop, 20, bodyH, pal.main);
      P.r(sx + 2, bodyTop + bodyH - 3, 20, 3, pal.shade);
      if (isDragon && !back) {
        P.r(sx + 6, bodyTop + 5, 12, bodyH - 6, pal.belly);
        P.r(sx + 7, bodyTop + 6, 10, 2, pal.hi);
      }
      if (isQwen && !back) {
        // Fox white muzzle / chest & cheek patches
        P.r(sx + 6, bodyTop + 7, 12, 2, pal.hi);
        P.r(sx + 9, bodyTop + 5, 6, 2, pal.bright);
        P.r(sx + 7, bodyTop + 9, 10, bodyH - 9, pal.belly);
      }
    }

    // Ears / Horns above head
    if (isCat) {
      P.r(sx + 2, bodyTop - 3 + earTwitch, 4, 3, pal.main);
      P.r(sx + 18, bodyTop - 3, 4, 3, pal.main);
      P.r(sx + 3, bodyTop - 2 + earTwitch, 2, 2, pal.hi);
      P.r(sx + 19, bodyTop - 2, 2, 2, pal.hi);
    } else if (isDragon) {
      // Tiny white dragon horns & side crests
      P.r(sx + 3, bodyTop - 3 + earTwitch, 2, 3, pal.trim);
      P.r(sx + 19, bodyTop - 3, 2, 3, pal.trim);
      P.r(sx + 1, bodyTop - 2 + earTwitch, 2, 2, pal.wing);
      P.r(sx + 21, bodyTop - 2, 2, 2, pal.wing);
    } else if (isQwen) {
      // Tall pointed fox ears with light blue inner
      P.r(sx + 2, bodyTop - 4 + earTwitch, 5, 4, pal.main);
      P.r(sx + 17, bodyTop - 4, 5, 4, pal.main);
      P.r(sx + 3, bodyTop - 3 + earTwitch, 2, 3, pal.hi);
      P.r(sx + 19, bodyTop - 3, 2, 3, pal.hi);
    }

    // Winter hat accessory
    if (winter) {
      P.r(sx + 4, bodyTop - 2, 16, 2, "#f8fafc");
      P.r(sx + 6, bodyTop - 5, 12, 3, "#e11d48");
      P.r(sx + 10, bodyTop - 7, 4, 2, "#f8fafc");
    }

    // Arms / Claws / Wings / Fins
    const armY = bodyTop + 5 - shrug;
    if (isDragon) {
      // White dragon wing-arms
      P.r(sx - 2, armY - waveL, 4, 4, pal.wing);
      P.r(sx + 22, armY - waveR, 4, 4, pal.wing);
      P.r(sx - 1, armY + 1 - waveL, 2, 2, pal.hi);
      P.r(sx + 23, armY + 1 - waveR, 2, 2, pal.hi);
    } else if (isWhale) {
      P.r(sx - 2, armY + 1 - waveL, 3, 3, pal.shade);
      P.r(sx + 22, armY + 1 - waveR, 3, 3, pal.shade);
    } else {
      const aCol = isClawd ? pal.main : pal.shade;
      P.r(sx - 2, armY - waveL, 4, 4, aCol);
      P.r(sx + 22, armY - waveR, 4, 4, aCol);
    }

    // Face / Eyes + Muse prism cheeks
    if (!back) {
      const eyeY = sleep ? bodyTop + 5 : bodyTop + 3;
      const eyeX = isWhale ? sx + 5 : sx + 6;
      const eyeGap = isWhale ? 11 : 10;
      if (isMuse) {
        P.r(sx + 4, eyeY + 2, 2, 1.5, pal.trim);
        P.r(sx + 18, eyeY + 2, 2, 1.5, pal.trim);
      }
      drawEyes(P, eyeX, eyeY, eyeGap, sleep ? "shut" : look);
    }
  }

  /** Draw Mini Subagent Worker (~14px wide, perched behind a laptop at (ox, baseY)). */
  function drawMiniWorker(P, species, pal, ox, baseY, worker, tick) {
    const { drop = 0, blink = false, activity = "working", reading = false, look = "open" } = worker;
    const by = round(baseY + drop);
    const bodyH = 7;
    const lapH = 5;
    const lapTop = by - lapH;
    const headTop = lapTop - bodyH + 1;
    const sx = round(ox + 2);

    // Legs visible only if hopping / failed
    if (worker.hop > 0) {
      P.r(sx + 2, lapTop - 1, 1.5, 2, pal.main);
      P.r(sx + 9.5, lapTop - 1, 1.5, 2, pal.main);
    }

    // Tail peek
    const sway = tick % 4 < 2 ? 0 : 1;
    if (species === "qwen") {
      P.r(sx + 12, headTop + 3 - sway, 2, 3, pal.main);
      P.r(sx + 13.5, headTop + 2 - sway, 2, 2, pal.trim);
    } else if (species === "cat" || species === "dragon") {
      P.r(sx + 12, headTop + 3 - sway, 2, 2, species === "dragon" ? pal.trim : pal.main);
    } else if (species === "whale") {
      P.r(sx + 12, headTop + 2 - sway, 2, 3, pal.main);
    }

    // Mini body
    if (species === "muse") {
      P.r(sx + 2, headTop, 9, 2, pal.main);
      P.r(sx + 1, headTop + 2, 11, bodyH - 2, pal.main);
      P.r(sx + 4, headTop + 0.5, 5, 1.2, pal.bright);
    } else {
      P.r(sx + 1, headTop, 11, bodyH, pal.main);
      if (species === "qwen") P.r(sx + 4, headTop + 4, 5, 2, pal.hi);
    }

    // Mini ears / horns
    if (species === "cat") {
      P.r(sx + 1, headTop - 2, 2, 2, pal.main);
      P.r(sx + 10, headTop - 2, 2, 2, pal.main);
    } else if (species === "dragon") {
      P.r(sx + 1.5, headTop - 2, 2, 2, pal.trim);
      P.r(sx + 9.5, headTop - 2, 2, 2, pal.trim);
    } else if (species === "qwen") {
      P.r(sx + 1, headTop - 3, 2.5, 3, pal.main);
      P.r(sx + 9.5, headTop - 3, 2.5, 3, pal.main);
      P.r(sx + 1.5, headTop - 2, 1.2, 1.8, pal.hi);
      P.r(sx + 10, headTop - 2, 1.2, 1.8, pal.hi);
    }

    // Eyes
    const effectiveLook = blink ? "shut" : look;
    if (species === "muse") {
      P.r(sx + 2, headTop + 4, 1.2, 1, pal.trim);
      P.r(sx + 9.5, headTop + 4, 1.2, 1, pal.trim);
    }
    drawMiniEyes(P, sx + 3, headTop + 2.2, 6, effectiveLook);

    // Mini Laptop (or white sheet if reading task note!)
    P.r(sx + 0.5, lapTop, 12, lapH, C.lapDark);
    P.r(sx + 0.5, lapTop, 12, 1, C.lapFrame);
    if (activity === "failed") {
      // Red cross on laptop screen
      P.r(sx + 2.5, lapTop + 1.4, 8, 3, "#3b141a");
      P.r(sx + 5, lapTop + 1.8, 1, 1, C.red);
      P.r(sx + 7, lapTop + 1.8, 1, 1, C.red);
      P.r(sx + 6, lapTop + 2.6, 1, 1, C.red);
      P.r(sx + 5, lapTop + 3.4, 1, 1, C.red);
      P.r(sx + 7, lapTop + 3.4, 1, 1, C.red);
    } else if (reading) {
      // Reading white task paper sheet on desk
      P.r(sx + 2, lapTop - 1, 9, 5, C.paper);
      P.r(sx + 3.5, lapTop, 5, 0.8, C.ink);
      P.r(sx + 3.5, lapTop + 1.6, 6, 0.8, pal.main);
    } else {
      // Glowing activity code lines on laptop
      const barCol = activity === "done" ? C.mint : pal.trim || pal.hi;
      P.r(sx + 2, lapTop + 1.4, 9, 2.8, "#0f172a");
      const w1 = 2 + ((tick + worker.slot) % 5);
      const w2 = 3 + ((tick * 2 + worker.slot) % 5);
      P.r(sx + 2.8, lapTop + 1.9, min(7, w1), 0.9, barCol);
      P.r(sx + 2.8, lapTop + 3.1, min(7, w2), 0.8, pal.hi);
    }
  }

  // ---------------------------------------------------------------------------
  // Busy-Clawd Props & Tool Screens beside/around Leader
  // ---------------------------------------------------------------------------
  function drawLaptopScreen(P, act, lx, baseY, tick, pal) {
    // Laptop / Desktop desk at (lx, baseY - 12 .. baseY)
    const deskTop = baseY - 11;
    P.r(lx, deskTop, 16, 10, C.lapDark);
    P.r(lx, deskTop, 16, 1, C.lapFrame);
    P.r(lx, baseY - 1, 16, 1, C.lapFrame);

    if (act === "command") {
      // Tall terminal monitor + keyboard keys
      P.r(lx - 2, baseY - 15, 20, 11, C.termBg);
      P.r(lx - 2, baseY - 15, 20, 1, C.lapFrame);
      P.r(lx - 2, baseY - 4, 20, 1, C.lapFrame);
      P.r(lx, baseY - 13, 1.5, 1.5, C.termGreen);
      const linePhase = tick % 6;
      P.r(lx + 2.5, baseY - 13, 4 + (linePhase % 5), 1.2, C.paper);
      P.r(lx, baseY - 10.5, 6 + ((linePhase * 2) % 7), 1.2, C.termGray);
      P.r(lx, baseY - 8, 4 + ((linePhase + 2) % 8), 1.2, C.termGreen);
      // Giant keyboard keys along rim
      for (let k = 0; k < 6; k++) {
        const pressed = (tick % 6) === k ? 1 : 0;
        P.r(lx - 1 + k * 3.2, baseY - 2.5 + pressed, 2.2, 1.5, pressed ? pal.hi : C.lapLight);
      }
    } else if (act === "edit") {
      // Code diff: red line out -> green line in
      P.r(lx + 1, deskTop + 2, 14, 7, "#0f141c");
      P.r(lx + 2, deskTop + 3, 9, 1.2, C.termGray);
      const prog = (tick % 8) / 7;
      const split = round(10 * prog);
      if (split < 10) P.r(lx + 2 + split, deskTop + 5, 10 - split, 1.4, C.red);
      if (split > 0) P.r(lx + 2, deskTop + 5, split, 1.4, C.termGreen);
      P.r(lx + 2, deskTop + 7.2, 8, 1.2, pal.hi);
    } else if (act === "read") {
      // Highlighted line scanning down page
      P.r(lx + 2, deskTop + 1.5, 12, 8, C.paper);
      const hiRow = tick % 3;
      for (let row = 0; row < 3; row++) {
        P.r(lx + 3.5, deskTop + 2.5 + row * 2.1, 8, 1.2, row === hiRow ? C.gold : C.termGray);
      }
    } else if (act === "web") {
      // Web browser loading & scrolling
      P.r(lx + 1, deskTop + 1.5, 14, 8, "#0f172a");
      P.r(lx + 2, deskTop + 2, 12, 1.4, C.blue);
      const barW = 2 + ((tick * 3) % 10);
      P.r(lx + 2, deskTop + 4.2, barW, 1.4, pal.hi);
      P.r(lx + 2, deskTop + 6.4, 9, 1.2, C.lapLight);
    } else if (act === "compact") {
      // Stacked lines squashing flat
      const squash = tick % 6;
      const hStack = max(1.5, 6 - squash);
      P.r(lx + 2, deskTop + 8 - hStack, 12, hStack, pal.trim || pal.hi);
    } else {
      // Reply typing / generic laptop
      P.r(lx + 2, deskTop + 2, 12, 6, "#0f172a");
      const w1 = 3 + (tick % 8);
      const w2 = 4 + ((tick + 3) % 7);
      P.r(lx + 3, deskTop + 3, w1, 1.2, C.paper);
      P.r(lx + 3, deskTop + 5, w2, 1.2, pal.trim || pal.hi);
    }
  }

  function drawOverlaySymbol(P, kind, x, y, tick, pal) {
    if (kind === "thought") {
      P.r(x, y, 2, 1.5, C.paper);
      P.r(x + 2, y - 3, 2.5, 2, C.paper);
      P.r(x + 3, y - 8, 10, 4.5, C.paper);
      const dot = tick % 3;
      for (let i = 0; i < 3; i++) {
        P.r(x + 4.5 + i * 2.8, y - 6.5, 1.5, 1.5, i === dot ? pal.main : C.line);
      }
    } else if (kind === "zzz") {
      const ph = tick % 6;
      const col = pal.bright || C.blue;
      P.r(x + 2, y - (ph % 3), 3, 1, col);
      P.r(x + 3, y + 1 - (ph % 3), 1.5, 1, col);
      P.r(x + 2, y + 2 - (ph % 3), 3, 1, col);
      P.r(x + 6, y - 4 - ((ph + 1) % 3), 4, 1, col);
      P.r(x + 7, y - 3 - ((ph + 1) % 3), 2, 1, col);
      P.r(x + 6, y - 2 - ((ph + 1) % 3), 4, 1, col);
    } else if (kind === "sparks") {
      const off = tick % 2;
      P.r(x - 3, y - 2 - off, 2, 2, C.gold);
      P.r(x + 23, y - 3 + off, 2, 2, C.mint);
      P.r(x + 10, y - 6 - off, 2, 2, pal.bright);
    } else if (kind === "butterfly") {
      const bx = x + sin(tick * 0.28) * 10 + 18;
      const by = y - 6 + cos(tick * 0.45) * 3;
      const flap = tick % 2;
      P.r(bx - 1.5, by - flap, 1.5, 2, C.butterfly);
      P.r(bx + 1, by - flap, 1.5, 2, C.butterfly);
      P.r(bx, by, 1, 2, C.ink);
    } else if (kind === "flower") {
      const fx = x + 28;
      P.r(fx, y + 6, 1.5, 4, C.termGreen);
      P.r(fx - 1, y + 4, 3.5, 2.5, "#f472b6");
      P.r(fx, y + 4.8, 1.5, 1, C.gold);
    } else if (kind === "coffee") {
      const cx = x + 27;
      P.r(cx, y + 5, 5, 5, C.paper);
      P.r(cx + 1, y + 6, 3, 2, C.coffee);
      const st = tick % 3;
      P.r(cx + 1.5, y + 2 - st * 0.5, 1, 1.5, "rgba(255,255,255,0.55)");
      P.r(cx + 3.2, y + 1.5 - ((st + 1) % 3) * 0.5, 1, 1.5, "rgba(255,255,255,0.45)");
    } else if (kind === "error") {
      P.r(x + 26, y - 4, 7, 7, "#3b141a");
      P.r(x + 27.5, y - 2.5, 1.5, 1.5, C.red);
      P.r(x + 30.5, y - 2.5, 1.5, 1.5, C.red);
      P.r(x + 29, y - 1, 1.5, 1.5, C.red);
      P.r(x + 27.5, y + 0.5, 1.5, 1.5, C.red);
      P.r(x + 30.5, y + 0.5, 1.5, 1.5, C.red);
    } else if (kind === "spout") {
      const h = (tick % 3) * 2 + 2;
      P.r(x + 9, y - h - 2, 2, h, C.blue);
      P.r(x + 7, y - h - 3, 2, 1.5, "#bae6fd");
      P.r(x + 11, y - h - 3, 2, 1.5, "#bae6fd");
    } else if (kind === "flame") {
      const s = tick % 2;
      P.r(x + 26, y + 2 - s, 3, 2, C.amber);
      P.r(x + 28, y + 1, 3, 2, C.gold);
    }
  }

  function drawPaperPlane(P, fromX, fromY, toX, toY, prog) {
    const p = max(0, min(1, prog));
    const px = fromX + (toX - fromX) * p;
    const arc = sin(p * PI) * 14;
    const py = fromY + (toY - fromY) * p - arc;
    P.r(px, py, 5, 1.5, C.paper);
    P.r(px + 1, py + 1.5, 3, 1.5, C.lapLight);
    P.r(px + 2, py + 3, 1.5, 1, C.line);
  }

  function drawSwarmBoard(P, total, doneCount, bx, baseY, tick, workers) {
    P.r(bx, baseY - 13, 24, 13, C.lapDark);
    P.r(bx, baseY - 13, 24, 1, C.lapFrame);
    P.r(bx + 2, baseY - 10, 20, 8, "#0b1220");
    const ratio = total > 0 ? min(1, doneCount / total) : 0;
    P.r(bx + 3, baseY - 5, round(18 * ratio), 2, C.mint);
    // Swarm orbiting dots colored by worker models
    for (let i = 0; i < min(12, total); i++) {
      const ang = tick * 0.25 + (i * PI * 2) / min(12, total);
      const dx = bx + 12 + cos(ang) * (10 + (i % 3) * 2);
      const dy = baseY - 14 + sin(ang) * 5;
      const sp = workers[i % max(1, workers.length)]?.species || "whale";
      const col = (SPECIES_PAL[sp] || SPECIES_PAL.whale).hi;
      P.r(dx, dy, 1.6, 1.6, col);
    }
  }

  // ---------------------------------------------------------------------------
  // Stage Controller: manages State Machine, Transitions, Workers, Clicks
  // ---------------------------------------------------------------------------
  function mountBusyStage(container, initialCfg = {}) {
    const canvas = document.createElement("canvas");
    canvas.className = "ds-busy-canvas";
    canvas.style.cssText = "position:absolute;left:0;right:0;bottom:0;width:100%;height:" + (HEIGHT * PX) + "px;pointer-events:none;image-rendering:pixelated;";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    let cfg = {
      leaderSpecies: "whale",
      leaderAct: "idle",
      workers: [], // [{ id, species, label, activity }]
      nativeColors: true,
      adaptiveRgb: null,
      winter: false,
      ...initialCfg,
    };

    const planes = []; // { fromX, fromY, toX, toY, bornMs, durMs, workerId }
    let knownWorkerIds = new Set();
    let seenWorkerMap = new Map();
    let prevWorkerAct = new Map();
    let delegatedStartMs = 0;
    let doneUntilMs = 0;
    let greetUntilMs = 0;
    let idleVariant = 0;
    let lastIdleChange = performance.now();
    let hitBoxes = []; // [{ x, y, w, h, kind, label, species }]
    let dirty = true;
    let lastTick = -1;
    let hadFastAnim = false;

    function setState(next) {
      const prevAct = cfg.leaderAct;
      cfg = { ...cfg, ...next };
      dirty = true;

      const now = performance.now();
      const incoming = Array.isArray(cfg.workers) ? cfg.workers : [];
      const curIds = new Set(incoming.map((w) => w.id));

      // Detect newly spawned workers -> queue paper plane from Leader!
      // Also detect running -> done/failed transitions -> queue return plane!
      incoming.forEach((w, idx) => {
        const wAct = w.activity || "running";
        const wasKnown = knownWorkerIds.has(w.id);
        const lastWAct = prevWorkerAct.get(w.id);
        if (!wasKnown) {
          seenWorkerMap.set(w.id, { bornMs: now, readUntilMs: now + 1850 });
          if (wAct === "running" || wAct === "working") {
            planes.push({
              slot: idx,
              bornMs: now,
              durMs: 650 + idx * 110,
              backToLeader: false,
            });
          }
        } else if ((lastWAct === "running" || lastWAct === "working") && (wAct === "done" || wAct === "failed")) {
          planes.push({ slot: idx, bornMs: now, durMs: 520, backToLeader: true });
          if (wAct === "done") doneUntilMs = now + 1500;
          delegatedStartMs = 0;
        }
        prevWorkerAct.set(w.id, wAct);
      });

      // Detect removed workers -> return plane only if it was still running, then prune maps!
      for (const oldId of knownWorkerIds) {
        if (!curIds.has(oldId)) {
          const oldAct = prevWorkerAct.get(oldId);
          if (oldAct === "running" || oldAct === "working") {
            planes.push({ slot: 0, bornMs: now, durMs: 520, backToLeader: true });
            doneUntilMs = now + 1500;
            delegatedStartMs = 0;
          }
          seenWorkerMap.delete(oldId);
          prevWorkerAct.delete(oldId);
        }
      }
      // Guard against stale entries if setState skipped intermediate snapshots
      if (seenWorkerMap.size > curIds.size) {
        for (const id of seenWorkerMap.keys()) {
          if (!curIds.has(id)) seenWorkerMap.delete(id);
        }
      }
      if (prevWorkerAct.size > curIds.size) {
        for (const id of prevWorkerAct.keys()) {
          if (!curIds.has(id)) prevWorkerAct.delete(id);
        }
      }
      knownWorkerIds = curIds;

      const hasRunning = incoming.some((w) => w.activity === "running" || w.activity === "working");
      if (hasRunning && cfg.leaderAct === "idle") {
        if (!delegatedStartMs) delegatedStartMs = now;
      } else if (!hasRunning && cfg.leaderAct !== "idle") {
        delegatedStartMs = 0;
      }
      if (prevAct !== "idle" && cfg.leaderAct === "idle" && !hasRunning) {
        doneUntilMs = now + 1400;
      }
    }

    function handleClick(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      const gx = (clientX - r.left) / PX;
      const gy = (clientY - r.top) / PX;
      for (const hb of hitBoxes) {
        if (gx >= hb.x && gx <= hb.x + hb.w && gy >= hb.y && gy <= hb.y + hb.h) {
          greetUntilMs = performance.now() + 1350;
          dirty = true;
          return true;
        }
      }
      return false;
    }

    function drawFrame(nowMs, force = false) {
      const wCss = max(240, round(container.clientWidth || 620));
      const dpr = min(2, devicePixelRatio || 1);
      const pw = round(wCss * dpr);
      const ph = round(HEIGHT * PX * dpr);
      const sizeChanged = canvas.width !== pw || canvas.height !== ph;
      const tick = floor(nowMs / 160);
      const workers = (cfg.workers || []).slice(0, MOST_HELPERS);
      let hasFastAnim = planes.length > 0;
      if (!hasFastAnim) {
        for (let i = 0; i < workers.length; i++) {
          const meta = seenWorkerMap.get(workers[i].id);
          if (meta && nowMs - meta.bornMs < 260) {
            hasFastAnim = true;
            break;
          }
        }
      }
      if (!force && !dirty && !sizeChanged && !hasFastAnim && !hadFastAnim && tick === lastTick) {
        return;
      }
      if (sizeChanged) {
        canvas.width = pw;
        canvas.height = ph;
      }
      dirty = false;
      lastTick = tick;
      hadFastAnim = hasFastAnim;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, pw, ph);
      ctx.imageSmoothingEnabled = false;

      const gridW = wCss / PX;
      const P = createPainter();
      hitBoxes = [];

      if (nowMs - lastIdleChange > 18000) {
        idleVariant = (idleVariant + 1) % 4;
        lastIdleChange = nowMs;
      }

      const rgbOv = cfg.nativeColors ? null : cfg.adaptiveRgb;
      const lSp = resolveSpecies(cfg.leaderSpecies);
      const lPal = getPal(lSp, rgbOv);

      const extraCount = max(0, (cfg.workers || []).length - MOST_HELPERS);
      const hasRunningWorker = workers.some((w) => w.activity === "running" || w.activity === "working");
      const isSleepingDelegate = hasRunningWorker && delegatedStartMs > 0 && (nowMs - delegatedStartMs > 1800) && cfg.leaderAct === "idle";
      const isDoneCelebration = nowMs < doneUntilMs && cfg.leaderAct === "idle" && !hasRunningWorker;
      const isGreeting = nowMs < greetUntilMs;

      // Anchor leader right-ish or center-right like busy-clawd, leaving room on left/right for workers
      const leaderX = max(18, gridW - 44);
      const leaderPose = {
        dip: 0, lean: 0, hop: 0,
        look: isGreeting || isDoneCelebration ? "happy" : (tick % 28 === 0 ? "shut" : "open"),
        sleep: isSleepingDelegate,
        waveL: isGreeting ? (tick % 2 ? 3 : 1) : 0,
        waveR: isDoneCelebration ? (tick % 2 ? 3 : 1) : 0,
        shrug: cfg.leaderAct === "error" ? 2 : 0,
        typeTick: tick,
        tailPhase: floor(tick / 2),
        earTwitch: tick % 19 === 0 ? 1 : 0,
        winter: cfg.winter,
      };

      let effectiveAct = cfg.leaderAct;
      if (isSleepingDelegate) effectiveAct = "sleep";
      else if (isDoneCelebration) {
        effectiveAct = "done";
        leaderPose.hop = tick % 2 ? 3 : 0;
      }

      // Leader motion modifiers
      if (effectiveAct === "command") {
        leaderPose.lean = sin(tick * 0.9) * 2;
        leaderPose.hop = tick % 2 ? 2 : 0;
      } else if (effectiveAct === "reply" || effectiveAct === "edit" || effectiveAct === "read" || effectiveAct === "web") {
        leaderPose.lean = -2;
        leaderPose.dip = tick % 2;
      } else if (effectiveAct === "compact") {
        leaderPose.hop = tick % 2 ? 4 : 0;
        leaderPose.dip = tick % 2 ? 0 : 2;
      }

      // Draw tool prop to the left of leader when actively working
      const propActs = new Set(["reply", "command", "edit", "read", "web", "compact"]);
      if (propActs.has(effectiveAct)) {
        drawLaptopScreen(P, effectiveAct, leaderX - 18, HEIGHT, tick, lPal);
      }

      drawLeaderSprite(P, lSp, lPal, leaderX, HEIGHT, leaderPose);
      hitBoxes.push({ x: leaderX - 2, y: HEIGHT - 20, w: 28, h: 20 });

      // Overlay symbols
      if (effectiveAct === "thinking") drawOverlaySymbol(P, "thought", leaderX + 2, HEIGHT - 20, tick, lPal);
      else if (effectiveAct === "sleep") drawOverlaySymbol(P, "zzz", leaderX + 6, HEIGHT - 15, tick, lPal);
      else if (effectiveAct === "done" || isGreeting) {
        drawOverlaySymbol(P, "sparks", leaderX, HEIGHT - 19, tick, lPal);
        if (lSp === "whale") drawOverlaySymbol(P, "spout", leaderX, HEIGHT - 19, tick, lPal);
        if (lSp === "dragon") drawOverlaySymbol(P, "flame", leaderX, HEIGHT - 18, tick, lPal);
      } else if (effectiveAct === "error") {
        drawOverlaySymbol(P, "error", leaderX, HEIGHT - 18, tick, lPal);
      } else if (effectiveAct === "idle" && !hasRunningWorker) {
        if (idleVariant === 1) drawOverlaySymbol(P, "butterfly", leaderX - 8, HEIGHT - 16, tick, lPal);
        else if (idleVariant === 2) drawOverlaySymbol(P, "flower", leaderX - 8, HEIGHT - 12, tick, lPal);
        else if (idleVariant === 3) drawOverlaySymbol(P, "coffee", leaderX - 8, HEIGHT - 12, tick, lPal);
      }

      // Draw subagent workers to the left of leader (each wearing its own model look!)
      workers.forEach((w, idx) => {
        const wSp = resolveSpecies(w.species || w.model || w.label);
        const wPal = getPal(wSp, rgbOv);
        const wx = max(6, leaderX - 42 - idx * 24);
        const meta = seenWorkerMap.get(w.id);
        const ageMs = meta ? nowMs - meta.bornMs : 9999;
        const drop = ageMs < 260 ? (1 - ease(ageMs, 0, 260)) * 14 : 0;
        const reading = meta ? nowMs < meta.readUntilMs : false;
        const hop = w.activity === "done" ? (tick % 2 ? 2 : 0) : 0;

        drawMiniWorker(P, wSp, wPal, wx, HEIGHT, {
          slot: idx,
          drop,
          blink: (tick + idx * 7) % 23 === 0,
          activity: w.activity || "running",
          reading,
          look: w.activity === "done" ? "happy" : "open",
          hop,
        }, tick);

        hitBoxes.push({ x: wx, y: HEIGHT - 15, w: 18, h: 15 });
      });

      // Swarm board when >5 subagents
      if (extraCount > 0) {
        const total = (cfg.workers || []).length;
        const doneCount = (cfg.workers || []).filter((w) => w.activity === "done").length;
        drawSwarmBoard(P, total, doneCount, max(4, leaderX - 42 - MOST_HELPERS * 24), HEIGHT, tick, cfg.workers);
      }

      // Flying paper planes (leader <-> mini workers)
      for (let i = planes.length - 1; i >= 0; i--) {
        const pl = planes[i];
        const p = (nowMs - pl.bornMs) / pl.durMs;
        if (p >= 1) { planes.splice(i, 1); continue; }
        const wx = max(8, leaderX - 36 - pl.slot * 24);
        if (pl.backToLeader) drawPaperPlane(P, wx, HEIGHT - 11, leaderX + 8, HEIGHT - 13, p);
        else drawPaperPlane(P, leaderX + 4, HEIGHT - 14, wx + 4, HEIGHT - 10, p);
      }

      // Flush parts to canvas scaled cleanly by PX * dpr
      const scale = PX * dpr;
      for (let i = 0; i < P.parts.length; i++) {
        const [x, y, w, h, col] = P.parts[i];
        ctx.fillStyle = col;
        ctx.fillRect(round(x * scale), round(y * scale), max(1, round(w * scale)), max(1, round(h * scale)));
      }
    }

    return {
      canvas,
      setState,
      handleClick,
      drawFrame,
      getDebugState() {
        return {
          leaderSpecies: resolveSpecies(cfg.leaderSpecies),
          leaderAct: cfg.leaderAct,
          workerCount: (cfg.workers || []).length,
          workers: (cfg.workers || []).map((w) => ({ id: w.id, species: resolveSpecies(w.species || w.model || w.label), activity: w.activity })),
          planes: planes.length,
        };
      },
      dispose() {
        canvas.remove();
      },
    };
  }

  return {
    PX, HEIGHT,
    SPECIES_PAL,
    resolveSpecies,
    mountBusyStage,
  };
});
