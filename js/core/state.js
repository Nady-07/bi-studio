/* ============================================================================
   6. UNIFIED DESIGN-ENVIRONMENT STATE & MASTER BUILDERS
   ============================================================================ */
const PRESETS = [
  { name: 'Ocean Sapphire',   hex: '#0284C7' },
  { name: 'Royal Cobalt',     hex: '#1E40AF' },
  { name: 'Executive Indigo', hex: '#4338CA' },
  { name: 'Studio Violet',    hex: '#7C3AED' },
  { name: 'Forest Emerald',   hex: '#047857' },
  { name: 'Mint Teal',        hex: '#0D9488' },
  { name: 'Burnished Amber',  hex: '#B45309' },
  { name: 'Terracotta',       hex: '#C2410C' },
  { name: 'HSBC Crimson',     hex: '#D91E2A' },
  { name: 'Rose Berry',       hex: '#BE185D' },
  { name: 'Gold Bullion',     hex: '#CA8A04' },
  { name: 'Obsidian Ink',     hex: '#1E293B' }
];

const CANVAS_THEMES = [
  // 6 Light Themes
  { id: 'exec_sapphire',  name: 'Exec Sapphire',     color: '#0284C7', mode: 'light', harmony: 'analogous',  radius: 'balanced', wash: 'balanced', sub: 'Light · Balanced' },
  { id: 'mn_mono',        name: 'Studio Mono',       color: '#1E293B', mode: 'light', harmony: 'monochrome', radius: 'sharp',    wash: 'quiet',    sub: 'Light · Editorial' },
  { id: 'figma_horizon',  name: 'Horizon Indigo',    color: '#4318FF', brand2: '#39B8FF', mode: 'light', harmony: 'analogous',  radius: 'soft',     wash: 'quiet', bgType: 'gradient', bg1: '#F4F7FE', bg2: '#E4ECFF', bgAngle: '135', sub: 'Light · Gradient' },
  { id: 'figma_purity',   name: 'Purity Teal',       color: '#0D9488', brand2: '#111C44', mode: 'light', harmony: 'split',      radius: 'soft',     wash: 'quiet', bgType: 'solid',    bg1: '#F8FAFC', sub: 'Light · Solid' },
  { id: 'crimson_exec',   name: 'Crimson Exec',      color: '#D91E2A', mode: 'light', harmony: 'monochrome', radius: 'sharp',    wash: 'quiet',    sub: 'Light · Finance' },
  { id: 'figma_clinical', name: 'Warm Coral',        color: '#E56E53', brand2: '#479696', mode: 'light', harmony: 'analogous',  radius: 'balanced', wash: 'quiet', bgType: 'solid',    bg1: '#FFFDF9', sub: 'Light · Warm' },
  // 6 Dark Themes
  { id: 'midnight_ops',   name: 'Midnight Ops',      color: '#0EA5E9', mode: 'dark',  harmony: 'split',      radius: 'sharp',    wash: 'quiet',    sub: 'Dark · Sharp' },
  { id: 'figma_vision',   name: 'Vision Deep Space', color: '#0075FF', brand2: '#01B574', mode: 'dark',  harmony: 'analogous',  radius: 'soft',     wash: 'rich',  bgType: 'gradient', bg1: '#060B26', bg2: '#161042', bgAngle: '135', sub: 'Dark · Gradient' },
  { id: 'fintech_em',     name: 'Fintech Emerald',   color: '#047857', mode: 'dark',  harmony: 'analogous',  radius: 'balanced', wash: 'balanced', sub: 'Dark · Growth' },
  { id: 'bloomberg_org',  name: 'Terminal Amber',    color: '#EA580C', mode: 'dark',  harmony: 'monochrome', radius: 'sharp',    wash: 'quiet',    sub: 'Dark · Ops' },
  { id: 'gold_noir',      name: 'Gold Noir',         color: '#CA8A04', mode: 'dark',  harmony: 'monochrome', radius: 'sharp',    wash: 'quiet',    sub: 'Dark · Luxury' },
  { id: 'figma_crypto',   name: 'Plum Neon Ops',     color: '#8B5CF6', brand2: '#22D3EE', mode: 'dark',  harmony: 'split',      radius: 'balanced', wash: 'rich',  bgType: 'gradient', bg1: '#110D1E', bg2: '#261442', bgAngle: '135', sub: 'Dark · Gradient' }
];

const BG_SOLID_PRESETS = [
  { name: 'Obsidian Ink',   hex: '#09090B' },
  { name: 'Deep Navy',      hex: '#0B1120' },
  { name: 'Emerald Night',  hex: '#0A1614' },
  { name: 'Plum Shadow',    hex: '#130F1E' },
  { name: 'Graphite Slate', hex: '#18181B' },
  { name: 'Pure White',     hex: '#FFFFFF' },
  { name: 'Slate Mist',     hex: '#F8FAFC' },
  { name: 'Horizon Ice',    hex: '#F4F7FE' },
  { name: 'Warm Alabaster', hex: '#F8F7F1' },
  { name: 'Cool Paper',     hex: '#EEF2F6' }
];

const BG_GRADIENT_PRESETS = [
  { name: 'Midnight Sapphire', c1: '#070B18', c2: '#13244A', angle: '135' },
  { name: 'Vision Deep Space', c1: '#060B26', c2: '#1B1145', angle: '135' },
  { name: 'Emerald Obsidian',  c1: '#061412', c2: '#0F2E28', angle: '135' },
  { name: 'Plum Telemetry',    c1: '#110D1D', c2: '#2B1442', angle: '135' },
  { name: 'Carbon Ember',      c1: '#120E0D', c2: '#2C1810', angle: '135' },
  { name: 'Slate Horizon',     c1: '#0B1220', c2: '#1E293B', angle: '180' },
  { name: 'Frost Glass',       c1: '#F8FAFC', c2: '#E0ECFA', angle: '135' },
  { name: 'Lavender Cloud',    c1: '#F6F4FF', c2: '#E3E8FF', angle: '135' },
  { name: 'Mint Breeze',       c1: '#F0FDF9', c2: '#D8F5E8', angle: '135' },
  { name: 'Warm Champagne',    c1: '#FFFBF5', c2: '#FBEBD4', angle: '135' },
  { name: 'Rose Quartz',       c1: '#FFF5F8', c2: '#FAE3EE', angle: '135' },
  { name: 'Arctic Silver',     c1: '#FFFFFF', c2: '#E5E9F0', angle: '180' }
];

const CHART_BG_SOLID_PRESETS = [
  { name: 'Midnight Card',  hex: '#0F172A' },
  { name: 'Deep Navy',      hex: '#131C31' },
  { name: 'Obsidian Panel', hex: '#141418' },
  { name: 'Plum Panel',     hex: '#1A132B' },
  { name: 'Forest Panel',   hex: '#0E201C' },
  { name: 'Pure White',     hex: '#FFFFFF' },
  { name: 'Cool Cloud',     hex: '#F8FAFC' },
  { name: 'Horizon Tint',   hex: '#F3F6FF' },
  { name: 'Warm Ivory',     hex: '#FFFDF8' },
  { name: 'Soft Mint',      hex: '#F0FDF9' }
];

const CHART_BG_GRAD_PRESETS = [
  { name: 'Midnight Glass', c1: '#0F172A', c2: '#1E293B', angle: '135' },
  { name: 'Vision Indigo',  c1: '#0E1535', c2: '#1E154A', angle: '135' },
  { name: 'Emerald Depth',  c1: '#0A1E1B', c2: '#15362F', angle: '135' },
  { name: 'Plum Dusk',      c1: '#171226', c2: '#2B1945', angle: '135' },
  { name: 'Soft Frost',     c1: '#FFFFFF', c2: '#F1F5F9', angle: '180' },
  { name: 'Ice Pearl',      c1: '#FFFFFF', c2: '#ECF2FF', angle: '135' },
  { name: 'Warm Linen',     c1: '#FFFFFF', c2: '#FAF3E6', angle: '135' },
  { name: 'Mint Silk',      c1: '#FFFFFF', c2: '#ECFDF5', angle: '135' }
];

const NAV_BG_SOLID_PRESETS = [
  { name: 'Obsidian Rail',   hex: '#0B0B0F' },
  { name: 'Midnight Slate',  hex: '#0F172A' },
  { name: 'Deep Indigo',     hex: '#161332' },
  { name: 'Forest Dock',     hex: '#0C1F1C' },
  { name: 'Charcoal Steel',  hex: '#1E2430' },
  { name: 'Pure White',      hex: '#FFFFFF' },
  { name: 'Slate Mist',      hex: '#F8FAFC' },
  { name: 'Horizon Ice',     hex: '#EEF3FE' },
  { name: 'Warm Ivory',      hex: '#F8F6F0' },
  { name: 'Soft Stone',      hex: '#ECEFF4' }
];

const NAV_BG_GRAD_PRESETS = [
  { name: 'Midnight Rail',   c1: '#0B1120', c2: '#1E293B', angle: '180' },
  { name: 'Indigo Command',  c1: '#0F1436', c2: '#28185C', angle: '135' },
  { name: 'Emerald Dock',    c1: '#071B18', c2: '#133C34', angle: '180' },
  { name: 'Plum Executive',  c1: '#150E24', c2: '#33174D', angle: '135' },
  { name: 'Frost Bar',       c1: '#FFFFFF', c2: '#EFF4FA', angle: '90'  },
  { name: 'Lavender Header', c1: '#FFFFFF', c2: '#EBE9FE', angle: '90'  },
  { name: 'Mint Strip',      c1: '#FFFFFF', c2: '#E6F9F1', angle: '90'  },
  { name: 'Warm Alabaster',  c1: '#FFFDF8', c2: '#F5ECDC', angle: '90'  }
];

const NAV_BAR_META = {
  glass:        { rects: [{ x: 32, y: 20, w: 1216, h: 56 }], labelBoxes: [{ x: 32, y: 20, w: 1216, h: 56 }] },
  bento1:       { injectBar: { x: 0, y: 0, w: 1280, h: 72, rx: 0 }, beforeGroup: '02_Header_Bar', labelBoxes: [{ x: 0, y: 0, w: 1280, h: 72 }] },
  bento2:       { injectBar: { x: 0, y: 0, w: 1280, h: 72, rx: 0 }, beforeGroup: '02_Header_Bar', labelBoxes: [{ x: 0, y: 0, w: 1280, h: 72 }] },
  vertical:     { injectBar: { x: 0, y: 0, w: 1280, h: 72, rx: 0 }, beforeGroup: '02_Header_Bar', labelBoxes: [{ x: 0, y: 0, w: 1280, h: 72 }] },
  sidebar:      { rects: [{ x: 0, y: 0, w: 216, h: 720 }], labelBoxes: [{ x: 0, y: 0, w: 216, h: 720 }] },
  swiss:        { injectBar: { x: 0, y: 0, w: 1280, h: 66, rx: 0 }, beforeGroup: '02_Header_Bar', labelBoxes: [{ x: 0, y: 0, w: 1280, h: 66 }] },
  terminal:     { rects: [{ x: 0, y: 0, w: 64, h: 720 }, { x: 84, y: 18, w: 1172, h: 46 }], labelBoxes: [{ x: 0, y: 0, w: 64, h: 720 }, { x: 84, y: 18, w: 1172, h: 46 }] },
  banner:       { rects: [{ x: 0, y: 0, w: 1280, h: 172 }], labelBoxes: [{ x: 0, y: 0, w: 1280, h: 80 }] },
  slicer:       { rects: [{ x: 0, y: 0, w: 232, h: 720 }], filterWells: true, labelBoxes: [{ x: 0, y: 0, w: 232, h: 720 }] },
  crm_table:    { rects: [{ x: 0, y: 0, w: 196, h: 720 }, { x: 1032, y: 22, w: 220, h: 36 }], labelBoxes: [{ x: 0, y: 0, w: 196, h: 720 }, { x: 1032, y: 22, w: 220, h: 36 }] },
  dual_rail:    { rects: [{ x: 0, y: 0, w: 64, h: 720 }, { x: 756, y: 24, w: 132, h: 32 }], labelBoxes: [{ x: 0, y: 0, w: 64, h: 720 }, { x: 756, y: 24, w: 132, h: 32 }] },
  horizon_6:    { rects: [{ x: 0, y: 0, w: 192, h: 720 }, { x: 912, y: 22, w: 336, h: 44 }], labelBoxes: [{ x: 0, y: 0, w: 192, h: 720 }, { x: 912, y: 22, w: 336, h: 44 }] }
};

const DEFAULT_KPI_SLOTS = () => ([
  { title: 'TOTAL REVENUE',     sub: 'vs Prior Year & Plan', icon: 'revenue',    val: '$14.82M', target: '$14.00M', pct: 106, delta: '+14.2%', up: true  },
  { title: 'GROSS MARGIN %',    sub: 'vs Target Benchmark',  icon: 'margin',     val: '42.8%',   target: '40.0%',   pct: 107, delta: '+2.4pp', up: true  },
  { title: 'ACTIVE CUSTOMERS',  sub: 'Trailing 90 Days',     icon: 'customers',  val: '18,420',  target: '17,500',  pct: 105, delta: '+8.9%',  up: true  },
  { title: 'TARGET ATTAINMENT', sub: 'vs Annual Quota',      icon: 'target',     val: '106.4%',  target: '108.0%',  pct: 98,  delta: '-1.2%',  up: false },
  { title: 'ENGAGEMENT INDEX',  sub: 'Active Cohort Health', icon: 'engagement', val: '94.6%',   target: '90.0%',   pct: 105, delta: '+3.1%',  up: true  },
  { title: 'NET RETENTION',     sub: 'NDR Cohort Velocity',  icon: 'retention',  val: '118.4%',  target: '115.0%',  pct: 103, delta: '+4.2%',  up: true  }
]);

const DEFAULT_CHART_SLOTS = () => ([
  { title: 'Performance Trend & Forecast', sub: 'Monthly actuals benchmarked against prior year', kind: 'trend'    },
  { title: 'Portfolio & Segment Mix',      sub: 'Contribution share across primary segments',     kind: 'donut'    },
  { title: 'Top Performers & Markets',     sub: 'Ranked contribution across active territories',  kind: 'bars'     },
  { title: 'Regional Variance Matrix',     sub: 'Actuals, plan delta, and margin status',         kind: 'table'    },
  { title: 'Executive Insights & Alerts',  sub: 'Key drivers, risks, and automated commentary',   kind: 'insights' },
  { title: 'Quarterly Target Attainment',  sub: 'Live pace against annual executive quota',       kind: 'gauge'    }
]);

const CANVAS_ARCH_META = {
  glass:      { defaultKpis: 4, defaultCharts: 5, bodyCut: '<g id="03_Row1_Glass_KPIs">',     stage: { x: 32,  y: 92,  w: 1216, h: 604 }, kpiMode: 'row',      kpiH: 118, gap: 16, style: 'glass' },
  bento1:     { defaultKpis: 3, defaultCharts: 5, bodyCut: '<g id="03_Bento_Grid">',          stage: { x: 32,  y: 88,  w: 1216, h: 608 }, kpiMode: 'row',      kpiH: 124, gap: 16, style: 'bento' },
  bento2:     { defaultKpis: 5, defaultCharts: 3, bodyCut: '<g id="03_Bento_Grid">',          stage: { x: 32,  y: 88,  w: 1216, h: 608 }, kpiMode: 'row',      kpiH: 118, gap: 16, style: 'bento' },
  vertical:   { defaultKpis: 4, defaultCharts: 3, bodyCut: '<g id="03_Left_KPI_Column">',     stage: { x: 32,  y: 88,  w: 1216, h: 608 }, kpiMode: 'left-col', kpiW: 288, gap: 16, style: 'vertical' },
  sidebar:    { defaultKpis: 4, defaultCharts: 3, bodyCut: '<g id="04_Row1_KPIs">',           stage: { x: 240, y: 88,  w: 1016, h: 608 }, kpiMode: 'row',      kpiH: 116, gap: 16, style: 'sidebar', extraZones: [{ x: 16, y: 416, w: 184, h: 198, kind: 'slicers', label: 'SLICER DOCK' }] },
  swiss:      { defaultKpis: 4, defaultCharts: 5, bodyCut: '<g id="03_KPI_Ribbon">',          stage: { x: 32,  y: 82,  w: 1216, h: 588 }, kpiMode: 'ribbon',   kpiH: 106, gap: 16, style: 'swiss', footerLineY: 684 },
  terminal:   { defaultKpis: 5, defaultCharts: 4, bodyCut: '<g id="04_Five_KPI_Row">',        stage: { x: 84,  y: 78,  w: 1172, h: 616 }, kpiMode: 'row',      kpiH: 104, gap: 13, style: 'terminal' },
  banner:     { defaultKpis: 4, defaultCharts: 4, bodyCut: '<g id="03_Floating_KPI_Cards">',  stage: { x: 32,  y: 96,  w: 1216, h: 592 }, kpiMode: 'row',      kpiH: 110, gap: 16, style: 'banner' },
  slicer:     { defaultKpis: 3, defaultCharts: 3, bodyCut: '<g id="04_Three_KPI_Cards">',     stage: { x: 252, y: 82,  w: 1004, h: 612 }, kpiMode: 'row',      kpiH: 114, gap: 16, style: 'slicer' },
  crm_table:  { defaultKpis: 3, defaultCharts: 1, bodyCut: '<g id="04_CRM_KPI_Banner">',      stage: { x: 224, y: 84,  w: 1028, h: 610 }, kpiMode: 'ribbon',   kpiH: 112, gap: 18, style: 'swiss' },
  dual_rail:  { defaultKpis: 3, defaultCharts: 2, bodyCut: '<g id="04_Center_KPI_Row">',      stage: { x: 86,  y: 82,  w: 802,  h: 612 }, kpiMode: 'row',      kpiH: 122, gap: 14, style: 'editorial', extraZones: [{ x: 932, y: 82, w: 326, h: 252, kind: 'gauge', label: 'SCORE GAUGE', headH: 52, forceDarkSample: true }, { x: 932, y: 350, w: 326, h: 344, kind: 'insights', label: 'LIVE SUMMARY', headH: 52, forceDarkSample: true }] },
  horizon_6:  { defaultKpis: 6, defaultCharts: 4, bodyCut: '<g id="04_Horizon_KPIs">',        stage: { x: 216, y: 86,  w: 1032, h: 608 }, kpiMode: 'row',      kpiH: 88,  gap: 14, style: 'horizon' }
};

const HEADER_ZONE_META = {
  glass:     { groupId: '02_Glass_Header',             x: 32,  y: 20, w: 1216, h: 56, showLogo: true,  showFilter: true,  cardSurface: true,  onBrand: false, labelBox: { x: 30,  y: 12, w: 1222, h: 66 } },
  bento1:    { groupId: '02_Header_Bar',               x: 32,  y: 16, w: 1216, h: 56, showLogo: true,  showFilter: true,  cardSurface: false, onBrand: false, labelBox: { x: 30,  y: 12, w: 1222, h: 66 } },
  bento2:    { groupId: '02_Header_Bar',               x: 32,  y: 16, w: 1216, h: 56, showLogo: true,  showFilter: true,  cardSurface: false, onBrand: false, labelBox: { x: 30,  y: 12, w: 1222, h: 66 } },
  vertical:  { groupId: '02_Header_Bar',               x: 32,  y: 16, w: 1216, h: 56, showLogo: true,  showFilter: true,  cardSurface: false, onBrand: false, labelBox: { x: 30,  y: 12, w: 1222, h: 66 } },
  sidebar:   { groupId: '03_Workspace_Header',         x: 240, y: 16, w: 1016, h: 56, showLogo: false, showFilter: true,  cardSurface: false, onBrand: false, labelBox: { x: 234, y: 12, w: 1026, h: 66 } },
  swiss:     { groupId: '02_Header_Bar',               x: 32,  y: 14, w: 1216, h: 56, showLogo: true,  showFilter: true,  cardSurface: false, onBrand: false, labelBox: { x: 30,  y: 10, w: 1222, h: 64 } },
  terminal:  { groupId: '03_Top_Telemetry_Bar',        x: 84,  y: 16, w: 1172, h: 52, showLogo: false, showFilter: true,  cardSurface: true,  onBrand: false, labelBox: { x: 82,  y: 12, w: 1178, h: 60 } },
  banner:    { groupId: '02_Banner_Masthead',          x: 32,  y: 16, w: 1216, h: 60, showLogo: true,  showFilter: true,  cardSurface: false, onBrand: true,  labelBox: { x: 30,  y: 12, w: 1222, h: 68 } },
  slicer:    { groupId: '03_Main_Header',              x: 252, y: 16, w: 1004, h: 54, showLogo: false, showFilter: false, cardSurface: false, onBrand: false, labelBox: { x: 246, y: 12, w: 1014, h: 64 } },
  crm_table: { groupId: '03_CRM_Header',               x: 224, y: 16, w: 1028, h: 56, showLogo: false, showFilter: false, cardSurface: false, onBrand: false, labelBox: { x: 218, y: 12, w: 1038, h: 66 } },
  dual_rail: { groupId: '03_Center_Header',            x: 86,  y: 16, w: 802,  h: 54, showLogo: false, showFilter: true,  cardSurface: false, onBrand: false, labelBox: { x: 82,  y: 12, w: 810,  h: 64 } },
  horizon_6: { groupId: '03_Floating_Utility_Capsule', x: 216, y: 16, w: 1032, h: 56, showLogo: false, showFilter: false, cardSurface: false, onBrand: false, labelBox: { x: 212, y: 12, w: 1040, h: 66 } }
};

function removeSvgGroupById(svgStr, groupId) {
  if (!svgStr || !groupId) return svgStr;
  const startToken = `<g id="${groupId}"`;
  const startIdx = svgStr.indexOf(startToken);
  if (startIdx < 0) return svgStr;
  let depth = 0;
  const tagRe = /<\/?g\b[^>]*>/g;
  tagRe.lastIndex = startIdx;
  let m;
  while ((m = tagRe.exec(svgStr)) !== null) {
    const tag = m[0];
    if (tag.startsWith('</g')) {
      depth--;
      if (depth <= 0) {
        return svgStr.slice(0, startIdx) + svgStr.slice(m.index + tag.length);
      }
    } else if (!tag.endsWith('/>')) {
      depth++;
    }
  }
  return svgStr;
}

function stripSvgLabelsInBox(labelsInner, box) {
  if (!labelsInner || !box) return labelsInner;
  return labelsInner.split('\n').filter(line => {
    const trimmed = line.trim();
    if (!trimmed) return false;
    if (!trimmed.startsWith('<text')) return true;
    const xm = trimmed.match(/(?:^|\s)x="([0-9.]+)"/);
    const ym = trimmed.match(/(?:^|\s)y="([0-9.]+)"/);
    if (!xm || !ym) return true;
    const tx = parseFloat(xm[1]);
    const ty = parseFloat(ym[1]);
    const inside = tx >= box.x && tx <= (box.x + box.w) && ty >= box.y && ty <= (box.y + box.h);
    return !inside;
  }).join('\n');
}

const state = {
  // Active workspace view: 'guide' | 'sql' | 'pq' | 'dax' | 'canvas' | 'cards' | 'icons'
  view: 'guide',
  sidebarTab: 'layouts',
  // Global Business Domain Engine ('general' | 'bpo' | 'ecom' | 'hr')
  businessDomain: 'general',
  guideSub: 'checklist', // 'checklist' | 'kpis'
  guideChecks: {},
  designLastView: 'canvas',
  // Website Bento UI Theme: 'light' (default Airy Bento) | 'dark'
  uiTheme: 'light',
  // Unified Brand System
  tplIndex: 0,
  mode: 'light',
  color: '#0284C7',
  customBrand2: '',
  harmony: 'analogous',
  radius: 'balanced',
  wash: 'balanced',
  // Deep Canvas Styling, Page Size & Freeform Layout State
  cardFinish: 'clean',     // 'clean' | 'top-bar' | 'left-bar' | 'bordered'
  cardShadow: 'soft',      // 'flat' | 'soft' | 'elevated'
  gridGap: 'normal',       // 'compact' | 'normal' | 'airy'
  canvasFont: 'Segoe UI',  // 'Segoe UI' | 'DIN' | 'Inter' | 'Plus Jakarta Sans' | 'Georgia'
  pageSize: '16:9',        // '16:9' | 'wide' | '16:9-hd' | '4:3' | 'tall' | 'mobile' | 'custom'
  customCanvasW: 1280,     // 640..2560 (used when pageSize === 'custom')
  customCanvasH: 720,      // 360..2560 (used when pageSize === 'custom')
  canvasSnapPx: 16,        // 0 | 4 | 8 | 16
  canvasTextScale: 100,    // 70..160 (%)
  canvasRtl: false,        // Arabic / RTL layout direction
  freeformMode: false,
  customZones: null,       // null | Array<{ id, kind, x, y, w, h, slotIdx, isHero, locked, customLabel, customSub, imgDataUrl, style }>
  selectedZoneId: null,
  selectedZoneIds: [],
  canvasPages: null,       // null | Array<PageSnapshot>
  activePageIdx: 0,
  customNavTabs: '',
  customSlicers: '',
  // Canvas Background Studio ('auto' | 'solid' | 'gradient')
  bgType: 'auto',
  bgColor1: '#070B18',
  bgColor2: '#1B1438',
  bgAngle: '135', // '135' | '90' | '180' | '45' | 'radial'
  bgKeepAmbient: true,
  // Chart Panel Surface Studio ('auto' | 'solid' | 'gradient' | 'glass')
  chartBgType: 'auto',
  chartBgColor1: '#131B2E',
  chartBgColor2: '#1E293B',
  chartBgAngle: '135',
  chartBgOpacity: 62, // 20..95 for glass mode
  chartBgScope: 'charts', // 'charts' | 'all' (charts + non-hero KPIs)
  // Navigation, Menu & Filter Bar Surface Studio ('auto' | 'solid' | 'gradient' | 'glass')
  navBgType: 'auto',
  navBgColor1: '#0F172A',
  navBgColor2: '#1E1B4B',
  navBgAngle: '135',
  navBgOpacity: 72, // 25..95 for glass mode
  themeFilter: 'all', // 'all' | 'light' | 'dark'
  logoPreviewBg: 'auto', // 'auto' | 'light' | 'dark'
  // Parametric Canvas KPI & Chart Count Controls ('auto' = template signature layout)
  kpiCount: 'auto',      // 'auto' | 0..6
  chartCount: 'auto',    // 'auto' | 1..6
  chartLayout: 'balanced', // 'balanced' | 'grid' | 'hero'
  chartSlots: DEFAULT_CHART_SLOTS(),
  chartSlotsCustom: false,
  // Uploaded Company SVG Logo (pure vector injection across all 12 canvas templates)
  companyLogo: {
    svg: '',
    name: '',
    viewBox: '0 0 100 100',
    vbW: 100,
    vbH: 100,
    aspect: 1,
    rootAttrs: '',
    colors: [],
    frame: 'clean', // 'clean' | 'badge' | 'pill' | 'mono'
    size: 'md',     // 'sm' | 'md' | 'lg'
    watermark: false
  },
  // Canvas copy & overlays
  showLabels: true,
  sampleVisuals: false,
  showZones: false,
  compareMode: false,
  splitPct: 50,
  zoom: 'fit',
  customBrand: '',
  customTitle: '',
  customPeriod: '',
  // Unified KPI Slots (shared by Canvas SVGs, Sample Data & KPI Cards Lab)
  kpiSlots: DEFAULT_KPI_SLOTS(),
  // KPI Cards Lab state
  activeCardSlot: 0,
  sqlDqGlanceOpen: false,
  sqlDqLegendOpen: false,
  cardLab: {
    title: 'TOTAL REVENUE',
    val: '$14.82M',
    delta: '+14.2%',
    target: '$14.00M',
    sub: 'vs Prior Year & Plan',
    pct: 106,
    icon: 'revenue',
    status: 'up'
  },
  // Icons Library state
  iconSearch: '',
  iconCategory: 'All',
  iconBadgeStyle: 'soft-sq',
  iconStroke: 1.8,
  assignTargetSlot: 0,
  // DAX & Data Modeling Workbench state
  daxSub: 'extract', // 'extract' | 'prompt' | 'erd' | 'library'
  daxIsSample: true,
  daxPasteCols: '',
  daxPasteRels: '',
  daxPasteMeas: '',
  aiGoal: 'new_dax',
  aiTask: 'Create executive KPI measures for Total Revenue, Gross Margin %, Prior Year Revenue, YoY Growth %, Rolling 12M Revenue, and Top 10 Customers by Revenue.',
  aiTaskCustom: false,
  aiGuardrails: {
    divide: true,
    removefilters: true,
    measuresTable: true,
    starSchema: true,
    strictSchema: true,
    noVolatileToday: true
  },
  daxLibCat: 'All',
  daxLibSearch: '',
  fmtCat: 'All',
  fmtSearch: '',
  fmtSampleNum: '1482450.75',
  fmtSampleDate: '2026-08-19 14:35:08',
  fmtCurrency: '$',
  erdSelectedTable: '',
  erdColFilter: '',
  daxErdLayout: 'star', // 'star' | 'layers' | 'grid'
  daxErdDetail: 'compact', // 'keys' | 'compact' | 'all'
  daxErdZoom: 'fit', // '75' | 'fit' | '100' | '125'
  daxErdPositions: {},
  daxErdRoles: {},
  daxErdSelectedRel: -1,
  daxErdComposer: '',
  daxMap: {
    factTable: '',
    amountCol: '',
    costCol: '',
    keyCol: '',
    dateRef: '',
    dimRef: ''
  },
  // Shell Drawer & Focus Mode state
  inspectorOpen: true,
  mobileRailOpen: false,
  focusMode: false,
  // SQL Server Extract / AI / ERD + Medallion Handbook state (sqlParams stay empty by default -> <placeholder> tokens)
  sqlSub: 'extract', // 'extract' | 'prompt' | 'erd' | 'medallion'
  sqlExtractIsSample: true,
  sqlPasteCols: '',
  sqlPasteRels: '',
  sqlPasteMeta: '',
  sqlAiGoal: 'silver_dq', // 'silver_dq' | 'gold_star' | 'kpi_sql' | 'audit_opt'
  sqlAiTask: '',
  sqlAiTaskCustom: false,
  sqlAiGuardrails: {
    strictSchema: true,
    safeDivide: true,
    ctes: true,
    sargable: true,
    explicitCols: true,
    noDestructive: true
  },
  sqlErdSelectedTable: '',
  sqlErdColFilter: '',
  sqlErdLayout: 'star', // 'star' | 'layers' | 'grid'
  sqlErdDetail: 'compact', // 'keys' | 'compact' | 'all'
  sqlErdZoom: 'fit', // '75' | 'fit' | '100' | '125'
  sqlErdPositions: {},
  sqlErdRoles: {},
  sqlErdSelectedRel: -1,
  sqlErdComposer: '',
  sqlLayer: 'bronze', // 'bronze' | 'silver' | 'gold'
  sqlDialect: 'tsql', // 'tsql' | 'postgres' | 'bigquery'
  sqlParams: {
    schema: '',
    table: '',
    pk: '',
    dateCol: '',
    metricCol: '',
    catCol: '',
    dimTable: '',
    fkCol: ''
  },
  sqlChecks: {},
  sqlDqStatus: {}, // { s0: 'pass'|'fail'|'review'|'pending', ... }
  sqlDqOpen: { '0A': true, '0B': true, '1A': true, '1B': true }, // expanded sub-check toggles
  sqlDqPrioFilter: 'all', // 'all' | 'critical' | 'high' | 'medium'
  sqlDqViewMode: 'one', // 'one' (ADHD 1-dimension focus) | 'all' (full template)
  sqlDqActiveDim: 0, // active dimension index 0..8 in 'one' mode
  sqlDqLog: [], // Quality Check Run Log rows
  // Power Query (M) state
  pqSub: 'steps', // 'steps' | 'library' | 'prompt' | 'checklist'
  pqViewMode: 'one', // 'one' | 'all'
  pqActiveStep: 0, // 0..5
  pqLibCat: 'All',
  pqLibSearch: '',
  pqAiGoal: 'transform', // 'transform' | 'star_split' | 'folding' | 'custom_fn' | 'inc_refresh'
  pqAiTask: '',
  pqAiTaskCustom: false,
  pqAiGuardrails: {
    params: true,
    folding: true,
    typesLast: true,
    stepNames: true,
    headers: true,
    naming: true
  },
  pqParams: {
    server: '',
    database: '',
    schema: '',
    sourceView: '',
    targetQuery: '',
    keyCol: '',
    dateCol: '',
    textCol: '',
    amountCol: '',
    startYear: '',
    endYear: ''
  },
  pqStepChecks: {},
  pqSilverChecklist: {},
  pqChecklist: {}
};

function getCopyForTemplate(tpl) {
  return {
    brand:  state.customBrand.trim()  || 'ACME CORP',
    title:  state.customTitle.trim()  || tpl.defaultTitle,
    period: state.customPeriod.trim() || tpl.defaultSubtitle
  };
}

function getCanvasDimensions() {
  switch (state.pageSize) {
    case 'wide':    return { vbW: 1280, vbH: 720,  outW: 1600, outH: 900,  pngW: 3200, pngH: 1800, label: '1600×900' };
    case '16:9-hd': return { vbW: 1280, vbH: 720,  outW: 1920, outH: 1080, pngW: 3840, pngH: 2160, label: '1920×1080' };
    case '4:3':     return { vbW: 960,  vbH: 720,  outW: 960,  outH: 720,  pngW: 1920, pngH: 1440, label: '960×720' };
    case 'tall':    return { vbW: 1280, vbH: 1080, outW: 1280, outH: 1080, pngW: 2560, pngH: 2160, label: '1280×1080' };
    case 'mobile':  return { vbW: 720,  vbH: 1280, outW: 720,  outH: 1280, pngW: 1440, pngH: 2560, label: '720×1280' };
    case 'custom': {
      const cw = clamp(Math.round(Number(state.customCanvasW) || 1280), 640, 2560);
      const ch = clamp(Math.round(Number(state.customCanvasH) || 720), 360, 2560);
      return { vbW: cw, vbH: ch, outW: cw, outH: ch, pngW: Math.min(4096, cw * 2), pngH: Math.min(4096, ch * 2), label: `${cw}×${ch}` };
    }
    default:        return { vbW: 1280, vbH: 720,  outW: 1280, outH: 720,  pngW: 2560, pngH: 1440, label: '1280×720' };
  }
}

function getEffectiveCanvasCounts(tplIndex) {
  const tpl = TEMPLATES[tplIndex] || TEMPLATES[0];
  const meta = CANVAS_ARCH_META[tpl.id] || { defaultKpis: 4, defaultCharts: 4 };
  const hasFreeform = Array.isArray(state.customZones) && state.customZones.length > 0;
  const effKpis = hasFreeform
    ? state.customZones.filter(z => z.kind === 'kpi' || z.kind === 'kpi-hero').length
    : (state.kpiCount === 'auto' ? meta.defaultKpis : clamp(Number(state.kpiCount) || 0, 0, 6));
  const effCharts = hasFreeform
    ? state.customZones.filter(z => !['kpi', 'kpi-hero', 'slicers', 'filter', 'text', 'panel', 'image', 'header'].includes(z.kind)).length
    : (state.chartCount === 'auto' ? meta.defaultCharts : clamp(Number(state.chartCount) || 1, 1, 6));
  const isCustomSize = ['4:3', 'tall', 'mobile', 'custom'].includes(state.pageSize);
  const isCustom = hasFreeform || state.kpiCount !== 'auto' || state.chartCount !== 'auto' || state.chartLayout !== 'balanced' || state.gridGap !== 'normal' || isCustomSize;
  return { meta, effKpis, effCharts, isCustom, hasFreeform };
}

function splitColsRects(x, y, totalW, h, weights, gap) {
  const n = weights.length;
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const avail = totalW - gap * (n - 1);
  const out = [];
  let curX = x;
  for (let i = 0; i < n; i++) {
    const w = (i === n - 1) ? Math.round((x + totalW) - curX) : Math.round(avail * (weights[i] / sum));
    out.push({ x: curX, y, w, h });
    curX += w + gap;
  }
  return out;
}

function splitRowsRects(x, y, w, totalH, weights, gap) {
  const n = weights.length;
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const avail = totalH - gap * (n - 1);
  const out = [];
  let curY = y;
  for (let i = 0; i < n; i++) {
    const h = (i === n - 1) ? Math.round((y + totalH) - curY) : Math.round(avail * (weights[i] / sum));
    out.push({ x, y: curY, w, h });
    curY += h + gap;
  }
  return out;
}

function computeChartRects(cx, cy, cw, ch, count, layout, gap) {
  const n = clamp(count, 1, 6);
  if (n === 1) return [{ x: cx, y: cy, w: cw, h: ch }];
  if (n === 2) {
    if (layout === 'hero') return splitRowsRects(cx, cy, cw, ch, [0.56, 0.44], gap);
    return splitColsRects(cx, cy, cw, ch, layout === 'grid' ? [1, 1] : [0.64, 0.36], gap);
  }
  if (n === 3) {
    if (layout === 'grid') return splitColsRects(cx, cy, cw, ch, [1, 1, 1], gap);
    if (layout === 'hero') {
      const cols = splitColsRects(cx, cy, cw, ch, [0.62, 0.38], gap);
      const rightStack = splitRowsRects(cols[1].x, cols[1].y, cols[1].w, cols[1].h, [0.48, 0.52], gap);
      return [cols[0], rightStack[0], rightStack[1]];
    }
    const rows = splitRowsRects(cx, cy, cw, ch, [0.54, 0.46], gap);
    return [rows[0], ...splitColsRects(rows[1].x, rows[1].y, rows[1].w, rows[1].h, [0.44, 0.56], gap)];
  }
  if (n === 4) {
    if (layout === 'hero') {
      const rows = splitRowsRects(cx, cy, cw, ch, [0.53, 0.47], gap);
      return [rows[0], ...splitColsRects(rows[1].x, rows[1].y, rows[1].w, rows[1].h, [1, 1, 1], gap)];
    }
    const rows = splitRowsRects(cx, cy, cw, ch, layout === 'grid' ? [1, 1] : [0.54, 0.46], gap);
    const r1 = splitColsRects(rows[0].x, rows[0].y, rows[0].w, rows[0].h, layout === 'grid' ? [1, 1] : [0.63, 0.37], gap);
    const r2 = splitColsRects(rows[1].x, rows[1].y, rows[1].w, rows[1].h, [1, 1], gap);
    return [...r1, ...r2];
  }
  if (n === 5) {
    if (layout === 'hero') {
      const rows = splitRowsRects(cx, cy, cw, ch, [0.52, 0.48], gap);
      return [rows[0], ...splitColsRects(rows[1].x, rows[1].y, rows[1].w, rows[1].h, [1, 1, 1, 1], gap)];
    }
    const rows = splitRowsRects(cx, cy, cw, ch, layout === 'grid' ? [1, 1] : [0.53, 0.47], gap);
    const r1 = splitColsRects(rows[0].x, rows[0].y, rows[0].w, rows[0].h, layout === 'grid' ? [1, 1] : [0.65, 0.35], gap);
    const r2 = splitColsRects(rows[1].x, rows[1].y, rows[1].w, rows[1].h, [1, 1, 1], gap);
    return [...r1, ...r2];
  }
  // n === 6
  if (layout === 'hero') {
    const rows = splitRowsRects(cx, cy, cw, ch, [0.52, 0.48], gap);
    const r1 = splitColsRects(rows[0].x, rows[0].y, rows[0].w, rows[0].h, [0.66, 0.34], gap);
    const r2 = splitColsRects(rows[1].x, rows[1].y, rows[1].w, rows[1].h, [1, 1, 1, 1], gap);
    return [...r1, ...r2];
  }
  const rows = splitRowsRects(cx, cy, cw, ch, layout === 'grid' ? [1, 1] : [0.52, 0.48], gap);
  const r1 = splitColsRects(rows[0].x, rows[0].y, rows[0].w, rows[0].h, layout === 'grid' ? [1, 1, 1] : [0.46, 0.27, 0.27], gap);
  const r2 = splitColsRects(rows[1].x, rows[1].y, rows[1].w, rows[1].h, layout === 'grid' ? [1, 1, 1] : [0.34, 0.36, 0.30], gap);
  return [...r1, ...r2];
}

function filterShellLabelsForStage(wrappedLabels, stage) {
  const m = wrappedLabels.match(/<g id="06_Optional_Labels"[^>]*>([\s\S]*?)<\/g>/);
  if (!m) return '';
  return m[1].split('\n').filter(line => {
    const trimmed = line.trim();
    if (!trimmed) return false;
    if (!trimmed.startsWith('<text')) return true;
    const xm = trimmed.match(/\bx="([0-9.]+)"/);
    const ym = trimmed.match(/\by="([0-9.]+)"/);
    if (!xm || !ym) return true;
    const tx = parseFloat(xm[1]);
    const ty = parseFloat(ym[1]);
    const insideStage = tx >= stage.x && ty >= stage.y && ty <= (stage.y + stage.h);
    return !insideStage;
  }).join('\n');
}

function composeCustomCanvas(tpl, res, opts) {
  const { pal, isDark, uid, radius, showLabels, kpis, effKpis, effCharts, chartLayout, customZones } = opts;
  const meta = CANVAS_ARCH_META[tpl.id];
  if (!meta) return res;
  const cutIdx = res.body.indexOf(meta.bodyCut);
  if (cutIdx < 0) return res;

  const shellBody = res.body.slice(0, cutIdx).trimEnd();
  const shellLabels = filterShellLabelsForStage(res.labels, meta.stage);
  const st = meta.style;
  const dim = getCanvasDimensions();
  const stageX = dim.vbW !== 1280 ? (dim.vbW < 900 ? 20 : Math.min(meta.stage.x, Math.round(dim.vbW * 0.22))) : meta.stage.x;
  const stageW = dim.vbW !== 1280 ? Math.max(240, dim.vbW - stageX - (dim.vbW < 900 ? 20 : 32)) : meta.stage.w;
  const stageH = dim.vbH !== 720 ? Math.max(240, dim.vbH - meta.stage.y - 24) : meta.stage.h;
  const stage = { x: stageX, y: meta.stage.y, w: stageW, h: stageH };
  const gapOverride = state.gridGap === 'compact' ? 10 : (state.gridGap === 'airy' ? 22 : meta.gap);
  const effGap = gapOverride;
  const isFreeform = Array.isArray(customZones) && customZones.length > 0;

  // Template-authentic surface tokens
  const ink = st === 'monochrome' ? (isDark ? '#F8FAFC' : '#0B0B0B')
    : (st === 'swiss' ? (isDark ? '#F4F5F7' : '#141518') : (isDark ? '#F8FAFC' : '#0F172A'));
  const sub = st === 'monochrome' ? (isDark ? '#9CA3AF' : '#52525B')
    : (st === 'terminal' ? (isDark ? '#8FA3C2' : '#64748B')
    : (st === 'swiss' ? (isDark ? '#8B92A4' : '#5E636E') : (isDark ? '#94A3B8' : '#64748B')));
  const surf = st === 'monochrome' ? (isDark ? '#121215' : '#FFFFFF')
    : (st === 'swiss' ? (isDark ? '#12141A' : '#FFFFFF')
    : (st === 'terminal' ? (isDark ? '#101725' : '#FFFFFF')
    : (st === 'banner' ? (isDark ? '#141B29' : '#FFFFFF')
    : (st === 'slicer' ? (isDark ? '#141D2E' : '#FFFFFF')
    : (st === 'sidebar' ? (isDark ? '#131A27' : '#FFFFFF')
    : (st === 'triangles' ? (isDark ? '#151A23' : '#FFFFFF')
    : (isDark ? '#121822' : '#FFFFFF')))))));
  const border = st === 'monochrome' ? (isDark ? '#2A2A32' : '#D4D4D8')
    : (st === 'swiss' ? (isDark ? '#232732' : '#DCDAD3')
    : (st === 'terminal' ? (isDark ? '#1F2C44' : '#D5DFEC')
    : (st === 'banner' || st === 'slicer' ? (isDark ? '#233047' : '#DCE4F0')
    : (st === 'sidebar' ? (isDark ? '#202B3F' : '#E2E8F0')
    : (isDark ? '#20293D' : '#E3E8EF')))));
  const divLine = st === 'swiss' ? (isDark ? '#1B1F29' : '#ECEAE4')
    : (st === 'monochrome' ? border
    : (st === 'glass' ? (isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.07)')
    : (isDark ? '#1D2635' : '#EEF2F6')));
  const strongRule = isDark ? '#F5F5F5' : '#0B0B0B';
  const heroDiv = pal.inkOnBrand === '#FFFFFF' ? 'rgba(255,255,255,0.22)' : 'rgba(9,12,18,0.16)';

  const rc = st === 'glass' ? rad(18, radius, 22)
    : (st === 'monochrome' ? rad(0, radius, 4)
    : (st === 'terminal' ? rad(4, radius, 8)
    : (st === 'swiss' ? rad(6, radius, 10)
    : (st === 'horizon' ? rad(18, radius, 22)
    : (st === 'bento' || st === 'pastel' ? rad(14, radius, 18) : rad(10, radius, 15))))));
  const rp = rad(6, radius, 10);
  const hasShadow = ['glass', 'bento', 'horizon', 'pastel', 'editorial', 'vertical', 'triangles', 'sidebar', 'banner'].includes(st);
  const shAttr = hasShadow ? ` filter="url(#${uid}sh)"` : '';

  const zones = meta.extraZones ? meta.extraZones.map(z => Object.assign({}, z)) : [];
  let extraDefs = '';
  let kpiBody = '';
  let kpiLabels = '';
  let chartStage = { x: stage.x, y: stage.y, w: stage.w, h: stage.h };

  // Pro Freeform Engine: renders all user-edited & inserted elements in exact z-order with full per-element styling
  if (isFreeform && typeof renderAllProFreeformZonesSVG === 'function') {
    const cSlotsPro = (state.chartSlots && state.chartSlots.length) ? state.chartSlots : DEFAULT_CHART_SLOTS();
    const hMeta = HEADER_ZONE_META[tpl.id];
    const hasHeaderZone = customZones.some(z => z.kind === 'header');
    const ownsHeader = hasHeaderZone || Boolean(state.customHeaderRemoved);
    let effectiveShellBody = shellBody;
    let effectiveShellLabels = shellLabels;
    if (ownsHeader && hMeta) {
      effectiveShellBody = removeSvgGroupById(effectiveShellBody, hMeta.groupId);
      effectiveShellLabels = stripSvgLabelsInBox(effectiveShellLabels, hMeta.labelBox);
    }
    const proOut = renderAllProFreeformZonesSVG(customZones, {
      pal, isDark, uid, st, ink, sub, surf, border, divLine, strongRule, heroDiv, rc, rp, shAttr, hasShadow, kpis, cSlots: cSlotsPro, showLabels, radius, tpl, copy: opts.copy || getCopyForTemplate(tpl)
    });
    const finalDefs = proOut.extraDefs ? res.defs.replace('</defs>', `${proOut.extraDefs}\n  </defs>`) : res.defs;
    const finalLabelsInner = `${effectiveShellLabels}\n${proOut.labels}`;
    return {
      defs: finalDefs,
      body: `${effectiveShellBody}\n  <g id="03_Pro_Freeform_Layer">\n${proOut.body}\n  </g>`,
      labels: wrapLabelsGroup(showLabels, finalLabelsInner),
      zones: [...zones, ...proOut.zones]
    };
  }

  // 1. KPI LAYER (parametric 0..6 cards OR freeform customZones)
  const ffKpis = isFreeform ? customZones.filter(z => z.kind === 'kpi' || z.kind === 'kpi-hero') : [];
  const kpiCountEff = isFreeform ? ffKpis.length : effKpis;
  if (kpiCountEff > 0) {
    const kpiGap = effKpis >= 5 ? Math.min(effGap, 12) : effGap;
    let kpiRects = [];
    if (isFreeform) {
      kpiRects = ffKpis.map(z => ({ x: z.x, y: z.y, w: z.w, h: z.h, slotIdx: z.slotIdx, isHero: z.isHero, _ffId: z.id }));
    } else if (meta.kpiMode === 'left-col') {
      const vGap = effKpis >= 5 ? 10 : Math.min(effGap, 18);
      kpiRects = splitRowsRects(stage.x, stage.y, meta.kpiW, stage.h, Array(effKpis).fill(1), vGap);
      chartStage = { x: stage.x + meta.kpiW + effGap, y: stage.y, w: stage.w - meta.kpiW - effGap, h: stage.h };
    } else if (meta.kpiMode === 'ribbon') {
      kpiRects = splitColsRects(stage.x, stage.y, stage.w, meta.kpiH, Array(effKpis).fill(1), 0);
      chartStage = { x: stage.x, y: stage.y + meta.kpiH + effGap, w: stage.w, h: stage.h - meta.kpiH - effGap };
    } else {
      kpiRects = splitColsRects(stage.x, stage.y, stage.w, meta.kpiH, Array(effKpis).fill(1), kpiGap);
      chartStage = { x: stage.x, y: stage.y + meta.kpiH + effGap, w: stage.w, h: stage.h - meta.kpiH - effGap };
    }

    const useHeroFirst = ['glass', 'bento', 'sidebar', 'monochrome'].includes(st);
    if (useHeroFirst && st !== 'monochrome') {
      extraDefs += `\n    <linearGradient id="${uid}dynHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${pal.brand}"/><stop offset="100%" stop-color="${pal.brand2}"/></linearGradient>`;
    }
    const kpiParts = [];
    const kpiLabelParts = [];

    if (st === 'swiss' && !isFreeform) {
      extraDefs += `\n    <clipPath id="${uid}dynRibbon"><rect x="${stage.x}" y="${stage.y}" width="${stage.w}" height="${meta.kpiH}" rx="${rc}"/></clipPath>`;
      kpiParts.push(`    <rect id="Ribbon_Surface" x="${stage.x}" y="${stage.y}" width="${stage.w}" height="${meta.kpiH}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>`);
      kpiParts.push(`    <g clip-path="url(#${uid}dynRibbon)"><rect x="${stage.x}" y="${stage.y}" width="${kpiRects[0].w}" height="2.5" fill="${pal.brand}"/></g>`);
    }

    kpiRects.forEach((kr, i) => {
      const sIdx = kr.slotIdx !== undefined ? kr.slotIdx : i;
      const slot = kpis[sIdx % kpis.length];
      const padX = kr.w < 190 ? 12 : (kr.w < 240 ? 15 : 18);
      const isHero = isFreeform ? Boolean(kr.isHero) : (useHeroFirst && i === 0);
      const isLast = i === kpiCountEff - 1 && kpiCountEff > 1;
      const titleFs = kr.w < 190 ? 8.5 : (kr.w < 235 ? 9.5 : 10.2);
      const maxTitleChars = Math.max(10, Math.floor((kr.w - padX * 2 - 30) / (titleFs * 0.62)));
      const maxSubChars = Math.max(12, Math.min(kr.w < 190 ? 20 : 34, Math.floor((kr.w - padX * 2) / 5.8)));
      const cleanTitle = slot.title.length > maxTitleChars ? slot.title.slice(0, maxTitleChars - 1) + '…' : slot.title;
      const cleanSub = slot.sub.length > maxSubChars ? slot.sub.slice(0, maxSubChars - 1) + '…' : slot.sub;

      zones.push({
        x: kr.x, y: kr.y, w: kr.w, h: kr.h,
        kind: isHero ? 'kpi-hero' : 'kpi',
        label: isHero ? `KPI 0${sIdx + 1} HERO` : `KPI 0${sIdx + 1}`,
        padX,
        slotIdx: sIdx,
        _ffId: kr._ffId || null
      });

      const iconSize = kr.w < 190 ? 13 : 15;
      const iconX = kr.x + kr.w - padX - (kr.w < 190 ? 10 : 14);
      const iconY = kr.y + (kr.h < 100 ? 22 : 26);
      const titleY = kr.y + (kr.h < 100 ? 24 : 27);
      const subY = kr.y + kr.h - (st === 'editorial' ? 11 : 13);

      if (st === 'swiss') {
        if (i > 0) kpiParts.push(`    <line x1="${kr.x}" y1="${kr.y + 14}" x2="${kr.x}" y2="${kr.y + kr.h - 14}" stroke="${border}" stroke-width="1"/>`);
        const icCol = i === 0 ? pal.brandText : (isLast ? pal.brand2Text : sub);
        kpiParts.push(`    ${renderIconAt(slot.icon, kr.x + kr.w - padX - 8, kr.y + 20, 13, icCol, 1.5)}`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + 23}" font-size="${Math.min(10, titleFs)}" font-weight="700" fill="${i === 0 ? pal.brandText : sub}" letter-spacing="0.6">0${i + 1} · ${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + kr.h - 14}" font-size="9" fill="${sub}">${escXml(cleanSub)}</text>`);
      } else if (st === 'glass') {
        if (isHero) {
          extraDefs += `\n    <clipPath id="${uid}dynHero"><rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}"/></clipPath>`;
          kpiParts.push(`    <g id="Dyn_KPI_01_Hero"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="url(#${uid}hero)" stroke="#FFFFFF" stroke-opacity="${isDark ? 0.32 : 0.48}" stroke-width="1.25"/>
      <g clip-path="url(#${uid}dynHero)">
        <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" fill="url(#${uid}glint)"/>
        <circle cx="${kr.x + kr.w - 18}" cy="${kr.y + kr.h - 12}" r="56" fill="#FFFFFF" fill-opacity="0.10"/>
      </g>
      <circle cx="${iconX}" cy="${iconY}" r="${kr.w < 190 ? 12 : 14}" fill="${pal.inkOnBrand}" fill-opacity="0.16" stroke="${pal.inkOnBrand}" stroke-opacity="0.28" stroke-width="1"/>
      ${renderIconAt(slot.icon, iconX, iconY, iconSize, pal.inkOnBrand, 1.6)}
      <line x1="${kr.x + padX}" y1="${kr.y + kr.h - 30}" x2="${kr.x + kr.w - padX}" y2="${kr.y + kr.h - 30}" stroke="${heroDiv}" stroke-width="1"/>
    </g>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${titleY}" font-size="${titleFs}" font-weight="700" fill="${pal.inkOnBrand}" fill-opacity="0.92" letter-spacing="0.4">${escXml(cleanTitle)}</text>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" font-weight="500" fill="${pal.inkOnBrand}" fill-opacity="0.78">${escXml(cleanSub)}</text>`);
        } else {
          const badgeFill = i === 1 ? pal.brand : (isLast ? pal.brand2 : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.72)'));
          const badgeOp = (i === 1 || isLast) ? (isDark ? 0.18 : 0.11) : 1;
          const icCol = i === 1 ? pal.brandText : (isLast ? pal.brand2Text : (isDark ? '#CBD5E1' : '#334155'));
          kpiParts.push(`    <g id="Dyn_KPI_0${i + 1}"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="url(#${uid}pane)" stroke="url(#${uid}rim)" stroke-width="1.25"/>
      <line x1="${kr.x + rc}" y1="${kr.y + 1}" x2="${kr.x + kr.w - rc}" y2="${kr.y + 1}" stroke="url(#${uid}topedge)" stroke-width="1.2"/>
      <circle cx="${iconX}" cy="${iconY}" r="${kr.w < 190 ? 12 : 14}" fill="${badgeFill}" fill-opacity="${badgeOp}" stroke="${isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.88)'}" stroke-width="1"/>
      ${renderIconAt(slot.icon, iconX, iconY, iconSize, icCol, 1.6)}
      <line x1="${kr.x + padX}" y1="${kr.y + kr.h - 30}" x2="${kr.x + kr.w - padX}" y2="${kr.y + kr.h - 30}" stroke="${divLine}" stroke-width="1"/>
    </g>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${titleY}" font-size="${titleFs}" font-weight="700" fill="${icCol}" letter-spacing="0.4">${escXml(cleanTitle)}</text>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" fill="${sub}">${escXml(cleanSub)}</text>`);
        }
      } else if (st === 'monochrome') {
        if (isHero) {
          kpiParts.push(`    <rect id="Dyn_KPI_01_Anchor" x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${pal.brand}"/>
    ${renderIconAt(slot.icon, iconX, iconY, iconSize, pal.inkOnBrand, 1.5)}`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${titleY}" font-size="${titleFs}" font-weight="700" fill="${pal.inkOnBrand}" fill-opacity="0.88" letter-spacing="0.7">${escXml(cleanTitle)}</text>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" fill="${pal.inkOnBrand}" fill-opacity="0.74">${escXml(cleanSub)}</text>`);
        } else {
          const topCol = i === 1 ? strongRule : (isLast ? pal.brand2 : border);
          const icCol = i === 1 ? pal.brandText : (isLast ? pal.brand2Text : sub);
          kpiParts.push(`    <rect id="Dyn_KPI_0${i + 1}" x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1.2"/>
    <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="2.5" fill="${topCol}"/>
    ${renderIconAt(slot.icon, iconX, iconY, iconSize, icCol, 1.5)}`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${titleY}" font-size="${titleFs}" font-weight="700" fill="${sub}" letter-spacing="0.7">${escXml(cleanTitle)}</text>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" fill="${sub}">${escXml(cleanSub)}</text>`);
        }
      } else if (st === 'editorial') {
        const isAcc = i === 0 || isLast;
        extraDefs += `\n    <clipPath id="${uid}dynEd${i}"><rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}"/></clipPath>`;
        kpiParts.push(`    <g id="Dyn_KPI_0${i + 1}"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <g clip-path="url(#${uid}dynEd${i})">
        <rect x="${kr.x}" y="${kr.y + kr.h - 27}" width="${kr.w}" height="27" fill="${isAcc ? pal.brand : (isDark ? '#0E131B' : '#F8F9FA')}" fill-opacity="${isAcc ? (isDark ? 0.12 : 0.065) : 1}"/>
        <line x1="${kr.x}" y1="${kr.y + kr.h - 27}" x2="${kr.x + kr.w}" y2="${kr.y + kr.h - 27}" stroke="${isAcc ? pal.brand : divLine}" stroke-opacity="${isAcc ? (isDark ? 0.25 : 0.16) : 1}" stroke-width="1"/>
      </g>
      <circle cx="${kr.x + padX}" cy="${kr.y + 21}" r="3" fill="${isAcc ? pal.brand : (isDark ? '#64748B' : '#475569')}"/>
      <rect x="${iconX - 13}" y="${kr.y + 11}" width="26" height="26" rx="${Math.max(4, rp - 1)}" fill="${isAcc ? pal.brand : (isDark ? '#1B2332' : '#F3F4F6')}" fill-opacity="${isAcc ? (isDark ? 0.16 : 0.09) : 1}"/>
      ${renderIconAt(slot.icon, iconX, kr.y + 24, iconSize - 1, isAcc ? pal.brandText : (isDark ? '#94A3B8' : '#334155'), 1.55)}
    </g>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX + 10}" y="${kr.y + 25}" font-size="${titleFs}" font-weight="700" fill="${isAcc ? pal.brandText : (isDark ? '#CBD5E1' : '#334155')}" letter-spacing="0.4">${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" font-weight="${isAcc ? 600 : 500}" fill="${isAcc ? pal.brandText : sub}">${escXml(cleanSub)}</text>`);
      } else if (st === 'vertical') {
        const isAcc = i === 0 || isLast;
        if (isAcc) extraDefs += `\n    <clipPath id="${uid}dynVk${i}"><rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}"/></clipPath>`;
        kpiParts.push(`    <g id="Dyn_KPI_0${i + 1}"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${isAcc ? pal.brand : border}" stroke-opacity="${isAcc ? (isDark ? 0.36 : 0.24) : 1}" stroke-width="1"/>${isAcc ? `
      <g clip-path="url(#${uid}dynVk${i})"><rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="3" fill="${pal.brand}"/></g>` : ''}
      <rect x="${kr.x + padX}" y="${kr.y + 12}" width="24" height="17" rx="4" fill="${isAcc ? pal.brand : (isDark ? '#1B2335' : '#F1F5F9')}" fill-opacity="${isAcc ? (isDark ? 0.18 : 0.11) : 1}"/>
      <text x="${kr.x + padX + 12}" y="${kr.y + 24}" text-anchor="middle" font-family="Consolas, Menlo, monospace" font-size="9" font-weight="700" fill="${isAcc ? pal.brandText : sub}">0${i + 1}</text>
      <rect x="${kr.x + kr.w - padX - 24}" y="${kr.y + 10}" width="24" height="24" rx="6" fill="${isAcc ? pal.brand : (isDark ? '#1B2335' : '#F1F5F9')}" fill-opacity="${isAcc ? (isDark ? 0.16 : 0.09) : 1}"/>
      ${renderIconAt(slot.icon, kr.x + kr.w - padX - 12, kr.y + 22, 13, isAcc ? pal.brandText : sub, 1.55)}${kr.h >= 118 ? `
      <line x1="${kr.x + padX}" y1="${kr.y + kr.h - 28}" x2="${kr.x + kr.w - padX}" y2="${kr.y + kr.h - 28}" stroke="${divLine}" stroke-width="1"/>` : ''}
    </g>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX + 32}" y="${kr.y + 24}" font-size="10" font-weight="700" fill="${isAcc ? pal.brandText : (isDark ? '#CBD5E1' : '#334155')}" letter-spacing="0.4">${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + kr.h - 11}" font-size="9" fill="${sub}">${escXml(cleanSub)}</text>`);
      } else if (st === 'triangles') {
        const isAcc = i === 1 || i === 2 || (effKpis <= 2 && i === 0);
        kpiParts.push(`    <g id="Dyn_KPI_0${i + 1}"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <rect x="${kr.x + padX}" y="${kr.y + kr.h - 12}" width="${kr.w - padX * 2}" height="2.5" rx="1.25" fill="${isAcc ? pal.brand : (isDark ? '#334155' : '#CBD5E1')}"/>
      <rect x="${iconX - 12}" y="${kr.y + 12}" width="24" height="24" rx="${Math.max(4, rp - 1)}" fill="${isAcc ? pal.brand : (isDark ? '#1D2432' : '#F3F4F6')}" fill-opacity="${isAcc ? (isDark ? 0.16 : 0.09) : 1}"/>
      ${renderIconAt(slot.icon, iconX, kr.y + 24, 13, isAcc ? pal.brandText : (isDark ? '#94A3B8' : '#374151'), 1.55)}
    </g>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + 23}" font-size="${titleFs}" font-weight="700" fill="${isAcc ? pal.brandText : ink}" letter-spacing="0.3">${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + 35}" font-size="8.4" fill="${sub}">${escXml(cleanSub)}</text>`);
      } else if (st === 'terminal') {
        const accentTop = i === 0 ? pal.brand : (isLast ? pal.brand2 : border);
        const icCol = i === 0 ? pal.brandText : (isLast ? pal.brand2Text : sub);
        kpiParts.push(`    <rect id="Dyn_KPI_0${i + 1}" x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="2.5" fill="${accentTop}"/>
    ${renderIconAt(slot.icon, iconX, kr.y + 22, 13, icCol, 1.5)}`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + 23}" font-family="Consolas, monospace" font-size="${Math.min(9.2, titleFs)}" font-weight="700" fill="${i === 0 ? pal.brandText : sub}" letter-spacing="0.4">${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + kr.h - 13}" font-size="8.6" fill="${sub}">${escXml(cleanSub)}</text>`);
      } else if (st === 'banner') {
        const topAcc = i === 0 ? pal.brand : (isLast ? pal.brand2 : border);
        kpiParts.push(`    <g id="Dyn_KPI_0${i + 1}"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <rect x="${kr.x + padX}" y="${kr.y}" width="${Math.min(44, Math.round(kr.w * 0.22))}" height="3" fill="${topAcc}"/>
      <rect x="${iconX - 14}" y="${kr.y + 13}" width="28" height="28" rx="${rp}" fill="${pal.brand}" fill-opacity="${isDark ? 0.18 : 0.10}"/>
      ${renderIconAt(slot.icon, iconX, kr.y + 27, iconSize - 1, pal.brandText, 1.5)}
    </g>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + 26}" font-size="${titleFs}" font-weight="700" fill="${i === 0 ? pal.brandText : sub}" letter-spacing="0.5">${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" fill="${sub}">${escXml(cleanSub)}</text>`);
      } else if (st === 'slicer') {
        const icCol = i === 0 ? pal.brandText : (isLast ? pal.brand2Text : sub);
        kpiParts.push(`    <rect id="Dyn_KPI_0${i + 1}" x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${i === 0 ? pal.brand : border}" stroke-opacity="${i === 0 ? 0.55 : 1}" stroke-width="${i === 0 ? 1.2 : 1}"/>${i === 0 ? `
    <rect x="${kr.x}" y="${kr.y + 14}" width="3.5" height="${kr.h - 28}" rx="2" fill="${pal.brand}"/>` : ''}
    ${renderIconAt(slot.icon, iconX, kr.y + 25, iconSize, icCol, 1.5)}`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + 25}" font-size="${titleFs}" font-weight="700" fill="${i === 0 ? pal.brandText : sub}" letter-spacing="0.5">${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" fill="${sub}">${escXml(cleanSub)}</text>`);
      } else if (st === 'horizon') {
        const wellBg = isDark ? '#1B254B' : '#F4F7FE';
        const cX = kr.x + kr.w - (kr.w < 190 ? 20 : 24);
        const cY = kr.y + (kr.h < 95 ? 24 : 28);
        kpiParts.push(`    <g id="Dyn_KPI_0${i + 1}"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <circle cx="${cX}" cy="${cY}" r="${kr.w < 190 ? 13 : 15}" fill="${i === 0 ? pal.brand : wellBg}"/>
      ${renderIconAt(slot.icon, cX, cY, iconSize - 1, i === 0 ? pal.inkOnBrand : pal.brandText, 1.6)}
    </g>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + (kr.h < 95 ? 22 : 25)}" font-size="${titleFs}" font-weight="700" fill="${sub}" letter-spacing="0.4">${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${kr.y + kr.h - 10}" font-size="8.5" fill="${sub}">${escXml(cleanSub)}</text>`);
      } else if (st === 'pastel') {
        const pFills = isDark
          ? ['#2C1722', '#2B2214', '#132820', '#231932', '#142433', '#2E1A2A']
          : ['#FFE2E5', '#FFF4DE', '#DCFCE7', '#F3E8FF', '#E0F2FE', '#FCE7F3'];
        const pCircles = ['#FA5A7D', '#FF947A', '#3CD856', '#BF83FF', '#38BDF8', '#EC4899'];
        kpiParts.push(`    <g id="Dyn_KPI_0${i + 1}"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${pFills[i % pFills.length]}" stroke="${border}" stroke-width="1"/>
      <circle cx="${iconX}" cy="${kr.y + 24}" r="${kr.w < 190 ? 12 : 14}" fill="${pCircles[i % pCircles.length]}"/>
      ${renderIconAt(slot.icon, iconX, kr.y + 24, iconSize - 1, '#FFFFFF', 1.6)}
    </g>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${titleY}" font-size="${titleFs}" font-weight="700" fill="${ink}" letter-spacing="0.3">${escXml(cleanTitle)}</text>`);
        kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" fill="${sub}">${escXml(cleanSub)}</text>`);
      } else {
        // bento / sidebar
        if (isHero) {
          extraDefs += `\n    <clipPath id="${uid}dynHero"><rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}"/></clipPath>`;
          kpiParts.push(`    <g id="Dyn_KPI_01_Hero"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="url(#${uid}dynHeroGrad)"/>
      <g clip-path="url(#${uid}dynHero)">
        <circle cx="${kr.x + kr.w - 14}" cy="${kr.y + kr.h - 10}" r="58" fill="#FFFFFF" fill-opacity="0.09"/>
      </g>
      <rect x="${iconX - 13}" y="${kr.y + 13}" width="26" height="26" rx="${rp}" fill="${pal.inkOnBrand}" fill-opacity="0.16"/>
      ${renderIconAt(slot.icon, iconX, kr.y + 26, iconSize - 1, pal.inkOnBrand, 1.6)}
      <line x1="${kr.x + padX}" y1="${kr.y + kr.h - 29}" x2="${kr.x + kr.w - padX}" y2="${kr.y + kr.h - 29}" stroke="${heroDiv}" stroke-width="1"/>
    </g>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${titleY}" font-size="${titleFs}" font-weight="700" fill="${pal.inkOnBrand}" fill-opacity="0.90" letter-spacing="0.4">${escXml(cleanTitle)}</text>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" font-weight="500" fill="${pal.inkOnBrand}" fill-opacity="0.78">${escXml(cleanSub)}</text>`);
        } else {
          const icCol = i === 1 ? pal.brandText : (isLast ? pal.brand2Text : (isDark ? '#94A3B8' : '#334155'));
          const bgCol = i === 1 ? pal.brand : (isLast ? pal.brand2 : (isDark ? '#1B2435' : '#F1F5F9'));
          const bgOp = (i === 1 || isLast) ? (isDark ? 0.16 : 0.09) : 1;
          kpiParts.push(`    <g id="Dyn_KPI_0${i + 1}"${shAttr}>
      <rect x="${kr.x}" y="${kr.y}" width="${kr.w}" height="${kr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <rect x="${iconX - 13}" y="${kr.y + 13}" width="26" height="26" rx="${rp}" fill="${bgCol}" fill-opacity="${bgOp}"/>
      ${renderIconAt(slot.icon, iconX, kr.y + 26, iconSize - 1, icCol, 1.55)}
      <line x1="${kr.x + padX}" y1="${kr.y + kr.h - 29}" x2="${kr.x + kr.w - padX}" y2="${kr.y + kr.h - 29}" stroke="${divLine}" stroke-width="1"/>
    </g>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${titleY}" font-size="${titleFs}" font-weight="700" fill="${icCol}" letter-spacing="0.4">${escXml(cleanTitle)}</text>`);
          kpiLabelParts.push(`    <text x="${kr.x + padX}" y="${subY}" font-size="9" fill="${sub}">${escXml(cleanSub)}</text>`);
        }
      }
    });

    kpiBody = `\n  <g id="03_Custom_KPI_Layer">\n${kpiParts.join('\n')}\n  </g>`;
    kpiLabels = '\n' + kpiLabelParts.join('\n');
  }

  // 2. CHART PANELS LAYER (parametric 1..6 OR freeform customZones)
  const ffCharts = isFreeform ? customZones.filter(z => z.kind !== 'kpi' && z.kind !== 'kpi-hero' && z.kind !== 'slicers') : [];
  const chartGap = effGap;
  const chartRects = isFreeform
    ? ffCharts.map(z => ({ x: z.x, y: z.y, w: z.w, h: z.h, kind: z.kind, slotIdx: z.slotIdx, _ffId: z.id }))
    : computeChartRects(chartStage.x, chartStage.y, chartStage.w, chartStage.h, effCharts, chartLayout, chartGap);
  const chartParts = [];
  const chartLabelParts = [];
  const cSlots = (state.chartSlots && state.chartSlots.length) ? state.chartSlots : DEFAULT_CHART_SLOTS();

  chartRects.forEach((cr, i) => {
    const sIdx = cr.slotIdx !== undefined ? cr.slotIdx : i;
    const cs = cSlots[sIdx % cSlots.length];
    const headH = cr.h < 220 ? 56 : 64;
    const divY = cr.y + headH - 8;
    const isLast = i === effCharts - 1;
    const titleFs = cr.w < 260 ? 11.5 : 13;
    const maxChTitle = Math.max(15, Math.floor((cr.w - 44) / (titleFs * 0.56)));
    const maxChSub = Math.max(18, Math.floor((cr.w - 44) / 5.2));
    const rawTitle = st === 'monochrome' ? cs.title.toUpperCase() : cs.title;
    const cTitle = rawTitle.length > maxChTitle ? rawTitle.slice(0, maxChTitle - 1) + '…' : rawTitle;
    const cSub = cs.sub.length > maxChSub ? cs.sub.slice(0, maxChSub - 1) + '…' : cs.sub;
    const barCol = i === 0 ? pal.brand : (i === 1 ? pal.brand2 : (isDark ? '#64748B' : '#334155'));

    const isDarkIsland = (st === 'horizon' && i === 0);
    zones.push({
      x: cr.x, y: cr.y, w: cr.w, h: cr.h,
      kind: cs.kind || cr.kind || 'trend',
      label: `CHART 0${sIdx + 1}`,
      headH,
      forceDarkSample: isDarkIsland,
      slotIdx: sIdx,
      _ffId: cr._ffId || null
    });

    if (st === 'horizon' && isDarkIsland) {
      chartParts.push(`    <g id="Dyn_Chart_0${i + 1}"${shAttr}>
      <rect x="${cr.x}" y="${cr.y}" width="${cr.w}" height="${cr.h}" rx="${rc}" fill="url(#${uid}island)" stroke="${pal.brand}" stroke-opacity="0.28" stroke-width="1"/>
      <line x1="${cr.x + 20}" y1="${divY}" x2="${cr.x + cr.w - 20}" y2="${divY}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
    </g>`);
    } else if (st === 'glass') {
      const fillUrl = (isLast && effCharts >= 3) ? `${uid}spot` : `${uid}pane`;
      chartParts.push(`    <g id="Dyn_Chart_0${i + 1}"${shAttr}>
      <rect x="${cr.x}" y="${cr.y}" width="${cr.w}" height="${cr.h}" rx="${rc}" fill="url(#${fillUrl})" stroke="url(#${uid}rim)" stroke-width="1.25"/>
      <line x1="${cr.x + rc}" y1="${cr.y + 1}" x2="${cr.x + cr.w - rc}" y2="${cr.y + 1}" stroke="url(#${uid}topedge)" stroke-width="1.2"/>
      <rect x="${cr.x + 20}" y="${cr.y + 14}" width="20" height="3" rx="1.5" fill="${barCol}"/>
      <line x1="${cr.x + 20}" y1="${divY}" x2="${cr.x + cr.w - 20}" y2="${divY}" stroke="${divLine}" stroke-width="1"/>
    </g>`);
    } else if (st === 'monochrome') {
      chartParts.push(`    <g id="Dyn_Chart_0${i + 1}">
      <rect x="${cr.x}" y="${cr.y}" width="${cr.w}" height="${cr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1.2"/>${(isLast && effCharts >= 2) ? `
      <rect x="${cr.x}" y="${cr.y}" width="3" height="${cr.h}" fill="${pal.brand}"/>` : ''}
      <line x1="${cr.x + 18}" y1="${divY}" x2="${cr.x + cr.w - 18}" y2="${divY}" stroke="${border}" stroke-width="1"/>
    </g>`);
    } else if (st === 'terminal') {
      chartParts.push(`    <g id="Dyn_Chart_0${i + 1}">
      <rect x="${cr.x}" y="${cr.y}" width="${cr.w}" height="${cr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>${i === 0 ? `
      <rect x="${cr.x}" y="${cr.y}" width="${Math.min(140, Math.round(cr.w * 0.25))}" height="2.5" fill="${pal.brand}"/>` : ''}
      <line x1="${cr.x + 18}" y1="${divY}" x2="${cr.x + cr.w - 18}" y2="${divY}" stroke="${border}" stroke-width="1" stroke-opacity="0.6"/>
    </g>`);
    } else if (st === 'swiss') {
      chartParts.push(`    <g id="Dyn_Chart_0${i + 1}">
      <rect x="${cr.x}" y="${cr.y}" width="${cr.w}" height="${cr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <line x1="${cr.x + 18}" y1="${divY}" x2="${cr.x + cr.w - 18}" y2="${divY}" stroke="${divLine}" stroke-width="1"/>
    </g>`);
    } else if (st === 'banner' || st === 'slicer') {
      const shC = (st === 'banner' && effKpis === 0 && cr.y < 172) ? shAttr : '';
      chartParts.push(`    <g id="Dyn_Chart_0${i + 1}"${shC}>
      <rect x="${cr.x}" y="${cr.y}" width="${cr.w}" height="${cr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <line x1="${cr.x + 18}" y1="${divY}" x2="${cr.x + cr.w - 18}" y2="${divY}" stroke="${divLine}" stroke-width="1" stroke-opacity="0.7"/>
    </g>`);
    } else {
      // bento / editorial / vertical / triangles / sidebar
      chartParts.push(`    <g id="Dyn_Chart_0${i + 1}"${shAttr}>
      <rect x="${cr.x}" y="${cr.y}" width="${cr.w}" height="${cr.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>${['bento', 'editorial', 'sidebar'].includes(st) ? `
      <rect x="${cr.x + 20}" y="${cr.y + 14}" width="18" height="2.5" rx="1.25" fill="${barCol}"/>` : ''}
      <line x1="${cr.x + 20}" y1="${divY}" x2="${cr.x + cr.w - 20}" y2="${divY}" stroke="${divLine}" stroke-width="1"/>
    </g>`);
    }

    const tx = cr.x + (['monochrome', 'terminal', 'swiss', 'banner', 'slicer'].includes(st) ? 18 : 20);
    const ty = cr.y + (['glass', 'bento', 'editorial', 'sidebar'].includes(st) ? 33 : 27);
    const chInk = isDarkIsland ? '#FFFFFF' : ink;
    const chSub = isDarkIsland ? '#A3AED0' : sub;
    chartLabelParts.push(`    <text x="${tx}" y="${ty}" font-size="${titleFs}" font-weight="700" fill="${chInk}"${st === 'monochrome' ? ' letter-spacing="0.3"' : ''}>${escXml(cTitle)}</text>`);
    chartLabelParts.push(`    <text x="${tx}" y="${ty + 14}" font-size="9.2" fill="${chSub}">${escXml(cSub)}</text>`);
  });

  if (meta.footerLineY) {
    chartParts.push(`    <line x1="${stage.x}" y1="${meta.footerLineY}" x2="${stage.x + stage.w}" y2="${meta.footerLineY}" stroke="${border}" stroke-width="1"/>`);
  }

  const chartsBody = `\n  <g id="04_Custom_Charts_Layer">\n${chartParts.join('\n')}\n  </g>`;
  const finalDefs = extraDefs ? res.defs.replace('</defs>', `${extraDefs}\n  </defs>`) : res.defs;
  const finalLabelsInner = `${shellLabels}${kpiLabels}\n${chartLabelParts.join('\n')}`;

  return {
    defs: finalDefs,
    body: `${shellBody}${kpiBody}${chartsBody}`,
    labels: wrapLabelsGroup(showLabels, finalLabelsInner),
    zones
  };
}

const COMPANY_LOGO_SLOTS = {
  glass:      { groupId: 'Header_Logo',       x: 48, y: 32, w: 32, h: 32, rx: 9, titleShiftX: 92,  maxWideW: 128, onDarkBg: false, bannerBg: false },
  bento1:     { groupId: 'Header_Logo',       x: 32, y: 24, w: 38, h: 38, rx: 9, titleShiftX: 84,  maxWideW: 142, onDarkBg: false, bannerBg: false },
  bento2:     { groupId: 'Header_Logo',       x: 32, y: 24, w: 38, h: 38, rx: 9, titleShiftX: 84,  maxWideW: 142, onDarkBg: false, bannerBg: false },
  vertical:   { groupId: 'Header_Logo',       x: 32, y: 22, w: 36, h: 36, rx: 8, titleShiftX: 82,  maxWideW: 138, onDarkBg: false, bannerBg: false },
  sidebar:    { groupId: 'Sidebar_Logo',      x: 18, y: 24, w: 34, h: 34, rx: 8, wideBox: { x: 18, y: 22, w: 180, h: 38 }, hideSidebarBrandOnWide: true, onDarkBg: true, bannerBg: false },
  swiss:      { groupId: 'Header_Logo',       x: 32, y: 24, w: 28, h: 28, rx: 4, titleShiftX: 72,  maxWideW: 120, onDarkBg: false, bannerBg: false },
  terminal:   { groupId: 'Header_Logo',       x: 14, y: 18, w: 36, h: 36, rx: 5, maxWideW: 36, onDarkBg: true, bannerBg: false },
  banner:       { groupId: 'Header_Logo',       x: 32, y: 24, w: 38, h: 38, rx: 7, titleShiftX: 84,  maxWideW: 142, onDarkBg: false, bannerBg: true },
  slicer:       { groupId: 'Header_Logo',       x: 20, y: 20, w: 192, h: 48, rx: 7, fullBannerSlot: true, onDarkBg: false, bannerBg: true },
  crm_table:    { groupId: 'Header_Logo',       x: 20, y: 20, w: 34, h: 34, rx: 8, wideBox: { x: 18, y: 18, w: 160, h: 38 }, hideSidebarBrandOnWide: true, brandTextX: 64, onDarkBg: false, bannerBg: false },
  dual_rail:    { groupId: 'Header_Logo',       x: 14, y: 18, w: 36, h: 36, rx: 7, maxWideW: 36, onDarkBg: false, bannerBg: false },
  horizon_6:    { groupId: 'Header_Logo',       x: 20, y: 20, w: 34, h: 34, rx: 10, wideBox: { x: 18, y: 18, w: 156, h: 38 }, hideSidebarBrandOnWide: true, brandTextX: 62, onDarkBg: false, bannerBg: false }
};

const SAMPLE_COMPANY_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 40" fill="none">
  <rect x="2" y="4" width="32" height="32" rx="7" fill="#0EA5E9"/>
  <path d="M10 27V17L18 11L26 17V27H21V20.5H15V27H10Z" fill="#FFFFFF"/>
  <circle cx="18" cy="16.5" r="2.2" fill="#38BDF8"/>
  <text x="43" y="22" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="800" fill="#0EA5E9" letter-spacing="1.2">NORTHSTAR</text>
  <text x="43" y="33" font-family="Consolas, monospace" font-size="7.5" font-weight="700" fill="#94A3B8" letter-spacing="1.6">ANALYTICS CO.</text>
</svg>`;

const SVG_NAMED_COLORS = {
  white: '#FFFFFF', black: '#000000', red: '#FF0000', green: '#008000', blue: '#0000FF',
  navy: '#000080', teal: '#008080', cyan: '#00FFFF', aqua: '#00FFFF', lime: '#00FF00',
  yellow: '#FFFF00', gold: '#FFD700', orange: '#FFA500', darkorange: '#FF8C00', coral: '#FF7F50',
  tomato: '#FF6347', crimson: '#DC143C', purple: '#800080', indigo: '#4B0082', violet: '#EE82EE',
  magenta: '#FF00FF', pink: '#FFC0CB', hotpink: '#FF69B4', deeppink: '#FF1493',
  maroon: '#800000', darkred: '#8B0000', firebrick: '#B22222', brown: '#A52A2A', chocolate: '#D2691E',
  olive: '#808000', forestgreen: '#228B22', seagreen: '#2E8B57', darkgreen: '#006400', emerald: '#10B981',
  royalblue: '#4169E1', steelblue: '#4682B4', dodgerblue: '#1E90FF', skyblue: '#87CEEB', darkblue: '#00008B',
  turquoise: '#40E0D0', slategray: '#708090', slategrey: '#708090', gray: '#808080', grey: '#808080',
  darkgray: '#A9A9A9', silver: '#C0C0C0', dimgray: '#696969', charcoal: '#36454F'
};

function normalizeSvgColorToken(raw) {
  if (!raw) return null;
  const s = String(raw).trim().replace(/!important$/i, '').trim();
  if (!s) return null;
  const low = s.toLowerCase();
  if (low === 'none' || low === 'transparent' || low === 'currentcolor' || low === 'inherit' || low.startsWith('url(')) return null;

  // 3, 4, 6, or 8-digit hex
  const hm = low.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hm) {
    const h = hm[1];
    if (h.length === 3) return '#' + h.split('').map(c => c + c).join('').toUpperCase();
    if (h.length === 4) {
      if (parseInt(h[3] + h[3], 16) < 15) return null;
      return '#' + h.slice(0, 3).split('').map(c => c + c).join('').toUpperCase();
    }
    if (h.length === 8) {
      if (parseInt(h.slice(6, 8), 16) < 15) return null;
      return '#' + h.slice(0, 6).toUpperCase();
    }
    return '#' + h.toUpperCase();
  }

  // rgb(...) / rgba(...)
  const rm = low.match(/^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,\/]\s*([0-9.]+%?))?\s*\)$/);
  if (rm) {
    if (rm[4] !== undefined) {
      const a = rm[4].endsWith('%') ? parseFloat(rm[4]) / 100 : parseFloat(rm[4]);
      if (Number.isFinite(a) && a <= 0.05) return null;
    }
    const ch = (v) => v.endsWith('%') ? Math.round((parseFloat(v) / 100) * 255) : Math.round(parseFloat(v));
    return rgbToHex({ r: ch(rm[1]), g: ch(rm[2]), b: ch(rm[3]) });
  }

  // hsl(...) / hsla(...)
  const lm = low.match(/^hsla?\(\s*([0-9.-]+)(?:deg)?\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,\/]\s*([0-9.]+%?))?\s*\)$/);
  if (lm) {
    if (lm[4] !== undefined) {
      const a = lm[4].endsWith('%') ? parseFloat(lm[4]) / 100 : parseFloat(lm[4]);
      if (Number.isFinite(a) && a <= 0.05) return null;
    }
    return hslHex(parseFloat(lm[1]), parseFloat(lm[2]), parseFloat(lm[3]));
  }

  if (SVG_NAMED_COLORS[low]) return SVG_NAMED_COLORS[low];
  return null;
}

function extractColorsFromSvg(innerSvg, rootAttrs = '') {
  const combined = `${rootAttrs || ''} ${innerSvg || ''}`;
  const counts = new Map();
  const addToken = (tok, weight = 1) => {
    const hex = normalizeSvgColorToken(tok);
    if (!hex) return;
    counts.set(hex, (counts.get(hex) || 0) + weight);
  };

  // 1. Presentation attributes: fill, stroke, stop-color, flood-color
  const attrRe = /\b(?:fill|stroke|stop-color|flood-color|color)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = attrRe.exec(combined)) !== null) addToken(m[1], 2);

  // 2. CSS properties inside style="..." and <style>...</style>
  const cssRe = /\b(?:fill|stroke|stop-color|flood-color|color)\s*:\s*([^;}"']+)/gi;
  while ((m = cssRe.exec(combined)) !== null) addToken(m[1], 2);

  // Deduplicate near-identical colors (RGB distance < 18), ALWAYS ranking chromatic brand hues BEFORE neutrals (#000/#FFF/grays)
  const rawList = [...counts.entries()].map(([hex, count]) => {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb);
    const isNeutral = hsl.s < 14 || hsl.l <= 8 || hsl.l >= 94;
    const vibrancy = hsl.s * 0.72 + Math.max(0, 50 - Math.abs(hsl.l - 48)) * 0.45;
    const freqBoost = Math.min(count, 24) * 2.2;
    const score = isNeutral ? (freqBoost - Math.abs(hsl.l - 50) * 0.05) : (vibrancy + freqBoost);
    return { hex, count, rgb, hsl, isNeutral, score };
  }).sort((a, b) => {
    if (a.isNeutral !== b.isNeutral) return a.isNeutral ? 1 : -1;
    return b.score - a.score;
  });

  const deduped = [];
  for (const item of rawList) {
    const near = deduped.find(d => {
      const dr = d.rgb.r - item.rgb.r, dg = d.rgb.g - item.rgb.g, db = d.rgb.b - item.rgb.b;
      return Math.sqrt(dr * dr + dg * dg + db * db) < 18;
    });
    if (near) {
      near.count += item.count;
    } else {
      deduped.push(item);
    }
  }

  let brandIdx = 0;
  return deduped.slice(0, 8).map(c => {
    let role = 'Neutral';
    if (!c.isNeutral) {
      brandIdx++;
      role = brandIdx === 1 ? 'Brand' : (brandIdx === 2 ? 'Accent' : 'Hue');
    } else {
      role = c.hsl.l > 85 ? 'Light' : (c.hsl.l < 20 ? 'Ink' : 'Gray');
    }
    return { hex: c.hex, role, isNeutral: c.isNeutral, count: c.count };
  });
}

function parseAndSanitizeCompanySvg(rawText, fileName) {
  const src = String(rawText || '').trim();
  const match = src.match(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/i);
  if (!match) return { error: 'Invalid SVG — make sure the file contains a valid <svg>...</svg> tag.' };

  const attrs = match[1] || '';
  let inner = match[2] || '';

  // Strip dangerous tags, comments, event handlers, and javascript: URIs
  inner = inner
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|foreignObject|iframe|object|embed)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\b(xlink:)?href\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '')
    .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;')
    .trim();

  if (!inner) return { error: 'SVG is empty — no vector shapes found inside <svg>.' };

  let vbX = 0, vbY = 0, vbW = 100, vbH = 100;
  const vbMatch = attrs.match(/\bviewBox\s*=\s*["']([^"']+)["']/i);
  if (vbMatch) {
    const nums = vbMatch[1].trim().split(/[\s,]+/).map(Number);
    if (nums.length === 4 && nums.every(n => Number.isFinite(n)) && nums[2] > 0 && nums[3] > 0) {
      [vbX, vbY, vbW, vbH] = nums;
    }
  } else {
    const wMatch = attrs.match(/\bwidth\s*=\s*["']([0-9.]+)/i);
    const hMatch = attrs.match(/\bheight\s*=\s*["']([0-9.]+)/i);
    const pw = wMatch ? parseFloat(wMatch[1]) : 0;
    const ph = hMatch ? parseFloat(hMatch[1]) : 0;
    if (pw > 0 && ph > 0) { vbW = pw; vbH = ph; }
  }

  // Preserve inherited root stroke/fill presentation attributes (e.g. Lucide / outline SVGs)
  const keepAttrs = [];
  ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'clip-rule'].forEach(a => {
    const am = attrs.match(new RegExp(`\\b${a}\\s*=\\s*["']([^"']+)["']`, 'i'));
    if (am) keepAttrs.push(`${a}="${escXml(am[1])}"`);
  });

  const rootAttrsStr = keepAttrs.join(' ');
  const colors = extractColorsFromSvg(inner, attrs);

  return {
    svg: inner,
    name: String(fileName || 'company-logo.svg').slice(0, 48),
    viewBox: `${vbX} ${vbY} ${vbW} ${vbH}`,
    vbW: Math.round(vbW * 10) / 10,
    vbH: Math.round(vbH * 10) / 10,
    aspect: clamp(vbW / vbH, 0.35, 5.5),
    rootAttrs: rootAttrsStr,
    colors
  };
}

function scopeUploadedSvgInner(inner, prefix, monoColor, currentInk) {
  let out = String(inner || '');

  // 1. Scope every internal id="..." and its url(#...) / href="#..." references so Gallery & Split Compare never collide
  const idSet = new Set();
  out.replace(/\bid\s*=\s*["']([^"']+)["']/g, (_, id) => { idSet.add(id); return ''; });
  if (idSet.size) {
    idSet.forEach(oldId => {
      const esc = oldId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const nextId = `${prefix}${oldId}`;
      out = out
        .replace(new RegExp(`(\\bid\\s*=\\s*["'])${esc}(["'])`, 'g'), `$1${nextId}$2`)
        .replace(new RegExp(`url\\(\\s*['"]?#${esc}['"]?\\s*\\)`, 'g'), `url(#${nextId})`)
        .replace(new RegExp(`(\\b(?:xlink:)?href\\s*=\\s*["'])#${esc}(["'])`, 'g'), `$1#${nextId}$2`);
    });
  }

  // 2. Scope CSS class names inside <style> blocks (common in Adobe Illustrator SVGs)
  const clsMap = new Map();
  out = out.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (full, css) => {
    const scopedCss = css.replace(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)(?=[\s,{:.#\[])/g, (_, cls) => {
      const next = `${prefix}${cls}`;
      clsMap.set(cls, next);
      return `.${next}`;
    });
    return `<style>${scopedCss}</style>`;
  });
  if (clsMap.size) {
    out = out.replace(/\bclass\s*=\s*["']([^"']+)["']/g, (_, val) => {
      const mapped = val.split(/\s+/).map(c => clsMap.get(c) || c).join(' ');
      return `class="${mapped}"`;
    });
  }

  // 3. Apply Monochrome Auto-Contrast or resolve currentColor
  if (monoColor) {
    out = out
      .replace(/\bcurrentColor\b/gi, monoColor)
      .replace(/(\bfill\s*=\s*["'])(?!none\b|transparent\b|url\()([^"']+)(["'])/gi, `$1${monoColor}$3`)
      .replace(/(\bstroke\s*=\s*["'])(?!none\b|transparent\b|url\()([^"']+)(["'])/gi, `$1${monoColor}$3`)
      .replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (_, a, css, b) => {
        const recolored = css
          .replace(/(fill\s*:\s*)(?!none\b|transparent\b|url\()([^;}\s]+)/gi, `$1${monoColor}`)
          .replace(/(stroke\s*:\s*)(?!none\b|transparent\b|url\()([^;}\s]+)/gi, `$1${monoColor}`);
        return a + recolored + b;
      });
  } else if (currentInk) {
    out = out.replace(/\bcurrentColor\b/gi, currentInk);
  }

  return out;
}

function replaceNamedGroup(svgStr, groupId, replacement) {
  const openTag = `<g id="${groupId}"`;
  const start = svgStr.indexOf(openTag);
  if (start < 0) return svgStr;
  let pos = svgStr.indexOf('>', start);
  if (pos < 0) return svgStr;
  pos += 1;
  let depth = 1;
  const tagRe = /<\/?g\b[^>]*>/g;
  tagRe.lastIndex = pos;
  let m;
  while ((m = tagRe.exec(svgStr)) !== null) {
    if (m[0].startsWith('</g')) depth--;
    else if (!m[0].endsWith('/>')) depth++;
    if (depth === 0) {
      return svgStr.slice(0, start) + replacement + svgStr.slice(m.index + m[0].length);
    }
  }
  return svgStr;
}

function applyCompanyLogoToCanvas(tpl, res, opts) {
  const logo = state.companyLogo;
  if (!logo || !logo.svg) return res;
  const slot = COMPANY_LOGO_SLOTS[tpl.id];
  if (!slot) return res;

  const { pal, isDark, uid, radius } = opts;
  const frame = logo.frame || 'clean';
  const sizeMul = logo.size === 'sm' ? 0.72 : (logo.size === 'lg' ? 0.98 : 0.86);
  const isWide = logo.aspect > 1.45;
  const rx = rad(slot.rx, radius, slot.rx + 4);

  let boxX = slot.x, boxY = slot.y, boxW = slot.w, boxH = slot.h;
  let labelShiftX = 0;
  let hideWideBrandText = false;
  let slicerShiftText = false;

  if (slot.fullBannerSlot) {
    // Slicer left rail header card (x:20, y:20, w:192, h:48)
    if (isWide) {
      hideWideBrandText = true;
    } else {
      boxX = 26; boxY = 26; boxW = 36; boxH = 36;
      slicerShiftText = true;
    }
  } else if (slot.wideBox && isWide) {
    // Enterprise Sidebar top brand slot
    boxX = slot.wideBox.x; boxY = slot.wideBox.y; boxW = slot.wideBox.w; boxH = slot.wideBox.h;
    hideWideBrandText = Boolean(slot.hideSidebarBrandOnWide);
  } else if (isWide && slot.maxWideW && slot.maxWideW > slot.w) {
    boxW = clamp(Math.round(slot.h * Math.min(logo.aspect, 3.4)), slot.w, slot.maxWideW);
    labelShiftX = boxW - slot.w;
  }

  const onDarkSurface = (opts.navIsDark !== null && opts.navIsDark !== undefined) ? opts.navIsDark : (slot.onDarkBg || isDark);
  const defaultInk = (opts.navIsDark !== null && opts.navIsDark !== undefined)
    ? (opts.navIsDark ? '#F8FAFC' : '#0F172A')
    : (slot.bannerBg ? pal.inkOnBrand : (onDarkSurface ? '#F8FAFC' : '#0F172A'));
  const monoColor = frame === 'mono'
    ? ((opts.navIsDark !== null && opts.navIsDark !== undefined)
      ? (opts.navIsDark ? '#F8FAFC' : '#0F172A')
      : (slot.bannerBg ? pal.inkOnBrand : (onDarkSurface ? '#F8FAFC' : '#0F172A')))
    : null;

  let bgRect = '';
  let padRatio = sizeMul;
  if (slot.fullBannerSlot && !isWide) {
    // Keep slicer brand pill behind square logo + shifted text
    bgRect = `<rect x="${slot.x}" y="${slot.y}" width="${slot.w}" height="${slot.h}" rx="${rx}" fill="${pal.brand}"/>`;
    if (frame === 'pill') {
      bgRect += `\n      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="${Math.max(4, rx - 2)}" fill="#FFFFFF" fill-opacity="0.96"/>`;
      padRatio = sizeMul * 0.88;
    } else if (frame === 'badge') {
      bgRect += `\n      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="${Math.max(4, rx - 2)}" fill="${pal.inkOnBrand}" fill-opacity="0.18"/>`;
      padRatio = sizeMul * 0.88;
    }
  } else if (frame === 'badge') {
    bgRect = `<rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="${rx}" fill="${pal.brand}"/>`;
    padRatio = sizeMul * 0.84;
  } else if (frame === 'pill') {
    bgRect = `<rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="${rx}" fill="#FFFFFF" fill-opacity="0.96" stroke="rgba(15,23,42,0.10)" stroke-width="1"/>`;
    padRatio = sizeMul * 0.84;
  } else if (slot.fullBannerSlot && isWide) {
    bgRect = `<rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="${rx}" fill="${frame === 'mono' ? pal.brand : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)')}" stroke="${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}" stroke-width="1"/>`;
    padRatio = sizeMul * 0.86;
  }

  const innerW = Math.max(12, Math.round(boxW * padRatio * 10) / 10);
  const innerH = Math.max(12, Math.round(boxH * padRatio * 10) / 10);
  const innerX = Math.round((boxX + (boxW - innerW) / 2) * 10) / 10;
  const innerY = Math.round((boxY + (boxH - innerH) / 2) * 10) / 10;

  const effMono = frame === 'mono'
    ? ((opts.navIsDark !== null && opts.navIsDark !== undefined)
      ? (opts.navIsDark ? '#F8FAFC' : '#0F172A')
      : (slot.bannerBg ? pal.inkOnBrand : (onDarkSurface ? '#F8FAFC' : '#0F172A')))
    : null;
  const effInk = frame === 'pill' ? '#0F172A' : (frame === 'badge' ? pal.inkOnBrand : defaultInk);
  const scopedInner = scopeUploadedSvgInner(logo.svg, `${uid}cl_`, effMono, effInk);
  const rootGAttrs = `${logo.rootAttrs ? ' ' + logo.rootAttrs : ''}${effMono ? ` fill="${effMono}" color="${effMono}"` : ` color="${effInk}"`}`;

  const mountedGroup = `<g id="${slot.groupId}">
      ${bgRect}
      <svg x="${innerX}" y="${innerY}" width="${innerW}" height="${innerH}" viewBox="${logo.viewBox}" preserveAspectRatio="xMidYMid meet">
        <g${rootGAttrs}>${scopedInner}</g>
      </svg>
    </g>`;

  let newBody = replaceNamedGroup(res.body, slot.groupId, mountedGroup);
  let newLabels = res.labels;

  // Optional subtle background watermark
  if (logo.watermark) {
    const wmW = Math.min(340, Math.round(220 * clamp(logo.aspect, 0.8, 1.8)));
    const wmH = Math.round(wmW / logo.aspect);
    const wmX = Math.round((1280 - wmW) / 2);
    const wmY = Math.round((720 - wmH) / 2);
    const wmInk = isDark ? '#FFFFFF' : '#0F172A';
    const wmInner = scopeUploadedSvgInner(logo.svg, `${uid}wm_`, wmInk, wmInk);
    const wmMarkup = `\n  <g id="01B_Company_Watermark" opacity="${isDark ? '0.055' : '0.05'}" pointer-events="none">
    <svg x="${wmX}" y="${wmY}" width="${wmW}" height="${wmH}" viewBox="${logo.viewBox}" preserveAspectRatio="xMidYMid meet">
      <g${logo.rootAttrs ? ' ' + logo.rootAttrs : ''} fill="${wmInk}" color="${wmInk}">${wmInner}</g>
    </svg>
  </g>`;
    let gIns = newBody.indexOf('<g id="02_');
    if (gIns < 0) gIns = newBody.indexOf('<g id="03_');
    if (gIns > 0) newBody = newBody.slice(0, gIns) + wmMarkup.trimStart() + '\n\n  ' + newBody.slice(gIns);
  }

  // Adjust header labels cleanly for wide company wordmarks or slicer square icon
  if (labelShiftX > 0 && slot.titleShiftX) {
    const newX = slot.titleShiftX + labelShiftX;
    newLabels = newLabels.replace(new RegExp(`(<text\\s+x=")${slot.titleShiftX}("\\s+y="(?:3[0-9]|4[0-9]|5[0-9]|6[0-9])")`, 'g'), `$1${newX}$2`);
  } else if (hideWideBrandText && slot.brandTextX) {
    newLabels = newLabels.replace(new RegExp(`\\s*<text x="${slot.brandTextX}" y="(?:3[0-9]|4[0-9]|5[0-9])"[^>]*>[\\s\\S]*?<\\/text>`, 'g'), '');
  } else if (hideWideBrandText && tpl.id === 'sidebar') {
    newLabels = newLabels.replace(/\s*<text x="62" y="(?:39|53)"[^>]*>[\s\S]*?<\/text>/g, '');
  } else if (hideWideBrandText && tpl.id === 'slicer') {
    newLabels = newLabels.replace(/\s*<text x="36" y="(?:43|57)"[^>]*>[\s\S]*?<\/text>/g, '');
  } else if (slicerShiftText && tpl.id === 'slicer') {
    newLabels = newLabels.replace(/(<text\s+x=")36("\s+y="(?:43|57)")/g, '$170$2');
  }

  return Object.assign({}, res, { body: newBody, labels: newLabels });
}

function getSvgGradientAttrs(angle) {
  if (angle === '90')  return 'x1="0%" y1="0%" x2="100%" y2="0%"';
  if (angle === '180') return 'x1="0%" y1="0%" x2="0%" y2="100%"';
  if (angle === '45')  return 'x1="0%" y1="100%" x2="100%" y2="0%"';
  return 'x1="0%" y1="0%" x2="100%" y2="100%"';
}

function getCssGradientFromBg(type, c1, c2, angle) {
  if (type === 'solid') return c1;
  if (angle === 'radial') return `radial-gradient(circle at 28% 24%, ${c1} 0%, ${c2} 100%)`;
  const deg = angle === '90' ? '90deg' : (angle === '180' ? '180deg' : (angle === '45' ? '45deg' : '135deg'));
  return `linear-gradient(${deg}, ${c1}, ${c2})`;
}

function applyCanvasBackgroundOverride(tpl, res, opts) {
  if (state.bgType !== 'solid' && state.bgType !== 'gradient') return res;
  // In Split L/D Compare mode, only apply custom background to the matching polarity side so L/D comparison remains meaningful
  if (opts.isCompareSide) {
    const avgLum = state.bgType === 'solid'
      ? relLuminance(state.bgColor1)
      : (relLuminance(state.bgColor1) + relLuminance(state.bgColor2)) / 2;
    const customIsDark = avgLum < 0.24;
    if (customIsDark !== opts.isDark) return res;
  }

  const { pal, isDark, uid } = opts;
  const c1 = /^#[0-9a-fA-F]{6}$/.test(state.bgColor1) ? state.bgColor1.toUpperCase() : (isDark ? '#0B0F1A' : '#F8FAFC');
  const c2 = /^#[0-9a-fA-F]{6}$/.test(state.bgColor2) ? state.bgColor2.toUpperCase() : (isDark ? '#1B1438' : '#E2ECFA');
  const ang = state.bgAngle || '135';
  const wm = pal.washMul;

  let extraDefs = '';
  let fillRef = c1;
  if (state.bgType === 'gradient') {
    const gradId = `${uid}customBgGrad`;
    fillRef = `url(#${gradId})`;
    if (ang === 'radial') {
      extraDefs += `\n    <radialGradient id="${gradId}" cx="28%" cy="24%" r="86%">\n      <stop offset="0%" stop-color="${c1}"/>\n      <stop offset="100%" stop-color="${c2}"/>\n    </radialGradient>`;
    } else {
      extraDefs += `\n    <linearGradient id="${gradId}" ${getSvgGradientAttrs(ang)}>\n      <stop offset="0%" stop-color="${c1}"/>\n      <stop offset="100%" stop-color="${c2}"/>\n    </linearGradient>`;
    }
  }

  let sheenMarkup = '';
  if (state.bgKeepAmbient) {
    const sheenId = `${uid}customBgSheen`;
    extraDefs += `\n    <radialGradient id="${sheenId}" cx="88%" cy="8%" r="52%">\n      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.16 : 0.08, wm)}"/>\n      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>\n    </radialGradient>`;
    sheenMarkup = `\n    <rect id="BG_Custom_Sheen" x="0" y="0" width="1280" height="720" fill="url(#${sheenId})"/>`;
  }

  // Preserve structural template features that live inside 01_Background_Layer (banner hero)
  let specialInner = '';
  if (tpl.id === 'banner') {
    const bm = res.body.match(/<g clip-path="url\(#[^"]+bclip\)">[\s\S]*?<\/g>/);
    if (bm) specialInner = `\n    ${bm[0]}`;
  }

  const customBgGroup = `<g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect id="BG_Custom_Fill" x="0" y="0" width="1280" height="720" fill="${fillRef}"/>${sheenMarkup}${specialInner}
  </g>`;

  const newDefs = extraDefs ? res.defs.replace('</defs>', `${extraDefs}\n  </defs>`) : res.defs;
  const newBody = replaceNamedGroup(res.body, '01_Background_Layer', customBgGroup);
  return Object.assign({}, res, { defs: newDefs, body: newBody });
}

function getEffectiveChartSurfaceIsDark(canvasIsDark) {
  const c1 = /^#[0-9a-fA-F]{6}$/.test(state.chartBgColor1) ? state.chartBgColor1 : (canvasIsDark ? '#131B2E' : '#FFFFFF');
  const c2 = /^#[0-9a-fA-F]{6}$/.test(state.chartBgColor2) ? state.chartBgColor2 : (canvasIsDark ? '#1E293B' : '#F1F5F9');
  if (state.chartBgType === 'solid') return relLuminance(c1) < 0.28;
  if (state.chartBgType === 'gradient') return ((relLuminance(c1) + relLuminance(c2)) / 2) < 0.28;
  if (state.chartBgType === 'glass') {
    const alpha = clamp(Number(state.chartBgOpacity) || 62, 20, 95) / 100;
    const bgRef = state.bgType !== 'auto'
      ? (state.bgType === 'solid' ? relLuminance(state.bgColor1) : (relLuminance(state.bgColor1) + relLuminance(state.bgColor2)) / 2)
      : (canvasIsDark ? 0.03 : 0.92);
    const blended = relLuminance(c1) * alpha + bgRef * (1 - alpha);
    return blended < 0.28;
  }
  return canvasIsDark;
}

function restyleRectTag(tag, fillVal, fillOpacity, strokeVal) {
  let out = tag;
  if (/\bfill\s*=\s*"[^"]*"/.test(out)) {
    out = out.replace(/\bfill\s*=\s*"[^"]*"/, `fill="${fillVal}"`);
  } else {
    out = out.replace(/\/?>$/, (end) => ` fill="${fillVal}"${end}`);
  }
  if (fillOpacity !== null) {
    if (/\bfill-opacity\s*=\s*"[^"]*"/.test(out)) {
      out = out.replace(/\bfill-opacity\s*=\s*"[^"]*"/, `fill-opacity="${fillOpacity}"`);
    } else {
      out = out.replace(/\/?>$/, (end) => ` fill-opacity="${fillOpacity}"${end}`);
    }
  } else {
    out = out.replace(/\s*\bfill-opacity\s*=\s*"[^"]*"/, '');
  }
  if (strokeVal) {
    if (/\bstroke\s*=\s*"[^"]*"/.test(out)) {
      out = out.replace(/\bstroke\s*=\s*"[^"]*"/, `stroke="${strokeVal}"`);
    } else {
      out = out.replace(/\/?>$/, (end) => ` stroke="${strokeVal}" stroke-width="1"${end}`);
    }
  }
  return out;
}

function applyChartSurfaceOverride(tpl, res, opts) {
  if (!['solid', 'gradient', 'glass'].includes(state.chartBgType)) return res;
  const { isDark, uid } = opts;
  const c1 = /^#[0-9a-fA-F]{6}$/.test(state.chartBgColor1) ? state.chartBgColor1.toUpperCase() : (isDark ? '#131B2E' : '#FFFFFF');
  const c2 = /^#[0-9a-fA-F]{6}$/.test(state.chartBgColor2) ? state.chartBgColor2.toUpperCase() : (isDark ? '#1E293B' : '#F1F5F9');
  const ang = state.chartBgAngle || '135';
  const glassOp = (clamp(Number(state.chartBgOpacity) || 62, 20, 95) / 100).toFixed(2);
  const surfIsDark = getEffectiveChartSurfaceIsDark(isDark);

  let extraDefs = '';
  let fillVal = c1;
  let fillOp = null;
  let strokeVal = surfIsDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.11)';

  if (state.chartBgType === 'gradient') {
    const gid = `${uid}customChartGrad`;
    fillVal = `url(#${gid})`;
    if (ang === 'radial') {
      extraDefs += `\n    <radialGradient id="${gid}" cx="24%" cy="18%" r="92%">\n      <stop offset="0%" stop-color="${c1}"/>\n      <stop offset="100%" stop-color="${c2}"/>\n    </radialGradient>`;
    } else {
      extraDefs += `\n    <linearGradient id="${gid}" ${getSvgGradientAttrs(ang)}>\n      <stop offset="0%" stop-color="${c1}"/>\n      <stop offset="100%" stop-color="${c2}"/>\n    </linearGradient>`;
    }
  } else if (state.chartBgType === 'glass') {
    fillOp = glassOp;
    strokeVal = surfIsDark ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.78)';
  }

  const includeKpis = state.chartBgScope === 'all';
  const targetZones = [];
  const nextZones = (res.zones || []).map(z => {
    const isSlicer = z.kind === 'slicers';
    const isHero = z.kind === 'kpi-hero' || z.kind === 'kpi-tall';
    const isKpi = z.kind === 'kpi';
    const hit = !isSlicer && !isHero && (includeKpis ? true : !isKpi);
    if (!hit) return z;
    const nz = Object.assign({}, z, { forceDarkSample: surfIsDark, forceLightSample: !surfIsDark });
    targetZones.push(nz);
    return nz;
  });

  if (!targetZones.length) return res;

  let newBody = res.body;
  // Restyle each targeted chart (and optionally KPI) panel rect by exact zone coordinates
  for (const z of targetZones) {
    const re = new RegExp(`<rect\\b[^>]*\\bx="${z.x}"[^>]*\\by="${z.y}"[^>]*\\bwidth="${z.w}"[^>]*\\bheight="${z.h}"[^>]*\\/?>`);
    newBody = newBody.replace(re, (match) => {
      if (/\bfill="(?:none|url\(#[^"]*glint)"/.test(match)) return match;
      return restyleRectTag(match, fillVal, fillOp, strokeVal);
    });
  }

  // Handle unified KPI ribbons (swiss + crm_table) when Charts + KPIs scope is active
  if (includeKpis) {
    newBody = newBody.replace(/<rect\b[^>]*id="Ribbon_Surface"[^>]*\/?>/, (m) => restyleRectTag(m, fillVal, fillOp, strokeVal));
    if (tpl.id === 'crm_table') {
      newBody = newBody.replace(/<rect\b[^>]*\bx="224"[^>]*\by="84"[^>]*\bwidth="1028"[^>]*\bheight="112"[^>]*\/?>/, (m) => restyleRectTag(m, fillVal, fillOp, strokeVal));
    }
  }

  // Auto-adapt text labels inside restyled chart panels so titles & subtitles always maintain crisp WCAG contrast
  const headInk = surfIsDark ? '#F8FAFC' : '#0F172A';
  const subInk = surfIsDark ? '#94A3B8' : '#64748B';
  const newLabels = res.labels.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, (txtTag) => {
    const xm = txtTag.match(/\bx="([0-9.]+)"/);
    const ym = txtTag.match(/\by="([0-9.]+)"/);
    if (!xm || !ym) return txtTag;
    const tx = parseFloat(xm[1]);
    const ty = parseFloat(ym[1]);
    const inside = targetZones.some(z => tx >= z.x && tx <= z.x + z.w && ty >= z.y && ty <= z.y + z.h);
    if (!inside) return txtTag;
    // Preserve deliberate semantic badges / small pill text (e.g. "On Track", "1D", "USD")
    const fsM = txtTag.match(/\bfont-size="([0-9.]+)"/);
    const fs = fsM ? parseFloat(fsM[1]) : 10;
    const fwM = txtTag.match(/\bfont-weight="(\d+)"/);
    const fw = fwM ? parseInt(fwM[1], 10) : 400;
    const nextColor = (fs >= 11.5 || (fw >= 700 && fs >= 9.5)) ? headInk : subInk;
    return txtTag.replace(/\bfill="[^"]*"/, `fill="${nextColor}"`);
  });

  const newDefs = extraDefs ? res.defs.replace('</defs>', `${extraDefs}\n  </defs>`) : res.defs;
  return Object.assign({}, res, { defs: newDefs, body: newBody, labels: newLabels, zones: nextZones });
}

function getEffectiveNavSurfaceIsDark(canvasIsDark) {
  const c1 = /^#[0-9a-fA-F]{6}$/.test(state.navBgColor1) ? state.navBgColor1 : '#0F172A';
  const c2 = /^#[0-9a-fA-F]{6}$/.test(state.navBgColor2) ? state.navBgColor2 : '#1E1B4B';
  if (state.navBgType === 'solid') return relLuminance(c1) < 0.28;
  if (state.navBgType === 'gradient') return ((relLuminance(c1) + relLuminance(c2)) / 2) < 0.28;
  if (state.navBgType === 'glass') {
    const alpha = clamp(Number(state.navBgOpacity) || 72, 25, 95) / 100;
    const bgRef = state.bgType !== 'auto'
      ? (state.bgType === 'solid' ? relLuminance(state.bgColor1) : (relLuminance(state.bgColor1) + relLuminance(state.bgColor2)) / 2)
      : (canvasIsDark ? 0.03 : 0.92);
    return (relLuminance(c1) * alpha + bgRef * (1 - alpha)) < 0.28;
  }
  return canvasIsDark;
}

function applyNavBarSurfaceOverride(tpl, res, opts) {
  if (!['solid', 'gradient', 'glass'].includes(state.navBgType)) return res;
  const meta = NAV_BAR_META[tpl.id];
  if (!meta) return res;

  const { pal, isDark, uid } = opts;
  const c1 = /^#[0-9a-fA-F]{6}$/.test(state.navBgColor1) ? state.navBgColor1.toUpperCase() : '#0F172A';
  const c2 = /^#[0-9a-fA-F]{6}$/.test(state.navBgColor2) ? state.navBgColor2.toUpperCase() : '#1E1B4B';
  const ang = state.navBgAngle || '135';
  const glassOp = (clamp(Number(state.navBgOpacity) || 72, 25, 95) / 100).toFixed(2);
  const navIsDark = getEffectiveNavSurfaceIsDark(isDark);

  let extraDefs = '';
  let fillVal = c1;
  let fillOp = null;
  let strokeVal = navIsDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)';

  if (state.navBgType === 'gradient') {
    const gid = `${uid}customNavGrad`;
    fillVal = `url(#${gid})`;
    if (ang === 'radial') {
      extraDefs += `\n    <radialGradient id="${gid}" cx="20%" cy="22%" r="92%">\n      <stop offset="0%" stop-color="${c1}"/>\n      <stop offset="100%" stop-color="${c2}"/>\n    </radialGradient>`;
    } else {
      extraDefs += `\n    <linearGradient id="${gid}" ${getSvgGradientAttrs(ang)}>\n      <stop offset="0%" stop-color="${c1}"/>\n      <stop offset="100%" stop-color="${c2}"/>\n    </linearGradient>`;
    }
  } else if (state.navBgType === 'glass') {
    fillOp = glassOp;
    strokeVal = navIsDark ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.78)';
  }

  let newBody = res.body;

  // 1. Restyle existing navigation / sidebar / menu / filter bar rects (respect custom Pro Header fill)
  if (meta.rects) {
    for (const r of meta.rects) {
      const re = new RegExp(`<rect\\b[^>]*\\bx="${r.x}"[^>]*\\by="${r.y}"[^>]*\\bwidth="${r.w}"[^>]*\\bheight="${r.h}"[^>]*\\/?>`);
      newBody = newBody.replace(re, (m) => /\bdata-pro-fill="1"/.test(m) ? m : restyleRectTag(m, fillVal, fillOp, strokeVal));
    }
  }

  // 2. Inject a full-bleed architectural Menu Bar behind open-header layouts (bento1/2, editorial, vertical, triangles, swiss, monochrome)
  if (meta.injectBar && meta.beforeGroup) {
    const b = meta.injectBar;
    const barOpAttr = fillOp !== null ? ` fill-opacity="${fillOp}"` : '';
    const barMarkup = `<g id="01C_Custom_Nav_Bar">
    <rect id="Nav_Custom_Surface" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${b.rx || 0}" fill="${fillVal}"${barOpAttr}/>
    <line x1="${b.x}" y1="${b.y + b.h}" x2="${b.x + b.w}" y2="${b.y + b.h}" stroke="${strokeVal}" stroke-width="1"/>
  </g>\n\n  `;
    const anchor = `<g id="${meta.beforeGroup}"`;
    const idx = newBody.indexOf(anchor);
    if (idx >= 0) newBody = newBody.slice(0, idx) + barMarkup + newBody.slice(idx);
  }

  // 3. Adapt internal filter wells & secondary header/filter pills inside restyled nav bars so controls never clash with text ink
  const wellFill = navIsDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.05)';
  const wellStroke = navIsDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.14)';
  const mainRects = meta.rects || [];
  const brandHexes = [pal.brand, pal.brand2].map(h => String(h || '').toLowerCase());
  newBody = newBody.replace(/<rect\b[^>]*\/?>/g, (tag) => {
    if (/\bid="(?:BG_|Nav_Custom_Surface|Header_Logo|Sidebar_Surface)/.test(tag)) return tag;
    const rx = parseFloat((tag.match(/\bx="([0-9.]+)"/) || [0, -999])[1]);
    const ry = parseFloat((tag.match(/\by="([0-9.]+)"/) || [0, -999])[1]);
    const rw = parseFloat((tag.match(/\bwidth="([0-9.]+)"/) || [0, 0])[1]);
    const rh = parseFloat((tag.match(/\bheight="([0-9.]+)"/) || [0, 0])[1]);
    if (rw < 48 || rw > 420 || rh < 22 || rh > 52) return tag;
    // Skip if it's one of the main restyled nav rects itself
    if (mainRects.some(r => r.x === rx && r.y === ry && r.w === rw && r.h === rh)) return tag;
    // Must sit cleanly inside one of the restyled nav/header/filter zones
    const insideNav = meta.labelBoxes.some(b => rx >= b.x - 1 && (rx + rw) <= b.x + b.w + 1 && ry >= b.y - 1 && (ry + rh) <= b.y + b.h + 1);
    if (!insideNav) return tag;
    // Preserve active brand-filled buttons, transparent/none tracks, and custom nav/hero gradients
    const fm = tag.match(/\bfill="([^"]+)"/);
    const fv = fm ? fm[1].toLowerCase() : '';
    if (!fv || fv === 'none' || fv === 'transparent' || fv.includes('customnavgrad') || fv.includes('hero') || brandHexes.includes(fv)) return tag;
    return restyleRectTag(tag, wellFill, null, wellStroke);
  });

  // 4. Find brand-colored button/pill rects in body so we preserve their inkOnBrand text (never overwrite active pill labels!)
  const brandFillRe = new RegExp(`fill="(?:${pal.brand.replace('#', '#')}|${pal.brand2.replace('#', '#')}|url\\(#[^"]*hero\\))"`, 'i');
  const brandBoxes = [];
  for (const rm of newBody.matchAll(/<rect\b[^>]*>/g)) {
    const tag = rm[0];
    if (!brandFillRe.test(tag)) continue;
    const bx = parseFloat((tag.match(/\bx="([0-9.]+)"/) || [0, -999])[1]);
    const by = parseFloat((tag.match(/\by="([0-9.]+)"/) || [0, -999])[1]);
    const bw = parseFloat((tag.match(/\bwidth="([0-9.]+)"/) || [0, 0])[1]);
    const bh = parseFloat((tag.match(/\bheight="([0-9.]+)"/) || [0, 0])[1]);
    if (bw > 0 && bw <= 260 && bh > 0 && bh <= 72) brandBoxes.push({ x: bx, y: by, w: bw, h: bh });
  }

  // 5. Auto-adapt menu, header, and filter text labels inside nav boxes for crisp WCAG readability
  const headInk = navIsDark ? '#F8FAFC' : '#0F172A';
  const subInk = navIsDark ? '#94A3B8' : '#64748B';
  const newLabels = res.labels.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, (txtTag) => {
    const xm = txtTag.match(/\bx="([0-9.]+)"/);
    const ym = txtTag.match(/\by="([0-9.]+)"/);
    if (!xm || !ym) return txtTag;
    const tx = parseFloat(xm[1]);
    const ty = parseFloat(ym[1]);
    const inNav = meta.labelBoxes.some(b => tx >= b.x && tx <= b.x + b.w && ty >= b.y && ty <= b.y + b.h);
    if (!inNav) return txtTag;
    const inBrandPill = brandBoxes.some(b => tx >= b.x - 2 && tx <= b.x + b.w + 2 && ty >= b.y - 2 && ty <= b.y + b.h + 4);
    if (inBrandPill) return txtTag;
    const fsM = txtTag.match(/\bfont-size="([0-9.]+)"/);
    const fs = fsM ? parseFloat(fsM[1]) : 10;
    const fwM = txtTag.match(/\bfont-weight="(\d+)"/);
    const fw = fwM ? parseInt(fwM[1], 10) : 400;
    const nextColor = (fs >= 11 || (fw >= 700 && fs >= 9.5)) ? headInk : subInk;
    return txtTag.replace(/\bfill="[^"]*"/, `fill="${nextColor}"`);
  });

  const newDefs = extraDefs ? res.defs.replace('</defs>', `${extraDefs}\n  </defs>`) : res.defs;
  return Object.assign({}, res, { defs: newDefs, body: newBody, labels: newLabels });
}

function applyCardStyleCustomizations(tpl, res, opts) {
  const { pal, radius } = opts;
  let newDefs = res.defs || '';
  let newBody = res.body || '';
  const font = state.canvasFont || 'Segoe UI';

  // 1. Typography override (SVG <style> leaves monospace tags alone via low specificity)
  if (font && font !== 'Segoe UI') {
    const safeFont = String(font).replace(/[^a-zA-Z0-9 _-]/g, '');
    const styleTag = `<style>text { font-family: '${safeFont}', 'Segoe UI', system-ui, sans-serif; }</style>`;
    newDefs = newDefs.replace('</defs>', `  ${styleTag}\n  </defs>`);
  }

  // 2. Shadow / Elevation override
  if (state.cardShadow === 'flat') {
    newBody = newBody.replace(/\s+filter="url\(#[^"]*sh\)"/g, '');
  } else if (state.cardShadow === 'elevated') {
    newDefs = newDefs.replace(/<feDropShadow([^>]*?)stdDeviation="([0-9.]+)"([^>]*?)flood-opacity="([0-9.]+)"/g,
      (_, a, sd, b, fo) => `<feDropShadow${a}stdDeviation="${Math.min(24, Math.round(parseFloat(sd) * 1.55))}"${b}flood-opacity="${Math.min(0.55, (parseFloat(fo) * 1.75)).toFixed(2)}"`);
  }

  // 3. Card Accent Finish (Top Bar / Left Bar / Bordered)
  const finish = state.cardFinish || 'clean';
  if (finish !== 'clean' && Array.isArray(res.zones) && res.zones.length) {
    const rc = rad(10, radius, 16);
    const marks = [];
    let kIdx = 0, cIdx = 0;
    for (const z of res.zones) {
      if (z.kind === 'slicers') continue;
      if (z.kind === 'kpi-hero') { kIdx++; continue; }
      const isKpi = z.kind === 'kpi';
      const idx = isKpi ? kIdx++ : cIdx++;
      const accent = (idx % 2 === 1 && !isKpi) ? pal.brand2 : pal.brand;
      if (finish === 'top-bar') {
        marks.push(`    <rect x="${z.x + 12}" y="${z.y}" width="${Math.max(24, z.w - 24)}" height="3" rx="1.5" fill="${accent}"/>`);
      } else if (finish === 'left-bar') {
        marks.push(`    <rect x="${z.x}" y="${z.y + 12}" width="3.5" height="${Math.max(20, z.h - 24)}" rx="1.75" fill="${accent}"/>`);
      } else if (finish === 'bordered') {
        marks.push(`    <rect x="${z.x + 0.75}" y="${z.y + 0.75}" width="${Math.max(10, z.w - 1.5)}" height="${Math.max(10, z.h - 1.5)}" rx="${rc}" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.5"/>`);
      }
    }
    if (marks.length) {
      newBody += `\n  <g id="04c_Card_Finish">\n${marks.join('\n')}\n  </g>`;
    }
  }
  return Object.assign({}, res, { defs: newDefs, body: newBody });
}

function applyCustomNavAndSlicers(res) {
  let labels = res.labels || '';
  const navTabs = state.customNavTabs ? state.customNavTabs.split(',').map(s => s.trim()).filter(Boolean) : [];
  if (navTabs.length) {
    const groups = [
      ['01 Overview', '02 Analytics', '03 Ledger'],
      ['Overview', 'Trends', 'Details'],
      ['Summary', 'Deep Dive', 'Details'],
      ['Overview', 'Details']
    ];
    for (const grp of groups) {
      let matched = 0;
      grp.forEach(tok => { if (labels.includes(`>${tok}</text>`)) matched++; });
      if (matched >= 2) {
        grp.forEach((tok, i) => {
          if (navTabs[i]) labels = labels.replace(`>${tok}</text>`, `>${escXml(clipTxt(navTabs[i], 13))}</text>`);
        });
        break;
      }
    }
  }
  const slicers = state.customSlicers ? state.customSlicers.split(',').map(s => s.trim()).filter(Boolean) : [];
  if (slicers.length) {
    const defSlicers = ['DATE PERIOD', 'DATE RANGE', 'FISCAL YEAR', 'REGION / MARKET', 'REGION', 'BUSINESS UNIT', 'SEGMENT', 'CHANNEL', 'PRODUCT LINE', 'DEPARTMENT', 'PERIOD', 'TERRITORY', 'CATEGORY', 'UNIT'];
    let repIdx = 0;
    for (const tok of defSlicers) {
      if (repIdx >= slicers.length) break;
      if (labels.includes(`>${tok}</text>`)) {
        labels = labels.replace(`>${tok}</text>`, `>${escXml(clipTxt(slicers[repIdx].toUpperCase(), 18))}</text>`);
        repIdx++;
      }
    }
  }
  return Object.assign({}, res, { labels });
}

function buildCanvasSVG(tplIndex, mode, opts = {}) {
  const tpl = TEMPLATES[tplIndex];
  const pal = buildPalette(state.color, mode, state.harmony, state.wash, state.customBrand2);
  const uid = opts.uid || `${tpl.id}_${mode}_`;
  const copy = getCopyForTemplate(tpl);
  const showLabels = opts.showLabels !== undefined ? opts.showLabels : state.showLabels;
  let res = tpl.build({
    pal,
    isDark: mode === 'dark',
    uid,
    radius: state.radius,
    showLabels,
    copy,
    kpis: state.kpiSlots,
    charts: state.chartSlots
  });

  const cfg = getEffectiveCanvasCounts(tplIndex);
  const dim = getCanvasDimensions();
  if (cfg.isCustom && !opts.forceDefaultLayout) {
    res = composeCustomCanvas(tpl, res, {
      pal,
      isDark: mode === 'dark',
      uid,
      radius: state.radius,
      showLabels,
      copy,
      kpis: state.kpiSlots,
      effKpis: cfg.effKpis,
      effCharts: cfg.effCharts,
      chartLayout: state.chartLayout,
      customZones: cfg.hasFreeform ? state.customZones : null
    });
  } else if (state.chartSlotsCustom && Array.isArray(res.zones)) {
    // Live chart visual-type override inside bespoke layouts!
    let chIdx = 0;
    res = Object.assign({}, res, {
      zones: res.zones.map(z => {
        if (z.kind !== 'kpi' && z.kind !== 'kpi-hero' && z.kind !== 'slicers') {
          const cs = state.chartSlots[chIdx++];
          if (cs && cs.kind) return Object.assign({}, z, { kind: cs.kind });
        }
        return z;
      })
    });
  }

  // Live Multi-Page Header Sync: even outside freeform Edit Mode, if 2+ pages exist (e.g. user created Page 2)
  // or Page 1 was renamed / given a custom tab color, render our dynamic Header bar with live active-page coloring!
  const hasFreeformHeader = cfg.hasFreeform && Array.isArray(state.customZones) && (state.customZones.some(z => z.kind === 'header') || Boolean(state.customHeaderRemoved));
  const needsLivePageHeader = !hasFreeformHeader && typeof renderLiveTemplateHeaderSVG === 'function' && (
    (Array.isArray(state.canvasPages) && state.canvasPages.length >= 2) ||
    (Array.isArray(state.canvasPages) && state.canvasPages[state.activePageIdx] && state.canvasPages[state.activePageIdx].headerOverride) ||
    (Array.isArray(state.canvasPages) && state.canvasPages[0] && (state.canvasPages[0].tabColor || (state.canvasPages[0].name && state.canvasPages[0].name !== 'Page 1')))
  );
  if (needsLivePageHeader) {
    res = renderLiveTemplateHeaderSVG(tpl, res, { pal, isDark: mode === 'dark', uid, radius: state.radius, showLabels, copy });
  }

  // Extend background, clips & full-width/height rails for non-1280×720 page sizes (4:3, Tall, Mobile, Custom)
  if (dim.vbW !== 1280 || dim.vbH !== 720) {
    const ext = (s) => {
      let out = String(s || '');
      if (dim.vbW !== 1280) {
        out = out.replace(/width="1280"/g, `width="${dim.vbW}"`).replace(/x2="1280"/g, `x2="${dim.vbW}"`);
      }
      if (dim.vbH !== 720) {
        out = out.replace(/height="720"/g, `height="${dim.vbH}"`).replace(/y2="720"/g, `y2="${dim.vbH}"`);
      }
      return out;
    };
    res = Object.assign({}, res, { defs: ext(res.defs), body: ext(res.body) });
  }

  res = applyCanvasBackgroundOverride(tpl, res, { pal, isDark: mode === 'dark', uid, isCompareSide: Boolean(opts.isCompareSide) });
  res = applyChartSurfaceOverride(tpl, res, { pal, isDark: mode === 'dark', uid });
  res = applyNavBarSurfaceOverride(tpl, res, { pal, isDark: mode === 'dark', uid });
  res = applyCardStyleCustomizations(tpl, res, { pal, isDark: mode === 'dark', uid, radius: state.radius });
  res = applyCustomNavAndSlicers(res);
  const navOverrideIsDark = state.navBgType !== 'auto' ? getEffectiveNavSurfaceIsDark(mode === 'dark') : null;
  res = applyCompanyLogoToCanvas(tpl, res, { pal, isDark: mode === 'dark', uid, radius: state.radius, navIsDark: navOverrideIsDark });
  if (opts.captureZones) {
    window.__lastCanvasZones = res.zones || [];
  }

  const sampleLayer = opts.includeSamples ? '\n' + buildSampleVisualsOverlay(res.zones, pal, mode === 'dark') : '';
  const zoneLayer   = opts.includeZones   ? '\n' + buildZoneGuidesOverlay(res.zones, pal, mode === 'dark') : '';

  let bodyStr = res.body;
  let labelsStr = res.labels;
  let sampStr = sampleLayer;
  let zoneStr = zoneLayer;
  if (state.canvasTextScale && Number(state.canvasTextScale) !== 100) {
    const sc = clamp(Number(state.canvasTextScale) || 100, 70, 160) / 100;
    labelsStr = labelsStr.replace(/font-size="([0-9.]+)"/g, (_, n) => `font-size="${(parseFloat(n) * sc).toFixed(1)}"`);
  }
  if (opts.forDomPreview) {
    const scopeId = (s) => s.replace(/\bid="([^"]+)"/g, (_, id) => id.startsWith(uid) ? `id="${id}"` : `id="${uid}${id}"`);
    bodyStr = scopeId(bodyStr);
    labelsStr = scopeId(labelsStr);
    sampStr = scopeId(sampStr);
    zoneStr = scopeId(zoneStr);
  }

  const rtlAttr = state.canvasRtl ? ' direction="rtl"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dim.outW}" height="${dim.outH}" viewBox="0 0 ${dim.vbW} ${dim.vbH}" fill="none"${rtlAttr}>
${svgHeaderComment(tpl.name, mode, pal)}
${res.defs}
${bodyStr}
${labelsStr}${sampStr}${zoneStr}
</svg>
`;
}

