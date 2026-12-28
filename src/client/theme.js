// DeepSea v2.0 Master Skin: Theme tokens, Backdrop-Root-free frosted layers, light-theme UI adaptation, and live ASCII canvas.

const DS_V2_CSS = `
html {
  background-color: #07070a !important;
  --ds-ease-in-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ds-composer-blur: 42px;
  --ds-composer-veil: 0.74;
  --ds-chat-blur: 20px;
  --ds-chat-veil: 0.28;
  --ds-chat-backdrop: blur(20px);
  --ds-code-blur: 22px;
  --ds-code-veil: 0.42;
  --ds-sidebar-blur: 20px;
  --ds-sidebar-veil: 0.28;
  --ds-sidebar-backdrop: blur(20px);
  --ds-menu-blur: 32px;
  --ds-menu-veil: 0.78;
  --ds-accent-rgb: 77, 107, 254;
  --ds-accent-soft-rgb: 144, 176, 255;
  --ds-accent-hex: #4d6bfe;
  --ds-prism-core: 164, 208, 255;
  --ds-prism-wash: 155, 114, 203;
  --ds-rim-intensity: 1;
}
html[data-theme-light="1"] { background-color: #eef3fa !important; }
body { background-color: transparent !important; }
#root { position: relative; z-index: 3; background: transparent !important; }
#ds-bg { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
#ds-ripple-host { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; overflow: hidden; }
#ds-ripple-glow { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; z-index: 0; }
#ds-ripple-field { position: relative; display: block; pointer-events: none; z-index: 1; }
#ds-window-layer {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: rgba(8, 8, 10, var(--ds-chat-veil));
  -webkit-backdrop-filter: var(--ds-chat-backdrop);
  backdrop-filter: var(--ds-chat-backdrop);
}
html[data-theme-light="1"] #ds-window-layer {
  background: rgba(255, 255, 255, calc(var(--ds-chat-veil) * 0.92));
}
#ds-stage { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; }

/* Base shell tokens mapped dynamically to DeepSea layer variables */
body {
  --ds-boot-bg: transparent !important;
  --dsw-alias-bg-base: transparent !important;
  --dsw-alias-bg-layer-1: rgba(12, 12, 15, calc(var(--ds-chat-veil) + 0.08)) !important;
  --dsw-alias-bg-layer-2: rgba(16, 16, 20, calc(var(--ds-chat-veil) + 0.14)) !important;
  --dsw-alias-bg-layer-3: rgba(20, 20, 25, calc(var(--ds-chat-veil) + 0.18)) !important;
  --dsw-alias-card-fill: rgba(var(--ds-accent-rgb), 0.08) !important;
  --dsw-alias-settings-card-fill: rgba(var(--ds-accent-rgb), 0.07) !important;
  --dsw-specific-bubble: rgba(var(--ds-accent-rgb), 0.14) !important;
  --dsw-specific-bubble-highlight: rgba(var(--ds-accent-rgb), 0.24) !important;
  --dsw-specific-sidebar-fill: transparent !important;
  --dsw-specific-sidebar-nav-item-active: rgba(var(--ds-accent-rgb), 0.22) !important;
  --dsw-specific-sidebar-nav-item-active-accent: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-interactive-bg-active: rgba(var(--ds-accent-rgb), 0.20) !important;
  --dsw-alias-interactive-bg-hover: rgba(var(--ds-accent-rgb), 0.14) !important;
  --dsw-alias-interactive-bg-hover-accent: rgba(var(--ds-accent-rgb), 0.16) !important;
  --dsw-alias-markdown-code-block: rgba(10, 10, 13, var(--ds-code-veil)) !important;
  --dsw-alias-markdown-code-block-banner: rgba(14, 14, 18, calc(var(--ds-code-veil) + 0.08)) !important;
  --dsw-alias-markdown-inline-code: rgba(var(--ds-accent-rgb), 0.16) !important;
  --dsw-menu-surface-fill: rgba(9, 9, 11, var(--ds-menu-veil)) !important;
  --dsw-specific-menu: rgba(9, 9, 11, var(--ds-menu-veil)) !important;
  --dsw-menu-backdrop-filter: blur(var(--ds-menu-blur)) saturate(1.3) !important;
  --dsw-alias-state-business-primary: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-state-business-tertiary: rgba(var(--ds-accent-rgb), 0.16) !important;
  --dsw-alias-brand-primary: var(--ds-accent-hex) !important;
  --dsw-alias-brand-text: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-button-primary-fill: var(--ds-accent-hex) !important;
  --dsw-alias-button-primary-hover: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-button-primary-dimmed: rgba(var(--ds-accent-rgb), 0.34) !important;
  --dsw-alias-button-info-fill: var(--ds-accent-hex) !important;
  --dsw-alias-button-info-hover: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-button-ghost-active-border: rgba(var(--ds-prism-core), 0.45) !important;
  --dsw-alias-button-ghost-active-fill: rgba(var(--ds-accent-rgb), 0.16) !important;
  --dsw-alias-button-ghost-active-hover: rgba(var(--ds-accent-rgb), 0.24) !important;
  --dsw-alias-border-selected: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-link: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-trajectory-accent: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-onboarding-accent: var(--ds-accent-hex) !important;
  --dsw-alias-onboarding-checkbox-border: rgba(var(--ds-prism-core), 0.50) !important;
  --dsw-focus-ring-color: rgba(var(--ds-prism-core), 0.72) !important;
  --dsw-alias-label-secondary: #cfd4e0 !important;
  --dsw-alias-label-tertiary: #bcc3d2 !important;
  --dsw-alias-label-caption: #aab2c4 !important;
  --v2-text-text-muted: #cfd4e0 !important;
  --v2-text-text-faint: #aab2c4 !important;
  --text-muted: #cfd4e0 !important;
  --text-faint: #aab2c4 !important;
}

/* Light theme root token overrides */
html[data-theme-light="1"] body {
  --dsw-alias-button-contrast-fill: rgba(255, 255, 255, 0.90) !important;
  --dsw-alias-label-primary: #0f172a !important;
  --dsw-alias-label-secondary: #1e293b !important;
  --dsw-alias-label-tertiary: #334155 !important;
  --dsw-alias-label-caption: #475569 !important;
  --dsw-alias-border-l1: rgba(15, 23, 42, 0.08) !important;
  --dsw-alias-border-l2: rgba(15, 23, 42, 0.13) !important;
  --dsw-alias-border-l3: rgba(15, 23, 42, 0.16) !important;
  --dsw-alias-border-l4: rgba(var(--ds-accent-rgb), 0.26) !important;
  --dsw-alias-card-fill: rgba(var(--ds-accent-rgb), 0.06) !important;
  --dsw-alias-settings-card-fill: rgba(var(--ds-accent-rgb), 0.06) !important;
  --dsw-specific-bubble: rgba(var(--ds-accent-rgb), 0.14) !important;
  --dsw-specific-bubble-highlight: rgba(var(--ds-accent-rgb), 0.20) !important;
  --dsw-specific-sidebar-fill: transparent !important;
  --dsw-specific-sidebar-nav-item-active: rgba(var(--ds-accent-rgb), 0.16) !important;
  --dsw-specific-sidebar-nav-item-active-accent: var(--ds-accent-hex) !important;
  --dsw-alias-interactive-bg-active: rgba(var(--ds-accent-rgb), 0.16) !important;
  --dsw-alias-interactive-bg-hover: rgba(var(--ds-accent-rgb), 0.12) !important;
  --dsw-alias-interactive-bg-hover-accent: rgba(var(--ds-accent-rgb), 0.14) !important;
  --dsw-alias-markdown-code-block: rgba(255, 255, 255, calc(0.45 + var(--ds-code-veil) * 0.40)) !important;
  --dsw-alias-markdown-code-block-banner: rgba(244, 248, 255, calc(0.55 + var(--ds-code-veil) * 0.35)) !important;
  --dsw-alias-markdown-inline-code: rgba(var(--ds-accent-rgb), 0.12) !important;
  --dsw-menu-surface-fill: rgba(255, 255, 255, calc(0.64 + var(--ds-menu-veil) * 0.30)) !important;
  --dsw-specific-menu: rgba(255, 255, 255, calc(0.64 + var(--ds-menu-veil) * 0.30)) !important;
  --dsw-alias-state-business-primary: var(--ds-accent-hex) !important;
  --dsw-alias-state-business-tertiary: rgba(var(--ds-accent-rgb), 0.12) !important;
  --dsw-alias-brand-primary: var(--ds-accent-hex) !important;
  --dsw-alias-brand-text: var(--ds-accent-hex) !important;
  --dsw-alias-button-primary-fill: var(--ds-accent-hex) !important;
  --dsw-alias-button-primary-hover: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-button-info-fill: var(--ds-accent-hex) !important;
  --dsw-alias-button-info-hover: rgb(var(--ds-prism-core)) !important;
  --dsw-alias-link: var(--ds-accent-hex) !important;
  --dsw-alias-trajectory-accent: var(--ds-accent-hex) !important;
  --dsw-alias-border-selected: var(--ds-accent-hex) !important;
  --dsw-focus-ring-color: rgba(var(--ds-accent-rgb), 0.55) !important;
  --v2-text-text-muted: #475569 !important;
  --v2-text-text-faint: #64748b !important;
  --text-muted: #475569 !important;
  --text-faint: #64748b !important;
}

/* Explicit adaptive active folder icon and active view tab (e.g. "Чат") */
.wnFoaW_folderActive,
[class*="_folderActive"],
.an3WzG_tabActive,
[class*="_tabActive"] {
  color: rgb(var(--ds-prism-core)) !important;
}
.an3WzG_tabActive::after,
[class*="_tabActive"]::after {
  background: rgb(var(--ds-prism-core)) !important;
}
html[data-theme-light="1"] .wnFoaW_folderActive,
html[data-theme-light="1"] [class*="_folderActive"],
html[data-theme-light="1"] .an3WzG_tabActive,
html[data-theme-light="1"] [class*="_tabActive"] {
  color: var(--ds-accent-hex) !important;
}
html[data-theme-light="1"] .an3WzG_tabActive::after,
html[data-theme-light="1"] [class*="_tabActive"]::after {
  background: var(--ds-accent-hex) !important;
}

/* =========================================================================
   UNIFIED WINDOW + SIDEBAR GLASS LAYER (ZERO SEAMS):
   #ds-window-layer spans 100vw x 100vh cleanly between #ds-bg (z:0) and
   #root (z:2), so titlebar, sidebar, chat, rightbar, and bottom row share
   one continuous backdrop-filter + veil with zero column/header seams.
   ========================================================================= */
[data-windows-titlebar] .mP3x-q_frame,
[class*="_frame"].mP3x-q_frame,
[data-windows-titlebar] .mP3x-q_frame::before,
[data-windows-titlebar] .mP3x-q_centerCol,
.mP3x-q_centerCol, [class*="_centerCol"],
.mP3x-q_mainPanel, [class*="_mainPanel"],
.mP3x-q_sidebarCol, [class*="_sidebarCol"],
.wtg9ga_root, [data-slot="sidebar"],
.mP3x-q_rightbarCol, [class*="_rightbarCol"],
.mP3x-q_bottomRow, [class*="_bottomRow"],
.an3WzG_root, .an3WzG_scrollBody, .an3WzG_viewArea, [class*="_viewArea"],
.an3WzG_composerSeat, [class*="composerSeat"],
[class*="_emptyTabHost"] {
  background-color: transparent !important;
  background: transparent !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  mask-image: none !important;
  -webkit-mask-image: none !important;
  isolation: auto !important;
  will-change: auto !important;
}
.wtg9ga_scrollFade, [class*="_scrollFade"] {
  display: none !important;
  background: transparent !important;
}
[data-windows-titlebar] .mP3x-q_centerCol,
.mP3x-q_centerCol, [class*="_centerCol"],
.mP3x-q_sidebarCol, [class*="_sidebarCol"] {
  position: relative !important;
  border-radius: 0 !important;
  corner-shape: initial !important;
  border: none !important;
}
.an3WzG_root,
.an3WzG_viewArea, [class*="_viewArea"] {
  position: relative !important;
  border-radius: 0 !important;
  border: none !important;
}

/* Remove harsh divider above composer; composer overlaps chat gracefully */
.an3WzG_composerSeat, [class*="composerSeat"] {
  background: transparent !important;
  border-top: none !important;
  margin-top: -12px;
  padding-top: 4px;
  position: relative;
  z-index: 5;
}
.an3WzG_header, [class*="_header"].an3WzG_header {
  border-bottom-color: rgba(var(--ds-prism-core), 0.10) !important;
  background: transparent !important;
}
html[data-theme-light="1"] .an3WzG_header {
  background: transparent !important;
}

/* Sidebar chrome frosted glass + readable muted-text shadows */
[data-slot="sidebar"],
.wtg9ga_root,
.mP3x-q_sidebarCol,
.mP3x-q_centerCol,
[class*="_centerCol"],
.an3WzG_root,
.an3WzG_header,
[data-composer-dock="true"],
.GRgSLq_dock {
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.86), 0 0 8px rgba(0, 0, 0, 0.50);
}
html[data-theme-light="1"] [data-slot="sidebar"],
html[data-theme-light="1"] .wtg9ga_root,
html[data-theme-light="1"] .mP3x-q_sidebarCol,
html[data-theme-light="1"] .mP3x-q_centerCol,
html[data-theme-light="1"] [class*="_centerCol"],
html[data-theme-light="1"] .an3WzG_root,
html[data-theme-light="1"] .an3WzG_header,
html[data-theme-light="1"] [data-composer-dock="true"],
html[data-theme-light="1"] .GRgSLq_dock {
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.94), 0 0 8px rgba(255, 255, 255, 0.78) !important;
}
pre, pre code, pre code *, [data-ds-composer], [data-ds-composer] * {
  text-shadow: none;
}
.an3WzG_header svg,
[data-composer-dock="true"] svg,
.an3WzG_viewArea [class*="Row"] svg,
[class*="CodeBlock"] [class*="banner"] svg {
  filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.65));
}
html[data-theme-light="1"] .an3WzG_header svg,
html[data-theme-light="1"] [data-composer-dock="true"] svg,
html[data-theme-light="1"] .an3WzG_viewArea [class*="Row"] svg,
html[data-theme-light="1"] [class*="CodeBlock"] [class*="banner"] svg {
  filter: drop-shadow(0 1px 1.5px rgba(255, 255, 255, 0.85));
}
[class*="_newSessionRow"],
[class*="_newSessionContent"],
[class*="_newSessionLabelMask"],
[class*="_newSessionLabel"] {
  background: transparent !important;
  background-image: none !important;
  border: none !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
.wtg9ga_root:not(.wtg9ga_collapsed) button.wtg9ga_newSession,
[class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"] {
  background:
    radial-gradient(120% 130% at 14% 0%, rgba(var(--ds-prism-core), 0.18), transparent 58%),
    radial-gradient(110% 130% at 88% 100%, rgba(var(--ds-prism-wash), 0.14), transparent 60%),
    linear-gradient(165deg, rgba(var(--ds-accent-rgb), 0.14), rgba(10, 10, 13, 0.72)) !important;
  border: 1px solid rgba(var(--ds-prism-core), 0.28) !important;
  border-radius: 12px !important;
  color: #f4f4f6 !important;
  box-shadow:
    inset 0 1px 0 rgba(var(--ds-prism-core), 0.26),
    0 6px 18px rgba(0, 0, 0, 0.36),
    0 0 18px rgba(var(--ds-accent-rgb), 0.10) !important;
  -webkit-backdrop-filter: blur(16px) saturate(1.25) !important;
  backdrop-filter: blur(16px) saturate(1.25) !important;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background 0.16s ease !important;
}
.wtg9ga_root:not(.wtg9ga_collapsed) button.wtg9ga_newSession:hover,
[class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"]:hover {
  background:
    radial-gradient(120% 130% at 14% 0%, rgba(var(--ds-prism-core), 0.28), transparent 60%),
    radial-gradient(110% 130% at 88% 100%, rgba(var(--ds-prism-wash), 0.20), transparent 62%),
    linear-gradient(165deg, rgba(var(--ds-accent-rgb), 0.24), rgba(14, 14, 18, 0.78)) !important;
  border-color: rgba(var(--ds-prism-core), 0.52) !important;
  box-shadow:
    inset 0 1px 0 rgba(var(--ds-prism-core), 0.40),
    0 8px 22px rgba(0, 0, 0, 0.42),
    0 0 24px rgba(var(--ds-accent-rgb), 0.22) !important;
}
.wtg9ga_root:not(.wtg9ga_collapsed) button.wtg9ga_newSession *,
[class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"] * {
  color: inherit !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}
.wtg9ga_root:not(.wtg9ga_collapsed) button.wtg9ga_newSession svg,
[class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"] svg {
  color: rgb(var(--ds-prism-core)) !important;
}
html[data-theme-light="1"] .wtg9ga_root:not(.wtg9ga_collapsed) button.wtg9ga_newSession,
html[data-theme-light="1"] [class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"] {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.92), rgba(var(--ds-prism-core), 0.16)) !important;
  border: 1px solid rgba(var(--ds-accent-rgb), 0.28) !important;
  color: #0f172a !important;
  box-shadow: 0 4px 14px rgba(var(--ds-accent-rgb), 0.14) !important;
  text-shadow: none !important;
}
html[data-theme-light="1"] .wtg9ga_root:not(.wtg9ga_collapsed) button.wtg9ga_newSession:hover,
html[data-theme-light="1"] [class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"]:hover {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgba(var(--ds-prism-core), 0.26)) !important;
  border-color: rgba(var(--ds-accent-rgb), 0.50) !important;
  box-shadow: 0 6px 18px rgba(var(--ds-accent-rgb), 0.20) !important;
}
html[data-theme-light="1"] .wtg9ga_root:not(.wtg9ga_collapsed) button.wtg9ga_newSession svg,
html[data-theme-light="1"] [class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"] svg {
  color: var(--ds-accent-hex) !important;
}
[data-slot="sidebar"] > *, .wtg9ga_root > *, .mP3x-q_sidebarCol, [class*="_sidebarCol"] { background-color: transparent !important; }
[data-slot="sidebar"] svg, .wtg9ga_root svg { filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, .55)); }
html[data-theme-light="1"] [data-slot="sidebar"] svg, html[data-theme-light="1"] .wtg9ga_root svg { filter: none !important; }
[data-slot="sidebar"] button, [data-slot="sidebar"] a { border-radius: 10px; }
[data-slot="sidebar.workspaces"] > * { border-radius: 12px; }

/* Code blocks: frosted glass + blur over background */
pre:has(> code),
[class*="codeBlock"],
[class*="CodeBlock"],
.md-code-block {
  background: rgba(10, 10, 13, var(--ds-code-veil)) !important;
  -webkit-backdrop-filter: blur(var(--ds-code-blur)) saturate(1.25) !important;
  backdrop-filter: blur(var(--ds-code-blur)) saturate(1.25) !important;
  border: 1px solid rgba(var(--ds-prism-core), 0.16) !important;
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.24) !important;
}
html[data-theme-light="1"] pre:has(> code),
html[data-theme-light="1"] [class*="codeBlock"],
html[data-theme-light="1"] [class*="CodeBlock"],
html[data-theme-light="1"] .md-code-block {
  background: rgba(255, 255, 255, calc(0.45 + var(--ds-code-veil) * 0.42)) !important;
  border-color: rgba(var(--ds-accent-rgb), 0.18) !important;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08) !important;
  color: #1e293b !important;
}

/* Composer Card: Obsidian Prism frosted glass + cursor spotlight */
[data-ds-composer] {
  position: relative !important;
  z-index: 2 !important;
  border-radius: 26px !important;
  corner-shape: round !important;
  padding: 4px 7px 0 7px !important;
  background:
    radial-gradient(260px circle at var(--mx, -320px) var(--my, -320px), rgba(var(--ds-prism-core), 0.24), rgba(var(--ds-prism-wash), 0.09) 46%, transparent 74%),
    radial-gradient(95% 150% at 14% 0%, rgba(var(--ds-prism-core), 0.13), transparent 54%),
    radial-gradient(85% 130% at 88% 100%, rgba(var(--ds-prism-wash), 0.12), transparent 56%),
    linear-gradient(165deg, rgba(12, 12, 15, var(--ds-composer-veil)), rgba(7, 7, 9, calc(var(--ds-composer-veil) + 0.09))) !important;
  -webkit-backdrop-filter: blur(var(--ds-composer-blur)) saturate(1.4) brightness(0.90) !important;
  backdrop-filter: blur(var(--ds-composer-blur)) saturate(1.4) brightness(0.90) !important;
  box-shadow:
    inset 0 1px 0 rgba(var(--ds-prism-core), 0.24),
    inset 0 -1px 0 rgba(var(--ds-prism-wash), 0.12),
    inset 0 0 28px rgba(0, 0, 0, 0.30),
    0 18px 46px rgba(0, 0, 0, 0.50),
    0 0 26px rgba(var(--ds-accent-rgb), 0.12) !important;
  transition: box-shadow 0.28s ease;
}
html[data-theme-light="1"] [data-ds-composer] {
  background:
    radial-gradient(260px circle at var(--mx, -320px) var(--my, -320px), rgba(var(--ds-prism-core), 0.24), rgba(var(--ds-prism-wash), 0.11) 46%, transparent 74%),
    radial-gradient(95% 150% at 14% 0%, rgba(var(--ds-prism-core), 0.16), transparent 54%),
    radial-gradient(85% 130% at 88% 100%, rgba(var(--ds-prism-wash), 0.12), transparent 56%),
    linear-gradient(165deg, rgba(255, 255, 255, calc(0.48 + var(--ds-composer-veil) * 0.40)), rgba(244, 248, 255, calc(0.42 + var(--ds-composer-veil) * 0.42))) !important;
  -webkit-backdrop-filter: blur(var(--ds-composer-blur)) saturate(1.5) brightness(1.02) !important;
  backdrop-filter: blur(var(--ds-composer-blur)) saturate(1.5) brightness(1.02) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.94),
    inset 0 -1px 0 rgba(var(--ds-accent-rgb), 0.12),
    0 14px 40px rgba(15, 23, 42, 0.14),
    0 0 24px rgba(var(--ds-accent-rgb), 0.12) !important;
  color: #0f172a !important;
}
[data-ds-composer] > * { background-color: transparent !important; }
[data-ds-composer] [contenteditable="true"] {
  caret-color: transparent !important;
  padding: 6px 14px 2px 14px !important;
}
[data-ds-composer][data-ds-typing] [contenteditable="true"] {
  text-shadow: 0 0 5px rgba(var(--ds-accent-soft-rgb), .42), 0 0 10px rgba(var(--ds-accent-rgb), .22);
}
[data-ds-composer] [class*="placeholder"] {
  margin-left: 0 !important;
  inset: 6px 14px auto 14px !important;
}
[data-ds-composer] [class*="_add"] {
  background: rgba(var(--ds-accent-rgb), 0.10) !important;
  border: 1px solid rgba(var(--ds-prism-core), 0.30) !important;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
[data-ds-composer] [class*="_add"]:hover {
  background: rgba(var(--ds-accent-rgb), 0.26) !important;
  border-color: rgba(var(--ds-prism-core), 0.58) !important;
}
html[data-theme-light="1"] [data-ds-composer] [class*="_add"] {
  background: rgba(var(--ds-accent-rgb), 0.10) !important;
  color: #1e293b !important;
  border-color: rgba(var(--ds-accent-rgb), 0.28) !important;
}

/* Status Dock below composer (light & dark contrast) */
[data-composer-dock="true"], .GRgSLq_dock {
  margin-top: 4px;
  padding: 4px 12px !important;
  border-radius: 999px;
  background: rgba(8, 8, 10, calc(0.28 + var(--ds-chat-veil) * 0.45));
  border: 1px solid rgba(var(--ds-prism-core), 0.12);
  -webkit-backdrop-filter: blur(12px) saturate(1.3);
  backdrop-filter: blur(12px) saturate(1.3);
  width: fit-content;
  margin-left: auto;
  margin-right: auto;
}
html[data-theme-light="1"] [data-composer-dock="true"],
html[data-theme-light="1"] .GRgSLq_dock {
  background:
    linear-gradient(135deg, rgba(var(--ds-prism-core), 0.18), rgba(var(--ds-prism-wash), 0.12)),
    rgba(255, 255, 255, 0.74) !important;
  border: 1px solid rgba(15, 23, 42, 0.11) !important;
  color: #334155 !important;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
}
html[data-theme-light="1"] [data-composer-dock="true"] button,
html[data-theme-light="1"] .A6Bq1a_trigger {
  color: #1e293b !important;
}
html[data-theme-light="1"] .A6Bq1a_trigger[aria-expanded="true"],
html[data-theme-light="1"] [data-composer-dock="true"] button[aria-expanded="true"],
html[data-theme-light="1"] .A6Bq1a_trigger:hover {
  background: rgba(var(--ds-accent-rgb), 0.16) !important;
  color: #0f172a !important;
}

/* Interactive Mascot Stage on Composer Rim: flush resting (-3px), flush peek (+5px) */
#ds-prism-host {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 100%;
  height: 112px;
  margin-bottom: -2px;
  z-index: 6;
  pointer-events: none;
  transition: transform 0.24s var(--ds-ease-in-out);
}
[data-ds-composer][data-prism-state="question"] #ds-prism-host,
[data-ds-composer][data-prism-state="error"] #ds-prism-host {
  transform: translateY(5px);
}
.ag-v2-mascot-actor {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 96px;
  height: 84px;
  pointer-events: auto;
  cursor: grab;
  user-select: none;
  touch-action: none;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.55));
}
.ag-v2-mascot-actor:active { cursor: grabbing; }
.ag-v2-mascot-canvas {
  display: block;
  width: 96px;
  height: 84px;
  image-rendering: pixelated;
}
.ag-v2-mini-crab {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 32px;
  height: 28px;
  pointer-events: none;
  image-rendering: pixelated;
}
.ag-v2-prop {
  position: absolute;
  pointer-events: none;
  image-rendering: pixelated;
}

/* Black-based Popups, Context Vial, Question Card & Modals with theme-colored prism glow */
[role="menu"],
[role="dialog"]:not(#ds-panel),
.A6Bq1a_panel,
.wnLwla_card,
[class*="_menu"][role="menu"] {
  background:
    radial-gradient(125% 115% at 14% 0%, rgba(var(--ds-prism-core), 0.22), transparent 56%),
    radial-gradient(110% 120% at 92% 100%, rgba(var(--ds-prism-wash), 0.16), transparent 60%),
    linear-gradient(165deg, rgba(10, 10, 12, var(--ds-menu-veil)), rgba(5, 5, 7, calc(var(--ds-menu-veil) + 0.10))) !important;
  -webkit-backdrop-filter: blur(var(--ds-menu-blur)) saturate(1.45) brightness(0.90) !important;
  backdrop-filter: blur(var(--ds-menu-blur)) saturate(1.45) brightness(0.90) !important;
  border: 1px solid rgba(var(--ds-prism-core), 0.28) !important;
  box-shadow:
    inset 0 1px 0 rgba(var(--ds-prism-core), 0.26),
    inset 0 0 24px rgba(var(--ds-accent-rgb), 0.10),
    0 24px 60px rgba(0, 0, 0, 0.72),
    0 0 32px rgba(var(--ds-accent-rgb), 0.20) !important;
}
html[data-theme-light="1"] [role="menu"],
html[data-theme-light="1"] [role="dialog"]:not(#ds-panel),
html[data-theme-light="1"] .A6Bq1a_panel,
html[data-theme-light="1"] .wnLwla_card {
  background:
    radial-gradient(120% 110% at 14% 0%, rgba(var(--ds-prism-core), 0.24), transparent 58%),
    radial-gradient(100% 120% at 90% 100%, rgba(var(--ds-prism-wash), 0.16), transparent 62%),
    linear-gradient(165deg, rgba(255, 255, 255, calc(0.66 + var(--ds-menu-veil) * 0.28)), rgba(246, 249, 255, calc(0.60 + var(--ds-menu-veil) * 0.30))) !important;
  border-color: rgba(var(--ds-accent-rgb), 0.26) !important;
  color: #0f172a !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.96),
    inset 0 0 24px rgba(var(--ds-prism-core), 0.08),
    0 20px 54px rgba(15, 23, 42, 0.18),
    0 0 26px rgba(var(--ds-accent-rgb), 0.14) !important;
}
[role="menu"] [role="menuitem"]:hover,
[role="menu"] button:hover {
  background: linear-gradient(90deg, rgba(var(--ds-accent-rgb), 0.24), rgba(var(--ds-prism-wash), 0.10)) !important;
}

/* Physical Context Vial layout + mini-trigger glow */
.ds-vial-trigger svg .A6Bq1a_fill,
.ds-vial-trigger svg circle:nth-of-type(2) {
  stroke: rgb(var(--ds-prism-core)) !important;
  filter: drop-shadow(0 0 3px rgba(var(--ds-prism-core), 0.55));
  transition: stroke-dasharray 0.45s var(--ds-ease-in-out), stroke 0.25s ease;
}
.ds-vial-trigger[data-ds-crit="1"] svg .A6Bq1a_fill,
.ds-vial-trigger[data-ds-crit="1"] svg circle:nth-of-type(2) {
  stroke: #f59e0b !important;
  filter: drop-shadow(0 0 5px rgba(245, 158, 11, 0.72));
}
.ds-vial-trigger[data-ds-crit="1"] {
  color: #fbbf24 !important;
}
.ds-vial-panel {
  width: min(376px, calc(100vw - 24px)) !important;
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) 98px;
  column-gap: 12px;
  align-items: start;
}
.ds-vial-panel > :not(.ds-vial-rail) {
  grid-column: 1;
  min-width: 0;
}
.ds-vial-panel > .ds-vial-rail {
  grid-column: 2;
  grid-row: 1 / span 10;
  align-self: stretch;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  padding: 2px 0;
  background: rgba(6, 8, 14, 0.36);
  border: 1px solid rgba(var(--ds-prism-core), 0.18);
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.38);
  cursor: grab;
  user-select: none;
}
.ds-vial-rail:active { cursor: grabbing; }
html[data-theme-light="1"] .ds-vial-rail {
  background: rgba(235, 242, 252, 0.56);
  border-color: rgba(var(--ds-accent-rgb), 0.22);
  box-shadow: inset 0 2px 8px rgba(15, 23, 42, 0.08);
}
.ds-vial-canvas {
  display: block;
  width: 96px;
  height: 210px;
}
.ds-vial-footer {
  order: 99;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(var(--ds-prism-core), 0.16);
  font-size: 11px;
}
.ds-vial-footer-label { opacity: 0.76; }
.ds-vial-pct-badge {
  font-family: ui-monospace, monospace;
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(var(--ds-accent-rgb), 0.18);
  border: 1px solid rgba(var(--ds-prism-core), 0.28);
  color: inherit;
}
.ds-vial-compact-btn {
  border: 1px solid rgba(var(--ds-prism-core), 0.30);
  border-radius: 7px;
  padding: 2px 8px;
  font-family: ui-monospace, monospace;
  font-size: 10.5px;
  background: rgba(var(--ds-accent-rgb), 0.16);
  color: inherit;
  cursor: pointer;
}
.ds-vial-compact-btn:hover { background: rgba(var(--ds-accent-rgb), 0.34); }
`;

function dsApplyVars() {
  const root = document.documentElement;
  const pal = dsGetPrismPalette();
  root.setAttribute("data-skin-version", "v2");
  root.setAttribute("data-theme-light", pal.isLight ? "1" : "0");
  root.style.setProperty("--ds-composer-blur", dsStore.composerBlur + "px");
  root.style.setProperty("--ds-composer-veil", (dsStore.composerVeil / 100).toFixed(2));
  root.style.setProperty("--ds-chat-blur", dsStore.chatBlur + "px");
  root.style.setProperty("--ds-chat-veil", (dsStore.chatVeil / 100).toFixed(2));
  root.style.setProperty("--ds-chat-backdrop", dsStore.chatBlur > 0 ? `blur(${dsStore.chatBlur}px)` : "none");
  root.style.setProperty("--ds-code-blur", dsStore.codeBlur + "px");
  root.style.setProperty("--ds-code-veil", (dsStore.codeVeil / 100).toFixed(2));
  root.style.setProperty("--ds-sidebar-blur", dsStore.chatBlur + "px");
  root.style.setProperty("--ds-sidebar-veil", (dsStore.chatVeil / 100).toFixed(2));
  root.style.setProperty("--ds-sidebar-backdrop", dsStore.chatBlur > 0 ? `blur(${dsStore.chatBlur}px)` : "none");
  root.style.setProperty("--ds-menu-blur", dsStore.menuBlur + "px");
  root.style.setProperty("--ds-menu-veil", (dsStore.menuVeil / 100).toFixed(2));
  root.style.setProperty("--ds-blur", dsStore.chatBlur + "px");
  root.style.setProperty("--ds-rim-intensity", String(dsStore.rimIntensity));
  root.style.setProperty("--ds-accent-rgb", pal.accent.join(", "));
  root.style.setProperty("--ds-accent-soft-rgb", pal.soft.join(", "));
  root.style.setProperty("--ds-accent-hex", `rgb(${pal.accent.join(",")})`);
  root.style.setProperty("--ds-prism-core", pal.core.join(", "));
  root.style.setProperty("--ds-prism-wash", pal.wash.join(", "));
}

function dsThumb(theme, w = 176, h = 100) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  try {
    if (theme && theme.ripple && typeof dsDrawRippleThumb === "function") {
      dsDrawRippleThumb(canvas, theme);
      return canvas;
    }
    const mini = Renderer(canvas, { cw: 6, ch: 8, ss: 2, dpr: 1 });
    mini.resize(w, h);
    mini.frame(theme, 0.75, 0.016, null);
  } catch (err) {
    console.warn("[DSH-Theme] dsThumb failed:", err);
  }
  return canvas;
}

function dsMountBackground({ onVarsChanged } = {}) {
  const style = document.createElement("style");
  style.id = "ds-style";
  style.textContent = DS_V2_CSS;
  document.head.appendChild(style);

  const canvas = document.createElement("canvas");
  canvas.id = "ds-bg";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);

  const rippleHost = dsCreateRippleController(canvas);

  const winLayer = document.createElement("div");
  winLayer.id = "ds-window-layer";
  winLayer.setAttribute("aria-hidden", "true");
  document.body.insertBefore(winLayer, canvas.nextSibling ? canvas.nextSibling.nextSibling : null);

  const opt = { cw: 14, ch: 20, ss: 3, dpr: Math.min(1.5, devicePixelRatio || 1) };
  const engine = Renderer(canvas, opt);
  const syncLayerVis = () => {
    const isRip = Boolean(dsStore.on && dsStore.theme && dsStore.theme.ripple);
    canvas.style.display = dsStore.on && !isRip ? "" : "none";
    rippleHost.setVisible(isRip, dsStore.theme);
    winLayer.style.display = dsStore.on ? "" : "none";
  };
  const fit = () => {
    engine.resize(innerWidth, innerHeight);
    rippleHost.resize(innerWidth, innerHeight);
  };
  fit();
  syncLayerVis();

  let raw = null;
  let mouse = null;
  let last = performance.now();
  const t0 = performance.now();
  let lastWave = 0;
  let raf = 0;

  const onMove = (e) => {
    raw = { x: e.clientX, y: e.clientY };
    if (dsStore.on && dsStore.theme && dsStore.theme.ripple) {
      rippleHost.onMove(e.clientX, e.clientY);
    } else {
      engine.mark(e.clientX, e.clientY);
    }
  };
  const onOut = (e) => {
    if (!e.relatedTarget) {
      raw = null;
      rippleHost.onLeave();
    }
  };
  const onDown = (e) => {
    if (!dsStore.on) return;
    if (e.target && e.target.closest && e.target.closest("#ds-panel, [role='menu'], [role='dialog'], [data-ds-composer], button")) return;
    if (dsStore.theme && dsStore.theme.ripple) {
      rippleHost.onDown(e.clientX, e.clientY);
      return;
    }
    const t = (performance.now() - t0) / 1000;
    if (dsStore.theme.click) dsStore.theme.click(e.clientX, e.clientY, t, engine);
    engine.mark(e.clientX, e.clientY);
  };
  const onResize = () => fit();

  let lastNonBgCheck = 0;
  const kickLoop = () => {
    if (raf || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const onVis = () => {
    if (document.hidden) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      return;
    }
    syncLayerVis();
    kickLoop();
  };

  addEventListener("resize", onResize);
  addEventListener("mousemove", onMove, { passive: true });
  addEventListener("mouseout", onOut);
  addEventListener("pointerdown", onDown, true);
  document.addEventListener("visibilitychange", onVis);

  const loop = (ms) => {
    if (document.hidden) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(loop);
    if (!dsStore.on) {
      last = ms;
      if (ms - lastNonBgCheck < 350) return;
      lastNonBgCheck = ms;
      const ripEl = document.getElementById("ds-ripple-host");
      if (!winLayer.isConnected || winLayer.previousElementSibling !== (ripEl || canvas)) {
        (ripEl || canvas).insertAdjacentElement("afterend", winLayer);
      }
      return;
    }
    if (!canvas.isConnected) document.body.insertBefore(canvas, document.body.firstChild);
    const ripEl = document.getElementById("ds-ripple-host");
    if (!winLayer.isConnected || winLayer.previousElementSibling !== (ripEl || canvas)) {
      (ripEl || canvas).insertAdjacentElement("afterend", winLayer);
    }
    if (engine.W !== innerWidth || engine.H !== innerHeight) fit();
    const isRip = Boolean(dsStore.theme && dsStore.theme.ripple);
    if (!last) last = ms;
    if (ms - last < (isRip ? 16 : 26)) return;
    const dt = Math.min(0.05, Math.max(0.001, (ms - last) / 1000));
    last = ms;
    if (isRip) {
      rippleHost.draw(ms, dt, dsStore.theme);
      return;
    }
    const t = (ms - t0) / 1000;
    if (raw) {
      if (!mouse) mouse = { x: raw.x, y: raw.y, vx: 0, vy: 0, speed: 0 };
      const nx = mouse.x + (raw.x - mouse.x) * Math.min(1, dt * 14);
      const ny = mouse.y + (raw.y - mouse.y) * Math.min(1, dt * 14);
      const vx = (nx - mouse.x) / (dt || 0.016);
      const vy = (ny - mouse.y) / (dt || 0.016);
      mouse = { x: nx, y: ny, vx, vy, speed: mouse.speed + (Math.hypot(vx, vy) - mouse.speed) * Math.min(1, dt * 8) };
    } else mouse = null;
    if (mouse && dsStore.theme.wake && mouse.speed > 160 && ms - lastWave > 220) {
      lastWave = ms;
      engine.add(ripple(mouse.x, mouse.y, t, { speed: 140, life: 1.1, force: 160, alpha: 0.45 }));
    }
    engine.frame(dsStore.theme, t, dt, mouse);
  };
  if (!document.hidden) raf = requestAnimationFrame(loop);

  return {
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      removeEventListener("resize", onResize);
      removeEventListener("mousemove", onMove);
      removeEventListener("mouseout", onOut);
      removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("visibilitychange", onVis);
      rippleHost.stop();
      winLayer.remove();
      style.remove();
      canvas.remove();
    },
    setTheme(id, cx, cy) {
      const next = id === DS_OFF ? null : THEMES.find((t) => t.id === id);
      if (id !== DS_OFF && !next) return;
      const wasOn = dsStore.on;
      dsStore.on = id !== DS_OFF;
      if (next) dsStore.theme = next;
      syncLayerVis();
      if (dsStore.on && dsStore.theme && dsStore.theme.ripple) {
        rippleHost.burst(cx, cy);
      } else if (wasOn && dsStore.on && typeof cx === "number" && typeof cy === "number" && typeof engine.transicao === "function") {
        engine.transicao(cx, cy, (performance.now() - t0) / 1000, 1.1);
      } else {
        engine.reset();
      }
      fit();
      dsApplyVars();
      dsSave();
      if (typeof onVarsChanged === "function") onVarsChanged();
    },
    refresh() {
      dsApplyVars();
      dsSave();
      if (typeof onVarsChanged === "function") onVarsChanged();
    },
  };
}
