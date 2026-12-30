/* ============================================================================
   V1 UI/UX Pro Max Enhancements — Command Palette (Ctrl+K), Slim Rail & Filters
   ============================================================================ */

const V1_RAIL_COLLAPSE_KEY = 'pbi_studio_v1_rail_collapsed';
let _v1CmdItems = [];
let _v1CmdIdx = 0;
let _v1CmdOpener = null;

function applyRailCollapse(collapsed, persist = true) {
  state.railCollapsed = Boolean(collapsed);
  if (document.body) document.body.classList.toggle('rail-collapsed', state.railCollapsed);
  const btn = document.getElementById('railCollapseBtn');
  if (btn) {
    btn.setAttribute('aria-pressed', state.railCollapsed ? 'true' : 'false');
    btn.setAttribute('aria-label', state.railCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
  }
  if (persist) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(V1_RAIL_COLLAPSE_KEY, state.railCollapsed ? '1' : '0');
    } catch (e) {}
  }
}

function toggleRailCollapse() {
  applyRailCollapse(!state.railCollapsed, true);
}

function loadRailCollapseFromStorage() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem(V1_RAIL_COLLAPSE_KEY) === '1') {
      applyRailCollapse(true, false);
    }
  } catch (e) {}
}

function setGuideFilter(mode) {
  state.guideFilter = mode === 'todo' || mode === 'done' ? mode : 'all';
  if (typeof renderGuideWorkbench === 'function') renderGuideWorkbench();
}

function clearIconSearchFilter() {
  state.iconSearch = '';
  state.iconCategory = 'All';
  const inp = document.getElementById('iconSearch');
  if (inp) inp.value = '';
  render({ skipSlotEditor: true });
}

function updateRailOverallProgress() {
  const g = typeof getGuideStats === 'function' ? getGuideStats() : { doneChecks: 0, totalChecks: 24 };
  const s = typeof getSqlProgressStats === 'function' ? getSqlProgressStats() : { done: 0, total: 21 };
  const p = typeof getPqProgressStats === 'function' ? getPqProgressStats() : { doneSteps: 0, totalSteps: 6, doneChecks: 0, totalChecks: 11 };

  const done = (g.doneChecks || 0) + (s.done || 0) + (p.doneSteps || 0) + (p.doneChecks || 0);
  const total = (g.totalChecks || 24) + (s.total || 21) + (p.totalSteps || 6) + (p.totalChecks || 11);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const pctEl = document.getElementById('railOverallPct');
  const fillEl = document.getElementById('railOverallFill');
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
}

/* ==================== COMMAND PALETTE (Ctrl+K) ==================== */
function getV1CommandItems() {
  const items = [
    { group: 'Workspaces', title: 'Guide & KPIs — Workflow Checklist', sub: '8-phase BI delivery checklist', kbd: 'Alt+1', run: () => { setView('guide'); setGuideSub('checklist'); } },
    { group: 'Workspaces', title: 'Guide & KPIs — Domain KPIs & Grain', sub: 'Fact grain & core DAX KPIs', kbd: '', run: () => { setView('guide'); setGuideSub('kpis'); } },
    { group: 'Workspaces', title: 'SQL Checks — Extract & Parse', sub: 'T-SQL sys.* metadata extractors', kbd: 'Alt+2', run: () => { setView('sql'); setSqlSub('extract'); } },
    { group: 'Workspaces', title: 'SQL Checks — AI SQL Prompt', sub: 'Schema-grounded T-SQL AI prompt', kbd: '', run: () => { setView('sql'); setSqlSub('prompt'); } },
    { group: 'Workspaces', title: 'SQL Checks — Visual DB ERD', sub: 'Interactive database ERD & health audit', kbd: '', run: () => { setView('sql'); setSqlSub('erd'); } },
    { group: 'Workspaces', title: 'SQL Medallion — Bronze (Raw Landing)', sub: 'Raw ingestion & profiling checks', kbd: '', run: () => { setView('sql'); setSqlLayer('bronze'); } },
    { group: 'Workspaces', title: 'SQL Medallion — Silver (Data Quality)', sub: '9 quality dimensions & Run Log', kbd: '', run: () => { setView('sql'); setSqlLayer('silver'); } },
    { group: 'Workspaces', title: 'SQL Medallion — Gold (Star Schema)', sub: 'Dimension views, dim_Date & lean Facts', kbd: '', run: () => { setView('sql'); setSqlLayer('gold'); } },
    { group: 'Workspaces', title: 'Power Query (M) — Guided Steps', sub: '6-step Medallion M pipeline', kbd: 'Alt+3', run: () => { setView('pq'); setPqSub('steps'); } },
    { group: 'Workspaces', title: 'Power Query (M) — M Patterns', sub: '8 folding-safe M patterns', kbd: '', run: () => { setView('pq'); setPqSub('library'); } },
    { group: 'Workspaces', title: 'Power Query (M) — AI M Prompt', sub: 'Enterprise Power Query prompt', kbd: '', run: () => { setView('pq'); setPqSub('prompt'); } },
    { group: 'Workspaces', title: 'Power Query (M) — M Checklist', sub: '11-point pre-load QA gate', kbd: '', run: () => { setView('pq'); setPqSub('checklist'); } },
    { group: 'Workspaces', title: 'DAX & Model — Extract & Parse', sub: 'INFO.VIEW.* Power BI model extractor', kbd: 'Alt+4', run: () => { setView('dax'); setDaxSub('extract'); } },
    { group: 'Workspaces', title: 'DAX & Model — AI DAX Prompt', sub: 'Schema-grounded DAX prompt builder', kbd: '', run: () => { setView('dax'); setDaxSub('prompt'); } },
    { group: 'Workspaces', title: 'DAX & Model — Visual Star Schema ERD', sub: 'Interactive relationship editor & audit', kbd: '', run: () => { setView('dax'); setDaxSub('erd'); } },
    { group: 'Workspaces', title: 'DAX & Model — Pattern Library', sub: 'Core aggregations, YoY, Rolling 12M', kbd: '', run: () => { setView('dax'); setDaxSub('library'); } },
    { group: 'Workspaces', title: 'DAX & Model — Format Codes Sandbox', sub: 'Live numeric, KPI & date format preview', kbd: '', run: () => { setView('dax'); setDaxSub('formats'); } },
    { group: 'BI Design', title: '16:9 Dashboard Canvas Designer', sub: '12 executive layouts, logo & theme studio', kbd: 'Alt+5', run: () => setView('canvas') },
    { group: 'BI Design', title: 'KPI Cards Lab (8 Archetypes)', sub: 'SVG + live dynamic DAX KPI cards', kbd: '', run: () => setView('cards') },
    { group: 'BI Design', title: '36 Executive KPI Icons Library', sub: 'Vector badges & DAX Data URLs', kbd: '', run: () => setView('icons') },
  ];

  if (typeof BUSINESS_DOMAINS !== 'undefined') {
    Object.values(BUSINESS_DOMAINS).forEach(d => {
      items.push({
        group: 'Business Domains',
        title: `Switch Domain: ${d.short}`,
        sub: d.tagline,
        kbd: d.badge,
        run: () => setBusinessDomain(d.id)
      });
    });
  }

  if (typeof TEMPLATES !== 'undefined') {
    TEMPLATES.forEach((t, idx) => {
      items.push({
        group: 'Canvas Layouts',
        title: `Layout ${String(idx + 1).padStart(2, '0')}: ${t.name}`,
        sub: t.desc || '16:9 Executive layout',
        kbd: t.badge || '16:9',
        run: () => selectTemplate(idx)
      });
    });
  }

  items.push(
    { group: 'Actions & Exports', title: 'Switch Light / Dark Theme', sub: 'Toggle Light Cream-Aloe and Night Dark mode', kbd: 'T', run: () => toggleUiTheme() },
    { group: 'Actions & Exports', title: 'Toggle Focus Mode', sub: 'Hide sidebars and sub-tabs', kbd: 'F', run: () => toggleFocusMode() },
    { group: 'Actions & Exports', title: 'Collapse / Expand Sidebar Rail', sub: 'Switch between full and 64px slim icon rail', kbd: '[', run: () => toggleRailCollapse() },
    { group: 'Actions & Exports', title: 'Export Power BI Theme (.json)', sub: 'Download synced Power BI color & font theme', kbd: '.json', run: () => downloadPBITheme() },
    { group: 'Actions & Exports', title: 'Export Editable Canvas Design (.json)', sub: 'Save multi-page layout, sizes & styles to reload later', kbd: '.json', run: () => { enterDesignView(); exportCanvasDesignJson(); } },
    { group: 'Actions & Exports', title: 'Download Power BI Setup Guide (.txt)', sub: 'Exact page dimensions & X/Y/W/H visual coordinates', kbd: '.txt', run: () => { enterDesignView(); downloadCanvasGuideTxt(); } },
    { group: 'Actions & Exports', title: 'Edit Canvas Elements & Sizes', sub: 'Unlock 8-point resize handles, guides & Item styling', kbd: 'E', run: () => { enterDesignView(); if (!state.freeformMode) toggleFreeformMode(); } },
    { group: 'Actions & Exports', title: 'Export Full Medallion SQL (.sql)', sub: 'Download Bronze + Silver + Gold pipeline', kbd: '.sql', run: () => downloadFullMedallionSql() },
    { group: 'Actions & Exports', title: 'Export Full Power Query M (.pq)', sub: 'Download complete M script', kbd: '.pq', run: () => downloadPqFullScript() },
    { group: 'Actions & Exports', title: 'Keyboard Shortcuts', sub: 'View all global & canvas shortcuts', kbd: '?', run: () => toggleShortcutsModal() }
  );
  return items;
}

function openCommandPalette() {
  const modal = document.getElementById('cmdPaletteModal');
  const inp = document.getElementById('cmdSearchInput');
  if (!modal) return;
  _v1CmdOpener = document.activeElement;
  _v1CmdIdx = 0;
  modal.classList.add('open');
  if (inp) {
    inp.value = '';
    renderCommandPaletteList('');
    setTimeout(() => inp.focus(), 10);
  }
}

function closeCommandPalette(restoreFocus = true) {
  const modal = document.getElementById('cmdPaletteModal');
  if (!modal || !modal.classList.contains('open')) return;
  modal.classList.remove('open');
  if (restoreFocus && _v1CmdOpener && typeof _v1CmdOpener.focus === 'function') {
    try { _v1CmdOpener.focus(); } catch (e) {}
  }
}

function handleCmdBackdropClick(e) {
  if (e && e.target === document.getElementById('cmdPaletteModal')) closeCommandPalette(true);
}

function renderCommandPaletteList(rawQuery) {
  const listEl = document.getElementById('cmdPaletteList');
  if (!listEl) return;
  const q = (rawQuery || '').trim().toLowerCase();
  const all = getV1CommandItems();
  const filtered = q
    ? all.filter(it => `${it.group} ${it.title} ${it.sub} ${it.kbd}`.toLowerCase().includes(q))
    : all.slice(0, 24);

  _v1CmdItems = filtered;
  if (_v1CmdIdx >= filtered.length) _v1CmdIdx = 0;

  if (!filtered.length) {
    listEl.innerHTML = `<div class="cmd-empty">No matching workspaces, layouts, or exports for "${escXml(rawQuery)}".</div>`;
    return;
  }

  let html = '';
  let lastGroup = '';
  filtered.forEach((it, idx) => {
    if (it.group !== lastGroup) {
      html += `<div class="cmd-group-lbl">${escXml(it.group)}</div>`;
      lastGroup = it.group;
    }
    html += `
      <button type="button" class="cmd-item ${idx === _v1CmdIdx ? 'selected' : ''}" role="option" aria-selected="${idx === _v1CmdIdx ? 'true' : 'false'}" onclick="executeCmdIndex(${idx})" onmouseenter="_v1CmdIdx=${idx};syncCmdSelection()">
        <div class="cmd-item-copy">
          <div class="cmd-item-title">${escXml(it.title)}</div>
          <div class="cmd-item-sub">${escXml(it.sub)}</div>
        </div>
        ${it.kbd ? `<span class="kbd">${escXml(it.kbd)}</span>` : ''}
      </button>`;
  });
  listEl.innerHTML = html;
}

function syncCmdSelection() {
  const listEl = document.getElementById('cmdPaletteList');
  if (!listEl) return;
  listEl.querySelectorAll('.cmd-item').forEach((el, idx) => {
    const sel = idx === _v1CmdIdx;
    el.classList.toggle('selected', sel);
    el.setAttribute('aria-selected', sel ? 'true' : 'false');
    if (sel) {
      const top = el.offsetTop;
      const bot = top + el.offsetHeight;
      if (top < listEl.scrollTop) listEl.scrollTop = top - 8;
      else if (bot > listEl.scrollTop + listEl.clientHeight) listEl.scrollTop = bot - listEl.clientHeight + 8;
    }
  });
}

function executeCmdIndex(idx) {
  const it = _v1CmdItems[idx];
  closeCommandPalette(false);
  if (it && typeof it.run === 'function') it.run();
}

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const modal = document.getElementById('cmdPaletteModal');
    if (modal && modal.classList.contains('open')) closeCommandPalette(true);
    else openCommandPalette();
    return;
  }

  const cmdModal = document.getElementById('cmdPaletteModal');
  if (cmdModal && cmdModal.classList.contains('open')) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeCommandPalette(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (_v1CmdItems.length) { _v1CmdIdx = (_v1CmdIdx + 1) % _v1CmdItems.length; syncCmdSelection(); }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (_v1CmdItems.length) { _v1CmdIdx = (_v1CmdIdx - 1 + _v1CmdItems.length) % _v1CmdItems.length; syncCmdSelection(); }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeCmdIndex(_v1CmdIdx);
    }
    return;
  }

  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === '[') {
    e.preventDefault();
    toggleRailCollapse();
  }
}, true);

loadRailCollapseFromStorage();
