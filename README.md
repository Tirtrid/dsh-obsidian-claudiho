# dsh-obsidian-claudiho `v1.3.0`

**Obsidian Claudinho** — адаптивная тема-плагин для **DeepSeek Harness (DSH)**, объединяющая в себе живые ASCII-обои, многослойное матовое стекло, реактивную призматическую рамку композера, пиксельных маскотов и жидкостную колбу контекста.

> [!NOTE]
> Эта тема является **сборной солянкой** на базе идей и компонентов из трёх плагинов сообщества: **Claudinho**, **Obsidian Prism** и **DeepSea (Open Sea Skin)**. Все благодарности, ссылки на исходные репозитории и лицензии указаны в разделе [Источники и плагины](#источники-и-плагины).

---

## Превью тем

| Galaxia Distante | Jardim Sakura (Светлая) |
| :---: | :---: |
| ![Galaxia Distante](assets/preview-galaxia.png) | ![Jardim Sakura](assets/preview-sakura.png) |

| Koi Pond | Daylight Blinds (Светлая) |
| :---: | :---: |
| ![Koi Pond](assets/preview-koi.png) | ![Daylight Blinds](assets/preview-daylight.png) |

| Obsidian Facets (Тон: Iris) | Monolith Meridian |
| :---: | :---: |
| ![Obsidian Facets](assets/preview-facets.png) | ![Monolith Meridian](assets/preview-meridian.png) |

| Matrix Prism + Панель настроек (`v1.2.0`) | Жидкостная колба контекста (WebGL2) |
| :---: | :---: |
| ![Obsidian Claudinho Studio](assets/preview-studio.png) | ![Physical Context Vial](assets/preview-vial.png) |

| Matrix Monochrome (Obsidian Prism) | Matrix Iris (Obsidian Prism) |
| :---: | :---: |
| ![Matrix Monochrome](assets/preview-matrix-mono.png) | ![Matrix Iris](assets/preview-matrix-iris.png) |

| Matrix Amber (Obsidian Prism) | Matrix Neon (Obsidian Prism) |
| :---: | :---: |
| ![Matrix Amber](assets/preview-matrix-amber.png) | ![Matrix Neon](assets/preview-matrix-neon.png) |

| Matrix Daylight (Светлая) | Busy Studio: Белый дракончик ChatGPT в терминале |
| :---: | :---: |
| ![Matrix Daylight](assets/preview-matrix-daylight.png) | ![Busy Studio Terminal](assets/preview-busy-command.png) |

| Busy Studio: Бумажные самолётики и листочки воркерам | Busy Studio: Оркестратор уснул, Qwen/Muse/Claude работают |
| :---: | :---: |
| ![Busy Studio Paper Planes](assets/preview-busy-plane.png) | ![Busy Studio Delegated Sleep](assets/preview-busy-delegated.png) |

---

## Возможности `v1.3.0`

- **Busy Studio — живой оркестратор и субагенты под каждую модель (`vendor/busy-studio.js`, `src/client/telemetry.js`):**
  - Механика сцен и мини-воркеров на базе **[busy-clawd](https://github.com/samyin999/busy-clawd)** (MIT), адаптированная под 6 моделей с сохранением маскотов темы:
    - **DeepSeek** → Синий Кит (`whale`)
    - **ChatGPT / OpenAI** → Белый Дракончик (`dragon`)
    - **Claude / Anthropic** → Оранжевый Краб (`clawd`)
    - **Gemini / Google** → Фиолетовый Кот (`cat`)
    - **Qwen** → Синяя Лисичка (`qwen`)
    - **Muse** → Голубой Glimmer (`muse`)
  - Главный маскот автоматически перестраивается под выбранную модель, проигрывает сцены инструментов (`command` — клавиатура и терминал, `edit`, `read`, `web`, `reply`, `compact`, `done`, `error`, `idle` с бабочкой/кофе/цветком), запускает мини-воркеров **в облике моделей вызываемых субагентов**, пересылает им **листочки / бумажные самолётики (`plane`)** и может улечься спать с `z Z` на время их работы (при `>5` воркеров включается **Swarm-табло**).
  - Классические режимы `Quad / Dual / Whale` по-прежнему доступны в выпадающем списке **«Отряд питомцев»**.

- **34 живых обоев (15 сцен Claudinho + 5 палитр Obsidian Prism + 5 оптических миров + 9 интерактивных WebGL2-матриц Obsidian Prism `Matrix *`):**
  - **Новое в `v1.2.0` — живые обои из вкладки «New Conversation» Obsidian Prism (`vendor/ripple-core.js`):** плотное поле ASCII-символов с реакцией на курсор, волнами по клику и нижним дот-матрикс сиянием во всех цветах (`Matrix Monochrome`, `Matrix Prism`, `Matrix Cobalt`, `Matrix Iris`, `Matrix Amber`, `Matrix Coral`, `Matrix Neon`, `Matrix Daylight`, `Matrix Alabaster` + динамическая перекраска через **Accent Tone**).
  - Классические и оптические сцены: `galaxia`, `claude`, `clouds`, `lagoon`, `koi`, `jelly`, `boats`, `fireflies`, `moonlit`, `lareira`, `chuva`, `sakura`, `aurora`, `codigo`, `arcade`, `prism-obsidian`, `prism-warm`, `prism-crystal`, `prism-alabaster`, `prism-monochrome`, `obsidian-caustics`, `liquid-mica`, `daylight-blinds`, `obsidian-facets`, `monolith-meridian` + режим **«Без обоев»**.
- **Переключатель акцентного тона (`Accent Tone`):** `Follow` (по теме) · `Cobalt` · `Iris` · `Amber` · `Monochrome` — перекрашивает рамку, каретку, маскотов, колбу, кнопки и активные элементы в любом сочетании с обоями.
- **Единое бесшовное стекло для всего окна (4 слоя):** отдельные ползунки **Блюр (`px`)** и **Затенение (`%`)** для:
  1. Композера (поля ввода)
  2. Окна и боковой панели (единый общий слой `#ds-window-layer` на весь экран без стыков между шапкой, сайдбаром и чатом)
  3. Блоков кода
  4. Всплывающих меню и диалогов (чёрная основа с адаптивным призматическим свечением)
- **Полная цветовая адаптация UI:** под активную тему автоматически подстраиваются кнопка **«Новая сессия»**, папка активного рабочего пространства, вкладка **«Чат»**, кнопка отправки, ссылки, выделение текста, сглаженная каретка с подсветкой (`#ds-caret`) и тени для читаемости серых подписей на светлых и ярких темах.
- **Obsidian Prism Stage `v1.0.9-beta.9` & Отряд из 4 питомцев:** `Clawd` (краб), `Cat` (кот), `Dragon` (дракон) и `Whale` (кит DeepSeek) + мини-крабы и переключаемая **зимняя шапка/шарф** на верхней кромке композера; встроен `ResizeObserver`-пересчёт при открытии/закрытии боковой панели; исправлена ложная зелёная подсветка в покое.
- **Физическая WebGL2-колба контекста (`vial-core.js`):** корректно считывает реальный процент и разбивку токенов (`System / Tools / Messages`), плавно наливается при открытии с падающей каплей, пузырьками, физикой плеска при перетаскивании и подсветкой слоёв при наведении, а также окрашивает кольцо индикатора под композером и даёт быструю кнопку `/compact`.
- **Локализация `EN / RU`:** автоматически синхронизируется с языком интерфейса DSH и переключается в плавающей панели.

---

## Установка (DSH-плагин)

### Вариант 1: из релиза (ZIP) или клона репозитория

1. Скачай и распакуй архив релиза `dsh-obsidian-claudiho-v1.3.0.zip` (или клонируй репозиторий).
2. Установи плагин в свой профиль **DeepSeek Harness** (по умолчанию `desktop`):

**Windows (PowerShell):**

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1
```

Чтобы поставить в другой профиль (например `web`):

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1 -Profile web
```

**macOS / Linux:**

```bash
bash install.sh            # профиль desktop
bash install.sh web        # другой профиль
```

3. **Перезапусти DeepSeek Harness** (обычное оконное приложение).
4. Открой **Профиль → Обои** или **Настройки → Внешний вид → Открыть «Обои»**.

### Удаление / откат

**Windows:**

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1 -Uninstall
```

**macOS / Linux:**

```bash
bash install.sh desktop --uninstall
```

---

## Сборка из исходников

```bash
node src/build.mjs
```

Скрипт собирает `vendor/*` и `src/client/*` в единый клиентский бандл `lib/client.js` формата `window.__ModuleLoader__.load({ id: "dsh-obsidian-claudiho", ... })`.

```text
dsh-obsidian-claudiho/
├── assets/          # превью-скриншоты тем
├── lib/
│   ├── client.js    # собранный клиентский модуль плагина DSH
│   └── index.js     # хост-идентификатор Cordis
├── src/
│   ├── build.mjs    # сборщик клиентского бандла
│   └── client/      # исходники модулей темы (tokens, theme, stage, caret, vial, reveal, panel, index)
├── vendor/          # движок обоев Claudinho и риг маскотов Obsidian Prism
├── install.ps1      # установщик для Windows
├── install.sh       # установщик для macOS / Linux
├── package.json     # манифест плагина DSH (v1.1.2)
├── NOTICE           # атрибуция исходных проектов
└── LICENSE          # GPL-3.0-only
```

---

## Источники и плагины

Проект представляет собой **сборную солянку**, объединившую лучшие элементы из следующих плагинов и репозиториев:

| Плагин / Проект | Репозиторий | Лицензия | Что использовано |
| --- | --- | --- | --- |
| **Claudinho** | https://github.com/Lu1sR0/claudinho | MIT | Движок живых ASCII-обоев, интерактивные клик-эффекты и 15 анимированных сцен (`vendor/engine.js`, `vendor/themes*.js`) |
| **Obsidian Prism** | https://github.com/RMvdesi/obsidian-prism | GPL-3.0-only | Отряд пиксельных маскотов `Clawd`, `Cat`, `Dragon`, `Whale` и мини-крабы (`vendor/prism-mascots.js`, `vendor/mascot-winter-decor.js`), физическая WebGL2-колба контекста (`vendor/vial-core.js`), оптические миры Golden Trio и призматическая рамка с реакцией на курсор |
| **Open Sea Skin / DeepSea** | https://github.com/d-dev0101/open-sea-skin | MIT | Рецепт многослойного матового стекла (frosted glass), раздельное управление блюром/затенением и база интеграции DeepSea для DeepSeek Harness |

## Лицензия

Распространяется под лицензией **GPL-3.0-only** ([LICENSE](LICENSE)), поскольку содержит материалы из [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism). Полные уведомления об авторских правах приведены в [NOTICE](NOTICE).
