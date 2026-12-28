// DeepSea v2.0 Master Skin: Store, Obsidian Prism Palettes & EN/RU Localization.

const DS_V2_KEY = "deepsea-v2-config";
const DS_THEME_KEY = "deepsea-theme";
const DS_PETS_KEY = "deepsea-pets";
const DS_OFF = "none";

const DS_V2_DEFAULTS = {
  composerBlur: 42,
  composerVeil: 74,
  chatBlur: 20,
  chatVeil: 28,
  codeBlur: 22,
  codeVeil: 42,
  menuBlur: 32,
  menuVeil: 78,
  pets: true,
  mascotPreset: "busy-auto",
  busyDefaultApplied: true,
  mascotWinter: false,
  adaptive: true,
  accentTone: "follow",
  rimIntensity: 1,
  langOverride: "",
};

const DS_ACCENT_TONES = {
  cobalt: { accent: [49, 134, 255], core: [124, 226, 255], wash: [27, 73, 178],  soft: [190, 227, 255], lightAccent: [37, 99, 235],  lightCore: [2, 132, 199],  toneKey: "cobalt" },
  iris:   { accent: [139, 92, 246], core: [221, 214, 254], wash: [109, 40, 217], soft: [233, 224, 255], lightAccent: [124, 58, 237], lightCore: [147, 51, 234], toneKey: "iris" },
  amber:  { accent: [245, 158, 11], core: [253, 230, 138], wash: [217, 119, 6],  soft: [254, 243, 199], lightAccent: [217, 119, 6],  lightCore: [180, 83, 9],   toneKey: "amber" },
  mono:   { accent: [148, 163, 184],core: [226, 232, 240], wash: [100, 116, 139],soft: [241, 245, 249], lightAccent: [71, 85, 105],  lightCore: [51, 65, 85],   toneKey: "mono" },
};

const DS_THEME_PRISM = {
  galaxia:          { core: [159, 212, 255], wash: [155, 114, 224], toneKey: "default" },
  claude:           { core: [245, 184, 146], wash: [217, 119, 87],  toneKey: "warm" },
  clouds:           { core: [56, 148, 240],  wash: [14, 116, 210],  toneKey: "cobalt" },
  lagoon:           { core: [120, 232, 224], wash: [56, 168, 214],  toneKey: "cobalt" },
  koi:              { core: [142, 234, 198], wash: [242, 134, 98],  toneKey: "cobalt" },
  jelly:            { core: [188, 164, 255], wash: [96, 196, 255],  toneKey: "iris" },
  boats:            { core: [176, 218, 255], wash: [126, 162, 236], toneKey: "cobalt" },
  fireflies:        { core: [210, 244, 128], wash: [114, 206, 152], toneKey: "amber" },
  moonlit:          { core: [198, 214, 255], wash: [130, 146, 235], toneKey: "iris" },
  lareira:          { core: [255, 206, 136], wash: [236, 118, 54],  toneKey: "amber" },
  chuva:            { core: [198, 210, 255], wash: [164, 132, 226], toneKey: "iris" },
  sakura:           { core: [224, 72, 142],  wash: [147, 82, 214],  toneKey: "iris" },
  aurora:           { core: [116, 244, 218], wash: [96, 176, 255],  toneKey: "cobalt" },
  codigo:           { core: [126, 246, 164], wash: [64, 204, 196],  toneKey: "cobalt" },
  arcade:           { core: [168, 192, 255], wash: [224, 116, 245], toneKey: "iris" },
  "prism-obsidian": { core: [126, 178, 255], wash: [155, 114, 203], toneKey: "default" },
  "prism-warm":     { core: [246, 189, 96],  wash: [217, 119, 87],  toneKey: "warm" },
  "prism-crystal":  { core: [37, 99, 235],   wash: [56, 189, 248],  toneKey: "cobalt" },
  "prism-alabaster":{ core: [180, 83, 9],    wash: [217, 119, 6],   toneKey: "amber" },
  "obsidian-caustics": { core: [124, 204, 255], wash: [155, 114, 203], toneKey: "cobalt" },
  "liquid-mica":       { core: [168, 203, 255], wash: [78, 111, 255],  toneKey: "cobalt" },
  "daylight-blinds":   { core: [180, 125, 58],  wash: [204, 162, 108], toneKey: "amber" },
  "obsidian-facets":   { core: [164, 208, 255], wash: [155, 114, 203], toneKey: "cobalt" },
  "monolith-meridian": { core: [148, 210, 255], wash: [217, 101, 112], toneKey: "cobalt" },
  "prism-monochrome":  { core: [226, 232, 240], wash: [100, 116, 139], toneKey: "mono" },
  "matrix-mono":       { core: [226, 232, 240], wash: [100, 116, 139], toneKey: "mono" },
  "matrix-obsidian":   { core: [138, 180, 248], wash: [155, 114, 203], toneKey: "default" },
  "matrix-cobalt":     { core: [124, 226, 255], wash: [27, 73, 178],   toneKey: "cobalt" },
  "matrix-iris":       { core: [221, 214, 254], wash: [109, 40, 217],  toneKey: "iris" },
  "matrix-amber":      { core: [253, 230, 138], wash: [217, 119, 6],   toneKey: "amber" },
  "matrix-warm":       { core: [246, 189, 140], wash: [217, 119, 87],  toneKey: "warm" },
  "matrix-neon":       { core: [102, 236, 255], wash: [201, 87, 184],  toneKey: "cobalt" },
  "matrix-crystal":    { core: [37, 99, 235],   wash: [56, 189, 248],  toneKey: "cobalt" },
  "matrix-alabaster":  { core: [194, 89, 52],   wash: [217, 119, 6],   toneKey: "warm" },
};

const DS_I18N = {
  ru: {
    panelTitle: "Obsidian Claudinho · Обои и слои",
    dragTip: "Перетащите окно",
    resetBtn: "Сброс",
    verTag: "v1.4.0",
    grpComposer: "Окно ввода текста (композер)",
    grpChat: "Окно и боковая панель",
    grpCode: "Блоки кода",
    grpMenu: "Всплывающие меню и окна",
    lblBlur: "Блюр",
    lblVeil: "Затенение",
    chkPets: "Питомцы на рамке",
    chkWinter: "Зимняя шапка",
    lblMascotPreset: "Отряд питомцев",
    mascotBusy: "Busy Studio (по модели и субагентам)",
    mascotQuad: "Квадро (Краб, Кот, Дракон, Кит)",
    mascotQuadMinis: "Квадро + Мини-крабы",
    mascotCrab: "Дуэт (Краб + Кот)",
    mascotMinis: "Дуэт + Мини-крабы",
    mascotWhale: "Кит DeepSeek",
    chkAdaptive: "Адаптивный цвет композера и рамки",
    lblAccentTone: "Акцентный тон",
    toneFollow: "По теме",
    toneCobalt: "Кобальт",
    toneIris: "Ирис",
    toneAmber: "Янтарь",
    toneMono: "Монохром",
    noWallpaper: "Без обоев",
    menuWallpapers: "Обои",
    profileLauncher: "Профиль",
    appearanceCardTitle: "Obsidian Claudinho · Обои и оформление",
    appearanceOpenBtn: "Открыть «Обои»",
    setAdaptiveTitle: "Адаптивный цвет под обои",
    setAdaptiveSub: "Композер, питомцы, меню и рамка подстраиваются под палитру темы",
    setPetsTitle: "Питомцы на рамке (Obsidian Prism)",
    setPetsSub: "Реагируют на отправку, печать, вопрос по проекту и ошибки",
    setRimTitle: "Реактивность рамки на курсор",
    rimSoft: "Мягкая (0.7×)",
    rimStd: "Стандартная (1.0×)",
    rimBright: "Яркая (1.35×)",
    toneLight: "Светлая · Adaptive",
    toneDark: "Тёмная · Adaptive",
    toneFixed: "Фиксированная палитра",
    vialWellTip: "Потяните или кликните по колбе",
    vialFooterLabel: "Колба контекста",
    compactToast: "Команда /compact подставлена в композер",
  },
  en: {
    panelTitle: "Obsidian Claudinho · Wallpapers & Layers",
    dragTip: "Drag window",
    resetBtn: "Reset",
    verTag: "v1.4.0",
    grpComposer: "Message Composer",
    grpChat: "Window & Sidebar",
    grpCode: "Code Blocks",
    grpMenu: "Popups & Modals",
    lblBlur: "Blur",
    lblVeil: "Dimming",
    chkPets: "Pets on Composer Rim",
    chkWinter: "Winter Hat & Scarf",
    lblMascotPreset: "Mascot Squad",
    mascotBusy: "Busy Studio (Auto by Model & Subagents)",
    mascotQuad: "Quad (Crab, Cat, Dragon, Whale)",
    mascotQuadMinis: "Quad + Mini Crabs",
    mascotCrab: "Dual (Crab + Cat)",
    mascotMinis: "Dual + Mini Crabs",
    mascotWhale: "DeepSeek Whale",
    chkAdaptive: "Theme-Adaptive UI & Rim",
    lblAccentTone: "Accent Tone",
    toneFollow: "Follow",
    toneCobalt: "Cobalt",
    toneIris: "Iris",
    toneAmber: "Amber",
    toneMono: "Monochrome",
    noWallpaper: "No wallpaper",
    menuWallpapers: "Wallpapers",
    profileLauncher: "Profile",
    appearanceCardTitle: "Obsidian Claudinho · Wallpapers & Studio",
    appearanceOpenBtn: "Open Wallpapers",
    setAdaptiveTitle: "Adaptive Theme Colors",
    setAdaptiveSub: "Composer, mascots, popups and prism rim adapt automatically",
    setPetsTitle: "Obsidian Prism Mascots",
    setPetsSub: "React to sending, typing, project questions and errors",
    setRimTitle: "Cursor Rim Reactivity",
    rimSoft: "Soft (0.7×)",
    rimStd: "Standard (1.0×)",
    rimBright: "Bright (1.35×)",
    toneLight: "Light · Adaptive",
    toneDark: "Dark · Adaptive",
    toneFixed: "Fixed DeepSea palette",
    vialWellTip: "Drag or click liquid vial",
    vialFooterLabel: "Liquid Vial",
    compactToast: "/compact inserted into composer",
  },
};

const dsStore = {
  theme: THEMES.find((t) => t.id === "galaxia") || THEMES[0],
  on: true,
  ...DS_V2_DEFAULTS,
  questionMode: false,
  errorMode: false,
  streaming: false,
  streamTier: 3,
};

function dsResolveThemeLang(appLang) {
  const code = String(appLang || "").trim().toLowerCase().slice(0, 2);
  return code === "ru" ? "ru" : "en";
}

function dsGetAppLocale() {
  return document.documentElement.lang || navigator.language || "en";
}

function dsGetLang() {
  if (dsStore.langOverride === "ru" || dsStore.langOverride === "en") return dsStore.langOverride;
  return dsResolveThemeLang(dsGetAppLocale());
}

function dsT(key) {
  return (DS_I18N[dsGetLang()] || DS_I18N.en)[key] || DS_I18N.en[key] || key;
}

function dsGetPrismPalette() {
  const isLight = Boolean(dsStore.on && dsStore.theme && dsStore.theme.light);
  const toneOv = DS_ACCENT_TONES[dsStore.accentTone];
  if (toneOv) {
    const accent = isLight ? toneOv.lightAccent : toneOv.accent;
    const core = isLight ? toneOv.lightCore : toneOv.core;
    const wash = toneOv.wash;
    const soft = isLight
      ? [Math.max(16, Math.round(core[0] * 0.72)), Math.max(16, Math.round(core[1] * 0.72)), Math.max(24, Math.round(core[2] * 0.78))]
      : toneOv.soft;
    return { core, wash, accent, soft, toneKey: toneOv.toneKey, isLight };
  }
  if (!dsStore.adaptive || !dsStore.on || !dsStore.theme) {
    return {
      core: [164, 208, 255],
      wash: [155, 114, 203],
      accent: [77, 107, 254],
      soft: [200, 224, 255],
      toneKey: "default",
      isLight,
    };
  }
  const preset = DS_THEME_PRISM[dsStore.theme.id];
  const acc = dsStore.theme.accent || [77, 107, 254];
  const core = preset ? preset.core : acc;
  const wash = preset ? preset.wash : [148, 128, 232];
  const accent = preset
    ? [
        Math.round(core[0] * 0.55 + acc[0] * 0.45),
        Math.round(core[1] * 0.55 + acc[1] * 0.45),
        Math.round(core[2] * 0.55 + acc[2] * 0.45),
      ]
    : acc;
  const soft = isLight
    ? [
        Math.max(16, Math.round(core[0] * 0.72)),
        Math.max(16, Math.round(core[1] * 0.72)),
        Math.max(24, Math.round(core[2] * 0.78)),
      ]
    : [
        Math.min(255, Math.round(core[0] + (255 - core[0]) * 0.35)),
        Math.min(255, Math.round(core[1] + (255 - core[1]) * 0.35)),
        Math.min(255, Math.round(core[2] + (255 - core[2]) * 0.35)),
      ];
  return { core, wash, accent, soft, toneKey: preset ? preset.toneKey : "default", isLight };
}

function dsLoad() {
  try {
    const raw = localStorage.getItem(DS_V2_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      for (const k of Object.keys(DS_V2_DEFAULTS)) {
        if (parsed[k] !== undefined) dsStore[k] = parsed[k];
      }
      if (!parsed.busyDefaultApplied) {
        dsStore.mascotPreset = "busy-auto";
        dsStore.busyDefaultApplied = true;
        dsSave();
      }
      if (parsed.themeId) {
        dsStore.on = parsed.themeId !== DS_OFF;
        dsStore.theme = THEMES.find((t) => t.id === parsed.themeId) || dsStore.theme;
      }
    } else {
      const legacyTheme = localStorage.getItem(DS_THEME_KEY) || localStorage.getItem("dsh-wallpaper-theme");
      if (legacyTheme) {
        dsStore.on = legacyTheme !== DS_OFF;
        dsStore.theme = THEMES.find((t) => t.id === legacyTheme) || dsStore.theme;
      }
      if (localStorage.getItem(DS_PETS_KEY) === "off") dsStore.pets = false;
    }
  } catch (err) {
    console.warn("[DSH-Theme] dsLoad failed:", err);
  }
}

function dsSave() {
  try {
    const payload = { themeId: dsStore.on ? dsStore.theme.id : DS_OFF };
    for (const k of Object.keys(DS_V2_DEFAULTS)) payload[k] = dsStore[k];
    localStorage.setItem(DS_V2_KEY, JSON.stringify(payload));
    localStorage.setItem(DS_THEME_KEY, payload.themeId);
    localStorage.setItem(DS_PETS_KEY, dsStore.pets ? "on" : "off");
  } catch (err) {
    console.warn("[DSH-Theme] dsSave failed:", err);
  }
}
