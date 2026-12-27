# BI Studio — Power BI Analytics Workbench

A zero-build, offline-ready Power BI engineering and dashboard design workbench for Mohamed Al Nady. It covers the full BI workflow: project checklists and domain KPIs, medallion SQL checks (Bronze / Silver / Gold across SQL Server, PostgreSQL, and BigQuery), Power Query (M) pipelines, DAX & semantic model auditing with interactive ERDs, and 16:9 Power BI canvas / KPI card / vector icon design.

> **Original file preserved:** The original single-file HTML at `e:\Power bi-Dashboards-Shopify.html` was left untouched.

---

## How to Open

Double-click **`index.html`** in `e:\Power BI Studio\` to open it directly in any modern browser (`file://`). No Node server, bundler, or build step is required.

- Uses classic `<script src="...">` tags in deterministic order (no ES modules, so `file://` works out of the box).
- Theme preference, workflow progress, custom schemas, and client canvas presets persist automatically in `localStorage`.

---

## Folder Structure

```text
e:\Power BI Studio\
├── index.html                        # App shell, semantic markup, modals, script loader
├── README.md                         # Project documentation
├── css/
│   ├── tokens.css                    # Single source of truth: primitives, type scale, light/dark, semantic & medallion tokens
│   ├── base.css                      # Reset, Inter/JetBrains Mono defaults, focus rings, reduced motion, utilities
│   ├── components.css                # Buttons, pills, segmented controls, step chips, inputs, badges, modals, toasts
│   ├── shell.css                     # Navigation rail, 56px header bar, left-aligned sub-tab bar, inspector drawer, responsive rules
│   └── views/
│       ├── guide.css                 # Workflow checklist cards, hero progress bar, domain KPI blueprints
│       ├── sql.css                   # SQL Server extractor, medallion handbook, Silver DQ stepper & run log
│       ├── power-query.css           # Power Query M stepper, pattern cards, review checklist
│       ├── dax.css                   # DAX extractor, ERD toolbar, model health audit, format codes sandbox
│       ├── canvas.css                # 16:9 artboard stage, template stepper, brand/logo/background inspector
│       └── cards-icons.css           # KPI Cards lab & 36 Executive KPI Icons filter/grid
└── js/
    ├── core/
    │   ├── color-engine.js           # Perceptual color harmony & WCAG 2.1 contrast engine
    │   ├── state.js                  # Central application state & SVG/canvas master builders
    │   └── render.js                 # Unified UI renderer & header/rail state sync
    ├── design/
    │   ├── kpi-icons.js              # 36 vector KPI icons (24x24 grid)
    │   ├── kpi-cards.js              # 8 KPI card archetypes + dynamic DAX SVG output
    │   ├── sample-visuals.js         # Preview-only sample visuals & pixel zone overlays
    │   ├── canvas-templates.js       # 12 executive 16:9 Power BI canvas templates
    │   └── interactions-export.js    # Canvas interactions, background/logo studios & SVG/PNG exports
    ├── shared/
    │   └── erd-engine.js             # Shared interactive ERD layout engine & two-way TSV editor
    ├── guide/
    │   └── guide.js                  # 8-phase workflow checklist & domain KPI cheat sheet
    ├── sql/
    │   ├── medallion-handbook.js     # Bronze / Silver DQ / Gold templates across 3 SQL dialects
    │   └── sql-workbench.js          # SQL Server sys.* extractor, parser, AI prompt, ERD & theme export
    ├── pq/
    │   └── power-query.js            # Power Query (M) guided pipeline, patterns, AI prompt & checklist
    ├── dax/
    │   ├── dax-workbench.js          # INFO.VIEW.* extractor, CSV/TSV parser & DAX prompt builder
    │   └── format-codes.js           # Numeric, KPI & Date/Time format code sandbox
    └── app/
        ├── listeners.js              # Input bindings, split-compare drag handler & focus mode
        └── domains-boot.js           # 4 business domains, localStorage persistence, shortcuts & boot
```

---

## Where to Edit What

| Goal | File(s) to Edit |
| --- | --- |
| Change colors, typography scale, spacing, or shadows | `css/tokens.css` |
| Adjust sidebar rail, header bar, sub-tabs, or responsive breakpoints | `css/shell.css` and `index.html` |
| Style buttons, inputs, badges, modals, or paste areas | `css/components.css` |
| Tweak a specific workspace's layout | `css/views/<workspace>.css` |
| Edit business domains (Sales, BPO, E-Commerce, HR) | `js/app/domains-boot.js` |
| Edit 8-phase checklist steps or KPI blueprints | `js/guide/guide.js` |
| Edit SQL Bronze / Silver / Gold queries or dialects | `js/sql/medallion-handbook.js` |
| Edit Power Query M patterns or checklist | `js/pq/power-query.js` |
| Edit DAX patterns or format code library | `js/dax/dax-workbench.js`, `js/dax/format-codes.js` |
| Edit 16:9 canvas templates, KPI cards, or vector icons | `js/design/canvas-templates.js`, `kpi-cards.js`, `kpi-icons.js` |

---

## Design Token Overview

`css/tokens.css` defines three clean blocks:

1. **`:root` primitives**: Neutral palette (`--sh-*`), elevation scale (`--sh-elev-0..4`), border radii (`--radius-*`), typography stacks (`Inter` + `JetBrains Mono`), 11-step type scale (`--fs-2xs` 11px through `--fs-5xl` 40px), motion tokens (`--ease`, `--ease-out`, `--dur-1`, `--dur-2`), and z-index layers.
2. **Light theme (`html[data-ui-theme="light"]`, default)**: Warm cream canvas (`#fbfbf5`), crisp white cards (`#ffffff`), aloe (`#c1fbd4`) / pistachio (`#d4f9e0`) accents, solid ink-black pill actions, and dedicated semantic status (`--sem-*`), medallion (`--med-*`), and syntax (`--code-*`) tokens.
3. **Dark theme (`html[data-ui-theme="dark"]`)**: Pure black canvas (`#000000`), `#0a0a0a` surfaces, slate-teal (`#1e2c31`) elevated hairlines, white-stroked outline primary pills, high-contrast status/medallion/code colors, and zero aloe/pistachio tints on dark surfaces.

> **Important token rule:** `--accent` is updated dynamically at runtime by JS to reflect the active Power BI canvas brand color. Always use `--accent-ui` for application chrome.

---

## Keyboard Shortcuts

- `T` — Toggle Light / Dark theme
- `F` — Toggle Focus mode (hides rail, sub-tabs, and inspector)
- `?` — Open Keyboard Shortcuts dialog
- `Alt + 1..5` — Jump across the 5 workspaces
- `1..9, 0` (Canvas) — Switch layouts · `S` Sample Data · `Z` Zones · `B` Titles · `E` Edit Grid · `C` Split L/D Compare · `L / D` SVG Light/Dark preview
