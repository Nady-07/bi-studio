/* ============================================================================
   Pro Interactive Canvas Studio Engine
   Features inspired by Dashboard Studio + Precision Power BI Engineering:
   - 8-point edge & corner resizing + magnetic smart alignment guides
   - Multi-select (Ctrl/Shift+Click + Marquee) + Arrange (Align / Distribute / Same Size)
   - Exact X / Y / W / H numeric sizing + quick fractional widths + Lock + Z-Order Layers
   - Per-element styling (fill, text color, font, size, bold, outline-only, color strip,
     fill opacity, corner radius, shadow, frosted glass, reset to page defaults)
   - Rich insertable elements: KPI, Chart, Filter/Slicer, Table, Text, Side Panel, Image
   - Double-click inline text editing + Undo/Redo stack + Arrow nudge + Copy/Paste
   - Multi-page dashboards + Custom pixel Canvas Size + Text Scale + RTL Arabic toggle
   - Export/Import Design JSON + Power BI Setup Guide (.txt) with exact coordinates
   ============================================================================ */

const PRO_CANVAS_FONTS = [
  { val: '', label: 'Page Default' },
  { val: 'Segoe UI', label: 'Segoe UI (Power BI)' },
  { val: 'Inter', label: 'Inter' },
  { val: 'DM Sans', label: 'DM Sans' },
  { val: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans' },
  { val: 'Poppins', label: 'Poppins' },
  { val: 'Montserrat', label: 'Montserrat' },
  { val: 'Roboto', label: 'Roboto' },
  { val: 'Bahnschrift', label: 'Bahnschrift' },
  { val: 'Georgia', label: 'Georgia (Editorial)' },
  { val: 'Cairo', label: 'Cairo (Arabic)' },
  { val: 'Tajawal', label: 'Tajawal (Arabic)' },
  { val: 'IBM Plex Sans Arabic', label: 'IBM Plex Arabic' },
  { val: 'JetBrains Mono', label: 'JetBrains Mono' }
];

const _proUndoStack = [];
const _proRedoStack = [];
let _proClipboard = [];
let _proMultiSelectMode = false;

function _proClone(obj) {
  return obj ? JSON.parse(JSON.stringify(obj)) : obj;
}

function _proDefaultStyle() {
  return {
    fill: '',
    textColor: '',
    subtitleColor: '',
    font: '',
    fontSize: 0,
    bold: null,
    outlineOnly: false,
    outlineColor: '',
    outlineWidth: 1,
    stripSide: 'none',
    stripColor: '',
    stripWidth: 4,
    opacity: 100,
    radius: -1,
    shadow: null,
    glass: false,
    navTrackFill: '',
    activeTabBg: '',
    activeTabText: '',
    inactiveTabText: '',
    filterBg: ''
  };
}

function _ensureZoneStyle(z) {
  if (!z.style || typeof z.style !== 'object') z.style = _proDefaultStyle();
  return z.style;
}

function _getSelectedIds() {
  if (Array.isArray(state.selectedZoneIds) && state.selectedZoneIds.length) {
    const valid = new Set((state.customZones || []).map(z => z.id));
    state.selectedZoneIds = state.selectedZoneIds.filter(id => valid.has(id));
  }
  if ((!state.selectedZoneIds || !state.selectedZoneIds.length) && state.selectedZoneId) {
    if ((state.customZones || []).some(z => z.id === state.selectedZoneId)) {
      state.selectedZoneIds = [state.selectedZoneId];
    } else {
      state.selectedZoneId = null;
    }
  }
  return state.selectedZoneIds || [];
}

function _setSelectedIds(ids) {
  const uniq = [...new Set((ids || []).filter(Boolean))];
  state.selectedZoneIds = uniq;
  state.selectedZoneId = uniq[0] || null;
}

/* ==================== UNDO / REDO HISTORY ==================== */
function _captureCanvasHistorySnapshot() {
  return JSON.stringify({
    tplIndex: state.tplIndex,
    pageSize: state.pageSize,
    customCanvasW: state.customCanvasW,
    customCanvasH: state.customCanvasH,
    canvasTextScale: state.canvasTextScale,
    canvasRtl: state.canvasRtl,
    customTitle: state.customTitle,
    customPeriod: state.customPeriod,
    freeformMode: state.freeformMode,
    customZones: state.customZones || null,
    selectedZoneIds: _getSelectedIds()
  });
}

function pushCanvasHistory() {
  const snap = _captureCanvasHistorySnapshot();
  if (_proUndoStack.length && _proUndoStack[_proUndoStack.length - 1] === snap) return;
  _proUndoStack.push(snap);
  if (_proUndoStack.length > 40) _proUndoStack.shift();
  _proRedoStack.length = 0;
  _syncUndoRedoButtons();
}

function _restoreCanvasSnapshot(snapStr) {
  if (!snapStr) return;
  try {
    const d = JSON.parse(snapStr);
    state.tplIndex = d.tplIndex;
    state.pageSize = d.pageSize;
    state.customCanvasW = d.customCanvasW || 1280;
    state.customCanvasH = d.customCanvasH || 720;
    state.canvasTextScale = d.canvasTextScale || 100;
    state.canvasRtl = Boolean(d.canvasRtl);
    state.customTitle = d.customTitle || '';
    state.customPeriod = d.customPeriod || '';
    state.freeformMode = Boolean(d.freeformMode);
    state.customZones = d.customZones;
    _setSelectedIds(d.selectedZoneIds || []);
    render({ skipSlotEditor: true });
  } catch (e) {}
}

function undoCanvasEdit() {
  if (!_proUndoStack.length) return;
  _proRedoStack.push(_captureCanvasHistorySnapshot());
  const prev = _proUndoStack.pop();
  _restoreCanvasSnapshot(prev);
  _syncUndoRedoButtons();
  showToast('Undid canvas edit');
}

function redoCanvasEdit() {
  if (!_proRedoStack.length) return;
  _proUndoStack.push(_captureCanvasHistorySnapshot());
  const next = _proRedoStack.pop();
  _restoreCanvasSnapshot(next);
  _syncUndoRedoButtons();
  showToast('Redid canvas edit');
}

function _syncUndoRedoButtons() {
  const u = document.getElementById('btnCanvasUndo');
  const r = document.getElementById('btnCanvasRedo');
  if (u) u.disabled = _proUndoStack.length === 0;
  if (r) r.disabled = _proRedoStack.length === 0;
}

/* ==================== MULTI-PAGE DASHBOARD ENGINE & HEADER SYNC ==================== */
function _snapshotCurrentPageObj(existing) {
  const curHdr = Array.isArray(state.customZones) ? state.customZones.find(z => z.kind === 'header') : null;
  return {
    id: (existing && existing.id) || `pg_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    name: (existing && existing.name) || 'Page 1',
    tabColor: (existing && existing.tabColor) || '',
    headerOverride: curHdr ? _proClone(curHdr) : ((existing && existing.headerOverride) ? _proClone(existing.headerOverride) : null),
    tplIndex: state.tplIndex,
    pageSize: state.pageSize,
    customCanvasW: state.customCanvasW || 1280,
    customCanvasH: state.customCanvasH || 720,
    customZones: state.customZones ? _proClone(state.customZones) : null,
    customHeaderRemoved: Boolean(state.customHeaderRemoved),
    freeformMode: Boolean(state.freeformMode),
    customTitle: state.customTitle || '',
    customPeriod: state.customPeriod || '',
    kpiCount: state.kpiCount,
    chartCount: state.chartCount,
    chartLayout: state.chartLayout
  };
}

function ensureCanvasPages() {
  if (!Array.isArray(state.canvasPages) || !state.canvasPages.length) {
    state.canvasPages = [_snapshotCurrentPageObj({ id: 'pg_1', name: 'Page 1', tabColor: '' })];
    state.activePageIdx = 0;
  }
  state.activePageIdx = clamp(state.activePageIdx || 0, 0, state.canvasPages.length - 1);
  return state.canvasPages;
}

function syncActiveCanvasPage() {
  const pages = ensureCanvasPages();
  pages[state.activePageIdx] = _snapshotCurrentPageObj(pages[state.activePageIdx]);
}

function _loadCanvasPageAt(idx) {
  const pages = ensureCanvasPages();
  const safeIdx = clamp(idx, 0, pages.length - 1);
  state.activePageIdx = safeIdx;
  const p = pages[safeIdx];
  state.tplIndex = p.tplIndex ?? 0;
  state.pageSize = p.pageSize || '16:9';
  state.customCanvasW = p.customCanvasW || 1280;
  state.customCanvasH = p.customCanvasH || 720;
  state.customZones = p.customZones ? _proClone(p.customZones) : null;
  state.customHeaderRemoved = Boolean(p.customHeaderRemoved);
  state.freeformMode = Boolean(p.freeformMode && state.customZones && state.customZones.length);
  state.customTitle = p.customTitle || '';
  state.customPeriod = p.customPeriod || '';
  state.kpiCount = p.kpiCount !== undefined ? p.kpiCount : 'auto';
  state.chartCount = p.chartCount !== undefined ? p.chartCount : 'auto';
  state.chartLayout = p.chartLayout || 'balanced';
  _setSelectedIds(state.customZones && state.customZones[0] ? [state.customZones[0].id] : []);
  const tEl = document.getElementById('inputTitle');
  const pEl = document.getElementById('inputPeriod');
  if (tEl) tEl.value = state.customTitle;
  if (pEl) pEl.value = state.customPeriod;
}

function switchCanvasPage(idx) {
  const wasHeader = Boolean(state.freeformMode) && _getSelectedIds().some(id => (state.customZones || []).some(z => z.id === id && z.kind === 'header'));
  syncActiveCanvasPage();
  _loadCanvasPageAt(Number(idx));
  if (wasHeader) {
    if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
    let hdr = state.customZones.find(z => z.kind === 'header');
    if (!hdr) {
      const tpl = TEMPLATES[state.tplIndex] || TEMPLATES[0];
      hdr = buildDefaultHeaderZone(tpl.id);
      state.customZones.push(hdr);
    }
    state.freeformMode = true;
    _setSelectedIds([hdr.id]);
    state.sidebarTab = 'item';
  }
  render();
  showToast(`Switched to ${state.canvasPages[state.activePageIdx].name}`);
}

function addCanvasPage() {
  const wasHeader = _getSelectedIds().some(id => (state.customZones || []).some(z => z.id === id && z.kind === 'header'));
  syncActiveCanvasPage();
  const pages = ensureCanvasPages();
  const nextNum = pages.length + 1;
  const clone = _snapshotCurrentPageObj({ id: `pg_${Date.now()}`, name: `Page ${nextNum}`, tabColor: '' });
  pages.push(clone);
  _loadCanvasPageAt(pages.length - 1);
  if (wasHeader && Array.isArray(state.customZones)) {
    const hdr = state.customZones.find(z => z.kind === 'header');
    if (hdr) _setSelectedIds([hdr.id]);
  }
  render();
  showToast(`Created ${clone.name} — added to Header Navigation & highlighted`);
}

function deleteCanvasPage(targetIdx) {
  const pages = ensureCanvasPages();
  if (pages.length <= 1) {
    showToast('Keep at least 1 page in your dashboard');
    return;
  }
  const idx = targetIdx !== undefined ? clamp(Number(targetIdx), 0, pages.length - 1) : state.activePageIdx;
  const removed = pages.splice(idx, 1)[0];
  const nextIdx = idx <= state.activePageIdx ? Math.max(0, state.activePageIdx - 1) : state.activePageIdx;
  _loadCanvasPageAt(Math.min(nextIdx, pages.length - 1));
  render();
  showToast(`Deleted ${removed.name}`);
}

function renameCanvasPage(idx, newName, liveOnly) {
  const pages = ensureCanvasPages();
  const i = clamp(Number(idx), 0, pages.length - 1);
  const clean = String(newName || '').slice(0, 26);
  pages[i].name = clean || `Page ${i + 1}`;
  const pgSel = document.getElementById('canvasPageSelect');
  if (pgSel && pgSel.options[i]) pgSel.options[i].textContent = pages[i].name;
  if (liveOnly) {
    const baseEl = document.getElementById('previewBase');
    if (baseEl) {
      baseEl.innerHTML = buildCanvasSVG(state.tplIndex, state.mode, {
        uid: `live_${state.mode}_`,
        forDomPreview: true,
        includeSamples: state.showSamples,
        includeZones: state.showZones,
        captureZones: true
      });
    }
    return;
  }
  render({ skipSlotEditor: true });
}

function setCanvasPageTabColor(idx, hex) {
  const pages = ensureCanvasPages();
  const i = clamp(Number(idx), 0, pages.length - 1);
  pages[i].tabColor = /^#[0-9a-fA-F]{6}$/.test(String(hex || '')) ? String(hex).toUpperCase() : '';
  render({ skipSlotEditor: true });
}

function syncHeaderToAllPages() {
  syncActiveCanvasPage();
  const pages = ensureCanvasPages();
  const curHdr = (state.customZones || []).find(z => z.kind === 'header') || pages[state.activePageIdx]?.headerOverride;
  if (!curHdr) { showToast('No Header Bar on this page to sync'); return; }
  pages.forEach((p, idx) => {
    if (idx === state.activePageIdx) return;
    const copyHdr = _proClone(curHdr);
    p.headerOverride = copyHdr;
    if (Array.isArray(p.customZones) && p.customZones.length) {
      const hIdx = p.customZones.findIndex(z => z.kind === 'header');
      if (hIdx >= 0) p.customZones[hIdx] = _proClone(copyHdr);
      else p.customZones.push(_proClone(copyHdr));
    }
    p.customHeaderRemoved = false;
  });
  showToast(`Synced Header style & layout to all ${pages.length} pages`);
}

function getHeaderNavTabs() {
  const pages = ensureCanvasPages();
  if (pages.length >= 2) {
    return pages.map((p, i) => ({
      label: (p.name && p.name.trim()) || `Page ${i + 1}`,
      active: i === state.activePageIdx,
      pageIdx: i,
      color: p.tabColor || ''
    }));
  }
  if (state.customNavTabs && state.customNavTabs.trim()) {
    return state.customNavTabs.split(',').map(s => s.trim()).filter(Boolean).slice(0, 6).map((label, i) => ({
      label,
      active: i === 0,
      pageIdx: i === 0 ? 0 : -1,
      color: i === 0 ? (pages[0]?.tabColor || '') : ''
    }));
  }
  if (pages[0] && pages[0].name && pages[0].name.trim() && pages[0].name.trim() !== 'Page 1') {
    return [{
      label: pages[0].name.trim(),
      active: true,
      pageIdx: 0,
      color: pages[0].tabColor || ''
    }];
  }
  return [
    { label: 'Overview', active: true,  pageIdx: 0,  color: pages[0]?.tabColor || '' },
    { label: 'Trends',   active: false, pageIdx: -1, color: '' },
    { label: 'Details',  active: false, pageIdx: -1, color: '' }
  ];
}

function buildDefaultHeaderZone(tplId) {
  const pages = ensureCanvasPages();
  const activePage = pages[state.activePageIdx];
  if (activePage && activePage.headerOverride && (!activePage.headerOverride._tplId || activePage.headerOverride._tplId === tplId)) {
    const inherited = _proClone(activePage.headerOverride);
    inherited.id = `z_${__ffSeq++}`;
    return inherited;
  }
  const hMeta = (typeof HEADER_ZONE_META !== 'undefined' && HEADER_ZONE_META[tplId])
    ? HEADER_ZONE_META[tplId]
    : { x: 32, y: 20, w: 1216, h: 56, showLogo: true, showFilter: true, cardSurface: true, onBrand: false };
  const dim = getCanvasDimensions();
  const padR = dim.vbW < 900 ? 20 : 32;
  const hx = Math.min(hMeta.x, Math.max(16, dim.vbW - 260));
  const hw = dim.vbW !== 1280 ? Math.max(240, dim.vbW - hx - padR) : hMeta.w;
  return {
    id: `z_${__ffSeq++}`,
    kind: 'header',
    _tplId: tplId,
    x: hx,
    y: hMeta.y,
    w: hw,
    h: hMeta.h,
    slotIdx: 0,
    isHero: false,
    locked: false,
    customLabel: '',
    customSub: '',
    showLogo: hMeta.showLogo !== false,
    showNav: true,
    showFilter: hMeta.showFilter !== false,
    filterLabel: 'Filters',
    style: _proDefaultStyle()
  };
}

function selectOrCreateHeaderZone() {
  if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
  let hdr = state.customZones.find(z => z.kind === 'header');
  if (!hdr) {
    const tpl = TEMPLATES[state.tplIndex] || TEMPLATES[0];
    hdr = buildDefaultHeaderZone(tpl.id);
    state.customZones.push(hdr);
    state.customHeaderRemoved = false;
  }
  state.freeformMode = true;
  state.compareMode = false;
  _setSelectedIds([hdr.id]);
  state.inspectorOpen = true;
  state.sidebarTab = 'item';
  render({ skipSlotEditor: true });
  showToast('Editing Header & Navigation Tabs — resize, recolor, or add pages');
}

/* ==================== PAGE SIZE, SNAP, TEXT SCALE & RTL ==================== */
function setPageSize(p) {
  if (!['16:9', 'wide', '16:9-hd', '4:3', 'tall', 'mobile', 'custom'].includes(p)) return;
  pushCanvasHistory();
  state.pageSize = p;
  const dim = getCanvasDimensions();
  if (p !== 'custom') {
    state.customCanvasW = dim.outW;
    state.customCanvasH = dim.outH;
  }
  if (Array.isArray(state.customZones) && state.customZones.length) {
    state.customZones.forEach(z => {
      z.w = Math.min(z.w, dim.vbW - 16);
      z.h = Math.min(z.h, dim.vbH - 16);
      z.x = clamp(z.x, 0, Math.max(0, dim.vbW - z.w));
      z.y = clamp(z.y, 0, Math.max(0, dim.vbH - z.h));
    });
  }
  render({ skipSlotEditor: true });
  showToast(`Canvas size set to ${dim.label}`);
}

function setCustomCanvasDims(wVal, hVal) {
  const w = clamp(Math.round(Number(wVal) || state.customCanvasW || 1280), 640, 2560);
  const h = clamp(Math.round(Number(hVal) || state.customCanvasH || 720), 360, 2560);
  pushCanvasHistory();
  state.customCanvasW = w;
  state.customCanvasH = h;
  state.pageSize = 'custom';
  if (Array.isArray(state.customZones) && state.customZones.length) {
    state.customZones.forEach(z => {
      z.w = Math.min(z.w, w - 16);
      z.h = Math.min(z.h, h - 16);
      z.x = clamp(z.x, 0, Math.max(0, w - z.w));
      z.y = clamp(z.y, 0, Math.max(0, h - z.h));
    });
  }
  render({ skipSlotEditor: true });
}

function setCanvasSnap(px) {
  state.canvasSnapPx = [0, 4, 8, 16].includes(Number(px)) ? Number(px) : 16;
  render({ skipSlotEditor: true });
  showToast(state.canvasSnapPx ? `Grid snap: ${state.canvasSnapPx}px` : 'Grid snap: Free (1px)');
}

function setCanvasTextScale(val) {
  state.canvasTextScale = clamp(Math.round(Number(val) || 100), 70, 160);
  render({ skipSlotEditor: true });
}

function toggleCanvasRtl(checked) {
  pushCanvasHistory();
  state.canvasRtl = checked !== undefined ? Boolean(checked) : !state.canvasRtl;
  render({ skipSlotEditor: true });
  showToast(state.canvasRtl ? 'Canvas direction: RTL (Arabic)' : 'Canvas direction: LTR (English)');
}

function toggleMultiSelectMode() {
  _proMultiSelectMode = !_proMultiSelectMode;
  renderProCanvasUI();
  showToast(_proMultiSelectMode ? 'Multi-select ON — click boxes to select multiple' : 'Multi-select OFF');
}

function toggleFreeformMode() {
  if (!state.freeformMode) {
    if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
    state.freeformMode = true;
    state.compareMode = false;
    const firstId = state.customZones && state.customZones[0] ? state.customZones[0].id : null;
    if (!_getSelectedIds().length && firstId) _setSelectedIds([firstId]);
    state.inspectorOpen = true;
    state.sidebarTab = 'item';
    showToast('Edit Canvas ON — drag 8 handles, double-click text, or press E when done');
  } else {
    state.freeformMode = false;
    showToast('Edit Canvas OFF — custom positions & styles saved');
  }
  render({ skipSlotEditor: true });
}

/* ==================== LAYOUT ACTIONS: DISTRIBUTE & FLIP ==================== */
function autoDistributeCanvasZones() {
  if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
  pushCanvasHistory();
  state.freeformMode = true;
  const dim = getCanvasDimensions();
  const gap = state.gridGap === 'compact' ? 10 : (state.gridGap === 'airy' ? 22 : 16);
  const padX = dim.vbW < 900 ? 20 : 32;
  let stageX = padX;
  let stageW = dim.vbW - padX * 2;
  const hdrZone = state.customZones.find(z => z.kind === 'header');
  let curY = hdrZone ? Math.max(92, hdrZone.y + hdrZone.h + gap) : 92;

  const panels = state.customZones.filter(z => z.kind === 'panel');
  if (panels.length) {
    const p = panels[0];
    if (p.x < dim.vbW * 0.4) {
      stageX = Math.max(padX, p.x + p.w + gap);
      stageW = dim.vbW - stageX - padX;
    } else {
      stageW = Math.max(260, p.x - padX - gap);
    }
  }

  const filters = state.customZones.filter(z => z.kind === 'filter');
  if (filters.length) {
    const fRects = splitColsRects(stageX, curY, stageW, 56, Array(filters.length).fill(1), gap);
    filters.forEach((z, i) => { if (!z.locked) Object.assign(z, fRects[i]); });
    curY += 56 + gap;
  }

  const kpis = state.customZones.filter(z => z.kind === 'kpi' || z.kind === 'kpi-hero');
  if (kpis.length) {
    const kpiH = Math.min(124, Math.max(88, Math.round(dim.vbH * 0.16)));
    const kRects = splitColsRects(stageX, curY, stageW, kpiH, Array(kpis.length).fill(1), gap);
    kpis.forEach((z, i) => { if (!z.locked) Object.assign(z, kRects[i]); });
    curY += kpiH + gap;
  }

  const charts = state.customZones.filter(z => !['kpi', 'kpi-hero', 'filter', 'panel', 'text', 'image', 'slicers', 'header'].includes(z.kind));
  if (charts.length) {
    const availH = Math.max(200, dim.vbH - curY - 24);
    const cRects = computeChartRects(stageX, curY, stageW, availH, Math.min(6, charts.length), state.chartLayout || 'balanced', gap);
    charts.forEach((z, i) => {
      if (!z.locked && cRects[i]) Object.assign(z, cRects[i]);
    });
  }
  render({ skipSlotEditor: true });
  showToast('Auto-distributed panels cleanly');
}

function flipCanvasSidePanel() {
  if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
  pushCanvasHistory();
  state.freeformMode = true;
  const dim = getCanvasDimensions();
  state.customZones.forEach(z => {
    if (!z.locked) {
      z.x = clamp(Math.round(dim.vbW - z.x - z.w), 0, dim.vbW - z.w);
    }
  });
  render({ skipSlotEditor: true });
  showToast('Mirrored all canvas panels horizontally');
}

/* ==================== RICH ELEMENT INSERTION & CRUD ==================== */
function _zoneDisplayName(z) {
  if (z.kind === 'header') {
    if (z.customLabel && z.customLabel.trim()) return z.customLabel.trim();
    const tpl = TEMPLATES[state.tplIndex] || TEMPLATES[0];
    return (state.customTitle && state.customTitle.trim()) || tpl.defaultTitle || 'Dashboard Header';
  }
  if (z.customLabel && z.customLabel.trim()) return z.customLabel.trim();
  if (z.kind === 'kpi' || z.kind === 'kpi-hero') {
    const s = state.kpiSlots[(z.slotIdx || 0) % state.kpiSlots.length];
    return (s && s.title) || `KPI 0${(z.slotIdx || 0) + 1}`;
  }
  if (z.kind === 'filter') return 'Filter Slicer';
  if (z.kind === 'table') {
    const cs = state.chartSlots[(z.slotIdx || 0) % state.chartSlots.length];
    return (z.slotIdx !== undefined && cs && cs.title) ? cs.title : 'Data Table';
  }
  if (z.kind === 'text') return 'Executive Callout';
  if (z.kind === 'panel') return 'Side Panel';
  if (z.kind === 'image') return 'Dashboard Image';
  const cs = state.chartSlots[(z.slotIdx || 0) % state.chartSlots.length];
  return (cs && cs.title) || `Chart 0${(z.slotIdx || 0) + 1}`;
}

function _zoneShortTag(z) {
  if (z.kind === 'header') return 'HEADER';
  if (z.kind === 'kpi-hero') return 'HERO';
  if (z.kind === 'kpi') return `KPI ${(z.slotIdx || 0) + 1}`;
  if (z.kind === 'filter') return 'FILTER';
  if (z.kind === 'table') return 'TABLE';
  if (z.kind === 'text') return 'TEXT';
  if (z.kind === 'panel') return 'PANEL';
  if (z.kind === 'image') return 'IMG';
  return `CH ${(z.slotIdx || 0) + 1}`;
}

function addFreeformZone(kind) {
  if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
  pushCanvasHistory();
  state.freeformMode = true;
  state.compareMode = false;
  if (kind === 'header') {
    const tpl = TEMPLATES[state.tplIndex] || TEMPLATES[0];
    const z = buildDefaultHeaderZone(tpl.id);
    if (state.customZones.some(q => q.kind === 'header')) z.y = clamp(z.y + 68, 16, Math.max(16, getCanvasDimensions().vbH - z.h - 16));
    state.customHeaderRemoved = false;
    state.customZones.push(z);
    _setSelectedIds([z.id]);
    state.inspectorOpen = true;
    state.sidebarTab = 'item';
    render({ skipSlotEditor: true });
    showToast('Added Header & Nav Bar — resize, recolor, or manage pages');
    return;
  }
  const dim = getCanvasDimensions();
  const snap = state.canvasSnapPx || 16;
  const snapV = (v) => snap > 1 ? Math.round(v / snap) * snap : Math.round(v);

  const countAll = state.customZones.length;
  const presets = {
    kpi:    { w: 256, h: 112, label: '', sub: '', kind: 'kpi' },
    chart:  { w: 416, h: 224, label: '', sub: '', kind: state.chartSlots[countAll % state.chartSlots.length]?.kind || 'trend' },
    filter: { w: 240, h: 64,  label: 'Filter · Date & Region', sub: 'All Selected ▾', kind: 'filter' },
    table:  { w: 560, h: 240, label: 'Executive Summary Table', sub: 'Category · Actual · Plan · Var %', kind: 'table' },
    text:   { w: 320, h: 56,  label: 'Executive Note / Section Title', sub: '', kind: 'text' },
    panel:  { w: 208, h: Math.max(240, dim.vbH - 128), label: 'Navigation Panel', sub: '', kind: 'panel' }
  };
  const cfg = presets[kind] || presets.chart;
  const isKpi = kind === 'kpi';
  const sameCount = state.customZones.filter(z => (z.kind === 'kpi' || z.kind === 'kpi-hero') === isKpi).length;
  const w = Math.min(cfg.w, dim.vbW - 32);
  const h = Math.min(cfg.h, dim.vbH - 96);
  const x = kind === 'panel' ? 24 : clamp(snapV(48 + ((countAll * 32) % Math.max(64, dim.vbW - w - 80))), 0, dim.vbW - w);
  const y = kind === 'panel' ? 96 : clamp(snapV(112 + ((countAll * 24) % Math.max(48, dim.vbH - h - 128))), 0, dim.vbH - h);

  const id = `z_${__ffSeq++}`;
  const z = {
    id,
    kind: cfg.kind,
    x, y, w, h,
    slotIdx: isKpi ? (sameCount % state.kpiSlots.length) : (sameCount % state.chartSlots.length),
    isHero: false,
    locked: false,
    customLabel: cfg.label,
    customSub: cfg.sub,
    style: _proDefaultStyle()
  };
  if (kind === 'panel') state.customZones.unshift(z);
  else state.customZones.push(z);
  _setSelectedIds([id]);
  state.inspectorOpen = true;
  state.sidebarTab = 'item';
  render({ skipSlotEditor: true });
  showToast(`Added ${_zoneShortTag(z)} — drag edges/corners or edit exact size`);
}

function triggerCanvasImageInsert() {
  const inp = document.getElementById('canvasImageFileInput');
  if (inp) { inp.value = ''; inp.click(); }
}

function handleCanvasImageInsertFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || '');
    if (!dataUrl.startsWith('data:image/')) { showToast('Please choose a valid PNG, JPG, SVG, or WebP image'); return; }
    if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
    pushCanvasHistory();
    state.freeformMode = true;
    state.compareMode = false;
    const dim = getCanvasDimensions();
    const id = `z_${__ffSeq++}`;
    state.customZones.push({
      id,
      kind: 'image',
      x: Math.round(dim.vbW * 0.35),
      y: Math.round(dim.vbH * 0.3),
      w: 240,
      h: 160,
      slotIdx: 0,
      isHero: false,
      locked: false,
      customLabel: file.name.replace(/\.[^.]+$/, ''),
      customSub: '',
      imgDataUrl: dataUrl,
      imgFit: 'contain',
      style: _proDefaultStyle()
    });
    _setSelectedIds([id]);
    state.inspectorOpen = true;
    state.sidebarTab = 'item';
    render({ skipSlotEditor: true });
    showToast(`Inserted image "${file.name}" onto canvas`);
  };
  reader.readAsDataURL(file);
}

function duplicateFreeformZone(id) {
  if (!Array.isArray(state.customZones)) return;
  const ids = id ? [id] : _getSelectedIds();
  if (!ids.length) return;
  pushCanvasHistory();
  const dim = getCanvasDimensions();
  const created = [];
  ids.forEach(srcId => {
    const src = state.customZones.find(z => z.id === srcId);
    if (!src) return;
    const newId = `z_${__ffSeq++}`;
    const clone = _proClone(src);
    clone.id = newId;
    clone.locked = false;
    clone.isHero = false;
    if (clone.kind === 'kpi-hero') clone.kind = 'kpi';
    clone.x = clamp(src.x + 16, 0, Math.max(0, dim.vbW - src.w));
    clone.y = clamp(src.y + 16, 0, Math.max(0, dim.vbH - src.h));
    state.customZones.push(clone);
    created.push(newId);
  });
  if (created.length) {
    _setSelectedIds(created);
    render({ skipSlotEditor: true });
    showToast(`Duplicated ${created.length} panel${created.length > 1 ? 's' : ''}`);
  }
}

function deleteFreeformZone(id) {
  if (!Array.isArray(state.customZones)) return;
  const ids = id ? [id] : _getSelectedIds();
  if (!ids.length) return;
  const remaining = state.customZones.filter(z => !ids.includes(z.id));
  if (!remaining.length) {
    showToast('Keep at least 1 panel on the Canvas');
    return;
  }
  const deletedHeader = state.customZones.some(z => ids.includes(z.id) && z.kind === 'header');
  pushCanvasHistory();
  state.customZones = remaining;
  if (deletedHeader && !remaining.some(z => z.kind === 'header')) state.customHeaderRemoved = true;
  _setSelectedIds([remaining[0].id]);
  render({ skipSlotEditor: true });
  showToast(`Deleted ${ids.length} panel${ids.length > 1 ? 's' : ''}`);
}

function resetFreeformZones() {
  pushCanvasHistory();
  state.customZones = null;
  state.customHeaderRemoved = false;
  state.freeformMode = false;
  const pages = ensureCanvasPages();
  if (pages[state.activePageIdx]) pages[state.activePageIdx].headerOverride = null;
  _setSelectedIds([]);
  render();
  showToast('Reset back to signature template layout');
}

function resetAllCanvasLayout() {
  pushCanvasHistory();
  state.customZones = null;
  state.customHeaderRemoved = false;
  state.freeformMode = false;
  state.kpiCount = 'auto';
  state.chartCount = 'auto';
  state.chartLayout = 'balanced';
  state.pageSize = '16:9';
  state.customCanvasW = 1280;
  state.customCanvasH = 720;
  const pages = ensureCanvasPages();
  if (pages[state.activePageIdx]) pages[state.activePageIdx].headerOverride = null;
  _setSelectedIds([]);
  render();
  showToast('Reset canvas size, grid & layout to template default');
}

function toggleZoneLock(id) {
  const targetIds = id ? [id] : _getSelectedIds();
  if (!targetIds.length || !Array.isArray(state.customZones)) return;
  pushCanvasHistory();
  const first = state.customZones.find(z => z.id === targetIds[0]);
  const nextVal = !(first && first.locked);
  state.customZones.forEach(z => { if (targetIds.includes(z.id)) z.locked = nextVal; });
  render({ skipSlotEditor: true });
  showToast(nextVal ? 'Locked element position & size' : 'Unlocked element');
}

function reorderZoneLayer(id, dir) {
  if (!Array.isArray(state.customZones)) return;
  const targetId = id || _getSelectedIds()[0];
  const idx = state.customZones.findIndex(z => z.id === targetId);
  if (idx < 0) return;
  pushCanvasHistory();
  const [item] = state.customZones.splice(idx, 1);
  if (dir === 'front') state.customZones.push(item);
  else if (dir === 'back') state.customZones.unshift(item);
  else if (dir === 'up') state.customZones.splice(Math.min(state.customZones.length, idx + 1), 0, item);
  else if (dir === 'down') state.customZones.splice(Math.max(0, idx - 1), 0, item);
  render({ skipSlotEditor: true });
}

/* ==================== MULTI-SELECT ARRANGE (ALIGN / DISTRIBUTE / MATCH SIZE) ==================== */
function arrangeSelectedZones(action) {
  const ids = _getSelectedIds();
  if (!Array.isArray(state.customZones) || ids.length < 2) {
    showToast('Select 2+ panels first (Ctrl+Click or Multi-Select)');
    return;
  }
  const sel = ids.map(id => state.customZones.find(z => z.id === id)).filter(z => z && !z.locked);
  if (sel.length < 2) { showToast('Selected panels are locked'); return; }
  pushCanvasHistory();
  const ref = sel[0];
  const dim = getCanvasDimensions();
  const minX = Math.min(...sel.map(z => z.x));
  const maxR = Math.max(...sel.map(z => z.x + z.w));
  const minY = Math.min(...sel.map(z => z.y));
  const maxB = Math.max(...sel.map(z => z.y + z.h));
  const midX = Math.round((minX + maxR) / 2);
  const midY = Math.round((minY + maxB) / 2);

  if (action === 'same-w') sel.forEach(z => { z.w = Math.min(ref.w, dim.vbW - z.x); });
  else if (action === 'same-h') sel.forEach(z => { z.h = Math.min(ref.h, dim.vbH - z.y); });
  else if (action === 'same-size') sel.forEach(z => { z.w = Math.min(ref.w, dim.vbW - z.x); z.h = Math.min(ref.h, dim.vbH - z.y); });
  else if (action === 'align-left') sel.forEach(z => { z.x = minX; });
  else if (action === 'align-right') sel.forEach(z => { z.x = clamp(maxR - z.w, 0, dim.vbW - z.w); });
  else if (action === 'align-cx') sel.forEach(z => { z.x = clamp(Math.round(midX - z.w / 2), 0, dim.vbW - z.w); });
  else if (action === 'align-top') sel.forEach(z => { z.y = minY; });
  else if (action === 'align-bottom') sel.forEach(z => { z.y = clamp(maxB - z.h, 0, dim.vbH - z.h); });
  else if (action === 'align-cy') sel.forEach(z => { z.y = clamp(Math.round(midY - z.h / 2), 0, dim.vbH - z.h); });
  else if (action === 'dist-h') {
    if (sel.length < 3) { showToast('Even spacing needs at least 3 selected panels'); return; }
    const sorted = [...sel].sort((a, b) => a.x - b.x);
    const totalW = sorted.reduce((s, z) => s + z.w, 0);
    const span = (sorted[sorted.length - 1].x + sorted[sorted.length - 1].w) - sorted[0].x;
    const gap = Math.round((span - totalW) / (sorted.length - 1));
    let cx = sorted[0].x;
    sorted.forEach(z => { z.x = clamp(cx, 0, dim.vbW - z.w); cx += z.w + gap; });
  } else if (action === 'dist-v') {
    if (sel.length < 3) { showToast('Even spacing needs at least 3 selected panels'); return; }
    const sorted = [...sel].sort((a, b) => a.y - b.y);
    const totalH = sorted.reduce((s, z) => s + z.h, 0);
    const span = (sorted[sorted.length - 1].y + sorted[sorted.length - 1].h) - sorted[0].y;
    const gap = Math.round((span - totalH) / (sorted.length - 1));
    let cy = sorted[0].y;
    sorted.forEach(z => { z.y = clamp(cy, 0, dim.vbH - z.h); cy += z.h + gap; });
  }
  render({ skipSlotEditor: true });
}

/* ==================== EXACT GEOMETRY & PER-ELEMENT STYLE MUTATORS ==================== */
function updateSelectedZoneGeom(prop, val) {
  const ids = _getSelectedIds();
  if (!ids.length || !Array.isArray(state.customZones)) return;
  const dim = getCanvasDimensions();
  const num = Math.round(Number(val));
  if (!Number.isFinite(num)) return;
  pushCanvasHistory();
  ids.forEach(id => {
    const z = state.customZones.find(item => item.id === id);
    if (!z || z.locked) return;
    if (prop === 'x') z.x = clamp(num, 0, Math.max(0, dim.vbW - z.w));
    if (prop === 'y') z.y = clamp(num, 0, Math.max(0, dim.vbH - z.h));
    if (prop === 'w') z.w = clamp(num, 60, dim.vbW - z.x);
    if (prop === 'h') z.h = clamp(num, 32, dim.vbH - z.y);
  });
  render({ skipSlotEditor: true });
}

function setSelectedZoneWidthFraction(frac) {
  const ids = _getSelectedIds();
  if (!ids.length || !Array.isArray(state.customZones)) return;
  const dim = getCanvasDimensions();
  const padX = dim.vbW < 900 ? 20 : 32;
  const gap = 16;
  const cols = Math.round(1 / frac);
  const avail = dim.vbW - padX * 2 - gap * (cols - 1);
  const targetW = Math.max(100, Math.round(avail / cols));
  pushCanvasHistory();
  ids.forEach(id => {
    const z = state.customZones.find(item => item.id === id);
    if (!z || z.locked) return;
    z.w = Math.min(targetW, dim.vbW - z.x);
    if (frac === 1) { z.x = padX; z.w = dim.vbW - padX * 2; }
  });
  render({ skipSlotEditor: true });
}

function updateSelectedZoneProp(prop, val) {
  const ids = _getSelectedIds();
  if (!ids.length || !Array.isArray(state.customZones)) return;
  pushCanvasHistory();
  ids.forEach(id => {
    const z = state.customZones.find(item => item.id === id);
    if (!z) return;
    if (prop === 'customLabel') {
      z.customLabel = String(val || '');
      if (z.kind === 'header') {
        state.customTitle = z.customLabel;
        const tEl = document.getElementById('inputTitle');
        if (tEl && document.activeElement !== tEl) tEl.value = state.customTitle;
      } else if ((z.kind === 'kpi' || z.kind === 'kpi-hero') && state.kpiSlots[z.slotIdx]) {
        state.kpiSlots[z.slotIdx].title = z.customLabel;
      } else if (!['filter', 'text', 'panel', 'image', 'slicers', 'header'].includes(z.kind) && state.chartSlots[z.slotIdx]) {
        state.chartSlots[z.slotIdx].title = z.customLabel;
      }
    } else if (prop === 'customSub') {
      z.customSub = String(val || '');
      if (z.kind === 'header') {
        // Keep header customSub independent so brand/period stay intact unless edited in Copy tab
      } else if ((z.kind === 'kpi' || z.kind === 'kpi-hero') && state.kpiSlots[z.slotIdx]) {
        state.kpiSlots[z.slotIdx].sub = z.customSub;
      } else if (!['filter', 'text', 'panel', 'image', 'slicers', 'header'].includes(z.kind) && state.chartSlots[z.slotIdx]) {
        state.chartSlots[z.slotIdx].sub = z.customSub;
      }
    } else if (prop === 'showLogo' || prop === 'showNav' || prop === 'showFilter') {
      z[prop] = Boolean(val);
    } else if (prop === 'filterLabel') {
      z.filterLabel = String(val || 'Filters').slice(0, 20);
    } else if (prop === 'kind') {
      z.kind = val;
      z.isHero = val === 'kpi-hero';
      if (!['kpi', 'kpi-hero', 'filter', 'text', 'panel', 'image', 'slicers', 'header'].includes(val) && state.chartSlots[z.slotIdx]) {
        state.chartSlots[z.slotIdx].kind = val;
        state.chartSlotsCustom = true;
      }
    } else if (prop === 'imgFit') {
      z.imgFit = val === 'cover' ? 'cover' : 'contain';
    }
  });
  render({ skipSlotEditor: true });
}

function updateSelectedZoneStyle(prop, val) {
  const ids = _getSelectedIds();
  if (!ids.length || !Array.isArray(state.customZones)) return;
  pushCanvasHistory();
  ids.forEach(id => {
    const z = state.customZones.find(item => item.id === id);
    if (!z) return;
    const s = _ensureZoneStyle(z);
    s[prop] = val;
  });
  render({ skipSlotEditor: true });
}

function resetSelectedZoneStyle() {
  const ids = _getSelectedIds();
  if (!ids.length || !Array.isArray(state.customZones)) return;
  pushCanvasHistory();
  ids.forEach(id => {
    const z = state.customZones.find(item => item.id === id);
    if (z) z.style = _proDefaultStyle();
  });
  render({ skipSlotEditor: true });
  showToast('Reset selected element(s) to page defaults');
}

/* ==================== EDITABLE HEADER & LIVE MULTI-PAGE NAV RENDERER ==================== */
function _proContrastInk(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(String(hex || ''))) return '#FFFFFF';
  return (typeof relLuminance === 'function' ? relLuminance(hex) : 0.2) > 0.42 ? '#0F172A' : '#FFFFFF';
}

function renderProHeaderSVG(z, ctx, idx = 0) {
  const { pal, isDark, uid, st, ink, sub, surf, border, rp, shAttr } = ctx;
  const tpl = ctx.tpl || TEMPLATES[state.tplIndex] || TEMPLATES[0];
  const copy = ctx.copy || getCopyForTemplate(tpl);
  const hMeta = (typeof HEADER_ZONE_META !== 'undefined' && HEADER_ZONE_META[tpl.id])
    ? HEADER_ZONE_META[tpl.id]
    : { cardSurface: true, onBrand: false, showLogo: true, showFilter: true };

  const s = z.style || {};
  const x = Math.round(z.x), y = Math.round(z.y), w = Math.round(z.w), h = Math.round(z.h);
  const effR = (s.radius !== undefined && s.radius >= 0) ? clamp(Number(s.radius), 0, 32) : rad(14, state.radius, 20);
  const fillOp = (s.opacity !== undefined ? clamp(Number(s.opacity), 0, 100) : 100) / 100;
  const fontAttr = s.font ? ` font-family="${escXml(s.font)}, Segoe UI, sans-serif"` : '';
  const shadowFilter = s.shadow === false ? '' : (s.shadow === true ? ` filter="url(#${uid}sh)"` : shAttr);

  const hasCustomFill = Boolean(s.fill);
  const drawCardShell = hasCustomFill || Boolean(s.outlineOnly) || Boolean(s.glass) || Boolean(s.outlineColor) || (s.stripSide && s.stripSide !== 'none') || Boolean(hMeta.cardSurface);
  const useOnBrand = Boolean(hMeta.onBrand) && !hasCustomFill && !s.glass;
  const surfaceIsDark = hasCustomFill
    ? ((typeof relLuminance === 'function' ? relLuminance(s.fill) : 0.2) < 0.34)
    : (useOnBrand ? _proContrastInk(pal.brand) === '#FFFFFF' : isDark);

  const hdrInk = s.textColor || (useOnBrand ? pal.inkOnBrand : (hasCustomFill ? (surfaceIsDark ? '#F8FAFC' : '#0F172A') : ink));
  const hdrSub = s.subtitleColor || (useOnBrand ? pal.inkOnBrand : (hasCustomFill ? (surfaceIsDark ? '#CBD5E1' : '#475569') : sub));

  let extraDefs = '';
  const baseFill = s.outlineOnly
    ? 'none'
    : (s.fill ? s.fill : (s.glass ? `url(#${uid}proGlassSheen)` : (st === 'glass' ? `url(#${uid}pane)` : surf)));
  const baseFillOp = s.outlineOnly ? 0 : (s.glass && !s.fill ? 1 : fillOp);
  const strokeCol = s.outlineColor || (s.outlineOnly ? pal.brand : (st === 'glass' && !s.outlineColor ? `url(#${uid}rim)` : border));
  const strokeW = s.outlineWidth ? clamp(Number(s.outlineWidth), 1, 12) : (s.outlineOnly ? 2 : 1.15);

  let stripSvg = '';
  if (s.stripSide && s.stripSide !== 'none') {
    const sw = clamp(Number(s.stripWidth) || 4, 2, 16);
    const sc = s.stripColor || pal.brand;
    const clipId = `${uid}hdrStrip_${idx}`;
    extraDefs += `\n    <clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}"/></clipPath>`;
    let sr = '';
    if (s.stripSide === 'left')   sr = `<rect x="${x}" y="${y}" width="${sw}" height="${h}" fill="${sc}"/>`;
    if (s.stripSide === 'right')  sr = `<rect x="${x + w - sw}" y="${y}" width="${sw}" height="${h}" fill="${sc}"/>`;
    if (s.stripSide === 'top')    sr = `<rect x="${x}" y="${y}" width="${w}" height="${sw}" fill="${sc}"/>`;
    if (s.stripSide === 'bottom') sr = `<rect x="${x}" y="${y + h - sw}" width="${w}" height="${sw}" fill="${sc}"/>`;
    stripSvg = `\n      <g clip-path="url(#${clipId})">${sr}</g>`;
  }

  const glassEdge = drawCardShell && (s.glass || st === 'glass') && !s.outlineOnly
    ? `\n      <line x1="${x + effR}" y1="${y + 1}" x2="${x + w - effR}" y2="${y + 1}" stroke="#FFFFFF" stroke-opacity="${surfaceIsDark ? '0.26' : '0.86'}" stroke-width="1.15"/>`
    : '';

  const padX = drawCardShell ? 16 : 6;
  const showLogo = z.showLogo !== undefined ? Boolean(z.showLogo) : Boolean(hMeta.showLogo);
  const showNav = z.showNav !== false;
  const showFilter = (z.showFilter !== undefined ? Boolean(z.showFilter) : Boolean(hMeta.showFilter)) && w >= 480;
  const ctrlH = clamp(h - 22, 26, 36);
  const ctrlY = Math.round(y + (h - ctrlH) / 2);
  const pillR = Math.min(rp, Math.floor(ctrlH / 2));

  // Right controls layout: Filters button + Page Navigation Tabs
  let rightCursor = x + w - padX;
  let filterBody = '';
  let filterLabelSvg = '';
  if (showFilter) {
    const fLbl = (z.filterLabel && z.filterLabel.trim()) ? z.filterLabel.trim() : 'Filters';
    const fw = clamp(Math.round(46 + fLbl.length * 6.5), 82, 128);
    const fx = rightCursor - fw;
    const fFill = s.filterBg || (useOnBrand
      ? 'rgba(255,255,255,0.16)'
      : (st === 'glass' ? (surfaceIsDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.72)') : (surfaceIsDark ? 'rgba(255,255,255,0.07)' : surf)));
    const fStroke = useOnBrand
      ? 'rgba(255,255,255,0.28)'
      : (st === 'glass' ? (surfaceIsDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.92)') : border);
    const fInk = s.filterBg ? _proContrastInk(s.filterBg) : hdrInk;
    const fIconCol = s.filterBg ? fInk : (useOnBrand ? pal.inkOnBrand : pal.brandText);
    filterBody = `\n      <g id="Pro_Header_Filter_${idx}">
        <rect x="${fx}" y="${ctrlY}" width="${fw}" height="${ctrlH}" rx="${pillR}" fill="${fFill}" stroke="${fStroke}" stroke-width="1"/>
        ${renderIconAt('conversion', fx + fw - 18, ctrlY + ctrlH / 2, 13.5, fIconCol, 1.55)}
      </g>`;
    filterLabelSvg = `\n    <text x="${fx + 14}" y="${ctrlY + ctrlH / 2 + 4}"${fontAttr} font-size="11.2" font-weight="600" fill="${fInk}">${escXml(clipTxt(fLbl, 14))}</text>`;
    rightCursor = fx - 10;
  }

  let navBody = '';
  let navLabelsSvg = '';
  const navHitboxes = [];
  if (showNav && w >= 360) {
    const tabs = getHeaderNavTabs();
    const rawWidths = tabs.map(t => clamp(Math.round(t.label.length * 6.9 + 28), 64, 118));
    const rawSum = rawWidths.reduce((a, b) => a + b, 0) + 8;
    const maxNavW = Math.max(120, Math.min(rawSum, Math.round(w * 0.50)));
    const scale = rawSum > maxNavW ? ((maxNavW - 8) / Math.max(1, rawSum - 8)) : 1;
    const widths = rawWidths.map(tw => Math.max(46, Math.round(tw * scale)));
    const navW = widths.reduce((a, b) => a + b, 0) + 8;
    const navX = rightCursor - navW;
    const trackFill = s.navTrackFill || (useOnBrand
      ? 'rgba(255,255,255,0.14)'
      : (st === 'glass' ? (surfaceIsDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.54)') : (surfaceIsDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.05)')));
    const trackStroke = useOnBrand
      ? 'rgba(255,255,255,0.24)'
      : (st === 'glass' ? (surfaceIsDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.86)') : border);
    const trackIsDark = s.navTrackFill
      ? ((typeof relLuminance === 'function' ? relLuminance(s.navTrackFill) : 0.2) < 0.34)
      : surfaceIsDark;
    const defInactiveInk = s.inactiveTabText || (useOnBrand ? pal.inkOnBrand : (trackIsDark ? '#CBD5E1' : '#475569'));

    const pillRects = [];
    let tx = navX + 4;
    tabs.forEach((t, ti) => {
      const tw = widths[ti];
      const activeCol = t.color || s.activeTabBg || pal.brand;
      const activeTxt = s.activeTabText || _proContrastInk(activeCol);
      const maxCh = Math.max(5, Math.floor((tw - 14) / 6.3));
      const cleanLbl = clipTxt(t.label, maxCh);
      if (t.active) {
        pillRects.push(`        <rect id="Pro_Nav_Active_${ti}" x="${tx}" y="${ctrlY + 3}" width="${tw}" height="${ctrlH - 6}" rx="${Math.max(4, pillR - 2)}" fill="${activeCol}"/>`);
        navLabelsSvg += `\n    <text x="${(tx + tw / 2).toFixed(1)}" y="${(ctrlY + ctrlH / 2 + 4).toFixed(1)}" text-anchor="middle"${fontAttr} font-size="11" font-weight="700" fill="${activeTxt}">${escXml(cleanLbl)}</text>`;
      } else {
        if (t.color) {
          pillRects.push(`        <circle cx="${(tx + 9).toFixed(1)}" cy="${(ctrlY + ctrlH / 2).toFixed(1)}" r="3" fill="${t.color}"/>`);
        }
        navLabelsSvg += `\n    <text x="${(tx + tw / 2 + (t.color ? 4 : 0)).toFixed(1)}" y="${(ctrlY + ctrlH / 2 + 4).toFixed(1)}" text-anchor="middle"${fontAttr} font-size="11" font-weight="500" fill="${defInactiveInk}" fill-opacity="${useOnBrand ? '0.84' : '1'}">${escXml(cleanLbl)}</text>`;
      }
      if (t.pageIdx >= 0) {
        navHitboxes.push({ x: tx, y: ctrlY + 2, w: tw, h: ctrlH - 4, pageIdx: t.pageIdx, label: t.label, active: t.active });
      }
      tx += tw;
    });

    navBody = `\n      <g id="Pro_Header_Nav_${idx}">
        <rect x="${navX}" y="${ctrlY}" width="${navW}" height="${ctrlH}" rx="${pillR}" fill="${trackFill}" stroke="${trackStroke}" stroke-width="1"/>
${pillRects.join('\n')}
      </g>`;
    rightCursor = navX - 14;
  }

  // Left side: Logo + Title & Subtitle
  let logoBody = '';
  let textStartX = x + padX;
  if (showLogo) {
    const lSize = clamp(h - 18, 26, 44);
    const lx = x + padX;
    const ly = Math.round(y + (h - lSize) / 2);
    const lr = Math.min(rp, 10);
    const logo = state.companyLogo;
    if (logo && logo.svg) {
      const frame = logo.frame || 'clean';
      const sizeMul = logo.size === 'sm' ? 0.80 : (logo.size === 'lg' ? 1.0 : 0.92);
      const aspect = clamp(Number(logo.aspect) || 1, 0.4, 3.6);
      const isWide = aspect > 1.45;
      const boxW = isWide ? clamp(Math.round(lSize * Math.min(aspect, 3.4)), lSize, Math.min(168, Math.round(w * 0.22))) : lSize;
      const boxH = lSize;
      let bgRect = '';
      let padRatio = sizeMul;
      if (frame === 'badge') {
        bgRect = `<rect x="${lx}" y="${ly}" width="${boxW}" height="${boxH}" rx="${lr}" fill="${pal.brand}"/>`;
        padRatio = sizeMul * 0.84;
      } else if (frame === 'pill') {
        bgRect = `<rect x="${lx}" y="${ly}" width="${boxW}" height="${boxH}" rx="${lr}" fill="#FFFFFF" fill-opacity="0.96" stroke="rgba(15,23,42,0.10)" stroke-width="1"/>`;
        padRatio = sizeMul * 0.84;
      }
      const innerW = Math.max(12, Math.round(boxW * padRatio * 10) / 10);
      const innerH = Math.max(12, Math.round(boxH * padRatio * 10) / 10);
      const innerX = Math.round((lx + (boxW - innerW) / 2) * 10) / 10;
      const innerY = Math.round((ly + (boxH - innerH) / 2) * 10) / 10;
      const effMono = frame === 'mono' ? (useOnBrand ? pal.inkOnBrand : (surfaceIsDark ? '#F8FAFC' : '#0F172A')) : null;
      const effInk = frame === 'pill' ? '#0F172A' : (frame === 'badge' ? pal.inkOnBrand : (useOnBrand ? pal.inkOnBrand : (surfaceIsDark ? '#F8FAFC' : '#0F172A')));
      const scopedInner = typeof scopeUploadedSvgInner === 'function'
        ? scopeUploadedSvgInner(logo.svg, `${uid}phl${idx}_`, effMono, effInk)
        : logo.svg;
      const rootGAttrs = `${logo.rootAttrs ? ' ' + logo.rootAttrs : ''}${effMono ? ` fill="${effMono}" color="${effMono}"` : ` color="${effInk}"`}`;
      const vb = logo.viewBox || '0 0 32 32';
      logoBody = `\n      <g id="Pro_Header_Logo_${idx}">
        ${bgRect}
        <svg x="${innerX}" y="${innerY}" width="${innerW}" height="${innerH}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">
          <g${rootGAttrs}>${scopedInner}</g>
        </svg>
      </g>`;
      textStartX = lx + boxW + 12;
    } else {
      const cx = lx + lSize / 2, cy = ly + lSize / 2;
      logoBody = `\n      <g id="Pro_Header_Logo_${idx}">
        <rect x="${lx}" y="${ly}" width="${lSize}" height="${lSize}" rx="${lr}" fill="${useOnBrand ? 'rgba(255,255,255,0.18)' : `url(#${uid}proHeroGrad)`}" ${useOnBrand ? 'stroke="rgba(255,255,255,0.34)" stroke-width="1"' : ''}/>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(lSize * 0.22).toFixed(1)}" stroke="${pal.inkOnBrand}" stroke-width="2" fill="none"/>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(lSize * 0.08).toFixed(1)}" fill="${pal.inkOnBrand}"/>
      </g>`;
      textStartX = lx + lSize + 12;
    }
  }

  const availTitleW = Math.max(80, rightCursor - textStartX);
  const titleFs = s.fontSize ? clamp(Number(s.fontSize), 10, 36) : (h < 48 ? 13.5 : 15.5);
  const titleFw = s.bold === false ? 500 : 700;
  const rawTitle = (z.customLabel && z.customLabel.trim()) ? z.customLabel.trim() : copy.title;
  const rawSub = (z.customSub && z.customSub.trim()) ? z.customSub.trim() : `${copy.brand.toUpperCase()}  •  ${copy.period.toUpperCase()}`;
  const cleanTitle = clipTxt(rawTitle, Math.max(8, Math.floor(availTitleW / (titleFs * 0.56))));
  const cleanSub = clipTxt(rawSub, Math.max(10, Math.floor(availTitleW / 5.7)));
  const showSubLine = h >= 44 && cleanSub.length > 0;
  const titleY = showSubLine ? Math.round(y + h * 0.44 + 1) : Math.round(y + h * 0.5 + titleFs * 0.34);
  const subY = Math.round(y + h * 0.72 + 2);

  const surfaceRect = drawCardShell
    ? `      <rect id="Pro_Header_Surface_${idx}"${hasCustomFill ? ' data-pro-fill="1"' : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}" fill="${baseFill}" fill-opacity="${baseFillOp}" stroke="${strokeCol}" stroke-width="${strokeW}"/>${glassEdge}${stripSvg}`
    : '';

  const body = `    <g id="Pro_Header_${idx}"${drawCardShell ? shadowFilter : ''}>
${surfaceRect}${logoBody}${navBody}${filterBody}
    </g>`;

  const labels = `    <text id="Pro_Header_Title_${idx}" x="${textStartX}" y="${titleY}"${fontAttr} font-size="${titleFs}" font-weight="${titleFw}" fill="${hdrInk}">${escXml(cleanTitle)}</text>${showSubLine ? `
    <text id="Pro_Header_Sub_${idx}" x="${textStartX}" y="${subY}"${fontAttr} font-size="9.5" font-weight="600" fill="${hdrSub}" fill-opacity="${useOnBrand ? '0.82' : '1'}" letter-spacing="0.45">${escXml(cleanSub)}</text>` : ''}${navLabelsSvg}${filterLabelSvg}`;

  window.__lastCanvasNavTabs = navHitboxes;

  return {
    extraDefs,
    body,
    labels,
    zone: { x, y, w, h, kind: 'header', label: 'HEADER BAR', _ffId: z.id || null }
  };
}

function renderLiveTemplateHeaderSVG(tpl, res, ctx) {
  const hMeta = (typeof HEADER_ZONE_META !== 'undefined') ? HEADER_ZONE_META[tpl.id] : null;
  if (!hMeta) return res;
  const { pal, isDark, uid, radius, showLabels, copy } = ctx;
  const meta = CANVAS_ARCH_META[tpl.id] || { style: 'bento' };
  const st = meta.style;
  const ink = isDark ? '#F8FAFC' : '#0F172A';
  const sub = isDark ? '#94A3B8' : '#64748B';
  const surf = isDark ? '#121822' : '#FFFFFF';
  const border = isDark ? '#20293D' : '#E3E8EF';
  const rp = rad(9, radius, 12);
  const shAttr = ` filter="url(#${uid}sh)"`;

  const pages = ensureCanvasPages();
  const activePage = pages[state.activePageIdx];
  const ov = activePage && activePage.headerOverride;
  const z = (ov && (!ov._tplId || ov._tplId === tpl.id)) ? _proClone(ov) : buildDefaultHeaderZone(tpl.id);
  const hdrOut = renderProHeaderSVG(z, { pal, isDark, uid, st, ink, sub, surf, border, rp, shAttr, tpl, copy }, 0);

  let nextBody = removeSvgGroupById(res.body, hMeta.groupId);
  const bgClose = nextBody.indexOf('</g>');
  if (bgClose >= 0) {
    nextBody = nextBody.slice(0, bgClose + 4) + `\n\n  <g id="02_Live_Header">\n${hdrOut.body}\n  </g>` + nextBody.slice(bgClose + 4);
  } else {
    nextBody = `  <g id="02_Live_Header">\n${hdrOut.body}\n  </g>\n` + nextBody;
  }

  let nextDefs = res.defs;
  let addDefs = hdrOut.extraDefs || '';
  if (!nextDefs.includes(`${uid}proHeroGrad`)) {
    addDefs += `\n    <linearGradient id="${uid}proHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${pal.brand}"/><stop offset="100%" stop-color="${pal.brand2}"/></linearGradient>`;
  }
  if (!nextDefs.includes(`${uid}proGlassSheen`)) {
    addDefs += `\n    <linearGradient id="${uid}proGlassSheen" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isDark ? '0.16' : '0.68'}"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="${isDark ? '0.03' : '0.24'}"/></linearGradient>`;
  }
  if (addDefs) nextDefs = nextDefs.replace('</defs>', `${addDefs}\n  </defs>`);

  const m = (res.labels || '').match(/<g id="06_Optional_Labels"[^>]*>([\s\S]*?)<\/g>/);
  const strippedInner = m ? stripSvgLabelsInBox(m[1], hMeta.labelBox) : '';
  const nextLabels = wrapLabelsGroup(showLabels, `${strippedInner}\n${hdrOut.labels}`);

  return Object.assign({}, res, { defs: nextDefs, body: nextBody, labels: nextLabels });
}

/* ==================== PRO SVG RENDERER FOR FREEFORM ELEMENTS ==================== */
function renderAllProFreeformZonesSVG(customZones, ctx) {
  const { pal, isDark, uid, st, ink, sub, surf, border, divLine, heroDiv, rc, rp, shAttr, kpis, cSlots } = ctx;
  const bodyParts = [];
  const labelParts = [];
  const zonesOut = [];
  window.__lastCanvasNavTabs = [];
  let extraDefs = `\n    <linearGradient id="${uid}proHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${pal.brand}"/><stop offset="100%" stop-color="${pal.brand2}"/></linearGradient>`;
  extraDefs += `\n    <linearGradient id="${uid}proGlassSheen" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isDark ? '0.16' : '0.68'}"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="${isDark ? '0.03' : '0.24'}"/></linearGradient>`;

  customZones.forEach((z, idx) => {
    if (z.kind === 'header') {
      const hOut = renderProHeaderSVG(z, ctx, idx);
      if (hOut.extraDefs) extraDefs += hOut.extraDefs;
      bodyParts.push(hOut.body);
      labelParts.push(hOut.labels);
      zonesOut.push(hOut.zone);
      return;
    }
    const s = z.style || {};
    const x = Math.round(z.x), y = Math.round(z.y), w = Math.round(z.w), h = Math.round(z.h);
    const effR = (s.radius !== undefined && s.radius >= 0) ? clamp(Number(s.radius), 0, 32) : rc;
    const fillOp = (s.opacity !== undefined ? clamp(Number(s.opacity), 0, 100) : 100) / 100;
    const fontAttr = s.font ? ` font-family="${escXml(s.font)}, Segoe UI, sans-serif"` : '';
    const shadowFilter = s.shadow === false ? '' : (s.shadow === true ? ` filter="url(#${uid}sh)"` : shAttr);

    const isKpi = z.kind === 'kpi' || z.kind === 'kpi-hero';
    const isHero = z.kind === 'kpi-hero' || Boolean(z.isHero);
    const isText = z.kind === 'text';
    const isFilter = z.kind === 'filter';
    const isTable = z.kind === 'table';
    const isPanel = z.kind === 'panel';
    const isImage = z.kind === 'image';

    const baseFill = s.outlineOnly
      ? 'none'
      : (s.fill ? s.fill : (isText ? 'none' : (isHero ? `url(#${uid}proHeroGrad)` : (s.glass ? `url(#${uid}proGlassSheen)` : (st === 'glass' && !s.fill ? `url(#${uid}pane)` : surf)))));
    const baseFillOp = s.outlineOnly ? 0 : (s.glass && !s.fill ? 1 : fillOp);
    const strokeCol = s.outlineColor || (s.outlineOnly ? pal.brand : (isHero && !s.fill ? 'none' : (st === 'glass' && !s.outlineColor ? `url(#${uid}rim)` : border)));
    const strokeW = s.outlineWidth ? clamp(Number(s.outlineWidth), 1, 12) : (s.outlineOnly ? 2 : 1);

    // Optional Color Strip (Left / Right / Top / Bottom) clipped neatly to element corner radius
    let stripSvg = '';
    if (s.stripSide && s.stripSide !== 'none' && !isText) {
      const sw = clamp(Number(s.stripWidth) || 4, 2, 16);
      const sc = s.stripColor || pal.brand;
      const clipId = `${uid}stClip_${idx}`;
      extraDefs += `\n    <clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}"/></clipPath>`;
      let sr = '';
      if (s.stripSide === 'left')   sr = `<rect x="${x}" y="${y}" width="${sw}" height="${h}" fill="${sc}"/>`;
      if (s.stripSide === 'right')  sr = `<rect x="${x + w - sw}" y="${y}" width="${sw}" height="${h}" fill="${sc}"/>`;
      if (s.stripSide === 'top')    sr = `<rect x="${x}" y="${y}" width="${w}" height="${sw}" fill="${sc}"/>`;
      if (s.stripSide === 'bottom') sr = `<rect x="${x}" y="${y + h - sw}" width="${w}" height="${sw}" fill="${sc}"/>`;
      stripSvg = `\n      <g clip-path="url(#${clipId})">${sr}</g>`;
    }

    const glassEdge = (s.glass && !s.outlineOnly && !isText)
      ? `\n      <line x1="${x + effR}" y1="${y + 1}" x2="${x + w - effR}" y2="${y + 1}" stroke="#FFFFFF" stroke-opacity="${isDark ? '0.26' : '0.85'}" stroke-width="1"/>`
      : '';

    if (isImage) {
      const clipId = `${uid}imgClip_${idx}`;
      extraDefs += `\n    <clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}"/></clipPath>`;
      const par = z.imgFit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet';
      bodyParts.push(`    <g id="Pro_Img_${idx}"${shadowFilter}>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}" fill="${s.fill || 'transparent'}" fill-opacity="${baseFillOp}" stroke="${s.outlineColor || border}" stroke-width="${strokeW}"/>
      ${z.imgDataUrl ? `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${z.imgDataUrl}" preserveAspectRatio="${par}" clip-path="url(#${clipId})"/>` : ''}${stripSvg}
    </g>`);
      return;
    }

    if (isText) {
      const tFill = s.textColor || ink;
      const fs = s.fontSize ? clamp(Number(s.fontSize), 8, 60) : 18;
      const fw = s.bold === false ? 400 : 700;
      const txt = _zoneDisplayName(z);
      if (s.fill && !s.outlineOnly) {
        bodyParts.push(`    <g id="Pro_TextBg_${idx}"${shadowFilter}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}" fill="${s.fill}" fill-opacity="${fillOp}" stroke="${s.outlineColor || 'none'}" stroke-width="${strokeW}"/></g>`);
      }
      labelParts.push(`    <text id="Pro_Text_${idx}" x="${x + 8}" y="${y + Math.min(h - 8, Math.round(h * 0.62))}"${fontAttr} font-size="${fs}" font-weight="${fw}" fill="${tFill}" fill-opacity="${fillOp}">${escXml(txt)}</text>`);
      return;
    }

    if (isPanel) {
      const tFill = s.textColor || sub;
      const fs = s.fontSize ? clamp(Number(s.fontSize), 8, 48) : 11;
      const fw = s.bold === false ? 500 : 700;
      bodyParts.push(`    <g id="Pro_Panel_${idx}"${shadowFilter}>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}" fill="${baseFill}" fill-opacity="${baseFillOp}" stroke="${strokeCol}" stroke-width="${strokeW}"/>${glassEdge}${stripSvg}
    </g>`);
      if (z.customLabel && z.customLabel.trim()) {
        labelParts.push(`    <text x="${x + 16}" y="${y + 26}"${fontAttr} font-size="${fs}" font-weight="${fw}" fill="${tFill}" letter-spacing="0.5">${escXml(z.customLabel.trim())}</text>`);
      }
      return;
    }

    if (isFilter) {
      const tFill = s.textColor || ink;
      const fs = s.fontSize ? clamp(Number(s.fontSize), 8, 36) : 11;
      const fw = s.bold === false ? 500 : 700;
      const fTitle = _zoneDisplayName(z);
      const fSub = z.customSub || 'All Selected ▾';
      const pillY = h >= 58 ? y + h - 28 : y + Math.round((h - 22) / 2);
      bodyParts.push(`    <g id="Pro_Filter_${idx}"${shadowFilter}>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}" fill="${baseFill}" fill-opacity="${baseFillOp}" stroke="${strokeCol}" stroke-width="${strokeW}"/>${glassEdge}${stripSvg}
      ${h >= 56 ? `<rect x="${x + 12}" y="${pillY}" width="${Math.max(40, w - 24)}" height="20" rx="5" fill="${isDark ? '#1A2438' : '#F1F5F9'}" stroke="${divLine}" stroke-width="1"/>` : ''}
    </g>`);
      labelParts.push(`    <text x="${x + 14}" y="${y + (h >= 56 ? 21 : Math.round(h * 0.6))}"${fontAttr} font-size="${fs}" font-weight="${fw}" fill="${tFill}">${escXml(fTitle)}</text>`);
      if (h >= 56) {
        labelParts.push(`    <text x="${x + 20}" y="${pillY + 13.5}"${fontAttr} font-size="9.5" font-weight="500" fill="${sub}">${escXml(fSub)}</text>`);
      }
      zonesOut.push({ x, y, w, h, kind: 'slicers', label: fTitle.toUpperCase(), _ffId: z.id });
      return;
    }

    if (isKpi) {
      const sIdx = z.slotIdx !== undefined ? z.slotIdx : idx;
      const slot = kpis[sIdx % kpis.length];
      const padX = w < 190 ? 12 : (w < 240 ? 15 : 18);
      const tCol = s.textColor || (isHero && !s.fill ? pal.inkOnBrand : (idx === 1 ? pal.brandText : ink));
      const subCol = s.textColor || (isHero && !s.fill ? pal.inkOnBrand : sub);
      const fs = s.fontSize ? clamp(Number(s.fontSize), 8, 48) : (w < 190 ? 8.8 : 10.2);
      const fw = s.bold === false ? 500 : 700;
      const titleTxt = (z.customLabel && z.customLabel.trim()) ? z.customLabel.trim() : slot.title;
      const subTxt = (z.customSub && z.customSub.trim()) ? z.customSub.trim() : slot.sub;
      const maxT = Math.max(8, Math.floor((w - padX * 2 - 28) / (fs * 0.6)));
      const cleanT = titleTxt.length > maxT ? titleTxt.slice(0, maxT - 1) + '…' : titleTxt;
      const maxS = Math.max(10, Math.floor((w - padX * 2) / 5.8));
      const cleanS = subTxt.length > maxS ? subTxt.slice(0, maxS - 1) + '…' : subTxt;
      const iconX = x + w - padX - 13;
      const iconCol = isHero && !s.fill ? pal.inkOnBrand : (s.textColor || pal.brandText);
      const badgeBg = isHero && !s.fill ? pal.inkOnBrand : pal.brand;
      const badgeOp = isHero && !s.fill ? 0.18 : (isDark ? 0.16 : 0.10);

      bodyParts.push(`    <g id="Pro_KPI_${idx}"${shadowFilter}>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}" fill="${baseFill}" fill-opacity="${baseFillOp}" stroke="${strokeCol}" stroke-width="${strokeW}"/>${glassEdge}${stripSvg}
      ${w >= 120 && h >= 68 ? `<rect x="${iconX - 12}" y="${y + 12}" width="24" height="24" rx="${rp}" fill="${badgeBg}" fill-opacity="${badgeOp}"/>
      ${renderIconAt(slot.icon, iconX, y + 24, 13, iconCol, 1.55)}` : ''}
      ${h >= 84 ? `<line x1="${x + padX}" y1="${y + h - 28}" x2="${x + w - padX}" y2="${y + h - 28}" stroke="${isHero && !s.fill ? heroDiv : divLine}" stroke-width="1"/>` : ''}
    </g>`);
      labelParts.push(`    <text x="${x + padX}" y="${y + (h < 90 ? 22 : 26)}"${fontAttr} font-size="${fs}" font-weight="${fw}" fill="${tCol}" letter-spacing="0.4">${escXml(cleanT)}</text>`);
      if (h >= 72) {
        labelParts.push(`    <text x="${x + padX}" y="${y + h - 12}"${fontAttr} font-size="9" font-weight="500" fill="${subCol}" fill-opacity="${isHero && !s.fill ? '0.82' : '1'}">${escXml(cleanS)}</text>`);
      }
      zonesOut.push({ x, y, w, h, kind: isHero ? 'kpi-hero' : 'kpi', label: `KPI 0${sIdx + 1}`, padX, slotIdx: sIdx, _ffId: z.id });
      return;
    }

    // CHART or TABLE panel
    const sIdx = z.slotIdx !== undefined ? z.slotIdx : idx;
    const cs = cSlots[sIdx % cSlots.length];
    const headH = h < 190 ? 50 : 60;
    const divY = y + headH - 8;
    const tCol = s.textColor || ink;
    const fs = s.fontSize ? clamp(Number(s.fontSize), 8, 48) : (w < 260 ? 11.5 : 13);
    const fw = s.bold === false ? 500 : 700;
    const rawT = (z.customLabel && z.customLabel.trim()) ? z.customLabel.trim() : (isTable ? 'Data Table' : cs.title);
    const rawS = (z.customSub && z.customSub.trim()) ? z.customSub.trim() : (isTable ? 'Columns · Values · Totals' : cs.sub);
    const maxT = Math.max(12, Math.floor((w - 36) / (fs * 0.56)));
    const cleanT = rawT.length > maxT ? rawT.slice(0, maxT - 1) + '…' : rawT;
    const maxS = Math.max(14, Math.floor((w - 36) / 5.2));
    const cleanS = rawS.length > maxS ? rawS.slice(0, maxS - 1) + '…' : rawS;
    const barCol = s.stripColor || (idx % 2 === 0 ? pal.brand : pal.brand2);

    const tableRowsGuide = isTable && h >= 140
      ? `\n      <rect x="${x + 16}" y="${divY + 10}" width="${Math.max(40, w - 32)}" height="22" rx="4" fill="${isDark ? '#1A2438' : '#F1F5F9'}"/>`
        + [1, 2, 3].map(r => (divY + 38 + r * 28 < y + h - 10)
          ? `\n      <line x1="${x + 16}" y1="${divY + 36 + r * 28}" x2="${x + w - 16}" y2="${divY + 36 + r * 28}" stroke="${divLine}" stroke-width="1"/>`
          : '').join('')
      : '';

    bodyParts.push(`    <g id="Pro_Chart_${idx}"${shadowFilter}>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${effR}" fill="${baseFill}" fill-opacity="${baseFillOp}" stroke="${strokeCol}" stroke-width="${strokeW}"/>${glassEdge}${stripSvg}
      ${(!s.stripSide || s.stripSide === 'none') && h >= 100 ? `<rect x="${x + 18}" y="${y + 13}" width="20" height="3" rx="1.5" fill="${barCol}"/>` : ''}
      ${h >= 96 ? `<line x1="${x + 18}" y1="${divY}" x2="${x + w - 18}" y2="${divY}" stroke="${divLine}" stroke-width="1"/>` : ''}${tableRowsGuide}
    </g>`);
    labelParts.push(`    <text x="${x + 18}" y="${y + (h < 100 ? 24 : 31)}"${fontAttr} font-size="${fs}" font-weight="${fw}" fill="${tCol}">${escXml(cleanT)}</text>`);
    if (h >= 84) {
      labelParts.push(`    <text x="${x + 18}" y="${y + (h < 100 ? 39 : 45)}"${fontAttr} font-size="9.5" fill="${sub}">${escXml(cleanS)}</text>`);
    }
    zonesOut.push({ x, y, w, h, kind: isTable ? 'table' : (z.kind || cs.kind || 'trend'), label: isTable ? 'TABLE' : `CHART 0${sIdx + 1}`, headH, slotIdx: sIdx, _ffId: z.id });
  });

  return {
    extraDefs,
    body: bodyParts.join('\n'),
    labels: labelParts.join('\n'),
    zones: zonesOut
  };
}

/* ==================== ENHANCED CANVAS HOTSPOTS, 8-POINT RESIZE & SMART GUIDES ==================== */
function renderCanvasHotspots(tpl, zones) {
  const host = document.getElementById('previewHotspots');
  if (!host) return;
  const dim = getCanvasDimensions();
  const pctX = (v) => ((v / dim.vbW) * 100).toFixed(3) + '%';
  const pctY = (v) => ((v / dim.vbH) * 100).toFixed(3) + '%';

  if (state.freeformMode && Array.isArray(state.customZones) && state.customZones.length) {
    const selIds = _getSelectedIds();
    const boxesHtml = state.customZones.map((z) => {
      const isKpi = z.kind === 'kpi' || z.kind === 'kpi-hero';
      const sel = selIds.includes(z.id);
      const tag = _zoneShortTag(z);
      const handlesHtml = (sel && !z.locked)
        ? ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
          .map(dir => `<div class="ff-handle ff-h-${dir}" data-resize-dir="${dir}" data-resize-id="${z.id}" title="Drag to resize (${dir.toUpperCase()})"></div>`)
          .join('')
        : '';
      const svgLock = '<svg aria-hidden="true" width="10" height="10" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" stroke-width="1.6"/></svg>';
      const svgUnlock = '<svg aria-hidden="true" width="10" height="10" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 4.6-1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
      return `<div class="freeform-box ${isKpi ? 'is-kpi' : ''} ${z.kind === 'header' ? 'is-header' : ''} ${sel ? 'selected' : ''} ${z.locked ? 'is-locked' : ''}" data-zone-id="${z.id}" style="left:${pctX(z.x)};top:${pctY(z.y)};width:${pctX(z.w)};height:${pctY(z.h)};">
        <div class="freeform-bar">
          <span class="freeform-meta" id="ffMeta_${z.id}">${z.locked ? '[L] ' : ''}${tag} · ${z.w}×${z.h}</span>
          <span class="freeform-acts">
            <button type="button" class="freeform-act-btn" title="${z.locked ? 'Unlock' : 'Lock'} panel" aria-label="${z.locked ? 'Unlock' : 'Lock'} panel" onclick="event.stopPropagation();toggleZoneLock('${z.id}')">${z.locked ? svgLock : svgUnlock}</button>
            <button type="button" class="freeform-act-btn" title="Duplicate panel (Ctrl+D)" aria-label="Duplicate panel" onclick="event.stopPropagation();duplicateFreeformZone('${z.id}')">+</button>
            <button type="button" class="freeform-act-btn del" title="Delete panel (Del)" aria-label="Delete panel" onclick="event.stopPropagation();deleteFreeformZone('${z.id}')">×</button>
          </span>
        </div>
        ${handlesHtml}
      </div>`;
    }).join('');
    host.innerHTML = `<div class="ff-snap-guides" id="ffSnapGuides"></div><div class="ff-marquee" id="ffMarquee" style="display:none;"></div>${boxesHtml}`;
    bindProFreeformHandlers(host);
    return;
  }

  // Normal Preview Mode Hotspots (single click opens copy/header editor; clicking a Page Tab switches page!)
  let kpiIdx = 0, chIdx = 0;
  const items = [];
  const hdrZoneExisting = Array.isArray(state.customZones) ? state.customZones.find(q => q.kind === 'header') : null;
  const hMeta = (typeof HEADER_ZONE_META !== 'undefined' && HEADER_ZONE_META[tpl.id]) ? HEADER_ZONE_META[tpl.id] : null;
  if (!state.customHeaderRemoved && (hdrZoneExisting || hMeta)) {
    const hb = hdrZoneExisting || { x: hMeta.x, y: hMeta.y, w: Math.min(hMeta.w, dim.vbW - hMeta.x - 20), h: hMeta.h };
    items.push(`<button type="button" class="canvas-hotspot" style="left:${pctX(hb.x)};top:${pctY(hb.y)};width:${pctX(hb.w)};height:${pctY(hb.h)};" onclick="selectOrCreateHeaderZone()" aria-label="Edit Header Bar and Page Tabs"><span class="canvas-hotspot-tag">Edit Header &amp; Page Tabs</span></button>`);
  }
  const logoSlot = COMPANY_LOGO_SLOTS[tpl.id];
  if (logoSlot && !hdrZoneExisting && !(Array.isArray(state.canvasPages) && state.canvasPages.length >= 2)) {
    const isWide = Boolean(state.companyLogo && state.companyLogo.svg && state.companyLogo.aspect > 1.45);
    const lb = (logoSlot.wideBox && isWide) ? logoSlot.wideBox : logoSlot;
    const lw = (isWide && !logoSlot.wideBox && logoSlot.maxWideW) ? Math.min(logoSlot.maxWideW, Math.round(logoSlot.h * Math.min(state.companyLogo.aspect, 3.4))) : lb.w;
    items.push(`<button type="button" class="canvas-hotspot" style="left:${pctX(lb.x)};top:${pctY(lb.y)};width:${pctX(lw)};height:${pctY(lb.h)};z-index:5;" onclick="jumpToCompanyLogoUpload()" aria-label="Edit Company SVG Logo"><span class="canvas-hotspot-tag">Edit Logo</span></button>`);
  }
  if (Array.isArray(window.__lastCanvasNavTabs) && window.__lastCanvasNavTabs.length >= 2) {
    window.__lastCanvasNavTabs.forEach(nt => {
      items.push(`<button type="button" class="canvas-nav-hotspot" style="left:${pctX(nt.x)};top:${pctY(nt.y)};width:${pctX(nt.w)};height:${pctY(nt.h)};" onclick="event.stopPropagation();switchCanvasPage(${nt.pageIdx})" aria-label="Switch to ${escXml(nt.label)}" title="Switch to ${escXml(nt.label)}"></button>`);
    });
  }
  for (const z of (zones || [])) {
    if (z.kind === 'header' || z.kind === 'slicers') continue;
    if (z.kind === 'kpi' || z.kind === 'kpi-hero') {
      const idx = z.slotIdx !== undefined ? z.slotIdx : kpiIdx++;
      if (idx < state.kpiSlots.length) {
        items.push(`<button type="button" class="canvas-hotspot" style="left:${pctX(z.x)};top:${pctY(z.y)};width:${pctX(z.w)};height:${pctY(z.h)};" onclick="editCanvasZone('kpi', ${idx})" ondblclick="enterEditAndSelectZone('${z._ffId || ''}', 'kpi', ${idx})" aria-label="Edit KPI 0${idx + 1}"><span class="canvas-hotspot-tag">Click: Copy · Dbl-click: Resize</span></button>`);
      }
    } else {
      const idx = z.slotIdx !== undefined ? z.slotIdx : chIdx++;
      if (idx < state.chartSlots.length) {
        items.push(`<button type="button" class="canvas-hotspot" style="left:${pctX(z.x)};top:${pctY(z.y)};width:${pctX(z.w)};height:${pctY(z.h)};" onclick="editCanvasZone('chart', ${idx})" ondblclick="enterEditAndSelectZone('${z._ffId || ''}', 'chart', ${idx})" aria-label="Edit Chart 0${idx + 1}"><span class="canvas-hotspot-tag">Click: Copy · Dbl-click: Resize</span></button>`);
      }
    }
  }
  host.innerHTML = items.join('');
}

function enterEditAndSelectZone(ffId, kind, idx) {
  if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
  state.freeformMode = true;
  state.compareMode = false;
  let match = ffId ? state.customZones.find(z => z.id === ffId) : null;
  if (!match) {
    match = state.customZones.find(z => ((z.kind === 'kpi' || z.kind === 'kpi-hero') === (kind === 'kpi')) && z.slotIdx === idx) || state.customZones[0];
  }
  if (match) _setSelectedIds([match.id]);
  state.inspectorOpen = true;
  state.sidebarTab = 'item';
  render({ skipSlotEditor: true });
}

function _computeMagneticGuides(movingId, rect, dim) {
  const thresh = 7;
  const guides = { x: [], y: [] };
  let nx = rect.x, ny = rect.y;
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const r = rect.x + rect.w;
  const b = rect.y + rect.h;

  const targetsX = [dim.vbW / 2];
  const targetsY = [dim.vbH / 2];
  (state.customZones || []).forEach(o => {
    if (o.id === movingId || _getSelectedIds().includes(o.id)) return;
    targetsX.push(o.x, o.x + o.w / 2, o.x + o.w);
    targetsY.push(o.y, o.y + o.h / 2, o.y + o.h);
  });

  let bestDx = thresh + 1, snapGx = null;
  for (const tx of targetsX) {
    const candidates = [[tx - rect.x, tx], [tx - cx, tx], [tx - r, tx]];
    for (const [d, gx] of candidates) {
      if (Math.abs(d) < Math.abs(bestDx)) { bestDx = d; snapGx = gx; }
    }
  }
  if (Math.abs(bestDx) <= thresh && snapGx !== null) {
    nx = Math.round(rect.x + bestDx);
    guides.x.push(snapGx);
  }

  let bestDy = thresh + 1, snapGy = null;
  for (const ty of targetsY) {
    const candidates = [[ty - rect.y, ty], [ty - cy, ty], [ty - b, ty]];
    for (const [d, gy] of candidates) {
      if (Math.abs(d) < Math.abs(bestDy)) { bestDy = d; snapGy = gy; }
    }
  }
  if (Math.abs(bestDy) <= thresh && snapGy !== null) {
    ny = Math.round(rect.y + bestDy);
    guides.y.push(snapGy);
  }
  return { x: nx, y: ny, guides };
}

function _renderSnapGuides(guides, dim) {
  const el = document.getElementById('ffSnapGuides');
  if (!el) return;
  const vLines = (guides.x || []).map(gx => `<div class="ff-guide-v" style="left:${((gx / dim.vbW) * 100).toFixed(3)}%;"></div>`).join('');
  const hLines = (guides.y || []).map(gy => `<div class="ff-guide-h" style="top:${((gy / dim.vbH) * 100).toFixed(3)}%;"></div>`).join('');
  el.innerHTML = vLines + hLines;
}

function openInlineZoneEditor(box, z) {
  if (!box || !z) return;
  const existing = box.querySelector('.ff-inline-input');
  if (existing) { existing.focus(); return; }
  const inp = document.createElement('input');
  inp.type = 'text';
  inp.className = 'ff-inline-input';
  inp.value = _zoneDisplayName(z);
  inp.setAttribute('aria-label', 'Edit element title inline');
  box.appendChild(inp);
  inp.focus();
  inp.select();
  const commit = (save) => {
    if (!inp.parentNode) return;
    const val = inp.value;
    inp.remove();
    if (save && val.trim() !== '') {
      _setSelectedIds([z.id]);
      updateSelectedZoneProp('customLabel', val.trim());
    }
  };
  inp.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); commit(true); }
    if (e.key === 'Escape') { e.preventDefault(); commit(false); }
  });
  inp.addEventListener('blur', () => commit(true));
}

function bindProFreeformHandlers(host) {
  const shell = document.getElementById('previewShell');
  if (!shell || !host) return;

  // Marquee selection when dragging empty canvas background
  host.onpointerdown = (e) => {
    if (e.target !== host && e.target.id !== 'ffSnapGuides') return;
    e.preventDefault();
    const rect = shell.getBoundingClientRect();
    const dim = getCanvasDimensions();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const mq = document.getElementById('ffMarquee');
    let moved = false;

    const onMove = (ev) => {
      const cx = ev.clientX - rect.left;
      const cy = ev.clientY - rect.top;
      if (Math.abs(cx - sx) > 5 || Math.abs(cy - sy) > 5) moved = true;
      if (!moved || !mq) return;
      const lx = Math.min(sx, cx), ty = Math.min(sy, cy);
      const rw = Math.abs(cx - sx), rh = Math.abs(cy - sy);
      mq.style.display = 'block';
      mq.style.left = `${lx}px`;
      mq.style.top = `${ty}px`;
      mq.style.width = `${rw}px`;
      mq.style.height = `${rh}px`;
    };
    const onUp = (ev) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (mq) mq.style.display = 'none';
      if (!moved) {
        _setSelectedIds([]);
        render({ skipSlotEditor: true });
        return;
      }
      const cx = ev.clientX - rect.left;
      const cy = ev.clientY - rect.top;
      const scaleX = dim.vbW / Math.max(1, rect.width);
      const scaleY = dim.vbH / Math.max(1, rect.height);
      const rx1 = Math.min(sx, cx) * scaleX, ry1 = Math.min(sy, cy) * scaleY;
      const rx2 = Math.max(sx, cx) * scaleX, ry2 = Math.max(sy, cy) * scaleY;
      const hits = (state.customZones || [])
        .filter(z => z.x < rx2 && z.x + z.w > rx1 && z.y < ry2 && z.y + z.h > ry1)
        .map(z => z.id);
      _setSelectedIds(hits);
      if (hits.length) { state.inspectorOpen = true; state.sidebarTab = 'item'; }
      render({ skipSlotEditor: true });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  host.querySelectorAll('.freeform-box').forEach(box => {
    const id = box.dataset.zoneId;

    // Double-click inline title editing
    box.addEventListener('dblclick', (e) => {
      if (e.target && e.target.closest && e.target.closest('.freeform-act-btn, .ff-handle')) return;
      e.stopPropagation();
      const z = (state.customZones || []).find(item => item.id === id);
      if (z && z.kind !== 'image') openInlineZoneEditor(box, z);
    });

    box.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('.freeform-act-btn, .ff-inline-input')) return;
      const handleEl = e.target && e.target.closest ? e.target.closest('.ff-handle') : null;
      const resizeDir = handleEl ? handleEl.dataset.resizeDir : '';
      const z = (state.customZones || []).find(item => item.id === id);
      if (!z) return;
      e.preventDefault();
      e.stopPropagation();

      const multiKey = e.ctrlKey || e.metaKey || e.shiftKey || _proMultiSelectMode;
      let curSel = _getSelectedIds();
      if (multiKey && !resizeDir) {
        if (curSel.includes(id) && curSel.length > 1) curSel = curSel.filter(x => x !== id);
        else curSel = [...curSel, id];
        _setSelectedIds(curSel);
        state.inspectorOpen = true;
        state.sidebarTab = 'item';
        render({ skipSlotEditor: true });
        return;
      } else if (!curSel.includes(id)) {
        _setSelectedIds([id]);
        curSel = [id];
      }

      if (z.locked) {
        state.inspectorOpen = true;
        state.sidebarTab = 'item';
        render({ skipSlotEditor: true });
        return;
      }

      const rect = shell.getBoundingClientRect();
      const dim = getCanvasDimensions();
      const scaleX = dim.vbW / Math.max(1, rect.width);
      const scaleY = dim.vbH / Math.max(1, rect.height);
      const startX = e.clientX, startY = e.clientY;
      const orig = { x: z.x, y: z.y, w: z.w, h: z.h };
      const groupOrig = curSel.map(sid => {
        const item = (state.customZones || []).find(q => q.id === sid);
        return item && !item.locked ? { z: item, x: item.x, y: item.y, el: host.querySelector(`.freeform-box[data-zone-id="${sid}"]`) } : null;
      }).filter(Boolean);

      let hasDragged = false;
      box.classList.add('dragging', 'selected');
      try { box.setPointerCapture(e.pointerId); } catch (_) {}

      const onMove = (ev) => {
        const dx = (ev.clientX - startX) * scaleX;
        const dy = (ev.clientY - startY) * scaleY;
        if (!hasDragged && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
          hasDragged = true;
          pushCanvasHistory();
        }
        if (!hasDragged) return;

        const baseSnap = state.canvasSnapPx !== undefined ? state.canvasSnapPx : 16;
        const snap = ev.altKey ? 1 : (ev.shiftKey ? 4 : Math.max(1, baseSnap));
        const snapVal = (v) => snap > 1 ? Math.round(v / snap) * snap : Math.round(v);

        if (resizeDir) {
          const minW = z.kind === 'header' ? 240 : (z.kind === 'text' ? 80 : 100);
          const minH = z.kind === 'header' ? 38 : (z.kind === 'text' || z.kind === 'filter' ? 36 : 64);
          let nx = orig.x, ny = orig.y, nw = orig.w, nh = orig.h;
          if (resizeDir.includes('e')) nw = clamp(snapVal(orig.w + dx), minW, dim.vbW - orig.x);
          if (resizeDir.includes('s')) nh = clamp(snapVal(orig.h + dy), minH, dim.vbH - orig.y);
          if (resizeDir.includes('w')) {
            const rightEdge = orig.x + orig.w;
            nx = clamp(snapVal(orig.x + dx), 0, rightEdge - minW);
            nw = rightEdge - nx;
          }
          if (resizeDir.includes('n')) {
            const botEdge = orig.y + orig.h;
            ny = clamp(snapVal(orig.y + dy), 0, botEdge - minH);
            nh = botEdge - ny;
          }
          z.x = nx; z.y = ny; z.w = nw; z.h = nh;
          box.style.left = ((z.x / dim.vbW) * 100).toFixed(3) + '%';
          box.style.top = ((z.y / dim.vbH) * 100).toFixed(3) + '%';
          box.style.width = ((z.w / dim.vbW) * 100).toFixed(3) + '%';
          box.style.height = ((z.h / dim.vbH) * 100).toFixed(3) + '%';
          const metaEl = document.getElementById(`ffMeta_${z.id}`);
          if (metaEl) metaEl.textContent = `${_zoneShortTag(z)} · ${z.w}×${z.h}`;
        } else {
          let nx = clamp(snapVal(orig.x + dx), 0, Math.max(0, dim.vbW - z.w));
          let ny = clamp(snapVal(orig.y + dy), 0, Math.max(0, dim.vbH - z.h));
          if (!ev.altKey) {
            const mag = _computeMagneticGuides(z.id, { x: nx, y: ny, w: z.w, h: z.h }, dim);
            nx = clamp(mag.x, 0, Math.max(0, dim.vbW - z.w));
            ny = clamp(mag.y, 0, Math.max(0, dim.vbH - z.h));
            _renderSnapGuides(mag.guides, dim);
          } else {
            _renderSnapGuides({ x: [], y: [] }, dim);
          }
          const deltaX = nx - orig.x;
          const deltaY = ny - orig.y;
          groupOrig.forEach(g => {
            g.z.x = clamp(g.x + deltaX, 0, Math.max(0, dim.vbW - g.z.w));
            g.z.y = clamp(g.y + deltaY, 0, Math.max(0, dim.vbH - g.z.h));
            if (g.el) {
              g.el.style.left = ((g.z.x / dim.vbW) * 100).toFixed(3) + '%';
              g.el.style.top = ((g.z.y / dim.vbH) * 100).toFixed(3) + '%';
            }
          });
        }
      };

      const onUp = () => {
        box.classList.remove('dragging');
        _renderSnapGuides({ x: [], y: [] }, dim);
        box.removeEventListener('pointermove', onMove);
        box.removeEventListener('pointerup', onUp);
        state.inspectorOpen = true;
        state.sidebarTab = 'item';
        render({ skipSlotEditor: true });
      };
      box.addEventListener('pointermove', onMove);
      box.addEventListener('pointerup', onUp);
    });
  });
}

/* ==================== RENDER PRO CANVAS UI (PAGES, SIZE, ITEM & ARRANGE INSPECTOR) ==================== */
function renderProCanvasUI() {
  _syncUndoRedoButtons();
  syncActiveCanvasPage();
  const dim = getCanvasDimensions();

  // 1. Page Switcher & Pixel Readout in Stage Bar
  const pgSel = document.getElementById('canvasPageSelect');
  if (pgSel && Array.isArray(state.canvasPages)) {
    pgSel.innerHTML = state.canvasPages.map((p, i) => `<option value="${i}" ${i === state.activePageIdx ? 'selected' : ''}>${escXml(p.name)}</option>`).join('');
  }
  const pgDel = document.getElementById('btnCanvasDelPage');
  if (pgDel) pgDel.disabled = !state.canvasPages || state.canvasPages.length <= 1;
  const dimBadge = document.getElementById('csbDimReadout');
  if (dimBadge) dimBadge.textContent = dim.label;

  // 2. Sync Custom W/H, Snap, Text Scale & RTL controls in Layouts tab
  const wIn = document.getElementById('customCanvasWIn');
  const hIn = document.getElementById('customCanvasHIn');
  if (wIn && document.activeElement !== wIn) wIn.value = dim.outW;
  if (hIn && document.activeElement !== hIn) hIn.value = dim.outH;
  const tsIn = document.getElementById('canvasTextScaleIn');
  const tsVal = document.getElementById('canvasTextScaleVal');
  if (tsIn) tsIn.value = state.canvasTextScale || 100;
  if (tsVal) tsVal.textContent = `${state.canvasTextScale || 100}%`;
  const rtlChk = document.getElementById('toggleCanvasRtl');
  if (rtlChk) rtlChk.checked = Boolean(state.canvasRtl);
  document.querySelectorAll('#canvasSnapGroup .pill-opt').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.val) === Number(state.canvasSnapPx !== undefined ? state.canvasSnapPx : 16));
  });
  const msBtn = document.getElementById('btnMultiSelectToggle');
  if (msBtn) msBtn.classList.toggle('active', _proMultiSelectMode);

  // 3. Render Clean Collapsible Edit / Arrange / Layers Inspector (#paneItemContent)
  const host = document.getElementById('paneItemContent');
  if (!host) return;
  const hasZones = Array.isArray(state.customZones) && state.customZones.length > 0;
  const selIds = _getSelectedIds();
  const selZones = hasZones ? selIds.map(id => state.customZones.find(z => z.id === id)).filter(Boolean) : [];
  const primary = selZones[0] || null;
  const tabItemBtn = document.getElementById('tabBtnItem');
  if (tabItemBtn) {
    tabItemBtn.textContent = selZones.length > 1 ? `Edit (${selZones.length})` : (primary && state.freeformMode ? 'Edit ●' : 'Edit');
  }

  let html = '';

  // Contextual Multi-Select Bar (only when editing; avoids duplicating the single Stage Bar Edit Canvas CTA)
  if (state.freeformMode) {
    html += `<div class="pro-mode-bar" style="justify-content:space-between;">
      <span class="sec-meta">${selZones.length ? `${selZones.length} selected` : 'Click any box on canvas'}</span>
      <button type="button" class="btn btn-sm ${_proMultiSelectMode ? 'active-toggle' : ''}" id="btnMultiSelectToggle" onclick="toggleMultiSelectMode()" title="Click multiple panels to align or resize together">${_proMultiSelectMode ? '✓ Multi-Select On' : 'Multi-Select'}</button>
    </div>`;
  } else {
    html += `<div class="pro-sec-card" style="padding:10px 12px;gap:4px;">
      <span class="sec-label">Canvas Editor</span>
      <span style="font-size:var(--fs-xs);color:var(--text-secondary);line-height:1.45;">Click <strong>Edit Canvas</strong> in the bar above (or press <span class="kbd">E</span>) to drag, resize, style, or edit the Header &amp; Page Tabs.</span>
    </div>`;
  }

  // Multi-Select Arrange Panel (only visible when 2+ selected)
  if (selZones.length >= 2) {
    html += `<div class="pro-sec-card pro-arrange-card">
      <div class="sec-head" style="margin-bottom:4px;">
        <span class="sec-label">Arrange (${selZones.length} Selected)</span>
        <button type="button" class="btn btn-sm erd-btn-danger" style="height:24px;padding:0 8px;font-size:11px;" onclick="deleteFreeformZone()">Delete All</button>
      </div>
      <div class="pro-sub-lbl">Match Size (First Selected = Reference)</div>
      <div class="pro-btn-row cols-3">
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('same-w')">Same W</button>
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('same-h')">Same H</button>
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('same-size')">Same Size</button>
      </div>
      <div class="pro-sub-lbl">Align Edges &amp; Centers</div>
      <div class="pro-btn-row cols-3">
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('align-left')">Left</button>
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('align-cx')">Center X</button>
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('align-right')">Right</button>
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('align-top')">Top</button>
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('align-cy')">Middle Y</button>
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('align-bottom')">Bottom</button>
      </div>
      <div class="pro-sub-lbl">Even Spacing (3+ Panels)</div>
      <div class="pro-btn-row cols-2">
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('dist-h')">Distribute H</button>
        <button type="button" class="ff-tool-btn" onclick="arrangeSelectedZones('dist-v')">Distribute V</button>
      </div>
    </div>`;
  }

  if (primary) {
    const s = _ensureZoneStyle(primary);
    const isHeader = primary.kind === 'header';
    const isKpi = primary.kind === 'kpi' || primary.kind === 'kpi-hero';
    const isText = primary.kind === 'text';
    const isImage = primary.kind === 'image';
    const tplCur = TEMPLATES[state.tplIndex] || TEMPLATES[0];
    const copyCur = getCopyForTemplate(tplCur);

    // Accordion A: Position & Size (Open by default when editing an item!)
    html += `<details class="brand-accordion" open>
      <summary class="brand-acc-summary">
        <span class="brand-acc-title">Position &amp; Size</span>
        <span class="brand-acc-right"><span class="slot-tag">${_zoneShortTag(primary)}</span></span>
      </summary>
      <div class="brand-acc-body" style="gap:10px;">
        <div class="pro-geom-grid">
          <label class="pro-num-field"><span>X</span><input type="number" min="0" max="2560" step="4" value="${primary.x}" onchange="updateSelectedZoneGeom('x', this.value)" aria-label="Element X position" /></label>
          <label class="pro-num-field"><span>Y</span><input type="number" min="0" max="2560" step="4" value="${primary.y}" onchange="updateSelectedZoneGeom('y', this.value)" aria-label="Element Y position" /></label>
          <label class="pro-num-field"><span>W</span><input type="number" min="60" max="2560" step="4" value="${primary.w}" onchange="updateSelectedZoneGeom('w', this.value)" aria-label="Element width" /></label>
          <label class="pro-num-field"><span>H</span><input type="number" min="32" max="2560" step="4" value="${primary.h}" onchange="updateSelectedZoneGeom('h', this.value)" aria-label="Element height" /></label>
        </div>
        <div class="pro-btn-row cols-4">
          <button type="button" class="ff-tool-btn" onclick="setSelectedZoneWidthFraction(1)">Full</button>
          <button type="button" class="ff-tool-btn" onclick="setSelectedZoneWidthFraction(0.5)">1/2 W</button>
          <button type="button" class="ff-tool-btn" onclick="setSelectedZoneWidthFraction(1/3)">1/3 W</button>
          <button type="button" class="ff-tool-btn" onclick="setSelectedZoneWidthFraction(0.25)">1/4 W</button>
        </div>
        <div class="pro-btn-row cols-5">
          <button type="button" class="ff-tool-btn ${primary.locked ? 'active' : ''}" onclick="toggleZoneLock('${primary.id}')">${primary.locked ? 'Unlock' : 'Lock'}</button>
          <button type="button" class="ff-tool-btn" onclick="reorderZoneLayer('${primary.id}', 'front')">Front</button>
          <button type="button" class="ff-tool-btn" onclick="reorderZoneLayer('${primary.id}', 'back')">Back</button>
          <button type="button" class="ff-tool-btn" onclick="duplicateFreeformZone('${primary.id}')">Dup</button>
          <button type="button" class="ff-tool-btn erd-btn-danger" onclick="deleteFreeformZone('${primary.id}')">Del</button>
        </div>
      </div>
    </details>`;

    if (isHeader) {
      const pages = ensureCanvasPages();
      const hdrSubVal = (primary.customSub && primary.customSub.trim())
        ? primary.customSub
        : `${copyCur.brand.toUpperCase()}  •  ${copyCur.period.toUpperCase()}`;

      // Accordion B (Header): Title, Subtitle & Visibility Toggles
      html += `<details class="brand-accordion" open>
        <summary class="brand-acc-summary">
          <span class="brand-acc-title">Header Content</span>
          <span class="brand-acc-right"><span class="brand-acc-meta">Dbl-click on canvas</span></span>
        </summary>
        <div class="brand-acc-body" style="gap:10px;">
          <div class="field">
            <label for="proItemLabelIn">Dashboard Title</label>
            <input id="proItemLabelIn" type="text" class="text-input" value="${escXml(_zoneDisplayName(primary))}" oninput="updateSelectedZoneProp('customLabel', this.value)" />
          </div>
          <div class="field">
            <label for="proItemSubIn">Subtitle / Brand Line</label>
            <input id="proItemSubIn" type="text" class="text-input" value="${escXml(hdrSubVal)}" oninput="updateSelectedZoneProp('customSub', this.value)" />
          </div>
          <div class="pro-toggle-row">
            <label class="pro-chk"><input type="checkbox" ${primary.showLogo !== false ? 'checked' : ''} onchange="updateSelectedZoneProp('showLogo', this.checked)" /><span>Logo</span></label>
            <label class="pro-chk"><input type="checkbox" ${primary.showNav !== false ? 'checked' : ''} onchange="updateSelectedZoneProp('showNav', this.checked)" /><span>Page Tabs</span></label>
            <label class="pro-chk"><input type="checkbox" ${primary.showFilter !== false ? 'checked' : ''} onchange="updateSelectedZoneProp('showFilter', this.checked)" /><span>Filters</span></label>
          </div>
          ${primary.showFilter !== false ? `<div class="field">
            <label for="proFilterLblIn">Filters Button Text</label>
            <input id="proFilterLblIn" type="text" class="text-input" maxlength="20" value="${escXml(primary.filterLabel || 'Filters')}" oninput="updateSelectedZoneProp('filterLabel', this.value)" />
          </div>` : ''}
        </div>
      </details>`;

      // Accordion B2 (Header): Live Multi-Page Navigation Tabs & Per-Page Coloring
      html += `<details class="brand-accordion" open>
        <summary class="brand-acc-summary">
          <span class="brand-acc-title">Page Tabs &amp; Colors</span>
          <span class="brand-acc-right"><span class="brand-acc-meta">${pages.length} ${pages.length === 1 ? 'page' : 'pages'}</span></span>
        </summary>
        <div class="brand-acc-body" style="gap:8px;">
          <div class="pro-pages-list">
            ${pages.map((pg, pi) => {
              const isAct = pi === state.activePageIdx;
              const colVal = pg.tabColor || s.activeTabBg || state.color;
              return `<div class="pro-page-row ${isAct ? 'active' : ''}">
                <button type="button" class="pro-page-dot-btn" onclick="switchCanvasPage(${pi})" aria-label="Switch to ${escXml(pg.name)}" title="Switch to ${escXml(pg.name)}"></button>
                <input type="text" class="pro-page-name-in" value="${escXml(pg.name)}" maxlength="26" aria-label="Rename page ${pi + 1}" oninput="renameCanvasPage(${pi}, this.value, true)" onchange="renameCanvasPage(${pi}, this.value, false)" />
                <input type="color" class="pro-page-color-in" value="${colVal}" aria-label="Tab color for ${escXml(pg.name)}" title="Custom tab color for ${escXml(pg.name)}" onchange="setCanvasPageTabColor(${pi}, this.value)" />
                ${pg.tabColor ? `<button type="button" class="pro-page-mini-x" onclick="setCanvasPageTabColor(${pi}, '')" aria-label="Reset tab color for ${escXml(pg.name)}" title="Use default brand color">↺</button>` : ''}
                <button type="button" class="pro-page-mini-x" onclick="deleteCanvasPage(${pi})" aria-label="Delete ${escXml(pg.name)}" title="Delete page" ${pages.length <= 1 ? 'disabled' : ''}>×</button>
              </div>`;
            }).join('')}
          </div>
          <div class="pro-action-pair">
            <button type="button" class="btn btn-sm btn-accent-soft u-flex-1" onclick="addCanvasPage()">+ Add Page ${pages.length + 1}</button>
            ${pages.length >= 2 ? `<button type="button" class="btn btn-sm" onclick="syncHeaderToAllPages()" title="Apply this Header style &amp; size to all pages">Sync All</button>` : ''}
          </div>
        </div>
      </details>`;
    } else {
      // Accordion B (Standard Elements): Content & Element Type (Open)
      html += `<details class="brand-accordion" open>
        <summary class="brand-acc-summary">
          <span class="brand-acc-title">Content &amp; Type</span>
          <span class="brand-acc-right"><span class="brand-acc-meta">Dbl-click on canvas</span></span>
        </summary>
        <div class="brand-acc-body" style="gap:10px;">
          ${!isImage ? `<div class="field">
            <label for="proItemLabelIn">Title / Label</label>
            <input id="proItemLabelIn" type="text" class="text-input" value="${escXml(_zoneDisplayName(primary))}" oninput="updateSelectedZoneProp('customLabel', this.value)" />
          </div>` : ''}
          ${!isImage && !isText && !primary.kind.includes('panel') ? `<div class="field">
            <label for="proItemSubIn">Subtitle / Caption</label>
            <input id="proItemSubIn" type="text" class="text-input" value="${escXml(primary.customSub || (isKpi ? (state.kpiSlots[primary.slotIdx]?.sub || '') : (state.chartSlots[primary.slotIdx]?.sub || '')))}" oninput="updateSelectedZoneProp('customSub', this.value)" />
          </div>` : ''}
          ${isImage ? `<div class="field">
            <label for="proImgFitSel">Image Fit</label>
            <select id="proImgFitSel" class="select-input" onchange="updateSelectedZoneProp('imgFit', this.value)">
              <option value="contain" ${primary.imgFit !== 'cover' ? 'selected' : ''}>Contain (Keep full logo)</option>
              <option value="cover" ${primary.imgFit === 'cover' ? 'selected' : ''}>Cover (Fill box)</option>
            </select>
          </div>` : `<div class="field">
            <label for="proItemKindSel">Element Role</label>
            <select id="proItemKindSel" class="select-input" onchange="updateSelectedZoneProp('kind', this.value)">
              <option value="kpi" ${primary.kind === 'kpi' ? 'selected' : ''}>KPI Card</option>
              <option value="kpi-hero" ${primary.kind === 'kpi-hero' ? 'selected' : ''}>KPI Hero Card</option>
              <option value="trend" ${primary.kind === 'trend' ? 'selected' : ''}>Chart · Line / Trend</option>
              <option value="bars" ${primary.kind === 'bars' ? 'selected' : ''}>Chart · Bar / Column</option>
              <option value="donut" ${primary.kind === 'donut' ? 'selected' : ''}>Chart · Donut / Share</option>
              <option value="variance" ${primary.kind === 'variance' ? 'selected' : ''}>Chart · Variance / Waterfall</option>
              <option value="gauge" ${primary.kind === 'gauge' ? 'selected' : ''}>Chart · Target Gauge</option>
              <option value="insights" ${primary.kind === 'insights' ? 'selected' : ''}>Chart · Executive Insights</option>
              <option value="table" ${primary.kind === 'table' ? 'selected' : ''}>Data Table</option>
              <option value="filter" ${primary.kind === 'filter' ? 'selected' : ''}>Filter / Slicer Box</option>
              <option value="text" ${primary.kind === 'text' ? 'selected' : ''}>Standalone Text</option>
              <option value="panel" ${primary.kind === 'panel' ? 'selected' : ''}>Side / Accent Panel</option>
            </select>
          </div>`}
        </div>
      </details>`;
    }

    // Accordion C: Appearance & Styling (Open for Header so coloring is 1-click; collapsible for others)
    html += `<details class="brand-accordion" ${isHeader ? 'open' : ''}>
      <summary class="brand-acc-summary">
        <span class="brand-acc-title">Appearance &amp; Colors</span>
        <span class="brand-acc-right"><span class="brand-acc-meta">${s.fill || s.activeTabBg || s.navTrackFill || s.stripSide !== 'none' || s.glass ? 'Custom' : 'Default'}</span></span>
      </summary>
      <div class="brand-acc-body" style="gap:10px;">
        <div class="pro-style-row">
          <label class="pro-color-pair">
            <span>${isHeader ? 'Header Fill' : 'Box Fill'}</span>
            <div class="pro-color-ctrl">
              <input type="color" value="${s.fill || (state.mode === 'dark' ? '#181e2e' : '#ffffff')}" onchange="updateSelectedZoneStyle('fill', this.value)" aria-label="Box fill color" />
              ${s.fill ? `<button type="button" class="btn-ghost u-btn-micro" onclick="updateSelectedZoneStyle('fill', '')" title="Reset fill" aria-label="Reset fill">×</button>` : ''}
            </div>
          </label>
          ${!isImage ? `<label class="pro-color-pair">
            <span>${isHeader ? 'Title Color' : 'Text Color'}</span>
            <div class="pro-color-ctrl">
              <input type="color" value="${s.textColor || (state.mode === 'dark' ? '#eef2f9' : '#111827')}" onchange="updateSelectedZoneStyle('textColor', this.value)" aria-label="Element text color" />
              ${s.textColor ? `<button type="button" class="btn-ghost u-btn-micro" onclick="updateSelectedZoneStyle('textColor', '')" title="Reset text color" aria-label="Reset text color">×</button>` : ''}
            </div>
          </label>` : ''}
        </div>
        ${isHeader ? `
        <div class="pro-style-row">
          <label class="pro-color-pair">
            <span>Active Tab Fill</span>
            <div class="pro-color-ctrl">
              <input type="color" value="${s.activeTabBg || state.color}" onchange="updateSelectedZoneStyle('activeTabBg', this.value)" aria-label="Active navigation tab color" />
              ${s.activeTabBg ? `<button type="button" class="btn-ghost u-btn-micro" onclick="updateSelectedZoneStyle('activeTabBg', '')" title="Reset active tab color" aria-label="Reset active tab color">×</button>` : ''}
            </div>
          </label>
          <label class="pro-color-pair">
            <span>Nav Bar Fill</span>
            <div class="pro-color-ctrl">
              <input type="color" value="${s.navTrackFill || (state.mode === 'dark' ? '#131826' : '#edf1f7')}" onchange="updateSelectedZoneStyle('navTrackFill', this.value)" aria-label="Navigation bar background color" />
              ${s.navTrackFill ? `<button type="button" class="btn-ghost u-btn-micro" onclick="updateSelectedZoneStyle('navTrackFill', '')" title="Reset nav bar fill" aria-label="Reset nav bar fill">×</button>` : ''}
            </div>
          </label>
        </div>
        <div class="pro-style-row">
          <label class="pro-color-pair">
            <span>Subtitle Color</span>
            <div class="pro-color-ctrl">
              <input type="color" value="${s.subtitleColor || (state.mode === 'dark' ? '#94a3b8' : '#64748b')}" onchange="updateSelectedZoneStyle('subtitleColor', this.value)" aria-label="Header subtitle color" />
              ${s.subtitleColor ? `<button type="button" class="btn-ghost u-btn-micro" onclick="updateSelectedZoneStyle('subtitleColor', '')" title="Reset subtitle color" aria-label="Reset subtitle color">×</button>` : ''}
            </div>
          </label>
          <label class="pro-color-pair">
            <span>Filters Fill</span>
            <div class="pro-color-ctrl">
              <input type="color" value="${s.filterBg || (state.mode === 'dark' ? '#1e273d' : '#ffffff')}" onchange="updateSelectedZoneStyle('filterBg', this.value)" aria-label="Filters button fill color" />
              ${s.filterBg ? `<button type="button" class="btn-ghost u-btn-micro" onclick="updateSelectedZoneStyle('filterBg', '')" title="Reset filters fill" aria-label="Reset filters fill">×</button>` : ''}
            </div>
          </label>
        </div>` : ''}
        ${!isImage ? `<div class="pro-font-row">
          <select class="select-input" onchange="updateSelectedZoneStyle('font', this.value)" aria-label="Element font family">
            ${PRO_CANVAS_FONTS.map(f => `<option value="${escXml(f.val)}" ${(s.font || '') === f.val ? 'selected' : ''}>${escXml(f.label)}</option>`).join('')}
          </select>
          <input type="number" class="text-input" min="8" max="60" placeholder="Auto" value="${s.fontSize || ''}" onchange="updateSelectedZoneStyle('fontSize', Number(this.value) || 0)" title="Font size (px)" aria-label="Element font size" style="width:62px;flex:0 0 62px;" />
          <button type="button" class="ff-tool-btn ${s.bold !== false ? 'active' : ''}" onclick="updateSelectedZoneStyle('bold', ${s.bold === false ? 'true' : 'false'})" title="Toggle bold" style="width:34px;height:34px;padding:0;flex:0 0 34px;font-weight:700;">B</button>
        </div>` : ''}
        ${!isText ? `
        <div class="pro-toggle-row">
          <label class="pro-chk"><input type="checkbox" ${s.outlineOnly ? 'checked' : ''} onchange="updateSelectedZoneStyle('outlineOnly', this.checked)" /><span>Outline only</span></label>
          <label class="pro-chk"><input type="checkbox" ${s.shadow !== false ? 'checked' : ''} onchange="updateSelectedZoneStyle('shadow', this.checked)" /><span>Shadow</span></label>
          <label class="pro-chk"><input type="checkbox" ${s.glass ? 'checked' : ''} onchange="updateSelectedZoneStyle('glass', this.checked)" /><span>Glass</span></label>
        </div>
        <div class="pro-style-row">
          <label class="pro-color-pair">
            <span>Border</span>
            <div class="pro-color-ctrl">
              <input type="color" value="${s.outlineColor || state.color}" onchange="updateSelectedZoneStyle('outlineColor', this.value)" aria-label="Border color" />
              <input type="number" class="text-input" min="1" max="12" value="${s.outlineWidth || 1}" onchange="updateSelectedZoneStyle('outlineWidth', Number(this.value) || 1)" aria-label="Border width px" style="width:52px;height:28px;" />
            </div>
          </label>
          <label class="pro-color-pair">
            <span>Color Strip</span>
            <div class="pro-color-ctrl">
              <select class="select-input" onchange="updateSelectedZoneStyle('stripSide', this.value)" aria-label="Color strip position" style="width:78px;height:28px;font-size:var(--fs-xs);">
                ${['none', 'top', 'left', 'right', 'bottom'].map(sd => `<option value="${sd}" ${(s.stripSide || 'none') === sd ? 'selected' : ''}>${sd[0].toUpperCase() + sd.slice(1)}</option>`).join('')}
              </select>
              <input type="color" value="${s.stripColor || state.color}" onchange="updateSelectedZoneStyle('stripColor', this.value)" aria-label="Strip color" />
            </div>
          </label>
        </div>
        <div class="pro-slider-row">
          <span>Corners</span>
          <input type="range" class="bg-range-input" min="-1" max="32" value="${s.radius !== undefined ? s.radius : -1}" oninput="updateSelectedZoneStyle('radius', Number(this.value))" aria-label="Corner radius" />
          <span class="bg-range-val">${s.radius >= 0 ? s.radius + 'px' : 'Auto'}</span>
        </div>` : ''}
        <div class="pro-slider-row">
          <span>Opacity</span>
          <input type="range" class="bg-range-input" min="10" max="100" step="5" value="${s.opacity !== undefined ? s.opacity : 100}" oninput="updateSelectedZoneStyle('opacity', Number(this.value))" aria-label="Fill opacity" />
          <span class="bg-range-val">${s.opacity !== undefined ? s.opacity : 100}%</span>
        </div>
        <button type="button" class="btn btn-sm" onclick="resetSelectedZoneStyle()">Reset to Page Defaults</button>
      </div>
    </details>`;
  }

  // Accordion D: Insert New Element (Open when nothing is selected; collapsible when editing)
  html += `<details class="brand-accordion" ${!primary ? 'open' : ''}>
    <summary class="brand-acc-summary">
      <span class="brand-acc-title">Add Element to Canvas</span>
      <span class="brand-acc-right"><span class="brand-acc-meta">8 types</span></span>
    </summary>
    <div class="brand-acc-body">
      <div class="pro-insert-tiles">
        <button type="button" class="pro-insert-tile" onclick="addFreeformZone('header')"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="4.5" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M2 10.5H14M2 13H9.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity="0.55"/></svg><span>Header Bar</span></button>
        <button type="button" class="pro-insert-tile" onclick="addFreeformZone('kpi')"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M5 9.5H8.5M5 6.8H11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg><span>KPI Card</span></button>
        <button type="button" class="pro-insert-tile" onclick="addFreeformZone('chart')"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 12.5V8M6.5 12.5V5M10 12.5V7M13.5 12.5V3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>Chart Panel</span></button>
        <button type="button" class="pro-insert-tile" onclick="addFreeformZone('filter')"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2.5 3.5H13.5L9.5 8V12.5L6.5 13.5V8L2.5 3.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg><span>Filter Box</span></button>
        <button type="button" class="pro-insert-tile" onclick="addFreeformZone('table')"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="2" y="2.5" width="12" height="11" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M2 6H14M2 9.5H14M6.5 6V13.5" stroke="currentColor" stroke-width="1.3"/></svg><span>Data Table</span></button>
        <button type="button" class="pro-insert-tile" onclick="addFreeformZone('text')"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 4H13M8 4V12.5M5.5 12.5H10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>Text Label</span></button>
        <button type="button" class="pro-insert-tile" onclick="addFreeformZone('panel')"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="2" y="2.5" width="12" height="11" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M6 2.5V13.5" stroke="currentColor" stroke-width="1.4"/></svg><span>Side Panel</span></button>
        <button type="button" class="pro-insert-tile" onclick="triggerCanvasImageInsert()"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="1.5" stroke="currentColor" stroke-width="1.4"/><circle cx="5.8" cy="6.5" r="1.2" fill="currentColor"/><path d="M2.5 11.5L6.5 8L9.5 10.5L11.5 8.8L13.8 11.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Image / Logo</span></button>
      </div>
    </div>
  </details>`;

  // Accordion E: Layers List
  if (hasZones) {
    const rev = [...state.customZones].reverse();
    html += `<details class="brand-accordion" ${!primary ? 'open' : ''}>
      <summary class="brand-acc-summary">
        <span class="brand-acc-title">Layers</span>
        <span class="brand-acc-right"><span class="brand-acc-meta">${rev.length} items</span></span>
      </summary>
      <div class="brand-acc-body" style="gap:8px;">
        <div class="pro-layers-list">
          ${rev.map(z => {
            const act = selIds.includes(z.id);
            return `<div class="pro-layer-row ${act ? 'active' : ''}" onclick="selectLayerZone(event, '${z.id}')">
              <span class="pro-layer-tag">${_zoneShortTag(z)}</span>
              <span class="pro-layer-name">${escXml(_zoneDisplayName(z))}</span>
              <span class="pro-layer-dim">${z.w}×${z.h}</span>
              <button type="button" class="pro-layer-btn" title="${z.locked ? 'Unlock' : 'Lock'}" aria-label="${z.locked ? 'Unlock layer' : 'Lock layer'}" onclick="event.stopPropagation();toggleZoneLock('${z.id}')">${z.locked ? '<svg aria-hidden="true" width="11" height="11" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" stroke-width="1.6"/></svg>' : '·'}</button>
            </div>`;
          }).join('')}
        </div>
      </div>
    </details>`;
  }

  host.innerHTML = html;
}

function selectLayerZone(e, id) {
  if (!state.freeformMode) state.freeformMode = true;
  const multi = (e && (e.ctrlKey || e.metaKey || e.shiftKey)) || _proMultiSelectMode;
  if (multi) {
    const cur = _getSelectedIds();
    _setSelectedIds(cur.includes(id) && cur.length > 1 ? cur.filter(x => x !== id) : [...cur, id]);
  } else {
    _setSelectedIds([id]);
  }
  render({ skipSlotEditor: true });
}

/* ==================== EXPORT / IMPORT DESIGN JSON & POWER BI GUIDE.TXT ==================== */
function exportCanvasDesignJson() {
  syncActiveCanvasPage();
  const payload = {
    schema: 'bi-studio-canvas-design-v1',
    exportedAt: new Date().toISOString(),
    mode: state.mode,
    color: state.color,
    customBrand2: state.customBrand2,
    harmony: state.harmony,
    radius: state.radius,
    wash: state.wash,
    cardFinish: state.cardFinish,
    cardShadow: state.cardShadow,
    gridGap: state.gridGap,
    canvasFont: state.canvasFont,
    canvasTextScale: state.canvasTextScale,
    canvasRtl: state.canvasRtl,
    bgType: state.bgType,
    bgColor1: state.bgColor1,
    bgColor2: state.bgColor2,
    bgAngle: state.bgAngle,
    bgKeepAmbient: state.bgKeepAmbient,
    chartBgType: state.chartBgType,
    chartBgColor1: state.chartBgColor1,
    chartBgColor2: state.chartBgColor2,
    chartBgAngle: state.chartBgAngle,
    chartBgOpacity: state.chartBgOpacity,
    navBgType: state.navBgType,
    navBgColor1: state.navBgColor1,
    navBgColor2: state.navBgColor2,
    navBgAngle: state.navBgAngle,
    navBgOpacity: state.navBgOpacity,
    customBrand: state.customBrand,
    customNavTabs: state.customNavTabs,
    customSlicers: state.customSlicers,
    kpiSlots: state.kpiSlots,
    chartSlots: state.chartSlots,
    activePageIdx: state.activePageIdx,
    canvasPages: state.canvasPages
  };
  downloadBlob('bi-studio-design.json', new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }));
  showToast('Exported editable bi-studio-design.json');
}

function triggerImportDesignJson() {
  const inp = document.getElementById('designJsonImportInput');
  if (inp) { inp.value = ''; inp.click(); }
}

function handleImportDesignJson(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || '{}'));
      if (!data || typeof data !== 'object') throw new Error('Invalid JSON');
      pushCanvasHistory();
      const keys = ['mode','color','customBrand2','harmony','radius','wash','cardFinish','cardShadow','gridGap','canvasFont','canvasTextScale','canvasRtl','bgType','bgColor1','bgColor2','bgAngle','bgKeepAmbient','chartBgType','chartBgColor1','chartBgColor2','chartBgAngle','chartBgOpacity','navBgType','navBgColor1','navBgColor2','navBgAngle','navBgOpacity','customBrand','customNavTabs','customSlicers'];
      keys.forEach(k => { if (data[k] !== undefined) state[k] = data[k]; });
      if (Array.isArray(data.kpiSlots) && data.kpiSlots.length) state.kpiSlots = data.kpiSlots;
      if (Array.isArray(data.chartSlots) && data.chartSlots.length) state.chartSlots = data.chartSlots;
      if (Array.isArray(data.canvasPages) && data.canvasPages.length) {
        state.canvasPages = data.canvasPages;
        _loadCanvasPageAt(data.activePageIdx || 0);
      }
      render();
      showToast(`Imported design "${file.name}"`);
    } catch (err) {
      showToast('Could not parse design JSON file');
    }
  };
  reader.readAsText(file);
}

function buildCanvasGuideTxt() {
  syncActiveCanvasPage();
  const dim = getCanvasDimensions();
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const lines = [
    '============================================================',
    'POWER BI DESKTOP SETUP GUIDE — BI Studio',
    '============================================================',
    '',
    '1. PAGE CANVAS SIZE',
    `   Format page -> Canvas settings -> Type: Custom`,
    `   Width:  ${dim.outW} px`,
    `   Height: ${dim.outH} px`,
    '',
    '2. APPLY BACKGROUND IMAGE',
    '   Format page -> Canvas background -> Browse -> select exported SVG or 2x PNG',
    '   Image fit: Fit | Transparency: 0%',
    '',
    '3. IMPORT POWER BI THEME (.json)',
    '   View -> Themes -> Browse for themes -> select exported powerbi-theme-*.json',
    `   Primary Brand: ${pal.brand} | Secondary Accent: ${pal.brand2} | Mode: ${state.mode.toUpperCase()}`,
    '',
    '4. EXACT VISUAL PLACEMENT COORDINATES (General -> Properties -> Size & Position)',
    '------------------------------------------------------------'
  ];
  const zones = (Array.isArray(state.customZones) && state.customZones.length)
    ? state.customZones
    : (window.__lastCanvasZones || []);
  zones.forEach((z, i) => {
    const lbl = z.id ? _zoneDisplayName(z) : (z.label || `Panel ${i + 1}`);
    lines.push(`   ${String(i + 1).padStart(2, '0')}. ${lbl}`);
    lines.push(`       Position: X = ${Math.round(z.x)} px, Y = ${Math.round(z.y)} px | Size: W = ${Math.round(z.w)} px, H = ${Math.round(z.h)} px`);
  });
  lines.push('', 'Tip: Disable Visual Background & Visual Border in Power BI Desktop so visuals sit cleanly inside your exported canvas cards.');
  return lines.join('\n');
}

function downloadCanvasGuideTxt() {
  downloadBlob('powerbi-setup-guide.txt', new Blob([buildCanvasGuideTxt()], { type: 'text/plain;charset=utf-8' }));
  showToast('Downloaded powerbi-setup-guide.txt with exact X/Y/W/H coordinates');
}

/* ==================== CANVAS PRO KEYBOARD SHORTCUTS ==================== */
document.addEventListener('keydown', (e) => {
  if (state.view !== 'canvas') return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const cmdOpen = document.getElementById('cmdPaletteModal')?.classList.contains('open');
  const scOpen = document.getElementById('shortcutsModal')?.classList.contains('open');
  if (cmdOpen || scOpen) return;

  const ctrl = e.ctrlKey || e.metaKey;
  const key = e.key.toLowerCase();

  if (ctrl && key === 'z' && !e.shiftKey) { e.preventDefault(); undoCanvasEdit(); return; }
  if ((ctrl && key === 'y') || (ctrl && e.shiftKey && key === 'z')) { e.preventDefault(); redoCanvasEdit(); return; }

  if (!state.freeformMode) return;
  const selIds = _getSelectedIds();

  if (ctrl && key === 'a') {
    e.preventDefault();
    _setSelectedIds((state.customZones || []).map(z => z.id));
    render({ skipSlotEditor: true });
    return;
  }
  if (ctrl && key === 'c' && selIds.length) {
    e.preventDefault();
    _proClipboard = selIds.map(id => (state.customZones || []).find(z => z.id === id)).filter(Boolean).map(_proClone);
    showToast(`Copied ${_proClipboard.length} canvas element${_proClipboard.length > 1 ? 's' : ''}`);
    return;
  }
  if (ctrl && key === 'v' && _proClipboard.length) {
    e.preventDefault();
    pushCanvasHistory();
    const dim = getCanvasDimensions();
    const pasted = [];
    _proClipboard.forEach(src => {
      const c = _proClone(src);
      c.id = `z_${__ffSeq++}`;
      c.locked = false;
      c.x = clamp(c.x + 16, 0, Math.max(0, dim.vbW - c.w));
      c.y = clamp(c.y + 16, 0, Math.max(0, dim.vbH - c.h));
      state.customZones.push(c);
      pasted.push(c.id);
    });
    _setSelectedIds(pasted);
    render({ skipSlotEditor: true });
    showToast(`Pasted ${pasted.length} element${pasted.length > 1 ? 's' : ''}`);
    return;
  }
  if (ctrl && key === 'd' && selIds.length) {
    e.preventDefault();
    duplicateFreeformZone();
    return;
  }
  if ((e.key === 'Delete' || e.key === 'Backspace') && selIds.length) {
    e.preventDefault();
    deleteFreeformZone();
    return;
  }

  // Arrow Key Nudging (4px, Shift = 16px)
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) && selIds.length) {
    e.preventDefault();
    const step = e.shiftKey ? 16 : 4;
    const dx = e.key === 'ArrowLeft' ? -step : (e.key === 'ArrowRight' ? step : 0);
    const dy = e.key === 'ArrowUp' ? -step : (e.key === 'ArrowDown' ? step : 0);
    const dim = getCanvasDimensions();
    pushCanvasHistory();
    selIds.forEach(id => {
      const z = (state.customZones || []).find(item => item.id === id);
      if (!z || z.locked) return;
      z.x = clamp(z.x + dx, 0, Math.max(0, dim.vbW - z.w));
      z.y = clamp(z.y + dy, 0, Math.max(0, dim.vbH - z.h));
    });
    render({ skipSlotEditor: true });
  }
});
