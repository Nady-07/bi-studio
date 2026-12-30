/* ============================================================================
   8. INTERACTIONS & EXPORT PIPELINE
   ============================================================================ */
function stepCanvasTemplate(delta) {
  const n = TEMPLATES.length;
  state.tplIndex = (state.tplIndex + delta + n) % n;
  render();
}

function openInspectorTab(tab) {
  state.inspectorOpen = true;
  state.sidebarTab = tab;
  render();
}

function renderCanvasHotspots(tpl, zones) {
  const host = document.getElementById('previewHotspots');
  if (!host) return;
  const dim = getCanvasDimensions();
  const pctX = (v) => ((v / dim.vbW) * 100).toFixed(3) + '%';
  const pctY = (v) => ((v / dim.vbH) * 100).toFixed(3) + '%';

  if (state.freeformMode && Array.isArray(state.customZones) && state.customZones.length) {
    host.innerHTML = state.customZones.map((z) => {
      const isKpi = z.kind === 'kpi' || z.kind === 'kpi-hero';
      const sel = z.id === state.selectedZoneId;
      const lbl = isKpi ? `KPI 0${(z.slotIdx || 0) + 1}` : `CH 0${(z.slotIdx || 0) + 1}`;
      const editKind = isKpi ? 'kpi' : 'chart';
      return `<div class="freeform-box ${isKpi ? 'is-kpi' : ''} ${sel ? 'selected' : ''}" data-zone-id="${z.id}" style="left:${pctX(z.x)};top:${pctY(z.y)};width:${pctX(z.w)};height:${pctY(z.h)};">
        <div class="freeform-bar">
          <span class="freeform-meta" id="ffMeta_${z.id}">${lbl} · ${z.x},${z.y} · ${z.w}×${z.h}</span>
          <span class="freeform-acts">
            <button type="button" class="freeform-act-btn" title="Edit panel copy" onclick="event.stopPropagation();editCanvasZone('${editKind}', ${z.slotIdx || 0})">✎</button>
            <button type="button" class="freeform-act-btn" title="Duplicate panel" onclick="event.stopPropagation();duplicateFreeformZone('${z.id}')">+</button>
            <button type="button" class="freeform-act-btn del" title="Delete panel" onclick="event.stopPropagation();deleteFreeformZone('${z.id}')">×</button>
          </span>
        </div>
        <div class="freeform-resize-se" data-resize-id="${z.id}" title="Drag to resize (hold Shift for 4px snap)"></div>
      </div>`;
    }).join('');
    bindFreeformDragHandlers(host);
    return;
  }

  let kpiIdx = 0, chIdx = 0;
  const items = [];
  const logoSlot = COMPANY_LOGO_SLOTS[tpl.id];
  if (logoSlot) {
    const isWide = Boolean(state.companyLogo && state.companyLogo.svg && state.companyLogo.aspect > 1.45);
    const lb = (logoSlot.wideBox && isWide) ? logoSlot.wideBox : logoSlot;
    const lw = (isWide && !logoSlot.wideBox && logoSlot.maxWideW) ? Math.min(logoSlot.maxWideW, Math.round(logoSlot.h * Math.min(state.companyLogo.aspect, 3.4))) : lb.w;
    items.push(`<button type="button" class="canvas-hotspot" style="left:${pctX(lb.x)};top:${pctY(lb.y)};width:${pctX(lw)};height:${pctY(lb.h)};" onclick="jumpToCompanyLogoUpload()" aria-label="Edit Company SVG Logo"><span class="canvas-hotspot-tag">Edit Logo</span></button>`);
  }
  for (const z of (zones || [])) {
    if (z.kind === 'kpi' || z.kind === 'kpi-hero') {
      const idx = z.slotIdx !== undefined ? z.slotIdx : kpiIdx++;
      if (idx < state.kpiSlots.length) {
        items.push(`<button type="button" class="canvas-hotspot" style="left:${pctX(z.x)};top:${pctY(z.y)};width:${pctX(z.w)};height:${pctY(z.h)};" onclick="editCanvasZone('kpi', ${idx})" aria-label="Edit KPI 0${idx + 1}"><span class="canvas-hotspot-tag">Edit KPI 0${idx + 1}</span></button>`);
      }
    } else if (z.kind !== 'slicers') {
      const idx = z.slotIdx !== undefined ? z.slotIdx : chIdx++;
      if (idx < state.chartSlots.length) {
        items.push(`<button type="button" class="canvas-hotspot" style="left:${pctX(z.x)};top:${pctY(z.y)};width:${pctX(z.w)};height:${pctY(z.h)};" onclick="editCanvasZone('chart', ${idx})" aria-label="Edit Chart 0${idx + 1}"><span class="canvas-hotspot-tag">Edit Chart 0${idx + 1}</span></button>`);
      }
    }
  }
  host.innerHTML = items.join('');
}

let __ffSeq = 1;
function snapshotZonesToFreeform() {
  buildCanvasSVG(state.tplIndex, state.mode, { uid: 'snap_', captureZones: true });
  const src = (window.__lastCanvasZones || []).filter(z => z.kind !== 'slicers' && z.kind !== 'header');
  let kIdx = 0, cIdx = 0;
  const zones = src.map((z) => {
    const isKpi = z.kind === 'kpi' || z.kind === 'kpi-hero';
    const slotIdx = isKpi ? (kIdx++ % state.kpiSlots.length) : (cIdx++ % state.chartSlots.length);
    return {
      id: `z_${__ffSeq++}`,
      kind: isKpi ? (z.kind === 'kpi-hero' ? 'kpi-hero' : 'kpi') : (z.kind || 'trend'),
      x: Math.round(z.x), y: Math.round(z.y), w: Math.round(z.w), h: Math.round(z.h),
      slotIdx,
      isHero: z.kind === 'kpi-hero'
    };
  });
  if (typeof buildDefaultHeaderZone === 'function') {
    const tpl = TEMPLATES[state.tplIndex] || TEMPLATES[0];
    zones.push(buildDefaultHeaderZone(tpl.id));
  }
  state.customHeaderRemoved = false;
  state.customZones = zones;
}

function toggleFreeformMode() {
  if (!state.freeformMode) {
    if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
    state.freeformMode = true;
    state.compareMode = false;
    state.selectedZoneId = state.customZones[0]?.id || null;
    showToast('Edit Grid ON — drag panels, resize corner, or press E when done');
  } else {
    state.freeformMode = false;
    showToast('Edit Grid OFF — custom positions saved');
  }
  render({ skipSlotEditor: true });
}

function addFreeformZone(kind) {
  if (!Array.isArray(state.customZones) || !state.customZones.length) snapshotZonesToFreeform();
  state.freeformMode = true;
  state.compareMode = false;
  const dim = getCanvasDimensions();
  const isKpi = kind === 'kpi';
  const count = state.customZones.filter(z => (z.kind === 'kpi' || z.kind === 'kpi-hero') === isKpi).length;
  const w = isKpi ? 260 : 420;
  const h = isKpi ? 112 : 220;
  const maxY = state.customZones.reduce((m, z) => Math.max(m, z.y + z.h), 96);
  let y = Math.min(dim.vbH - h - 16, Math.max(96, maxY - h));
  let x = 48 + ((count * 32) % Math.max(64, dim.vbW - w - 80));
  const id = `z_${__ffSeq++}`;
  const z = {
    id,
    kind: isKpi ? 'kpi' : (state.chartSlots[count % state.chartSlots.length]?.kind || 'trend'),
    x: Math.round(x / 16) * 16,
    y: Math.round(y / 16) * 16,
    w, h,
    slotIdx: count % (isKpi ? state.kpiSlots.length : state.chartSlots.length),
    isHero: false
  };
  state.customZones.push(z);
  state.selectedZoneId = id;
  render();
  showToast(`Added ${isKpi ? 'KPI' : 'Chart'} panel — drag to position`);
}

function duplicateFreeformZone(id) {
  if (!Array.isArray(state.customZones)) return;
  const src = state.customZones.find(z => z.id === id);
  if (!src) return;
  const dim = getCanvasDimensions();
  const newId = `z_${__ffSeq++}`;
  const clone = Object.assign({}, src, {
    id: newId,
    isHero: false,
    kind: src.kind === 'kpi-hero' ? 'kpi' : src.kind,
    x: clamp(src.x + 16, 0, dim.vbW - src.w),
    y: clamp(src.y + 16, 0, dim.vbH - src.h)
  });
  state.customZones.push(clone);
  state.selectedZoneId = newId;
  render();
}

function deleteFreeformZone(id) {
  if (!Array.isArray(state.customZones) || state.customZones.length <= 1) {
    showToast('Keep at least 1 panel on the Canvas');
    return;
  }
  state.customZones = state.customZones.filter(z => z.id !== id);
  if (state.selectedZoneId === id) state.selectedZoneId = state.customZones[0]?.id || null;
  render();
}

function resetFreeformZones() {
  state.customZones = null;
  state.freeformMode = false;
  state.selectedZoneId = null;
  render();
  showToast('Reset back to signature template layout');
}

function bindFreeformDragHandlers(host) {
  const shell = document.getElementById('previewShell');
  if (!shell || !host.querySelectorAll) return;
  host.querySelectorAll('.freeform-box').forEach(box => {
    const id = box.dataset.zoneId;
    box.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('.freeform-act-btn')) return;
      const isResize = Boolean(e.target && e.target.classList && e.target.classList.contains('freeform-resize-se'));
      const z = (state.customZones || []).find(item => item.id === id);
      if (!z) return;
      e.preventDefault();
      state.selectedZoneId = id;
      const rect = shell.getBoundingClientRect();
      const dim = getCanvasDimensions();
      const scaleX = dim.vbW / Math.max(1, rect.width);
      const scaleY = dim.vbH / Math.max(1, rect.height);
      const startX = e.clientX, startY = e.clientY;
      const orig = { x: z.x, y: z.y, w: z.w, h: z.h };
      box.classList.add('dragging', 'selected');
      try { box.setPointerCapture(e.pointerId); } catch (_) {}

      const onMove = (ev) => {
        const snap = ev.shiftKey ? 4 : 16;
        const dx = (ev.clientX - startX) * scaleX;
        const dy = (ev.clientY - startY) * scaleY;
        if (isResize) {
          const minW = (z.kind === 'kpi' || z.kind === 'kpi-hero') ? 136 : 180;
          const minH = (z.kind === 'kpi' || z.kind === 'kpi-hero') ? 76 : 112;
          z.w = clamp(Math.round((orig.w + dx) / snap) * snap, minW, dim.vbW - z.x);
          z.h = clamp(Math.round((orig.h + dy) / snap) * snap, minH, dim.vbH - z.y);
          box.style.width = ((z.w / dim.vbW) * 100).toFixed(3) + '%';
          box.style.height = ((z.h / dim.vbH) * 100).toFixed(3) + '%';
        } else {
          z.x = clamp(Math.round((orig.x + dx) / snap) * snap, 0, dim.vbW - z.w);
          z.y = clamp(Math.round((orig.y + dy) / snap) * snap, 0, dim.vbH - z.h);
          box.style.left = ((z.x / dim.vbW) * 100).toFixed(3) + '%';
          box.style.top = ((z.y / dim.vbH) * 100).toFixed(3) + '%';
        }
        const metaEl = document.getElementById(`ffMeta_${z.id}`);
        if (metaEl) {
          const isKpi = z.kind === 'kpi' || z.kind === 'kpi-hero';
          metaEl.textContent = `${isKpi ? 'KPI' : 'CH'} 0${(z.slotIdx || 0) + 1} · ${z.x},${z.y} · ${z.w}×${z.h}`;
        }
      };
      const onUp = () => {
        box.classList.remove('dragging');
        box.removeEventListener('pointermove', onMove);
        box.removeEventListener('pointerup', onUp);
        render({ skipSlotEditor: true });
      };
      box.addEventListener('pointermove', onMove);
      box.addEventListener('pointerup', onUp);
    });
  });
}

function editCanvasZone(kind, idx) {
  state.inspectorOpen = true;
  state.sidebarTab = 'slots';
  render();
  const cardId = kind === 'kpi' ? `kpiSlotCard_${idx}` : `chartSlotCard_${idx}`;
  const card = document.getElementById(cardId);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.add('flash-focus');
    const inp = card.querySelector('input[type="text"]');
    if (inp) inp.focus();
    setTimeout(() => card.classList.remove('flash-focus'), 1400);
  }
}

function selectTemplate(i) { state.tplIndex = i; state.customZones = null; state.freeformMode = false; state.selectedZoneId = null; state.view = 'canvas'; state.designLastView = 'canvas'; render(); }
function enterDesignView() { setView(state.designLastView || 'canvas'); }
function setView(v) {
  if (v === 'home' || v === 'playbook') v = 'guide';
  else if (v === 'domain') { v = 'guide'; state.guideSub = 'kpis'; }
  else if (v === 'gallery') v = 'canvas';
  state.view = v;
  if (['canvas', 'cards', 'icons'].includes(v)) state.designLastView = v;
  state.mobileRailOpen = false;
  closeMoreMenu();
  const isWide = typeof window === 'undefined' || window.innerWidth > 1180;
  // Auto-open Design Inspector on desktop Canvas; collapse elsewhere for calm breathing room
  state.inspectorOpen = (v === 'canvas' && isWide);
  render();
}
function closeAndApplyToStudio() {
  setView('dax');
  showToast('Close & Apply — opened DAX & Model');
}
let _drawerOpenerEl = null;

function _getFocusableEls(container) {
  if (!container || typeof container.querySelectorAll !== 'function') return [];
  const list = [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')];
  return list.filter(el => {
    if (!el || (el.offsetParent === null && (!el.getBoundingClientRect || el.getBoundingClientRect().width === 0))) return false;
    return true;
  });
}

function _focusFirstIn(container) {
  const els = _getFocusableEls(container);
  if (els.length && typeof els[0].focus === 'function') els[0].focus();
}

function _restoreFocusEl(el) {
  if (el && typeof el.focus === 'function' && (el.isConnected === undefined || el.isConnected === true)) {
    try { el.focus(); } catch (err) {}
  }
}

function _getActiveOverlayDrawer() {
  if (typeof window === 'undefined') return null;
  if (state.mobileRailOpen) return document.getElementById('appRail');
  if (window.innerWidth <= 1180) {
    const isDesignView = ['canvas', 'cards', 'icons'].includes(state.view);
    if (isDesignView && state.inspectorOpen) return document.getElementById('designInspector');
  }
  return null;
}

function toggleDesignInspector() {
  const wasOpen = state.inspectorOpen;
  const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 1180;
  if (!wasOpen && isNarrow) _drawerOpenerEl = document.activeElement || document.getElementById('hdrInspectorBtn');
  state.inspectorOpen = !state.inspectorOpen;
  if (state.inspectorOpen) state.mobileRailOpen = false;
  render({ skipSlotEditor: true });
  if (state.inspectorOpen && isNarrow) {
    _focusFirstIn(document.getElementById('designInspector'));
  } else if (wasOpen && isNarrow && _drawerOpenerEl) {
    const target = _drawerOpenerEl; _drawerOpenerEl = null; _restoreFocusEl(target);
  }
}
function toggleMobileRail() {
  const wasOpen = state.mobileRailOpen;
  if (!wasOpen) _drawerOpenerEl = document.activeElement || document.getElementById('mobileMenuBtn');
  state.mobileRailOpen = !state.mobileRailOpen;
  if (state.mobileRailOpen) state.inspectorOpen = false;
  render({ skipSlotEditor: true });
  if (state.mobileRailOpen) {
    _focusFirstIn(document.getElementById('appRail'));
  } else if (wasOpen && _drawerOpenerEl) {
    const target = _drawerOpenerEl; _drawerOpenerEl = null; _restoreFocusEl(target);
  }
}
function closeAllDrawers(restoreFocus) {
  const hadMobileOverlay = Boolean(_getActiveOverlayDrawer());
  state.mobileRailOpen = false;
  const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 1180;
  if (isNarrow) state.inspectorOpen = false;
  closeMoreMenu(false);
  render({ skipSlotEditor: true });
  if (restoreFocus && hadMobileOverlay && _drawerOpenerEl) {
    const target = _drawerOpenerEl; _drawerOpenerEl = null; _restoreFocusEl(target);
  }
}
function toggleMoreMenu(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const m = document.getElementById('moreMenu');
  const btn = document.getElementById('moreMenuBtn');
  if (!m) return;
  const willOpen = !(m.classList && typeof m.classList.contains === 'function' && m.classList.contains('open'));
  m.classList.toggle('open', willOpen);
  if (btn && btn.setAttribute) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  if (willOpen) {
    const items = m.querySelectorAll ? [...m.querySelectorAll('[role="menuitem"]')] : [];
    if (items.length && typeof items[0].focus === 'function') items[0].focus();
  }
}
function closeMoreMenu(restoreFocus) {
  const m = document.getElementById('moreMenu');
  const btn = document.getElementById('moreMenuBtn');
  const wasOpen = Boolean(m && m.classList && typeof m.classList.contains === 'function' && m.classList.contains('open'));
  if (m) m.classList.remove('open');
  if (btn && btn.setAttribute) btn.setAttribute('aria-expanded', 'false');
  if (restoreFocus && wasOpen && btn && typeof btn.focus === 'function') btn.focus();
}

function syncAriaTabsAndNav() {
  if (typeof document.querySelectorAll !== 'function') return;
  const hasActive = el => Boolean(el && el.classList && typeof el.classList.contains === 'function' && el.classList.contains('active'));
  document.querySelectorAll('[role="tab"]').forEach(tab => {
    if (tab && tab.setAttribute) {
      tab.setAttribute('aria-selected', hasActive(tab) ? 'true' : 'false');
    }
  });
  document.querySelectorAll('.app-rail .nav-item, .app-rail .nav-sub-item').forEach(navBtn => {
    if (!navBtn || !navBtn.setAttribute) return;
    if (hasActive(navBtn)) navBtn.setAttribute('aria-current', 'page');
    else if (navBtn.removeAttribute) navBtn.removeAttribute('aria-current');
  });
  const setAttr = (id, attr, val) => { const el = document.getElementById(id); if (el && el.setAttribute) el.setAttribute(attr, val); };
  const isDesignView = ['canvas', 'cards', 'icons'].includes(state.view);
  setAttr('hdrInspectorBtn', 'aria-expanded', (isDesignView && state.inspectorOpen) ? 'true' : 'false');
  setAttr('mobileMenuBtn', 'aria-expanded', state.mobileRailOpen ? 'true' : 'false');
  setAttr('hdrFocusBtn', 'aria-pressed', state.focusMode ? 'true' : 'false');
}
function setSidebarTab(t) { state.sidebarTab = t; render(); }
function setMode(m) {
  state.mode = m;
  state.compareMode = false;
  if (state.bgType !== 'auto') {
    const avgLum = state.bgType === 'solid'
      ? relLuminance(state.bgColor1)
      : (relLuminance(state.bgColor1) + relLuminance(state.bgColor2)) / 2;
    const customIsDark = avgLum < 0.24;
    if (customIsDark !== (m === 'dark')) {
      // Automatically adapt custom solid/gradient background polarity so text & cards always stay high-contrast
      generateBgFromBrand(state.bgType);
      return;
    }
  }
  render();
}
function applyCanvasTheme(id) {
  const th = CANVAS_THEMES.find(t => t.id === id);
  if (!th) return;
  state.color = th.color;
  state.customBrand2 = th.brand2 || '';
  state.mode = th.mode;
  state.harmony = th.harmony;
  state.radius = th.radius;
  state.wash = th.wash;
  if (th.bgType === 'solid' && th.bg1) {
    state.bgType = 'solid';
    state.bgColor1 = th.bg1;
  } else if (th.bgType === 'gradient' && th.bg1 && th.bg2) {
    state.bgType = 'gradient';
    state.bgColor1 = th.bg1;
    state.bgColor2 = th.bg2;
    state.bgAngle = th.bgAngle || '135';
  } else {
    state.bgType = 'auto';
  }
  state.compareMode = false;
  render();
  const bgTag = th.bgType === 'gradient' ? ' · gradient bg' : (th.bgType === 'solid' ? ' · solid bg' : '');
  showToast(`Applied "${th.name}" theme (${th.mode}${bgTag})`);
}

/* Canvas Background Studio Controls (Auto / Solid / Gradient) */
function syncCanvasModeToBgLuminance() {
  if (state.bgType === 'auto') return;
  const avgLum = state.bgType === 'solid'
    ? relLuminance(state.bgColor1)
    : (relLuminance(state.bgColor1) + relLuminance(state.bgColor2)) / 2;
  state.mode = avgLum < 0.24 ? 'dark' : 'light';
}

function setBgType(type) {
  if (!['auto', 'solid', 'gradient'].includes(type)) return;
  const prev = state.bgType;
  state.bgType = type;
  if (type !== 'auto' && prev === 'auto') {
    // Seed a harmonious starting palette matching the current Light/Dark mode
    if (state.mode === 'dark') {
      if (relLuminance(state.bgColor1) > 0.3) state.bgColor1 = '#0B1120';
      if (relLuminance(state.bgColor2) > 0.3) state.bgColor2 = '#1B1438';
    } else {
      if (relLuminance(state.bgColor1) < 0.5) state.bgColor1 = '#F8FAFC';
      if (relLuminance(state.bgColor2) < 0.5) state.bgColor2 = '#E2ECFA';
    }
  }
  if (type !== 'auto') syncCanvasModeToBgLuminance();
  render();
}

function setBgColor(which, hex) {
  const raw = String(hex || '').trim().toUpperCase();
  const clean = raw.startsWith('#') ? raw : `#${raw}`;
  if (!/^#[0-9A-F]{6}$/.test(clean)) return;
  if (which === 2) {
    state.bgColor2 = clean;
    if (state.bgType === 'auto') state.bgType = 'gradient';
  } else {
    state.bgColor1 = clean;
    if (state.bgType === 'auto') state.bgType = 'solid';
  }
  syncCanvasModeToBgLuminance();
  render();
}

function setBgAngle(angle) {
  if (!['135', '90', '180', '45', 'radial'].includes(angle)) return;
  state.bgAngle = angle;
  if (state.bgType !== 'gradient') state.bgType = 'gradient';
  render();
}

function swapBgColors() {
  const tmp = state.bgColor1;
  state.bgColor1 = state.bgColor2;
  state.bgColor2 = tmp;
  if (state.bgType !== 'gradient') state.bgType = 'gradient';
  render();
  showToast(`Swapped gradient: ${state.bgColor1} → ${state.bgColor2}`);
}

function applyBgSolidPreset(hex, name) {
  state.bgType = 'solid';
  state.bgColor1 = hex.toUpperCase();
  syncCanvasModeToBgLuminance();
  render();
  showToast(`Solid background: ${name} (${state.bgColor1})`);
}

function applyBgGradPreset(c1, c2, angle, name) {
  state.bgType = 'gradient';
  state.bgColor1 = c1.toUpperCase();
  state.bgColor2 = c2.toUpperCase();
  state.bgAngle = angle || '135';
  syncCanvasModeToBgLuminance();
  render();
  showToast(`Gradient background: ${name} (${state.bgColor1} → ${state.bgColor2})`);
}

function generateBgFromBrand(kind) {
  const isDark = state.mode === 'dark';
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const h1 = rgbToHsl(hexToRgb(pal.brand));
  const h2 = rgbToHsl(hexToRgb(pal.brand2));
  if (kind === 'solid') {
    state.bgType = 'solid';
    state.bgColor1 = hslHex(h1.h, Math.min(34, Math.max(12, h1.s * 0.42)), isDark ? 8 : 96).toUpperCase();
    render();
    showToast(`Brand-tinted solid background: ${state.bgColor1}`);
  } else {
    state.bgType = 'gradient';
    state.bgColor1 = hslHex(h1.h, Math.min(46, Math.max(18, h1.s * 0.52)), isDark ? 7 : 98).toUpperCase();
    state.bgColor2 = hslHex(h2.h, Math.min(54, Math.max(22, h2.s * 0.58)), isDark ? 16 : 91).toUpperCase();
    state.bgAngle = '135';
    render();
    showToast(`Brand-tinted gradient: ${state.bgColor1} → ${state.bgColor2}`);
  }
}

function setBgKeepAmbient(checked) {
  state.bgKeepAmbient = Boolean(checked);
  render();
}

function resetCanvasBg() {
  state.bgType = 'auto';
  render();
  showToast('Restored template default canvas background');
}

function copyCanvasBgCss() {
  const txt = state.bgType === 'solid'
    ? state.bgColor1
    : (state.bgType === 'gradient' ? getCssGradientFromBg('gradient', state.bgColor1, state.bgColor2, state.bgAngle) : (state.mode === 'dark' ? '#0B0F17' : '#F6F8FA'));
  copyText(txt, `Copied canvas background: ${txt}`);
}

function jumpToCanvasBackground() {
  state.inspectorOpen = true;
  state.sidebarTab = 'brand';
  const grp = document.getElementById('brandGrpSurfaces');
  if (grp) grp.open = true;
  render();
  const sec = document.getElementById('canvasBgSection');
  if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderCanvasBgPanel() {
  const modeMeta = document.getElementById('bgModeMeta');
  const prevBar = document.getElementById('bgPreviewBar');
  const tagL = document.getElementById('bgPreviewTagL');
  const tagR = document.getElementById('bgPreviewTagR');
  const solidWrap = document.getElementById('bgSolidControls');
  const gradWrap = document.getElementById('bgGradControls');
  const footWrap = document.getElementById('bgOptionsFooter');

  document.querySelectorAll('#bgTypeGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.bgType));
  if (solidWrap) solidWrap.style.display = state.bgType === 'solid' ? 'flex' : 'none';
  if (gradWrap) gradWrap.style.display = state.bgType === 'gradient' ? 'flex' : 'none';
  if (footWrap) footWrap.style.display = state.bgType !== 'auto' ? 'flex' : 'none';

  const angleNames = { '135': '135° Diagonal', '90': '90° Horizontal', '180': '180° Vertical', '45': '45° Up-Right', radial: 'Radial Glow' };
  if (modeMeta) {
    modeMeta.textContent = state.bgType === 'solid' ? `Solid · ${state.bgColor1}`
      : (state.bgType === 'gradient' ? (state.bgAngle === 'radial' ? 'Radial Grad' : `${state.bgAngle}° Grad`) : 'Default');
  }
  if (prevBar) {
    prevBar.style.background = state.bgType === 'auto'
      ? (state.mode === 'dark' ? 'linear-gradient(135deg, #0B0F17, #141D2F)' : 'linear-gradient(135deg, #F8FAFC, #EAEFF6)')
      : getCssGradientFromBg(state.bgType, state.bgColor1, state.bgColor2, state.bgAngle);
  }
  if (tagL) tagL.textContent = state.bgType === 'solid' ? state.bgColor1 : (state.bgType === 'gradient' ? `${state.bgColor1} → ${state.bgColor2}` : 'AUTO');
  if (tagR) tagR.textContent = state.bgType === 'auto' ? (state.mode === 'dark' ? 'DARK DEFAULT' : 'LIGHT DEFAULT') : (state.mode === 'dark' ? 'DARK INK' : 'LIGHT INK');

  const sp = document.getElementById('bgSolidPicker');
  const sh = document.getElementById('bgSolidHex');
  if (sp) sp.value = state.bgColor1;
  if (sh && document.activeElement !== sh) sh.value = state.bgColor1;

  const gp1 = document.getElementById('bgGradPicker1');
  const gh1 = document.getElementById('bgGradHex1');
  const gp2 = document.getElementById('bgGradPicker2');
  const gh2 = document.getElementById('bgGradHex2');
  if (gp1) gp1.value = state.bgColor1;
  if (gh1 && document.activeElement !== gh1) gh1.value = state.bgColor1;
  if (gp2) gp2.value = state.bgColor2;
  if (gh2 && document.activeElement !== gh2) gh2.value = state.bgColor2;

  const angMeta = document.getElementById('bgAngleMeta');
  if (angMeta) angMeta.textContent = angleNames[state.bgAngle] || '135° Diagonal';
  document.querySelectorAll('#bgAngleGroup .bg-angle-btn').forEach(b => b.classList.toggle('active', b.dataset.val === state.bgAngle));
  const ambEl = document.getElementById('toggleBgAmbient');
  if (ambEl) ambEl.checked = Boolean(state.bgKeepAmbient);

  const solidGrid = document.getElementById('bgSolidPresetsGrid');
  if (solidGrid) {
    solidGrid.innerHTML = BG_SOLID_PRESETS.map(p => {
      const act = state.bgType === 'solid' && state.bgColor1.toUpperCase() === p.hex.toUpperCase();
      return `<button type="button" class="bg-preset-swatch ${act ? 'active' : ''}" style="background:${p.hex};" onclick="applyBgSolidPreset('${p.hex}', '${escXml(p.name)}')" title="${escXml(p.name)} (${p.hex})" aria-label="${escXml(p.name)}"></button>`;
    }).join('');
  }
  const gradGrid = document.getElementById('bgGradPresetsGrid');
  if (gradGrid) {
    gradGrid.innerHTML = BG_GRADIENT_PRESETS.map(g => {
      const act = state.bgType === 'gradient'
        && state.bgColor1.toUpperCase() === g.c1.toUpperCase()
        && state.bgColor2.toUpperCase() === g.c2.toUpperCase();
      const css = getCssGradientFromBg('gradient', g.c1, g.c2, g.angle);
      return `<button type="button" class="bg-preset-swatch ${act ? 'active' : ''}" style="background:${css};" onclick="applyBgGradPreset('${g.c1}', '${g.c2}', '${g.angle}', '${escXml(g.name)}')" title="${escXml(g.name)} (${g.c1} → ${g.c2})" aria-label="${escXml(g.name)}"></button>`;
    }).join('');
  }
}

/* Chart Panel Background Studio Controls (Auto / Solid / Gradient / Glass) */
function setChartBgType(type) {
  if (!['auto', 'solid', 'gradient', 'glass'].includes(type)) return;
  const prev = state.chartBgType;
  state.chartBgType = type;
  if (type !== 'auto' && prev === 'auto') {
    if (state.mode === 'dark') {
      state.chartBgColor1 = type === 'glass' ? '#0F172A' : '#131C31';
      state.chartBgColor2 = '#1E293B';
      state.chartBgOpacity = 62;
    } else {
      state.chartBgColor1 = type === 'glass' ? '#FFFFFF' : '#FFFFFF';
      state.chartBgColor2 = '#EEF4FF';
      state.chartBgOpacity = 74;
    }
  }
  render();
}

function setChartBgScope(scope) {
  if (!['charts', 'all'].includes(scope)) return;
  state.chartBgScope = scope;
  render();
}

function setChartBgColor(which, hex) {
  const raw = String(hex || '').trim().toUpperCase();
  const clean = raw.startsWith('#') ? raw : `#${raw}`;
  if (!/^#[0-9A-F]{6}$/.test(clean)) return;
  if (which === 2) {
    state.chartBgColor2 = clean;
    if (state.chartBgType === 'auto') state.chartBgType = 'gradient';
  } else {
    state.chartBgColor1 = clean;
    if (state.chartBgType === 'auto') state.chartBgType = 'solid';
  }
  render();
}

function setChartBgAngle(angle) {
  if (!['135', '90', '180', '45', 'radial'].includes(angle)) return;
  state.chartBgAngle = angle;
  if (state.chartBgType !== 'gradient') state.chartBgType = 'gradient';
  render();
}

function swapChartBgColors() {
  const tmp = state.chartBgColor1;
  state.chartBgColor1 = state.chartBgColor2;
  state.chartBgColor2 = tmp;
  if (state.chartBgType !== 'gradient') state.chartBgType = 'gradient';
  render();
  showToast(`Swapped chart gradient: ${state.chartBgColor1} → ${state.chartBgColor2}`);
}

function setChartBgOpacity(val) {
  state.chartBgOpacity = clamp(Number(val) || 62, 20, 95);
  if (state.chartBgType !== 'glass') state.chartBgType = 'glass';
  render();
}

function applyChartSolidPreset(hex, name) {
  state.chartBgType = 'solid';
  state.chartBgColor1 = hex.toUpperCase();
  render();
  showToast(`Chart surface: ${name} (${state.chartBgColor1})`);
}

function applyChartGradPreset(c1, c2, angle, name) {
  state.chartBgType = 'gradient';
  state.chartBgColor1 = c1.toUpperCase();
  state.chartBgColor2 = c2.toUpperCase();
  state.chartBgAngle = angle || '135';
  render();
  showToast(`Chart gradient: ${name} (${state.chartBgColor1} → ${state.chartBgColor2})`);
}

function applyChartGlassPreset(hex, opacity, name) {
  state.chartBgType = 'glass';
  state.chartBgColor1 = hex.toUpperCase();
  state.chartBgOpacity = clamp(Number(opacity) || 62, 20, 95);
  render();
  showToast(`Chart glass: ${name} (${state.chartBgOpacity}% opacity)`);
}

function generateChartBgFromBrand(kind) {
  const isDark = state.mode === 'dark';
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const h1 = rgbToHsl(hexToRgb(pal.brand));
  const h2 = rgbToHsl(hexToRgb(pal.brand2));
  if (kind === 'solid') {
    state.chartBgType = 'solid';
    state.chartBgColor1 = hslHex(h1.h, Math.min(38, Math.max(14, h1.s * 0.45)), isDark ? 12 : 97).toUpperCase();
    render();
    showToast(`Brand-tinted chart card: ${state.chartBgColor1}`);
  } else if (kind === 'glass') {
    state.chartBgType = 'glass';
    state.chartBgColor1 = hslHex(h1.h, Math.min(52, Math.max(20, h1.s * 0.58)), isDark ? 14 : 98).toUpperCase();
    state.chartBgOpacity = isDark ? 58 : 74;
    render();
    showToast(`Brand-tinted glass panel: ${state.chartBgColor1} (${state.chartBgOpacity}%)`);
  } else {
    state.chartBgType = 'gradient';
    state.chartBgColor1 = hslHex(h1.h, Math.min(44, Math.max(16, h1.s * 0.50)), isDark ? 11 : 99).toUpperCase();
    state.chartBgColor2 = hslHex(h2.h, Math.min(50, Math.max(20, h2.s * 0.56)), isDark ? 18 : 93).toUpperCase();
    state.chartBgAngle = '135';
    render();
    showToast(`Brand-tinted chart gradient: ${state.chartBgColor1} → ${state.chartBgColor2}`);
  }
}

function resetChartBg() {
  state.chartBgType = 'auto';
  render();
  showToast('Restored template default chart backgrounds');
}

function copyChartBgCss() {
  let txt = state.mode === 'dark' ? '#131924' : '#FFFFFF';
  if (state.chartBgType === 'solid') txt = state.chartBgColor1;
  else if (state.chartBgType === 'gradient') txt = getCssGradientFromBg('gradient', state.chartBgColor1, state.chartBgColor2, state.chartBgAngle);
  else if (state.chartBgType === 'glass') {
    const { r, g, b } = hexToRgb(state.chartBgColor1);
    txt = `rgba(${r}, ${g}, ${b}, ${(state.chartBgOpacity / 100).toFixed(2)})`;
  }
  copyText(txt, `Copied chart background: ${txt}`);
}

function renderChartBgPanel() {
  const modeMeta = document.getElementById('chartBgModeMeta');
  const stagePrev = document.getElementById('chartBgStagePreview');
  const miniCard = document.getElementById('chartBgMiniCard');
  const miniTitle = document.getElementById('chartBgMiniTitle');
  const miniBars = document.getElementById('chartBgMiniBars');
  const scopeWrap = document.getElementById('chartBgScopeWrap');
  const scopeMeta = document.getElementById('chartBgScopeMeta');
  const solidWrap = document.getElementById('chartBgSolidControls');
  const gradWrap = document.getElementById('chartBgGradControls');
  const glassWrap = document.getElementById('chartBgGlassControls');
  const footWrap = document.getElementById('chartBgFooter');

  document.querySelectorAll('#chartBgTypeGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.chartBgType));
  document.querySelectorAll('#chartBgScopeGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.chartBgScope));
  if (scopeWrap) scopeWrap.style.display = state.chartBgType !== 'auto' ? 'flex' : 'none';
  if (scopeMeta) scopeMeta.textContent = state.chartBgScope === 'all' ? 'Charts + KPIs' : 'Charts Only';
  if (solidWrap) solidWrap.style.display = state.chartBgType === 'solid' ? 'flex' : 'none';
  if (gradWrap) gradWrap.style.display = state.chartBgType === 'gradient' ? 'flex' : 'none';
  if (glassWrap) glassWrap.style.display = state.chartBgType === 'glass' ? 'flex' : 'none';
  if (footWrap) footWrap.style.display = state.chartBgType !== 'auto' ? 'flex' : 'none';

  const angleNames = { '135': '135° Diagonal', '90': '90° Horizontal', '180': '180° Vertical', '45': '45° Up-Right', radial: 'Radial Glow' };
  if (modeMeta) {
    modeMeta.textContent = state.chartBgType === 'solid' ? `Solid · ${state.chartBgColor1}`
      : (state.chartBgType === 'gradient' ? (state.chartBgAngle === 'radial' ? 'Radial Grad' : `${state.chartBgAngle}° Grad`)
      : (state.chartBgType === 'glass' ? `Glass · ${state.chartBgOpacity}%` : 'Default'));
  }

  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const surfIsDark = getEffectiveChartSurfaceIsDark(state.mode === 'dark');
  if (stagePrev) {
    stagePrev.style.background = state.bgType === 'auto'
      ? (state.mode === 'dark' ? 'linear-gradient(135deg, #0B0F17, #141D2F)' : 'linear-gradient(135deg, #F4F7FE, #E5ECF6)')
      : getCssGradientFromBg(state.bgType, state.bgColor1, state.bgColor2, state.bgAngle);
  }
  if (miniCard) {
    if (state.chartBgType === 'auto') {
      miniCard.style.background = state.mode === 'dark' ? '#131A27' : '#FFFFFF';
      miniCard.style.borderColor = state.mode === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)';
    } else if (state.chartBgType === 'solid') {
      miniCard.style.background = state.chartBgColor1;
      miniCard.style.borderColor = surfIsDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)';
    } else if (state.chartBgType === 'gradient') {
      miniCard.style.background = getCssGradientFromBg('gradient', state.chartBgColor1, state.chartBgColor2, state.chartBgAngle);
      miniCard.style.borderColor = surfIsDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)';
    } else if (state.chartBgType === 'glass') {
      const { r, g, b } = hexToRgb(state.chartBgColor1);
      miniCard.style.background = `rgba(${r}, ${g}, ${b}, ${(state.chartBgOpacity / 100).toFixed(2)})`;
      miniCard.style.borderColor = surfIsDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.82)';
    }
  }
  if (miniTitle) {
    miniTitle.style.color = surfIsDark ? '#F8FAFC' : '#0F172A';
    miniTitle.textContent = state.chartBgType === 'auto' ? 'Chart Card · Auto'
      : (state.chartBgType === 'solid' ? `Chart · ${state.chartBgColor1}`
      : (state.chartBgType === 'gradient' ? `${state.chartBgColor1} → ${state.chartBgColor2}`
      : `Glass · ${state.chartBgOpacity}%`));
  }
  if (miniBars) {
    const b1 = pal.brand, b2 = pal.brand2;
    miniBars.innerHTML = `<span style="height:48%;background:${b1};"></span><span style="height:84%;background:${b1};"></span><span style="height:62%;background:${b2};"></span><span style="height:100%;background:${b1};"></span>`;
  }

  const sp = document.getElementById('chartBgSolidPicker');
  const sh = document.getElementById('chartBgSolidHex');
  if (sp) sp.value = state.chartBgColor1;
  if (sh && document.activeElement !== sh) sh.value = state.chartBgColor1;

  const gp1 = document.getElementById('chartBgGradPicker1');
  const gh1 = document.getElementById('chartBgGradHex1');
  const gp2 = document.getElementById('chartBgGradPicker2');
  const gh2 = document.getElementById('chartBgGradHex2');
  if (gp1) gp1.value = state.chartBgColor1;
  if (gh1 && document.activeElement !== gh1) gh1.value = state.chartBgColor1;
  if (gp2) gp2.value = state.chartBgColor2;
  if (gh2 && document.activeElement !== gh2) gh2.value = state.chartBgColor2;

  const glp = document.getElementById('chartBgGlassPicker');
  const glh = document.getElementById('chartBgGlassHex');
  const opr = document.getElementById('chartBgOpacityRange');
  const opm = document.getElementById('chartBgOpacityMeta');
  const opv = document.getElementById('chartBgOpacityVal');
  if (glp) glp.value = state.chartBgColor1;
  if (glh && document.activeElement !== glh) glh.value = state.chartBgColor1;
  if (opr) opr.value = state.chartBgOpacity;
  if (opm) opm.textContent = `${state.chartBgOpacity}%`;
  if (opv) opv.textContent = `${state.chartBgOpacity}%`;

  const angMeta = document.getElementById('chartBgAngleMeta');
  if (angMeta) angMeta.textContent = angleNames[state.chartBgAngle] || '135° Diagonal';
  document.querySelectorAll('#chartBgAngleGroup .bg-angle-btn').forEach(b => b.classList.toggle('active', b.dataset.val === state.chartBgAngle));

  const sGrid = document.getElementById('chartBgSolidPresetsGrid');
  if (sGrid) {
    sGrid.innerHTML = CHART_BG_SOLID_PRESETS.map(p => {
      const act = state.chartBgType === 'solid' && state.chartBgColor1.toUpperCase() === p.hex.toUpperCase();
      return `<button type="button" class="bg-preset-swatch ${act ? 'active' : ''}" style="background:${p.hex};" onclick="applyChartSolidPreset('${p.hex}', '${escXml(p.name)}')" title="${escXml(p.name)} (${p.hex})" aria-label="${escXml(p.name)}"></button>`;
    }).join('');
  }
  const gGrid = document.getElementById('chartBgGradPresetsGrid');
  if (gGrid) {
    gGrid.innerHTML = CHART_BG_GRAD_PRESETS.map(g => {
      const act = state.chartBgType === 'gradient'
        && state.chartBgColor1.toUpperCase() === g.c1.toUpperCase()
        && state.chartBgColor2.toUpperCase() === g.c2.toUpperCase();
      const css = getCssGradientFromBg('gradient', g.c1, g.c2, g.angle);
      return `<button type="button" class="bg-preset-swatch ${act ? 'active' : ''}" style="background:${css};" onclick="applyChartGradPreset('${g.c1}', '${g.c2}', '${g.angle}', '${escXml(g.name)}')" title="${escXml(g.name)} (${g.c1} → ${g.c2})" aria-label="${escXml(g.name)}"></button>`;
    }).join('');
  }
}

/* Navigation, Menu & Filter Bar Background Studio Controls (Auto / Solid / Gradient / Glass) */
function setNavBgType(type) {
  if (!['auto', 'solid', 'gradient', 'glass'].includes(type)) return;
  const prev = state.navBgType;
  state.navBgType = type;
  if (type !== 'auto' && prev === 'auto') {
    if (state.mode === 'dark') {
      state.navBgColor1 = '#0F172A';
      state.navBgColor2 = '#1E1B4B';
      state.navBgOpacity = 72;
    } else {
      state.navBgColor1 = type === 'glass' ? '#FFFFFF' : '#0F172A';
      state.navBgColor2 = '#1E293B';
      state.navBgOpacity = 78;
    }
  }
  render();
}

function setNavBgColor(which, hex) {
  const raw = String(hex || '').trim().toUpperCase();
  const clean = raw.startsWith('#') ? raw : `#${raw}`;
  if (!/^#[0-9A-F]{6}$/.test(clean)) return;
  if (which === 2) {
    state.navBgColor2 = clean;
    if (state.navBgType === 'auto') state.navBgType = 'gradient';
  } else {
    state.navBgColor1 = clean;
    if (state.navBgType === 'auto') state.navBgType = 'solid';
  }
  render();
}

function setNavBgAngle(angle) {
  if (!['135', '90', '180', '45', 'radial'].includes(angle)) return;
  state.navBgAngle = angle;
  if (state.navBgType !== 'gradient') state.navBgType = 'gradient';
  render();
}

function swapNavBgColors() {
  const tmp = state.navBgColor1;
  state.navBgColor1 = state.navBgColor2;
  state.navBgColor2 = tmp;
  if (state.navBgType !== 'gradient') state.navBgType = 'gradient';
  render();
  showToast(`Swapped nav gradient: ${state.navBgColor1} → ${state.navBgColor2}`);
}

function setNavBgOpacity(val) {
  state.navBgOpacity = clamp(Number(val) || 72, 25, 95);
  if (state.navBgType !== 'glass') state.navBgType = 'glass';
  render();
}

function applyNavSolidPreset(hex, name) {
  state.navBgType = 'solid';
  state.navBgColor1 = hex.toUpperCase();
  render();
  showToast(`Nav & Filter Bar: ${name} (${state.navBgColor1})`);
}

function applyNavGradPreset(c1, c2, angle, name) {
  state.navBgType = 'gradient';
  state.navBgColor1 = c1.toUpperCase();
  state.navBgColor2 = c2.toUpperCase();
  state.navBgAngle = angle || '135';
  render();
  showToast(`Nav & Filter Gradient: ${name} (${state.navBgColor1} → ${state.navBgColor2})`);
}

function applyNavGlassPreset(hex, opacity, name) {
  state.navBgType = 'glass';
  state.navBgColor1 = hex.toUpperCase();
  state.navBgOpacity = clamp(Number(opacity) || 72, 25, 95);
  render();
  showToast(`Nav & Filter Glass: ${name} (${state.navBgOpacity}% opacity)`);
}

function generateNavBgFromBrand(kind) {
  const isDark = state.mode === 'dark';
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const h1 = rgbToHsl(hexToRgb(pal.brand));
  const h2 = rgbToHsl(hexToRgb(pal.brand2));
  if (kind === 'solid') {
    state.navBgType = 'solid';
    state.navBgColor1 = hslHex(h1.h, Math.min(54, Math.max(24, h1.s * 0.62)), 14).toUpperCase();
    render();
    showToast(`Brand-matched nav bar: ${state.navBgColor1}`);
  } else if (kind === 'glass') {
    state.navBgType = 'glass';
    state.navBgColor1 = hslHex(h1.h, Math.min(52, Math.max(20, h1.s * 0.58)), isDark ? 12 : 97).toUpperCase();
    state.navBgOpacity = isDark ? 68 : 78;
    render();
    showToast(`Brand-tinted glass nav bar: ${state.navBgColor1} (${state.navBgOpacity}%)`);
  } else {
    state.navBgType = 'gradient';
    state.navBgColor1 = hslHex(h1.h, Math.min(68, Math.max(32, h1.s * 0.72)), 15).toUpperCase();
    state.navBgColor2 = hslHex(h2.h, Math.min(64, Math.max(28, h2.s * 0.68)), 24).toUpperCase();
    state.navBgAngle = '135';
    render();
    showToast(`Brand nav gradient: ${state.navBgColor1} → ${state.navBgColor2}`);
  }
}

function resetNavBg() {
  state.navBgType = 'auto';
  render();
  showToast('Restored template default nav & filter bar');
}

function copyNavBgCss() {
  let txt = state.mode === 'dark' ? '#0F172A' : '#FFFFFF';
  if (state.navBgType === 'solid') txt = state.navBgColor1;
  else if (state.navBgType === 'gradient') txt = getCssGradientFromBg('gradient', state.navBgColor1, state.navBgColor2, state.navBgAngle);
  else if (state.navBgType === 'glass') {
    const { r, g, b } = hexToRgb(state.navBgColor1);
    txt = `rgba(${r}, ${g}, ${b}, ${(state.navBgOpacity / 100).toFixed(2)})`;
  }
  copyText(txt, `Copied nav/filter bar style: ${txt}`);
}

function renderNavBgPanel() {
  const modeMeta = document.getElementById('navBgModeMeta');
  const stagePrev = document.getElementById('navBgStagePreview');
  const miniBar = document.getElementById('navBgMiniBar');
  const miniLogo = document.getElementById('navBgMiniLogo');
  const miniTitle = document.getElementById('navBgMiniTitle');
  const miniTab = document.getElementById('navBgMiniTab');
  const miniFilter = document.getElementById('navBgMiniFilter');
  const solidWrap = document.getElementById('navBgSolidControls');
  const gradWrap = document.getElementById('navBgGradControls');
  const glassWrap = document.getElementById('navBgGlassControls');
  const footWrap = document.getElementById('navBgFooter');

  document.querySelectorAll('#navBgTypeGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.navBgType));
  if (solidWrap) solidWrap.style.display = state.navBgType === 'solid' ? 'flex' : 'none';
  if (gradWrap) gradWrap.style.display = state.navBgType === 'gradient' ? 'flex' : 'none';
  if (glassWrap) glassWrap.style.display = state.navBgType === 'glass' ? 'flex' : 'none';
  if (footWrap) footWrap.style.display = state.navBgType !== 'auto' ? 'flex' : 'none';

  const angleNames = { '135': '135° Diagonal', '90': '90° Horizontal', '180': '180° Vertical', '45': '45° Up-Right', radial: 'Radial Glow' };
  if (modeMeta) {
    modeMeta.textContent = state.navBgType === 'solid' ? `Solid · ${state.navBgColor1}`
      : (state.navBgType === 'gradient' ? (state.navBgAngle === 'radial' ? 'Radial Grad' : `${state.navBgAngle}° Grad`)
      : (state.navBgType === 'glass' ? `Glass · ${state.navBgOpacity}%` : 'Default'));
  }

  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const navIsDark = getEffectiveNavSurfaceIsDark(state.mode === 'dark');
  if (stagePrev) {
    stagePrev.style.background = state.bgType === 'auto'
      ? (state.mode === 'dark' ? 'linear-gradient(135deg, #0B0F17, #141D2F)' : 'linear-gradient(135deg, #F4F7FE, #E5ECF6)')
      : getCssGradientFromBg(state.bgType, state.bgColor1, state.bgColor2, state.bgAngle);
  }
  if (miniBar) {
    if (state.navBgType === 'auto') {
      miniBar.style.background = state.mode === 'dark' ? '#101624' : '#FFFFFF';
      miniBar.style.borderColor = state.mode === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)';
    } else if (state.navBgType === 'solid') {
      miniBar.style.background = state.navBgColor1;
      miniBar.style.borderColor = navIsDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)';
    } else if (state.navBgType === 'gradient') {
      miniBar.style.background = getCssGradientFromBg('gradient', state.navBgColor1, state.navBgColor2, state.navBgAngle);
      miniBar.style.borderColor = navIsDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)';
    } else if (state.navBgType === 'glass') {
      const { r, g, b } = hexToRgb(state.navBgColor1);
      miniBar.style.background = `rgba(${r}, ${g}, ${b}, ${(state.navBgOpacity / 100).toFixed(2)})`;
      miniBar.style.borderColor = navIsDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.82)';
    }
  }
  if (miniLogo) miniLogo.style.background = pal.brand;
  if (miniTitle) {
    miniTitle.style.color = navIsDark ? '#F8FAFC' : '#0F172A';
    miniTitle.textContent = state.navBgType === 'auto' ? 'Menu & Filter · Auto'
      : (state.navBgType === 'solid' ? `Bar · ${state.navBgColor1}`
      : (state.navBgType === 'gradient' ? `${state.navBgColor1} → ${state.navBgColor2}`
      : `Glass · ${state.navBgOpacity}%`));
  }
  if (miniTab) {
    miniTab.style.background = pal.brand;
    miniTab.style.color = pal.inkOnBrand;
    miniTab.style.borderColor = pal.brand;
  }
  if (miniFilter) {
    miniFilter.style.background = navIsDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';
    miniFilter.style.color = navIsDark ? '#E2E8F0' : '#334155';
    miniFilter.style.borderColor = navIsDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.14)';
  }

  const sp = document.getElementById('navBgSolidPicker');
  const sh = document.getElementById('navBgSolidHex');
  if (sp) sp.value = state.navBgColor1;
  if (sh && document.activeElement !== sh) sh.value = state.navBgColor1;

  const gp1 = document.getElementById('navBgGradPicker1');
  const gh1 = document.getElementById('navBgGradHex1');
  const gp2 = document.getElementById('navBgGradPicker2');
  const gh2 = document.getElementById('navBgGradHex2');
  if (gp1) gp1.value = state.navBgColor1;
  if (gh1 && document.activeElement !== gh1) gh1.value = state.navBgColor1;
  if (gp2) gp2.value = state.navBgColor2;
  if (gh2 && document.activeElement !== gh2) gh2.value = state.navBgColor2;

  const glp = document.getElementById('navBgGlassPicker');
  const glh = document.getElementById('navBgGlassHex');
  const opr = document.getElementById('navBgOpacityRange');
  const opm = document.getElementById('navBgOpacityMeta');
  const opv = document.getElementById('navBgOpacityVal');
  if (glp) glp.value = state.navBgColor1;
  if (glh && document.activeElement !== glh) glh.value = state.navBgColor1;
  if (opr) opr.value = state.navBgOpacity;
  if (opm) opm.textContent = `${state.navBgOpacity}%`;
  if (opv) opv.textContent = `${state.navBgOpacity}%`;

  const angMeta = document.getElementById('navBgAngleMeta');
  if (angMeta) angMeta.textContent = angleNames[state.navBgAngle] || '135° Diagonal';
  document.querySelectorAll('#navBgAngleGroup .bg-angle-btn').forEach(b => b.classList.toggle('active', b.dataset.val === state.navBgAngle));

  const sGrid = document.getElementById('navBgSolidPresetsGrid');
  if (sGrid) {
    sGrid.innerHTML = NAV_BG_SOLID_PRESETS.map(p => {
      const act = state.navBgType === 'solid' && state.navBgColor1.toUpperCase() === p.hex.toUpperCase();
      return `<button type="button" class="bg-preset-swatch ${act ? 'active' : ''}" style="background:${p.hex};" onclick="applyNavSolidPreset('${p.hex}', '${escXml(p.name)}')" title="${escXml(p.name)} (${p.hex})" aria-label="${escXml(p.name)}"></button>`;
    }).join('');
  }
  const gGrid = document.getElementById('navBgGradPresetsGrid');
  if (gGrid) {
    gGrid.innerHTML = NAV_BG_GRAD_PRESETS.map(g => {
      const act = state.navBgType === 'gradient'
        && state.navBgColor1.toUpperCase() === g.c1.toUpperCase()
        && state.navBgColor2.toUpperCase() === g.c2.toUpperCase();
      const css = getCssGradientFromBg('gradient', g.c1, g.c2, g.angle);
      return `<button type="button" class="bg-preset-swatch ${act ? 'active' : ''}" style="background:${css};" onclick="applyNavGradPreset('${g.c1}', '${g.c2}', '${g.angle}', '${escXml(g.name)}')" title="${escXml(g.name)} (${g.c1} → ${g.c2})" aria-label="${escXml(g.name)}"></button>`;
    }).join('');
  }
}
function setHarmony(h) { state.harmony = h; state.customBrand2 = ''; render(); }
function setRadius(r) { state.radius = r; render(); }
function setWash(w) { state.wash = w; render(); }
function setCardFinish(v) { if (['clean', 'top-bar', 'left-bar', 'bordered'].includes(v)) { state.cardFinish = v; render({ skipSlotEditor: true }); } }
function setCardShadow(v) { if (['flat', 'soft', 'elevated'].includes(v)) { state.cardShadow = v; render({ skipSlotEditor: true }); } }
function setGridGap(v) { if (['compact', 'normal', 'airy'].includes(v)) { state.gridGap = v; render({ skipSlotEditor: true }); } }
function setCanvasFont(f) { state.canvasFont = f || 'Segoe UI'; render({ skipSlotEditor: true }); }
function setPageSize(p) {
  if (!['16:9', 'wide', '16:9-hd', 'tall'].includes(p)) return;
  state.pageSize = p;
  render({ skipSlotEditor: true });
  showToast(`Canvas size set to ${getCanvasDimensions().label}`);
}
function setCustomBrand2(hex) {
  let v = String(hex || '').trim().toUpperCase();
  if (v && !v.startsWith('#')) v = '#' + v;
  if (/^#[0-9A-F]{6}$/.test(v)) {
    state.customBrand2 = v;
    render({ skipSlotEditor: true });
  }
}
function resetCustomBrand2() { state.customBrand2 = ''; render({ skipSlotEditor: true }); showToast('Secondary accent reset to auto harmony'); }
function setCustomNavTabs(v) { state.customNavTabs = v; render({ skipSlotEditor: true }); }
function setCustomSlicers(v) { state.customSlicers = v; render({ skipSlotEditor: true }); }
function resetNavAndSlicers() { state.customNavTabs = ''; state.customSlicers = ''; render({ skipSlotEditor: true }); showToast('Header tabs & slicers reset to defaults'); }

// Named Client Presets (persisted in localStorage)
const CLIENT_PRESETS_KEY = 'pbi_custom_canvas_presets_v1';
function loadClientPresets() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const arr = JSON.parse(localStorage.getItem(CLIENT_PRESETS_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}
function saveClientPresetsList(arr) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(CLIENT_PRESETS_KEY, JSON.stringify(arr));
  } catch (e) {}
}
function renderClientPresetsList() {
  const host = document.getElementById('clientPresetsList');
  const cntEl = document.getElementById('clientPresetsCount');
  const list = loadClientPresets();
  if (cntEl) cntEl.textContent = `${list.length} saved`;
  if (!host) return;
  if (!list.length) {
    host.innerHTML = '<span class="client-preset-empty">Save brand, logo, bg &amp; grid for 1-click reuse.</span>';
    return;
  }
  host.innerHTML = list.map(p => `<span class="client-preset-chip">
    <button type="button" class="client-preset-load" onclick="applyClientPreset('${escXml(p.id)}')" title="Load ${escXml(p.name)}">
      <span class="client-preset-dot" style="background:${escXml(p.color || '#0284C7')};"></span>
      <span>${escXml(p.name)}</span>
    </button>
    <button type="button" class="client-preset-del" onclick="deleteClientPreset('${escXml(p.id)}')" aria-label="Delete ${escXml(p.name)}" title="Delete preset">×</button>
  </span>`).join('');
}
function saveClientPreset() {
  const inp = document.getElementById('clientPresetNameIn');
  const name = String((inp && inp.value) || state.customBrand || '').trim().slice(0, 28);
  if (!name) { showToast('Enter a client preset name first'); return; }
  const list = loadClientPresets();
  const id = 'cp_' + Date.now();
  const preset = {
    id, name,
    tplIndex: state.tplIndex, mode: state.mode, color: state.color, customBrand2: state.customBrand2,
    harmony: state.harmony, radius: state.radius, wash: state.wash,
    cardFinish: state.cardFinish, cardShadow: state.cardShadow, gridGap: state.gridGap,
    canvasFont: state.canvasFont, pageSize: state.pageSize,
    bgType: state.bgType, bgColor1: state.bgColor1, bgColor2: state.bgColor2, bgAngle: state.bgAngle, bgKeepAmbient: state.bgKeepAmbient,
    chartBgType: state.chartBgType, chartBgColor1: state.chartBgColor1, chartBgColor2: state.chartBgColor2, chartBgAngle: state.chartBgAngle, chartBgOpacity: state.chartBgOpacity, chartBgScope: state.chartBgScope,
    navBgType: state.navBgType, navBgColor1: state.navBgColor1, navBgColor2: state.navBgColor2, navBgAngle: state.navBgAngle, navBgOpacity: state.navBgOpacity,
    kpiCount: state.kpiCount, chartCount: state.chartCount, chartLayout: state.chartLayout,
    customZones: state.customZones ? state.customZones.map(z => Object.assign({}, z)) : null,
    customBrand: state.customBrand, customTitle: state.customTitle, customPeriod: state.customPeriod,
    customNavTabs: state.customNavTabs, customSlicers: state.customSlicers,
    companyLogo: (state.companyLogo && state.companyLogo.svg && state.companyLogo.svg.length <= 100000) ? Object.assign({}, state.companyLogo) : null
  };
  const next = [preset, ...list.filter(x => x.name.toLowerCase() !== name.toLowerCase())].slice(0, 12);
  saveClientPresetsList(next);
  if (inp) inp.value = '';
  renderClientPresetsList();
  showToast(`Saved client preset "${name}"`);
}
function applyClientPreset(id) {
  const p = loadClientPresets().find(x => x.id === id);
  if (!p) return;
  const assign = ['tplIndex','mode','color','customBrand2','harmony','radius','wash','cardFinish','cardShadow','gridGap','canvasFont','pageSize','bgType','bgColor1','bgColor2','bgAngle','bgKeepAmbient','chartBgType','chartBgColor1','chartBgColor2','chartBgAngle','chartBgOpacity','chartBgScope','navBgType','navBgColor1','navBgColor2','navBgAngle','navBgOpacity','kpiCount','chartCount','chartLayout','customBrand','customTitle','customPeriod','customNavTabs','customSlicers'];
  assign.forEach(k => { if (p[k] !== undefined) state[k] = p[k]; });
  state.customZones = Array.isArray(p.customZones) ? p.customZones.map(z => Object.assign({}, z)) : null;
  state.freeformMode = false;
  if (p.companyLogo && typeof p.companyLogo.svg === 'string') state.companyLogo = Object.assign({}, p.companyLogo);
  else state.companyLogo = { svg: '', name: '', viewBox: '0 0 100 100', vbW: 100, vbH: 100, aspect: 1, rootAttrs: '', colors: [], frame: 'clean', size: 'md', watermark: false };
  ['inputBrand','inputTitle','inputPeriod'].forEach((elId, i) => {
    const el = document.getElementById(elId);
    if (el) el.value = [state.customBrand, state.customTitle, state.customPeriod][i] || '';
  });
  render();
  showToast(`Loaded client preset "${p.name}"`);
}
function deleteClientPreset(id) {
  const next = loadClientPresets().filter(x => x.id !== id);
  saveClientPresetsList(next);
  renderClientPresetsList();
  showToast('Deleted client preset');
}
function setZoom(z) { state.zoom = z; render(); }
function toggleSamples() { state.sampleVisuals = !state.sampleVisuals; render(); }
function toggleZones() { state.showZones = !state.showZones; render(); }
function toggleLabels() { state.showLabels = !state.showLabels; render(); }
function toggleCompare() {
  state.compareMode = !state.compareMode;
  if (state.compareMode) state.freeformMode = false;
  render();
}
function setIconCategory(c) { state.iconCategory = c; render(); }

function setColor(hex) {
  const clean = hex.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(clean)) { state.color = clean; render(); }
}

function setThemeFilter(f) {
  if (!['all', 'light', 'dark'].includes(f)) return;
  state.themeFilter = f;
  render({ skipSlotEditor: true, skipPersist: true });
}

function toggleLogoPreviewBg() {
  const order = ['auto', 'light', 'dark'];
  const cur = order.indexOf(state.logoPreviewBg || 'auto');
  state.logoPreviewBg = order[(cur + 1) % order.length];
  renderCompanyLogoPanel();
}

function renderCompanyLogoPanel() {
  const logo = state.companyLogo;
  const hasLogo = Boolean(logo && logo.svg);
  const statusEl = document.getElementById('companyLogoStatus');
  const emptyEl = document.getElementById('companyLogoEmpty');
  const loadedEl = document.getElementById('companyLogoLoaded');
  if (statusEl) statusEl.textContent = hasLogo ? (logo.aspect > 1.45 ? 'Wide SVG' : 'Icon SVG') : 'Default Mark';
  if (emptyEl) emptyEl.style.display = hasLogo ? 'none' : 'flex';
  if (loadedEl) loadedEl.style.display = hasLogo ? 'flex' : 'none';
  if (hasLogo) {
    // Re-extract / re-sort if legacy saved colors still put neutral first
    let colors = Array.isArray(logo.colors) && logo.colors.length ? logo.colors : extractColorsFromSvg(logo.svg, logo.rootAttrs);
    if (colors.length > 1 && colors[0].isNeutral && colors.some(c => !c.isNeutral)) {
      colors = extractColorsFromSvg(logo.svg, logo.rootAttrs);
    }
    logo.colors = colors;

    const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
    const stageEl = document.getElementById('companyLogoPreviewStage');
    const bgBtn = document.getElementById('logoStageBgBtn');
    const thumbEl = document.getElementById('companyLogoThumb');
    const nameEl = document.getElementById('companyLogoName');
    const dimsEl = document.getElementById('companyLogoDims');

    // Determine effective preview backdrop & live mount rendering
    const prefBg = state.logoPreviewBg || 'auto';
    const hasDarkNeutral = colors.some(c => c.isNeutral && c.role === 'Ink');
    const autoLightBg = state.mode === 'light' || (hasDarkNeutral && logo.frame === 'clean');
    const isLightBackdrop = logo.frame === 'pill' ? true : (prefBg === 'light' ? true : (prefBg === 'dark' ? false : autoLightBg));

    if (stageEl) {
      stageEl.classList.toggle('bg-light', isLightBackdrop && logo.frame !== 'pill' && logo.frame !== 'badge');
      stageEl.classList.toggle('mount-pill', logo.frame === 'pill');
      stageEl.style.background = logo.frame === 'badge' ? pal.brand : '';
    }
    if (bgBtn) {
      bgBtn.style.display = (logo.frame === 'pill' || logo.frame === 'badge') ? 'none' : 'inline-block';
      bgBtn.textContent = prefBg === 'auto' ? `BG: ${isLightBackdrop ? 'LIGHT' : 'DARK'}` : `BG: ${prefBg.toUpperCase()}`;
    }
    if (thumbEl) {
      const monoClr = logo.frame === 'mono' ? (isLightBackdrop ? '#0F172A' : '#F8FAFC') : null;
      const curInk = logo.frame === 'badge' ? pal.inkOnBrand : (isLightBackdrop ? '#0F172A' : '#F8FAFC');
      const thInner = scopeUploadedSvgInner(logo.svg, 'thumb_cl_', monoClr, curInk);
      thumbEl.innerHTML = `<svg viewBox="${logo.viewBox}" preserveAspectRatio="xMidYMid meet"><g${logo.rootAttrs ? ' ' + logo.rootAttrs : ''}${monoClr ? ` fill="${monoClr}" color="${monoClr}"` : ` color="${curInk}"`}>${thInner}</g></svg>`;
    }

    // Smart visibility hint if dark wordmark on dark canvas using Clean mount
    const tipEl = document.getElementById('logoContrastTip');
    if (tipEl) {
      const showTip = hasDarkNeutral && state.mode === 'dark' && logo.frame === 'clean';
      tipEl.classList.toggle('show', showTip);
    }

    if (nameEl) nameEl.textContent = logo.name || 'company-logo.svg';
    if (dimsEl) dimsEl.textContent = `${logo.vbW}×${logo.vbH} · ${logo.aspect > 1.45 ? 'Wordmark' : 'Mark'}`;
    const frameNames = { clean: 'Clean', badge: 'Brand Badge', pill: 'Light Pill', mono: 'Mono Contrast' };
    const sizeNames = { sm: 'Compact', md: 'Balanced', lg: 'Full' };
    const fMeta = document.getElementById('logoFrameMeta');
    const sMeta = document.getElementById('logoSizeMeta');
    if (fMeta) fMeta.textContent = frameNames[logo.frame] || 'Clean';
    if (sMeta) sMeta.textContent = sizeNames[logo.size] || 'Balanced';
    document.querySelectorAll('#logoFrameGroup .count-pill').forEach(b => b.classList.toggle('active', b.dataset.val === logo.frame));
    document.querySelectorAll('#logoSizeGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === logo.size));
    const wmEl = document.getElementById('toggleLogoWatermark');
    if (wmEl) wmEl.checked = Boolean(logo.watermark);

    const cWrap = document.getElementById('companyLogoColorsWrap');
    const cGrid = document.getElementById('companyLogoColorsGrid');
    const cMeta = document.getElementById('logoColorsMeta');
    const cTag = document.getElementById('logoPaletteModeTag');
    const swapBtn = document.getElementById('logoSwapColorsBtn');
    const cNote = document.getElementById('logoSyncNote');
    if (cWrap && cGrid) {
      cWrap.style.display = colors.length ? 'flex' : 'none';
      const brandHueCount = colors.filter(c => !c.isNeutral).length;
      if (cMeta) cMeta.textContent = `Logo Colors (${colors.length})`;
      if (cTag) cTag.textContent = state.customBrand2 ? '2-Color Active' : (brandHueCount ? `${brandHueCount} Brand ${brandHueCount === 1 ? 'Hue' : 'Hues'}` : 'Monochrome');
      if (swapBtn) swapBtn.style.display = (state.customBrand2 || brandHueCount >= 2) ? 'inline-flex' : 'none';

      cGrid.innerHTML = colors.map(c => {
        const isPri = state.color.toUpperCase() === c.hex.toUpperCase();
        const isSec = Boolean(state.customBrand2 && state.customBrand2.toUpperCase() === c.hex.toUpperCase());
        const cls = isPri ? 'active-pri' : (isSec ? 'active-sec' : '');
        const tag = isPri ? '1°' : (isSec ? '2°' : c.role);
        const secBtn = !isPri
          ? `<span class="logo-color-sec-btn" role="button" tabindex="-1" onclick="setSecondaryLogoColor('${c.hex}', event)" title="Set ${c.hex} as Secondary (2°) accent">+2°</span>`
          : '';
        return `<button type="button" class="logo-color-chip ${cls}" onclick="applyExtractedLogoColor('${c.hex}')" title="Click: set ${c.hex} as Primary (1°) &amp; copy hex${!isPri ? ' · Hover +2° for Secondary accent' : ''}">
          <span class="logo-color-dot" style="background:${c.hex};"></span>
          <span class="logo-color-hex">${c.hex}</span>
          <span class="logo-color-role ${!isPri ? 'hide-on-hover' : ''}">${tag}</span>
          ${secBtn}
        </button>`;
      }).join('');
      if (cNote) {
        cNote.textContent = state.customBrand2
          ? `Active: ${state.color} (1°) + ${state.customBrand2} (2°)`
          : 'Click swatch for 1° · hover +2° for Accent.';
      }
    }
  }
}

function applyExtractedLogoColor(hex) {
  const clean = String(hex || '').trim().toUpperCase();
  if (!/^#[0-9A-F]{6}$/.test(clean)) return;
  if (state.customBrand2 && state.customBrand2.toUpperCase() === clean) {
    state.customBrand2 = state.color.toUpperCase() !== clean ? state.color.toUpperCase() : '';
  }
  state.color = clean;
  render();
  copyText(clean, `Primary brand color (1°) set to ${clean} (copied)`);
}

function setSecondaryLogoColor(hex, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  const clean = String(hex || '').trim().toUpperCase();
  if (!/^#[0-9A-F]{6}$/.test(clean)) return;
  if (state.color.toUpperCase() === clean) return;
  state.customBrand2 = clean;
  render();
  copyText(clean, `Secondary accent (2°) set to ${clean} (copied)`);
}

function swapLogoBrandColors() {
  const colors = (state.companyLogo && state.companyLogo.colors) || [];
  const brandHues = colors.filter(c => !c.isNeutral);
  if (state.customBrand2 && state.customBrand2.toUpperCase() !== state.color.toUpperCase()) {
    const tmp = state.color;
    state.color = state.customBrand2.toUpperCase();
    state.customBrand2 = tmp.toUpperCase();
  } else if (brandHues.length >= 2) {
    state.color = brandHues[1].hex;
    state.customBrand2 = brandHues[0].hex;
  } else {
    return;
  }
  render();
  showToast(`Swapped brand palette: ${state.color} (1°) + ${state.customBrand2} (2°)`);
}

function applyLogoColorsToBrand() {
  const colors = (state.companyLogo && state.companyLogo.colors) || [];
  if (!colors.length) { showToast('No vector colors found in logo SVG'); return; }
  const brandHues = colors.filter(c => !c.isNeutral);
  const primary = (brandHues[0] || colors[0]).hex;
  const secondary = brandHues[1] ? brandHues[1].hex : '';
  state.color = primary;
  state.customBrand2 = secondary;
  render();
  showToast(secondary
    ? `Synced 2-color logo palette: ${primary} + ${secondary}`
    : `Synced brand color from logo: ${primary}`);
}

function copyAllLogoColors() {
  const colors = (state.companyLogo && state.companyLogo.colors) || [];
  if (!colors.length) { showToast('No logo colors to copy'); return; }
  const list = colors.map(c => c.hex).join(', ');
  copyText(list, `Copied ${colors.length} logo colors: ${list}`);
}

function triggerCompanyLogoUpload() {
  const inp = document.getElementById('companyLogoFileInput');
  if (inp) { inp.value = ''; inp.click(); }
}

function applyCompanyLogoSvgText(rawText, fileName) {
  const parsed = parseAndSanitizeCompanySvg(rawText, fileName);
  if (parsed.error) {
    showToast(parsed.error);
    return false;
  }
  state.companyLogo = Object.assign({}, state.companyLogo, parsed);
  const pb = document.getElementById('companyLogoPasteBox');
  if (pb) pb.classList.remove('open');
  render();
  const extra = rawText.length > 120000 ? ' (session only >120KB)' : '';
  showToast(`Mounted "${parsed.name}" on canvas${extra}`);
  return true;
}

function handleCompanyLogoFile(file) {
  if (!file) return;
  const isSvg = /\.svg$/i.test(file.name) || String(file.type || '').includes('svg');
  if (!isSvg) {
    showToast('Please select an .svg vector file');
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    showToast('SVG file is too large (max 2 MB)');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => applyCompanyLogoSvgText(String(reader.result || ''), file.name);
  reader.onerror = () => showToast('Could not read SVG file');
  reader.readAsText(file);
}

function toggleCompanyLogoPaste() {
  const box = document.getElementById('companyLogoPasteBox');
  if (!box) return;
  const next = !box.classList.contains('open');
  box.classList.toggle('open', next);
  if (next) {
    const ta = document.getElementById('companyLogoPasteInput');
    if (ta) ta.focus();
  }
}

function applyPastedCompanyLogo() {
  const ta = document.getElementById('companyLogoPasteInput');
  if (!ta || !ta.value.trim()) {
    showToast('Paste <svg>...</svg> code first');
    return;
  }
  if (applyCompanyLogoSvgText(ta.value, 'pasted-logo.svg')) {
    ta.value = '';
  }
}

function loadSampleCompanyLogo() {
  applyCompanyLogoSvgText(SAMPLE_COMPANY_LOGO_SVG, 'northstar-logo.svg');
}

function removeCompanyLogo() {
  state.companyLogo = {
    svg: '', name: '', viewBox: '0 0 100 100', vbW: 100, vbH: 100, aspect: 1, rootAttrs: '',
    colors: [], frame: 'clean', size: 'md', watermark: false
  };
  state.customBrand2 = '';
  render();
  showToast('Company logo removed — restored template mark');
}

function setCompanyLogoFrame(v) {
  if (!['clean', 'badge', 'pill', 'mono'].includes(v)) return;
  state.companyLogo.frame = v;
  render();
}

function setCompanyLogoSize(v) {
  if (!['sm', 'md', 'lg'].includes(v)) return;
  state.companyLogo.size = v;
  render();
}

function jumpToCompanyLogoUpload() {
  state.inspectorOpen = true;
  state.sidebarTab = 'brand';
  const grp = document.getElementById('brandGrpIdentity');
  if (grp) grp.open = true;
  render();
  const card = document.getElementById('companyLogoCard');
  if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setCanvasKpiCount(v) {
  state.kpiCount = v === 'auto' ? 'auto' : clamp(Number(v) || 0, 0, 6);
  render();
  const { effKpis } = getEffectiveCanvasCounts(state.tplIndex);
  showToast(state.kpiCount === 'auto' ? `KPI cards reset to template default (${effKpis})` : `Canvas updated to ${effKpis} KPI ${effKpis === 1 ? 'card' : 'cards'}`);
}

function setCanvasChartCount(v) {
  state.chartCount = v === 'auto' ? 'auto' : clamp(Number(v) || 1, 1, 6);
  render();
  const { effCharts } = getEffectiveCanvasCounts(state.tplIndex);
  showToast(state.chartCount === 'auto' ? `Chart panels reset to template default (${effCharts})` : `Canvas updated to ${effCharts} chart ${effCharts === 1 ? 'panel' : 'panels'}`);
}

function setCanvasChartLayout(v) {
  if (!['balanced', 'grid', 'hero'].includes(v)) return;
  state.chartLayout = v;
  render();
  const names = { balanced: 'Balanced Split', grid: 'Equal Grid', hero: 'Hero Wide' };
  showToast(`Chart arrangement: ${names[v]}`);
}

function resetCanvasCounts() {
  state.kpiCount = 'auto';
  state.chartCount = 'auto';
  state.chartLayout = 'balanced';
  state.chartSlotsCustom = false;
  render();
  showToast('Canvas KPIs & Charts reset to template Auto layout');
}

function updateChartSlot(idx, field, value) {
  if (!state.chartSlots[idx]) return;
  state.chartSlots[idx][field] = value;
  state.chartSlotsCustom = true;
  render({ skipSlotEditor: field === 'title' || field === 'sub' });
}

function resetChartSlots() {
  state.chartSlots = DEFAULT_CHART_SLOTS();
  state.chartSlotsCustom = false;
  render();
  showToast('Chart panel titles & types reset to defaults');
}

function _parseMetricNum(str) {
  const s = String(str || '').trim();
  if (!s) return NaN;
  const dur = s.match(/^(\d+):(\d{2})$/);
  if (dur) return Number(dur[1]) * 60 + Number(dur[2]);
  const m = s.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  if (!m) return NaN;
  let n = parseFloat(m[0]);
  if (/B$/i.test(s)) n *= 1e9;
  else if (/M$/i.test(s)) n *= 1e6;
  else if (/K$/i.test(s)) n *= 1e3;
  return n;
}

function inferSlotTargetAndPct(slot, fallbackSlot) {
  const s = slot || {};
  const fb = fallbackSlot || {};
  let target = (typeof s.target === 'string') ? s.target : '';
  if (!target && fb.target && fb.title === s.title) target = fb.target;
  if (!target && typeof s.sub === 'string') {
    const tm = s.sub.match(/(?:Target|<=|>=|Goal)\s*[:=]?\s*([\$\d.,:%x]+)/i);
    if (tm) target = tm[1];
  }
  let pct = (typeof s.pct === 'number' && !Number.isNaN(s.pct)) ? s.pct : null;
  if (pct === null && typeof fb.pct === 'number' && fb.title === s.title) pct = fb.pct;
  if (pct === null) {
    const vNum = _parseMetricNum(s.val);
    const tNum = _parseMetricNum(target);
    if (!Number.isNaN(vNum) && !Number.isNaN(tNum) && tNum > 0) {
      const lowerBetter = /(<=|aht|handle|shrink|churn|attrition|return|abandon|risk)/i.test((s.title || '') + ' ' + (s.sub || ''));
      const ratio = lowerBetter ? (tNum / Math.max(vNum, 0.001)) : (vNum / tNum);
      pct = clamp(Math.round(ratio * 100), 0, 150);
    } else {
      pct = s.up === false ? 72 : 95;
    }
  }
  return { target, pct: clamp(Math.round(pct), 0, 150) };
}

function syncCardLabFromSlot(slotIdx) {
  const idx = clamp(Number(slotIdx) || 0, 0, Math.max(0, state.kpiSlots.length - 1));
  const s = state.kpiSlots[idx];
  if (!s) return;
  const domSlots = (typeof getActiveBusinessDomain === 'function' ? getActiveBusinessDomain().canvasKpis : DEFAULT_KPI_SLOTS()) || [];
  const inferred = inferSlotTargetAndPct(s, domSlots[idx]);
  if (s.target === undefined) s.target = inferred.target;
  if (s.pct === undefined) s.pct = inferred.pct;

  state.activeCardSlot = idx;
  state.cardLab.title = s.title;
  state.cardLab.val = s.val;
  state.cardLab.delta = s.delta;
  state.cardLab.target = s.target;
  state.cardLab.sub = s.sub || '';
  state.cardLab.pct = s.pct;
  state.cardLab.icon = s.icon;
  state.cardLab.status = s.up ? 'up' : 'down';

  const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v ?? ''); };
  setV('cardTitleIn', state.cardLab.title);
  setV('cardValIn', state.cardLab.val);
  setV('cardDeltaIn', state.cardLab.delta);
  setV('cardTargetIn', state.cardLab.target);
  setV('cardPctIn', state.cardLab.pct);
  setV('cardIconSel', state.cardLab.icon);
  setV('cardStatusSel', state.cardLab.status);
}

function syncActiveSlotFromCardLab() {
  const s = state.kpiSlots[state.activeCardSlot];
  if (!s) return;
  s.title = state.cardLab.title;
  s.val = state.cardLab.val;
  s.delta = state.cardLab.delta;
  s.target = state.cardLab.target;
  s.pct = state.cardLab.pct;
  s.icon = state.cardLab.icon;
  s.up = state.cardLab.status !== 'down';
}

function updateKpiSlot(idx, field, value) {
  if (!state.kpiSlots[idx]) return;
  state.kpiSlots[idx][field] = value;
  if (field === 'delta') state.kpiSlots[idx].up = !String(value).trim().startsWith('-');
  if (idx === state.activeCardSlot) syncCardLabFromSlot(idx);
  render({ skipSlotEditor: true });
}

function resetKpiSlots() {
  const dom = typeof getActiveBusinessDomain === 'function' ? getActiveBusinessDomain() : null;
  state.kpiSlots = (dom && dom.canvasKpis ? dom.canvasKpis : DEFAULT_KPI_SLOTS()).map(k => Object.assign({}, k));
  syncCardLabFromSlot(state.activeCardSlot);
  render();
  showToast(`KPI slots reset to ${dom ? dom.short : 'default'} metrics`);
}

function resetCopy() {
  state.customBrand = '';
  state.customTitle = '';
  state.customPeriod = '';
  document.getElementById('inputBrand').value = '';
  document.getElementById('inputTitle').value = '';
  document.getElementById('inputPeriod').value = '';
  render();
  showToast('Masthead copy reset to defaults');
}

function loadSlotToCardLab(slotIdx) {
  const s = state.kpiSlots[slotIdx];
  if (!s) return;
  syncCardLabFromSlot(slotIdx);
  render();
  showToast(`Loaded Canvas KPI ${slotIdx + 1} (${s.title}) into Cards Lab`);
}

function assignIconToCanvas(slug) {
  const slotIdx = state.assignTargetSlot;
  const ic = KPI_ICONS.find(i => i.slug === slug);
  if (!ic || !state.kpiSlots[slotIdx]) return;
  state.kpiSlots[slotIdx].icon = slug;
  if (slotIdx === state.activeCardSlot) {
    state.cardLab.icon = slug;
    const sel = document.getElementById('cardIconSel');
    if (sel) sel.value = slug;
  }
  render();
  showToast(`Assigned "${ic.label}" to Canvas KPI ${slotIdx + 1}`);
}

// Download & Clipboard helpers
function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyText(str, msg) {
  try {
    await navigator.clipboard.writeText(str);
    showToast(msg);
  } catch {
    showToast('Clipboard blocked by browser — use Download instead');
  }
}

function rasterizeSvgToPng(svgStr, w, h, fname) {
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    canvas.toBlob((pngBlob) => {
      if (pngBlob) { downloadBlob(fname, pngBlob); showToast(`Downloaded ${w}×${h} PNG (${fname})`); }
      else showToast('PNG export failed — use Download SVG');
    }, 'image/png');
  };
  img.onerror = () => { URL.revokeObjectURL(url); showToast('PNG export blocked — use Download SVG'); };
  img.src = url;
}

// Canvas exports
function exportCanvasSVG(tplIdx = state.tplIndex) {
  const tpl = TEMPLATES[tplIdx];
  return buildCanvasSVG(tplIdx, state.mode, { uid: `${tpl.id}_${state.mode}_`, includeSamples: false, includeZones: false });
}
function copyCanvasSVG() { copyText(exportCanvasSVG(), 'Canvas SVG copied — Ctrl+V in Figma or Figcraft'); }
function copyCanvasSVGFor(i) { copyText(exportCanvasSVG(i), `Copied ${TEMPLATES[i].name} SVG`); }
function downloadCanvasSVG() {
  const tpl = TEMPLATES[state.tplIndex];
  const suffix = state.showLabels ? '' : '-blank';
  const fname = `pbi-${tpl.id}-${state.mode}-${state.color.slice(1)}${suffix}.svg`;
  downloadBlob(fname, new Blob([exportCanvasSVG()], { type: 'image/svg+xml;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}
function downloadCanvasPNG() {
  const tpl = TEMPLATES[state.tplIndex];
  const suffix = state.showLabels ? '' : '-blank';
  const dim = getCanvasDimensions();
  rasterizeSvgToPng(exportCanvasSVG(), dim.pngW, dim.pngH, `pbi-${tpl.id}-${state.pageSize}-${state.mode}-${state.color.slice(1)}${suffix}-2x.png`);
}

// KPI Cards & Kit exports
function copySingleCard(archId) {
  const arch = KPI_CARD_ARCHETYPES.find(a => a.id === archId);
  copyText(buildSingleKpiCardSVG(archId, state.cardLab, state.mode), `Copied "${arch.name}" SVG — Ctrl+V in Figma`);
}
function downloadSingleCard(archId) {
  const fname = `pbi-kpi-card-${archId}-${state.mode}-${state.color.slice(1)}.svg`;
  downloadBlob(fname, new Blob([buildSingleKpiCardSVG(archId, state.cardLab, state.mode)], { type: 'image/svg+xml;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}
function copyCardDax(archId) {
  const arch = KPI_CARD_ARCHETYPES.find(a => a.id === archId);
  copyText(buildDynamicCardDaxMeasure(arch, state.mode), `Copied dynamic Power BI DAX SVG measure for ${arch.name}`);
}
function copyKitSVG() { copyText(buildFullKitSheetSVG(state.mode), 'Copied 8-Card Figma Component Sheet SVG'); }
function downloadKitSVG() {
  const fname = `pbi-kpi-cards-kit-${state.mode}-${state.color.slice(1)}.svg`;
  downloadBlob(fname, new Blob([buildFullKitSheetSVG(state.mode)], { type: 'image/svg+xml;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}
function downloadKitPNG() {
  rasterizeSvgToPng(buildFullKitSheetSVG(state.mode), 2560, 912, `pbi-kpi-cards-kit-${state.mode}-${state.color.slice(1)}-2x.png`);
}

// Icons exports
function copyIcon(slug) {
  const ic = KPI_ICONS.find(i => i.slug === slug);
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  copyText(buildStandaloneIconSVG(ic, state.iconBadgeStyle, state.iconStroke, pal, state.mode === 'dark'), `Copied "${ic.label}" SVG — Ctrl+V in Figma`);
}
function downloadIcon(slug) {
  const ic = KPI_ICONS.find(i => i.slug === slug);
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const fname = `pbi-icon-${slug}-${state.iconBadgeStyle}-${state.color.slice(1)}.svg`;
  downloadBlob(fname, new Blob([buildStandaloneIconSVG(ic, state.iconBadgeStyle, state.iconStroke, pal, state.mode === 'dark')], { type: 'image/svg+xml;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}
function copyIconDax(slug) {
  const ic = KPI_ICONS.find(i => i.slug === slug);
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  copyText(toIconDaxMeasure(ic, pal, state.mode === 'dark'), `Copied Power BI DAX Image URL for ${ic.label}`);
}

function getFilteredIcons() {
  const q = (state.iconSearch || '').trim().toLowerCase();
  return KPI_ICONS.filter(ic => {
    const matchCat = state.iconCategory === 'All' || ic.category === state.iconCategory;
    const matchQ = !q || ic.label.toLowerCase().includes(q) || ic.category.toLowerCase().includes(q) || ic.slug.includes(q);
    return matchCat && matchQ;
  });
}

function buildIconsSheetSVG(mode, uidPrefix = 'icsheet_') {
  const isDark = mode === 'dark';
  const pal = buildPalette(state.color, mode, state.harmony, state.wash, state.customBrand2);
  const icons = getFilteredIcons();
  const list = icons.length ? icons : KPI_ICONS;
  const cols = 6;
  const rows = Math.ceil(list.length / cols);
  const padX = 40, headH = 88, cellW = 186, cellH = 122, gap = 12;
  const W = padX * 2 + cols * cellW + (cols - 1) * gap;
  const H = headH + rows * cellH + (rows - 1) * gap + 44;
  const bg = isDark ? '#0B0E14' : '#F4F6F9';
  const cardBg = isDark ? '#121824' : '#FFFFFF';
  const strokeCol = isDark ? '#243044' : '#E2E8F0';
  const ink = isDark ? '#F8FAFC' : '#0F172A';
  const sub = isDark ? '#94A3B8' : '#64748B';

  const tiles = list.map((ic, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = padX + col * (cellW + gap);
    const y = headH + row * (cellH + gap);
    const iconSvg = buildStandaloneIconSVG(ic, state.iconBadgeStyle, state.iconStroke, pal, isDark, `${uidPrefix}${ic.slug}_`)
      .replace(/^<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '');
    return `  <g transform="translate(${x}, ${y})">
    <rect width="${cellW}" height="${cellH}" rx="8" fill="${cardBg}" stroke="${strokeCol}" stroke-width="1"/>
    <g transform="translate(${Math.round((cellW - 44) / 2)}, 18)">${iconSvg}</g>
    <text x="${cellW / 2}" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="${ink}">${escXml(ic.label)}</text>
    <text x="${cellW / 2}" y="103" text-anchor="middle" font-size="9" font-family="Consolas, monospace" fill="${sub}">${escXml(ic.category)}</text>
  </g>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" font-family="Segoe UI, sans-serif">
  <rect width="${W}" height="${H}" fill="${bg}"/>
  <text x="${padX}" y="42" font-size="18" font-weight="800" fill="${ink}">EXECUTIVE KPI VECTOR ICONS (${list.length}) — ${escXml(state.iconCategory.toUpperCase())}</text>
  <text x="${padX}" y="62" font-size="11" font-family="Consolas, monospace" fill="${sub}">Style: ${escXml(state.iconBadgeStyle)} · Stroke: ${state.iconStroke}px · Brand: ${pal.brand} · Mode: ${mode.toUpperCase()}</text>
${tiles}
</svg>`;
}

function copyIconsSheetSVG() {
  copyText(buildIconsSheetSVG(state.mode), 'Copied KPI Icons Figma Sheet SVG');
}
function downloadIconsSheetSVG() {
  const fname = `pbi-kpi-icons-sheet-${state.mode}-${state.color.slice(1)}.svg`;
  downloadBlob(fname, new Blob([buildIconsSheetSVG(state.mode)], { type: 'image/svg+xml;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}
function downloadIconsSheetPNG() {
  const svg = buildIconsSheetSVG(state.mode);
  const wm = svg.match(/width="(\d+)"/), hm = svg.match(/height="(\d+)"/);
  const w = wm ? Number(wm[1]) * 2 : 2400;
  const h = hm ? Number(hm[1]) * 2 : 1700;
  rasterizeSvgToPng(svg, w, h, `pbi-kpi-icons-sheet-${state.mode}-${state.color.slice(1)}-2x.png`);
}

// Context-aware topbar buttons
function copyCurrentPrimary() {
  if (state.view === 'guide') {
    if (state.guideSub === 'kpis') copyAllDomainDax();
    else copyGuideChecklistMd();
  } else if (state.view === 'sql') {
    if (state.sqlSub === 'extract') copyAllSqlExtractQueries();
    else if (state.sqlSub === 'prompt') copySqlAiPrompt();
    else if (state.sqlSub === 'erd') copySqlErdSVG();
    else copySqlLayerScript();
  } else if (state.view === 'pq') copyPqPrimary();
  else if (state.view === 'dax') {
    if (state.daxSub === 'extract') copyAllInfoQueries();
    else if (state.daxSub === 'erd') copyErdSVG();
    else if (state.daxSub === 'library') copyCoreDaxPack();
    else if (state.daxSub === 'formats') copyVisibleFormatCodes();
    else copyAiPrompt();
  } else if (state.view === 'cards') copyKitSVG();
  else if (state.view === 'icons') copyIconsSheetSVG();
  else copyCanvasSVG();
}
function downloadCurrentPrimary() {
  if (state.view === 'guide') {
    if (state.guideSub === 'kpis') downloadDomainKpisMd();
    else downloadGuideChecklistMd();
  } else if (state.view === 'sql') {
    if (state.sqlSub === 'extract') downloadAllSqlExtractQueries();
    else if (state.sqlSub === 'prompt') downloadSqlModelSpecMd();
    else if (state.sqlSub === 'erd') downloadSqlErdSVG();
    else downloadSqlLayerScript();
  } else if (state.view === 'pq') downloadPqPrimary();
  else if (state.view === 'dax') {
    if (state.daxSub === 'extract') downloadAllInfoQueries();
    else if (state.daxSub === 'erd') downloadErdSVG();
    else if (state.daxSub === 'library') downloadCoreDaxPack();
    else if (state.daxSub === 'formats') downloadFormatCodesMd();
    else downloadModelSpecMd();
  } else if (state.view === 'cards') downloadKitSVG();
  else if (state.view === 'icons') downloadIconsSheetSVG();
  else downloadCanvasSVG();
}
function downloadCurrentPNG() {
  if (state.view === 'guide') {
    if (state.guideSub === 'kpis') copyAllDomainSql();
    else downloadGuideChecklistMd();
  } else if (state.view === 'sql') {
    if (state.sqlSub === 'extract' || state.sqlSub === 'erd') downloadSqlErdPNG();
    else downloadFullMedallionSql();
  }
  else if (state.view === 'pq') downloadPqFullScript();
  else if (state.view === 'dax') downloadErdPNG();
  else if (state.view === 'cards') downloadKitPNG();
  else if (state.view === 'icons') downloadIconsSheetPNG();
  else downloadCanvasPNG();
}
function copyHex() { copyText(state.color, `Copied ${state.color}`); }

