/* ============================================================================
   7. UNIFIED UI RENDERER
   ============================================================================ */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

function renderSidebarKpiSlots() {
  const { effKpis, effCharts } = getEffectiveCanvasCounts(state.tplIndex);
  const iconOptions = KPI_ICONS.map(ic => `<option value="${ic.slug}">${ic.label}</option>`).join('');
  document.getElementById('kpiSlotEditor').innerHTML = state.kpiSlots.map((slot, i) => {
    const isActive = i < effKpis;
    return `
    <div class="slot-card ${i === state.assignTargetSlot ? 'highlighted' : ''} ${isActive ? '' : 'inactive-slot'}" id="kpiSlotCard_${i}">
      <div class="slot-card-head">
        <span class="slot-tag">KPI 0${i + 1}</span>
        <span class="slot-state-badge ${isActive ? 'on' : ''}">${isActive ? 'ON' : 'OFF'}</span>
        <select class="slot-mini" style="width:auto;flex:1;" aria-label="KPI ${i + 1} Icon" onchange="updateKpiSlot(${i}, 'icon', this.value)">
          ${iconOptions.replace(`value="${slot.icon}"`, `value="${slot.icon}" selected`)}
        </select>
      </div>
      <input class="slot-mini" type="text" value="${escXml(slot.title)}" maxlength="24" placeholder="KPI Title" aria-label="KPI ${i + 1} Title" oninput="updateKpiSlot(${i}, 'title', this.value)" />
      <input class="slot-mini" type="text" value="${escXml(slot.sub || '')}" maxlength="38" placeholder="Subtitle (e.g. vs Plan)" aria-label="KPI ${i + 1} Subtitle" oninput="updateKpiSlot(${i}, 'sub', this.value)" />
      <div class="slot-row">
        <input class="slot-mini" type="text" value="${escXml(slot.val)}" maxlength="12" placeholder="$14.8M" aria-label="KPI ${i + 1} Value" oninput="updateKpiSlot(${i}, 'val', this.value)" />
        <input class="slot-mini" type="text" value="${escXml(slot.delta)}" maxlength="10" placeholder="+14.2%" aria-label="KPI ${i + 1} Delta" oninput="updateKpiSlot(${i}, 'delta', this.value)" />
      </div>
    </div>
  `;
  }).join('');

  const chartEd = document.getElementById('chartSlotEditor');
  if (chartEd) {
    const chartKinds = [
      { id: 'trend',    lbl: 'Trend / Area' },
      { id: 'donut',    lbl: 'Donut / Mix' },
      { id: 'bars',     lbl: 'Ranked Bars' },
      { id: 'table',    lbl: 'Variance Table' },
      { id: 'insights', lbl: 'Exec Insights' },
      { id: 'gauge',    lbl: 'Target Gauge' }
    ];
    const kindOpts = chartKinds.map(k => `<option value="${k.id}">${k.lbl}</option>`).join('');
    chartEd.innerHTML = state.chartSlots.slice(0, effCharts).map((ch, i) => `
      <div class="slot-card" id="chartSlotCard_${i}">
        <div class="slot-card-head">
          <span class="slot-tag">CH 0${i + 1}</span>
          <select class="slot-mini" style="width:auto;flex:1;" aria-label="Chart ${i + 1} Visual Type" onchange="updateChartSlot(${i}, 'kind', this.value)">
            ${kindOpts.replace(`value="${ch.kind}"`, `value="${ch.kind}" selected`)}
          </select>
        </div>
        <input class="slot-mini" type="text" value="${escXml(ch.title)}" maxlength="40" placeholder="Chart Title" aria-label="Chart ${i + 1} Title" oninput="updateChartSlot(${i}, 'title', this.value)" />
        <input class="slot-mini" type="text" value="${escXml(ch.sub || '')}" maxlength="56" placeholder="Chart subtitle" aria-label="Chart ${i + 1} Subtitle" oninput="updateChartSlot(${i}, 'sub', this.value)" />
      </div>
    `).join('');
  }
}

function renderCardsLab(pal) {
  const isDark = state.mode === 'dark';
  const stageCls = isDark ? 'dark-bg' : 'light-bg';
  document.querySelectorAll('#cardSlotLoadGroup .seg-btn').forEach(b => {
    const idx = Number(b.dataset.slot);
    b.classList.toggle('active', idx === state.activeCardSlot);
    const sl = state.kpiSlots[idx];
    if (sl && b.setAttribute) b.setAttribute('title', `Load KPI ${idx + 1}: ${sl.title} (${sl.val})`);
  });

  // Sync all 7 editor inputs without interrupting active typing
  const syncInput = (id, v) => {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el && v !== undefined && el.value !== String(v)) {
      el.value = String(v);
    }
  };
  syncInput('cardTitleIn', state.cardLab.title ?? '');
  syncInput('cardValIn', state.cardLab.val ?? '');
  syncInput('cardDeltaIn', state.cardLab.delta ?? '');
  syncInput('cardTargetIn', state.cardLab.target ?? '');
  syncInput('cardPctIn', state.cardLab.pct ?? 0);
  syncInput('cardIconSel', state.cardLab.icon || 'revenue');
  syncInput('cardStatusSel', state.cardLab.status || 'up');

  const wb = document.getElementById('cardsWorkbench');
  if (!wb) return;
  wb.style.display = 'grid';
  wb.innerHTML = KPI_CARD_ARCHETYPES.map((arch) => `
    <div class="kpi-lab-card">
      <div class="kpi-lab-stage ${stageCls}">
        ${buildSingleKpiCardSVG(arch.id, state.cardLab, state.mode, `lab_${arch.id}_${state.mode}_`) }
      </div>
      <div class="kpi-lab-foot">
        <div class="kpi-lab-meta">
          <span class="kpi-lab-title">${escXml(arch.num)} · ${escXml(arch.name)}</span>
          <span class="kpi-lab-sub">${escXml(arch.tag)}</span>
        </div>
        <div class="kpi-lab-actions">
          <button class="btn btn-sm" onclick="copySingleCard('${arch.id}')" title="Copy standalone SVG code">Copy SVG</button>
          <button class="btn btn-sm" onclick="downloadSingleCard('${arch.id}')" title="Download .svg file">Download</button>
          <button class="btn btn-sm btn-accent-soft" onclick="copyCardDax('${arch.id}')" title="Copy Power BI DAX SVG measure">DAX SVG</button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderIconsStudio(pal) {
  const isDark = state.mode === 'dark';
  const cats = ['All', 'Finance & Sales', 'Customers & CRM', 'Orders & Operations', 'Analytics & BI'];
  document.getElementById('iconCatPills').innerHTML = cats.map(c => `
    <button class="cat-pill ${state.iconCategory === c ? 'active' : ''}" onclick="setIconCategory('${c}')">${escXml(c)}</button>
  `).join('');

  const q = state.iconSearch.trim().toLowerCase();
  const filtered = KPI_ICONS.filter(ic => {
    const matchCat = state.iconCategory === 'All' || ic.category === state.iconCategory;
    const matchQ = !q || ic.label.toLowerCase().includes(q) || ic.category.toLowerCase().includes(q) || ic.slug.includes(q);
    return matchCat && matchQ;
  });

  const targetSlot = state.assignTargetSlot;
  const activeSlug = state.kpiSlots[targetSlot]?.icon;
  const boxCls = isDark ? 'dark-bg' : 'light-bg';

  document.getElementById('iconsGrid').innerHTML = filtered.length
    ? filtered.map(ic => `
      <div class="icon-card ${ic.slug === activeSlug ? 'assigned' : ''}">
        <div class="icon-preview-box ${boxCls}">
          ${buildStandaloneIconSVG(ic, state.iconBadgeStyle, state.iconStroke, pal, isDark, `prev_${ic.slug}_`)}
        </div>
        <div class="icon-card-name">${escXml(ic.label)}</div>
        <div class="icon-card-cat">${escXml(ic.category)}</div>
        <div class="icon-card-actions">
          <button class="btn btn-sm" onclick="copyIcon('${ic.slug}')" title="Copy standalone SVG">Copy SVG</button>
          <button class="btn btn-sm" onclick="downloadIcon('${ic.slug}')" title="Download .svg file">Save</button>
          <button class="btn btn-sm btn-accent-soft span-2" onclick="assignIconToCanvas('${ic.slug}')" title="Assign icon to Canvas KPI slot ${targetSlot + 1}">
            ${ic.slug === activeSlug ? `Active · KPI ${targetSlot + 1}` : `Use on KPI ${targetSlot + 1}`}
          </button>
          <button class="btn btn-sm span-2" onclick="copyIconDax('${ic.slug}')" title="Copy Power BI DAX Image URL">Copy DAX URL</button>
        </div>
      </div>
    `).join('')
    : `<div class="v1-empty-state"><div class="v1-empty-title">No icons match "${escXml(state.iconSearch)}"</div><div class="v1-empty-sub">Try searching <em>revenue</em>, <em>churn</em>, <em>margin</em>, or <em>sla</em>.</div><button type="button" class="btn btn-sm" onclick="clearIconSearchFilter()">Reset Icon Filter</button></div>`;
}

function render(opts = {}) {
  const tpl = TEMPLATES[state.tplIndex];
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const uiAccent = ensureContrast(state.color, '#111318', 4.6, 'lighter');
  const { r, g, b } = hexToRgb(state.color);

  const isLightUi = state.uiTheme === 'light';
  if (document.documentElement) {
    if (document.documentElement.dataset) document.documentElement.dataset.uiTheme = isLightUi ? 'light' : 'dark';
    else if (document.documentElement.setAttribute) document.documentElement.setAttribute('data-ui-theme', isLightUi ? 'light' : 'dark');
  }

  const root = document.documentElement.style;
  root.setProperty('--accent', state.color);
  root.setProperty('--split', `${state.splitPct}%`);

  const specPill = document.getElementById('topSpecPill');
  if (specPill) specPill.textContent = 'Mohamed Al Nady';
  const themeLbl = document.getElementById('hdrThemeLabel');
  if (themeLbl) themeLbl.textContent = isLightUi ? 'Night' : 'Light';
  const themeIcon = document.getElementById('hdrThemeIcon');
  if (themeIcon) {
    themeIcon.innerHTML = isLightUi
      ? '<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M12.8 9.9A5.2 5.2 0 0 1 6.1 3.2 5.4 5.4 0 1 0 12.8 9.9Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
      : '<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.5"/><path d="M8 2V3.3M8 12.7V14M2 8H3.3M12.7 8H14M3.8 3.8L4.7 4.7M11.3 11.3L12.2 12.2M12.2 3.8L11.3 4.7M4.7 11.3L3.8 12.2" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>';
  }
  const themeBtn = document.getElementById('hdrThemeBtn');
  if (themeBtn && themeBtn.setAttribute) themeBtn.setAttribute('aria-pressed', isLightUi ? 'false' : 'true');

  // Context-aware header breadcrumb & sub-tab visibility (5 lean workspaces)
  const guideSubNames = { checklist: 'Workflow Checklist', kpis: 'Domain KPIs & Grain' };
  const daxSubNames = { extract: 'Extract & Parse', prompt: 'AI Prompt Builder', erd: 'Visual ERD & Audit', library: 'DAX Pattern Library', formats: 'Numeric, Date & Time Format Codes' };
  const pqSubNames = { steps: 'Guided Steps (6)', library: 'M Pattern Library', prompt: 'AI M Prompt Builder', checklist: 'M Review Checklist (11)' };
  const sqlLayerNames = { bronze: 'Bronze (Raw Landing)', silver: 'Silver (Data Quality Checks)', gold: 'Gold (Star Schema)' };
  const sqlDialectNames = { tsql: 'SQL Server', postgres: 'PostgreSQL', bigquery: 'BigQuery' };
  const rootMap = { guide: 'Guide & KPIs', sql: 'SQL Checks', pq: 'Power Query', dax: 'DAX & Model', canvas: 'BI Design', cards: 'BI Design', icons: 'BI Design' };
  const activeDom = typeof getActiveBusinessDomain === 'function' ? getActiveBusinessDomain() : null;
  const canvasCfg = getEffectiveCanvasCounts(state.tplIndex);
  const subMap = {
    guide: activeDom ? `${activeDom.short} · ${guideSubNames[state.guideSub] || 'Workflow Checklist'}` : (guideSubNames[state.guideSub] || 'Workflow Checklist'),
    sql: state.sqlSub === 'extract'
      ? 'SQL Server · Extract & Parse'
      : state.sqlSub === 'prompt'
        ? 'SQL Server · AI Prompt Builder'
        : state.sqlSub === 'erd'
          ? 'SQL Server · Visual ERD & Audit'
          : `${sqlLayerNames[state.sqlLayer] || 'Bronze'} · ${sqlDialectNames[state.sqlDialect] || 'SQL Server'}`,
    pq: pqSubNames[state.pqSub] || 'Transform & Shape',
    dax: daxSubNames[state.daxSub] || 'Semantic Model',
    canvas: canvasCfg.isCustom ? `Canvas · ${tpl.name} · ${canvasCfg.effKpis} KPIs · ${canvasCfg.effCharts} Charts` : `Canvas · ${tpl.name} · 1280×720`,
    cards: 'KPI Cards · 8 Archetypes',
    icons: 'KPI Icons · 36 Vector Icons'
  };
  const hrRoot = document.getElementById('headerRootTitle');
  const hrSub = document.getElementById('headerSubTitle');
  if (hrRoot) hrRoot.textContent = rootMap[state.view] || 'BI Studio';
  if (hrSub) hrSub.textContent = subMap[state.view] || '';

  // Sync single top-bar Domain selector
  const domSel = document.getElementById('globalDomainSelect');
  if (domSel && domSel.value !== state.businessDomain) domSel.value = state.businessDomain;

  const toggleEl = (id, on) => { const el = document.getElementById(id); if (el) el.classList.toggle('active', Boolean(on)); };
  const isDesignView = ['canvas', 'cards', 'icons'].includes(state.view);

  toggleEl('hdrSubGuide', state.view === 'guide');
  toggleEl('hdrSubSql', state.view === 'sql');
  toggleEl('hdrSubPq', state.view === 'pq');
  toggleEl('hdrSubDax', state.view === 'dax');
  toggleEl('hdrSubDesign', isDesignView);
  toggleEl('subtabBar', true);

  // Global ADHD Focus Mode (hides sidebars & subtab bar)
  if (document.body && document.body.classList) {
    document.body.classList.toggle('adhd-focus', Boolean(state.focusMode));
  }
  const focusBtn = document.getElementById('hdrFocusBtn');
  if (focusBtn) focusBtn.classList.toggle('active-toggle', Boolean(state.focusMode));
  const focusLbl = document.getElementById('hdrFocusLabel');
  if (focusLbl) focusLbl.textContent = state.focusMode ? 'Exit Focus' : 'Focus';

  // Contextual Right Design Inspector (ONLY on BI Design views)
  const inspEl = document.getElementById('designInspector');
  const inspBtn = document.getElementById('hdrInspectorBtn');
  if (inspEl) inspEl.classList.toggle('open', isDesignView && state.inspectorOpen);
  if (inspBtn) {
    inspBtn.style.display = isDesignView ? 'inline-flex' : 'none';
    inspBtn.classList.toggle('active-toggle', isDesignView && state.inspectorOpen);
  }

  // Sync mobile rail + overlay backdrop
  const appRail = document.getElementById('appRail');
  if (appRail) appRail.classList.toggle('mobile-open', Boolean(state.mobileRailOpen));
  const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 1180;
  const backdrop = document.getElementById('drawerBackdrop');
  if (backdrop) {
    const showBd = state.mobileRailOpen || (isNarrow && isDesignView && state.inspectorOpen);
    backdrop.classList.toggle('show', Boolean(showBd));
  }

  // Context-aware header primary actions
  const copyLbl = state.view === 'guide' ? (state.guideSub === 'kpis' ? 'Copy DAX Pack' : 'Copy Checklist')
    : state.view === 'sql' ? (state.sqlSub === 'extract' ? 'Copy All 3' : state.sqlSub === 'prompt' ? 'Copy Prompt' : state.sqlSub === 'erd' ? 'Copy ERD SVG' : 'Copy SQL')
    : state.view === 'pq' ? (state.pqSub === 'prompt' ? 'Copy Prompt' : 'Copy M')
    : state.view === 'dax' ? (state.daxSub === 'extract' ? 'Copy All 3' : state.daxSub === 'erd' ? 'Copy ERD SVG' : state.daxSub === 'library' ? 'Copy Core Pack' : state.daxSub === 'formats' ? 'Copy Formats' : 'Copy Prompt')
    : state.view === 'cards' ? 'Copy Kit'
    : state.view === 'icons' ? 'Copy Sheet'
    : 'Copy SVG';
  const dlLbl = state.view === 'guide' ? (state.guideSub === 'kpis' ? 'Export KPIs .md' : 'Download .md')
    : state.view === 'sql' ? (state.sqlSub === 'prompt' ? 'Export .md' : state.sqlSub === 'erd' ? 'Download .svg' : 'Download .sql')
    : state.view === 'pq' ? (state.pqSub === 'prompt' ? 'Export .md' : 'Download .pq')
    : state.view === 'dax' ? ((state.daxSub === 'extract' || state.daxSub === 'library') ? 'Download .dax' : state.daxSub === 'erd' ? 'Download .svg' : 'Export .md')
    : state.view === 'cards' ? 'Download Kit'
    : state.view === 'icons' ? 'Icon Sheet'
    : 'Download SVG';
  const pngLbl = state.view === 'guide' ? (state.guideSub === 'kpis' ? 'Copy Domain SQL Pack' : 'Export Checklist .md')
    : state.view === 'sql' ? ((state.sqlSub === 'extract' || state.sqlSub === 'erd') ? 'Export ERD PNG 2×' : 'Export All 3 Layers (.sql)')
    : state.view === 'pq' ? 'Export Full M Pipeline (.pq)'
    : state.view === 'dax' ? 'Export ERD PNG 2×'
    : state.view === 'icons' ? 'Icon Sheet PNG 2×'
    : 'Export PNG 2×';
  const tcEl = document.getElementById('topCopyLabel');
  const tdEl = document.getElementById('topDownloadLabel');
  const tpEl = document.getElementById('topPngLabel');
  if (tcEl) tcEl.textContent = copyLbl;
  if (tdEl) tdEl.textContent = dlLbl;
  if (tpEl) tpEl.textContent = pngLbl;

  // Sync left rail active states (5 lean workflow items)
  toggleEl('viewGuideBtn', state.view === 'guide');
  toggleEl('viewSqlBtn', state.view === 'sql');
  toggleEl('viewPqBtn', state.view === 'pq');
  toggleEl('viewDaxBtn', state.view === 'dax');
  toggleEl('viewDesignBtn', isDesignView);

  // Sync BI Design sub-tabs & stage views
  ['guide', 'sql', 'pq', 'dax', 'canvas', 'cards', 'icons'].forEach(v => {
    const cap = v.charAt(0).toUpperCase() + v.slice(1);
    const pane = document.getElementById(`view${cap}`);
    if (pane) pane.classList.toggle('active', state.view === v);
  });
  ['canvas', 'cards', 'icons'].forEach(v => {
    const cap = v.charAt(0).toUpperCase() + v.slice(1);
    const btn = document.getElementById(`view${cap}Btn`);
    if (btn) btn.classList.toggle('active', state.view === v);
  });

  // Update Rail Progress Badges (Guide, SQL, Power Query, DAX)
  if (typeof getGuideStats === 'function') {
    const gStats = getGuideStats();
    const guideTop = document.getElementById('guideTopCount');
    if (guideTop) guideTop.textContent = `${gStats.donePhases}/${gStats.totalPhases}`;
  }
  if (typeof getSqlProgressStats === 'function') {
    const sStats = getSqlProgressStats();
    const sqlTop = document.getElementById('sqlTopCount');
    if (sqlTop) sqlTop.textContent = `${sStats.done}/${sStats.total}`;
  }
  if (typeof getPqProgressStats === 'function') {
    const pqStats = getPqProgressStats();
    const pqTop = document.getElementById('pqTopCount');
    if (pqTop) pqTop.textContent = `${pqStats.stepsDone}/${pqStats.stepsTotal}`;
  }
  if (typeof parseSemanticModel === 'function') {
    const parsedM = parseSemanticModel();
    const daxBadge = document.getElementById('daxTopBadge');
    if (daxBadge) daxBadge.textContent = parsedM.tables.length ? `${parsedM.tables.length}T` : 'INFO';
  }

  // THE ONLY SVG preview Light/Dark toggle (in BI Design sub-tab bar)
  const dmL = document.getElementById('designModeLight');
  const dmD = document.getElementById('designModeDark');
  if (dmL) dmL.classList.toggle('active', state.mode === 'light');
  if (dmD) dmD.classList.toggle('active', state.mode === 'dark');

  // Sidebar tabs (Layouts, Item/Selected, Brand, KPIs & Copy)
  ['layouts', 'item', 'brand', 'slots'].forEach(t => {
    const cap = t.charAt(0).toUpperCase() + t.slice(1);
    const btn = document.getElementById(`tabBtn${cap}`);
    const pane = document.getElementById(`pane${cap}`);
    if (btn) btn.classList.toggle('active', state.sidebarTab === t);
    if (pane) pane.classList.toggle('active', state.sidebarTab === t);
  });

  // Canvas KPI & Chart Count Builder controls
  const kpiMetaEl = document.getElementById('kpiCountMeta');
  if (kpiMetaEl) kpiMetaEl.textContent = state.kpiCount === 'auto' ? `Auto (${canvasCfg.effKpis})` : `${canvasCfg.effKpis} ${canvasCfg.effKpis === 1 ? 'KPI' : 'KPIs'}`;
  const chMetaEl = document.getElementById('chartCountMeta');
  if (chMetaEl) chMetaEl.textContent = state.chartCount === 'auto' ? `Auto (${canvasCfg.effCharts})` : `${canvasCfg.effCharts} ${canvasCfg.effCharts === 1 ? 'Chart' : 'Charts'}`;
  const layLabels = { balanced: 'Balanced', grid: 'Equal Grid', hero: 'Hero Wide' };
  const layMetaEl = document.getElementById('chartLayoutMeta');
  if (layMetaEl) layMetaEl.textContent = layLabels[state.chartLayout] || 'Balanced';
  const rstCntBtn = document.getElementById('canvasCountResetBtn');
  if (rstCntBtn) rstCntBtn.style.display = canvasCfg.isCustom ? 'inline-block' : 'none';
  document.querySelectorAll('#kpiCountGroup .count-pill').forEach(b => b.classList.toggle('active', b.dataset.val === String(state.kpiCount)));
  document.querySelectorAll('#chartCountGroup .count-pill').forEach(b => b.classList.toggle('active', b.dataset.val === String(state.chartCount)));
  document.querySelectorAll('#chartLayoutGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.chartLayout));
  const kSel = document.getElementById('kpiCountSel');
  if (kSel) kSel.value = String(state.kpiCount);
  const cSel = document.getElementById('chartCountSel');
  if (cSel) cSel.value = String(state.chartCount);
  const lSel = document.getElementById('chartLayoutSel');
  if (lSel) lSel.value = String(state.chartLayout || 'balanced');
  const pSel = document.getElementById('pageSizeSelect');
  if (pSel) pSel.value = state.pageSize || '16:9';

  // Layout list
  document.getElementById('tplList').innerHTML = TEMPLATES.map((t, i) => `
    <button class="tpl-card ${i === state.tplIndex ? 'active' : ''}" onclick="selectTemplate(${i})">
      <div class="tpl-thumb">${t.thumb(state.color)}</div>
      <div class="tpl-info">
        <div class="tpl-title-row">
          <span class="tpl-name">${t.name}</span>
          <span class="tpl-badge">${t.badge}</span>
        </div>
        <div class="tpl-desc">${t.desc}</div>
      </div>
    </button>
  `).join('');

  // Company SVG Logo, Canvas Background, Chart Surface & Nav Bar panel sync
  renderCompanyLogoPanel();
  renderCanvasBgPanel();
  renderChartBgPanel();
  renderNavBgPanel();

  // Brand controls
  document.getElementById('colorPicker').value = state.color;
  if (document.activeElement !== document.getElementById('hexInput')) {
    document.getElementById('hexInput').value = state.color;
  }
  const matchedPreset = PRESETS.find(p => p.hex.toUpperCase() === state.color.toUpperCase());
  document.getElementById('presetLabel').textContent = matchedPreset ? matchedPreset.name : 'Custom Brand';

  const renderSwatches = (arr) => arr.map(p => `
    <button class="swatch ${p.hex.toUpperCase() === state.color.toUpperCase() ? 'active' : ''}"
      style="background:${p.hex}" title="${p.name} (${p.hex})" aria-label="${p.name}"
      onclick="setColor('${p.hex}')"></button>
  `).join('');
  document.getElementById('presets').innerHTML = renderSwatches(PRESETS);
  const themesEl = document.getElementById('canvasThemesGrid');
  if (themesEl && typeof CANVAS_THEMES !== 'undefined') {
    document.querySelectorAll('#themeFilterGroup .theme-filter-btn').forEach(b => b.classList.toggle('active', b.dataset.val === (state.themeFilter || 'all')));
    const filteredThemes = CANVAS_THEMES.filter(th => !state.themeFilter || state.themeFilter === 'all' || th.mode === state.themeFilter);
    themesEl.innerHTML = filteredThemes.map(th => {
      const thPal = buildPalette(th.color, th.mode, th.harmony, th.wash, th.brand2 || '');
      const isAct = state.color.toLowerCase() === th.color.toLowerCase()
        && (state.customBrand2 || '').toLowerCase() === (th.brand2 || '').toLowerCase()
        && state.mode === th.mode && state.harmony === th.harmony && state.radius === th.radius;
      const surfaceHex = th.mode === 'dark' ? '#0B0F17' : '#F4F6FA';
      return `<button type="button" class="theme-preset-card ${isAct ? 'active' : ''}" onclick="applyCanvasTheme('${th.id}')" title="Apply ${escXml(th.name)} (${th.mode} · ${th.harmony} · ${th.radius})">
        <div class="theme-swatch-bar">
          <span style="flex:1.1;background:${surfaceHex};"></span>
          <span style="flex:1.6;background:${th.color};"></span>
          <span style="flex:1;background:${thPal.brand2};"></span>
        </div>
        <div class="theme-preset-body">
          <div class="theme-preset-top">
            <span class="theme-dots">
              <span class="theme-dot" style="background:${surfaceHex};"></span>
              <span class="theme-dot" style="background:${th.color};"></span>
              <span class="theme-dot" style="background:${thPal.brand2};"></span>
            </span>
            <span class="theme-mode-tag">${th.mode}</span>
          </div>
          <div class="theme-preset-name">${escXml(th.name)}</div>
          <div class="theme-preset-meta">${escXml(th.sub)}</div>
        </div>
      </button>`;
    }).join('');
  }

  document.querySelectorAll('#harmonyGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.harmony));
  document.querySelectorAll('#radiusGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.radius));
  document.querySelectorAll('#washGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.wash));
  document.querySelectorAll('#cardFinishGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.cardFinish));
  document.querySelectorAll('#cardShadowGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.cardShadow));
  document.querySelectorAll('#gridGapGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.gridGap));
  document.querySelectorAll('#pageSizeGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.pageSize));
  const cfSel = document.getElementById('canvasFontSel');
  if (cfSel && cfSel.value !== state.canvasFont) cfSel.value = state.canvasFont;
  const psMeta = document.getElementById('pageSizeMeta');
  if (psMeta) psMeta.textContent = getCanvasDimensions().label;
  const ffTog = document.getElementById('btnFreeformToggle');
  if (ffTog) { ffTog.classList.toggle('active', Boolean(state.freeformMode)); ffTog.textContent = state.freeformMode ? 'Done Editing' : 'Edit Elements'; }
  const csbEdit = document.getElementById('csbEditCanvasBtn');
  if (csbEdit) {
    csbEdit.classList.toggle('active', Boolean(state.freeformMode));
    const sp = csbEdit.querySelector('span');
    if (sp) sp.textContent = state.freeformMode ? 'Done Editing' : 'Edit Canvas';
  }
  const ffRst = document.getElementById('btnFreeformReset');
  if (ffRst) ffRst.disabled = !(Array.isArray(state.customZones) && state.customZones.length > 0);
  const ffMeta = document.getElementById('freeformMeta');
  if (ffMeta) ffMeta.textContent = state.freeformMode ? 'Drag/Resize' : (canvasCfg.hasFreeform ? 'Custom Grid' : 'Snap 16px');
  const c2Pick = document.getElementById('brandColor2Picker');
  const c2Hex = document.getElementById('brandColor2Hex');
  const c2Rst = document.getElementById('brandColor2ResetBtn');
  if (c2Pick) c2Pick.value = state.customBrand2 || pal.brand2;
  if (c2Hex && document.activeElement !== c2Hex) c2Hex.value = state.customBrand2 ? state.customBrand2.toUpperCase() : 'Auto';
  if (c2Rst) c2Rst.style.display = state.customBrand2 ? 'inline-flex' : 'none';
  const navMeta = document.getElementById('navSlicerMeta');
  if (navMeta) {
    const cnt = (state.customNavTabs.trim() ? 1 : 0) + (state.customSlicers.trim() ? 1 : 0);
    navMeta.textContent = cnt ? `${cnt} Custom` : 'Default';
  }
  const ntEl = document.getElementById('inputNavTabs');
  if (ntEl && document.activeElement !== ntEl) ntEl.value = state.customNavTabs || '';
  const slEl = document.getElementById('inputSlicerLabels');
  if (slEl && document.activeElement !== slEl) slEl.value = state.customSlicers || '';
  renderClientPresetsList();

  const palChips = [
    { name: 'Brand',  hex: pal.brand },
    { name: 'Harm2',  hex: pal.brand2 },
    { name: 'Tint',   hex: pal.brandLight },
    { name: 'Deep',   hex: pal.brandDeep },
    { name: 'Text',   hex: pal.brandText },
    { name: 'OnHero', hex: pal.inkOnBrand }
  ];
  document.getElementById('paletteStrip').innerHTML = palChips.map(c => `
    <button type="button" class="pal-chip" onclick="copyText('${c.hex}', 'Copied ${c.name}: ${c.hex}')" title="Copy ${c.name} (${c.hex})">
      <div class="pal-dot" style="background:${c.hex}"></div>
      <span class="pal-name">${c.name}</span>
    </button>
  `).join('');

  const badgeFor = (rVal) => rVal >= 7 ? ['AAA', 'pass'] : rVal >= 4.5 ? ['AA', 'pass'] : ['AA Lg', 'warn'];
  const [hB, hCls] = badgeFor(pal.heroContrast);
  const [tB, tCls] = badgeFor(pal.brandTextContrast);
  document.getElementById('contrastCard').innerHTML = `
    <div class="contrast-row">
      <span>Hero Card Ink</span>
      <span style="display:inline-flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:11px;">${pal.heroContrast.toFixed(1)}:1 <span class="contrast-badge ${hCls}">${hB}</span></span>
    </div>
    <div class="contrast-row">
      <span>${state.mode === 'dark' ? 'Dark' : 'Light'} Label Tint</span>
      <span style="display:inline-flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:11px;">${pal.brandTextContrast.toFixed(1)}:1 <span class="contrast-badge ${tCls}">${tB}</span></span>
    </div>
  `;

  // Sync live summaries on the 4 tactile Brand Inspector accordions
  const sumDot = document.getElementById('brandSumDot');
  if (sumDot && sumDot.style) sumDot.style.background = pal.brand;
  const sumHex = document.getElementById('brandSumHex');
  if (sumHex) sumHex.textContent = pal.brand.toUpperCase();

  const surfCanvasDot = document.getElementById('brandSumSurfCanvasDot');
  const surfChartDot = document.getElementById('brandSumSurfChartDot');
  const surfNavDot = document.getElementById('brandSumSurfNavDot');
  const surfMeta = document.getElementById('brandSumSurfMeta');
  if (surfCanvasDot && surfCanvasDot.style) {
    surfCanvasDot.style.background = state.bgType === 'auto' ? (state.mode === 'dark' ? '#0B0F17' : '#F3F6FA') : state.bgColor1;
  }
  if (surfChartDot && surfChartDot.style) {
    surfChartDot.style.background = state.chartBgType === 'auto' ? (state.mode === 'dark' ? '#131B2E' : '#FFFFFF') : state.chartBgColor1;
  }
  if (surfNavDot && surfNavDot.style) {
    surfNavDot.style.background = state.navBgType === 'auto' ? pal.brand : state.navBgColor1;
  }
  if (surfMeta) {
    const customCount = [state.bgType !== 'auto', state.chartBgType !== 'auto', state.navBgType !== 'auto'].filter(Boolean).length;
    surfMeta.textContent = customCount ? `${customCount} Custom` : 'Auto';
  }

  const sumStyle = document.getElementById('brandSumStyle');
  if (sumStyle) {
    const capW = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
    const harmLbl = state.harmony === 'split' ? 'Split' : capW(state.harmony);
    const extras = [state.cardFinish !== 'clean' ? capW(state.cardFinish.replace('-bar','')) : '', state.canvasFont !== 'Segoe UI' ? state.canvasFont.split(' ')[0] : ''].filter(Boolean);
    sumStyle.textContent = extras.length ? `${harmLbl} · ${extras.join(' · ')}` : `${harmLbl} · ${capW(state.radius)}`;
  }

  const sumWcag = document.getElementById('brandSumWcag');
  if (sumWcag) {
    const minRatio = Math.min(pal.heroContrast, pal.brandTextContrast);
    const [wLbl, wCls] = badgeFor(minRatio);
    sumWcag.textContent = wLbl;
    sumWcag.className = `contrast-badge ${wCls}`;
  }

  document.getElementById('inputTitle').placeholder = tpl.defaultTitle;
  document.getElementById('inputPeriod').placeholder = tpl.defaultSubtitle;
  if (!opts.skipSlotEditor) renderSidebarKpiSlots();

  // Render Active Stage View
  if (state.view === 'canvas') {
    // Sync Slim Canvas Studio Bar & Artboard Meta
    const idxEl = document.getElementById('csbTplIdx');
    const nameEl = document.getElementById('csbTplName');
    if (idxEl) idxEl.textContent = `${String(state.tplIndex + 1).padStart(2, '0')}/${TEMPLATES.length}`;
    if (nameEl) nameEl.textContent = tpl.name;

    const gridMeta = document.getElementById('csbGridMeta');
    if (gridMeta) gridMeta.textContent = `${canvasCfg.effKpis} ${canvasCfg.effKpis === 1 ? 'KPI' : 'KPIs'} · ${canvasCfg.effCharts} ${canvasCfg.effCharts === 1 ? 'Chart' : 'Charts'}`;
    const swPair = document.getElementById('csbSwatchPair');
    if (swPair) {
      swPair.innerHTML = `<span class="csb-swatch" style="background:${pal.brand};"></span>`
        + (state.customBrand2 ? `<span class="csb-swatch" style="background:${state.customBrand2};"></span>` : '');
    }
    const brandHexEl = document.getElementById('csbBrandHex');
    if (brandHexEl) brandHexEl.textContent = state.customBrand2 ? `${pal.brand} + 2°` : pal.brand;
    const logoBadgeEl = document.getElementById('csbLogoBadge');
    if (logoBadgeEl) logoBadgeEl.style.display = (state.companyLogo && state.companyLogo.svg) ? 'inline-block' : 'none';
    const bgDotEl = document.getElementById('csbBgDot');
    const bgLblEl = document.getElementById('csbBgLabel');
    if (bgDotEl) {
      bgDotEl.style.background = state.bgType === 'auto'
        ? (state.mode === 'dark' ? '#0B0F17' : '#F3F6FA')
        : getCssGradientFromBg(state.bgType, state.bgColor1, state.bgColor2, state.bgAngle);
    }
    if (bgLblEl) {
      bgLblEl.textContent = state.bgType === 'solid' ? 'Solid' : (state.bgType === 'gradient' ? 'Grad' : 'Auto');
    }


    document.getElementById('hudSamples').classList.toggle('active', state.sampleVisuals);
    document.getElementById('hudZones').classList.toggle('active', state.showZones);
    document.getElementById('hudLabels').classList.toggle('active', state.showLabels);
    document.getElementById('hudCompare').classList.toggle('active', state.compareMode);
    document.getElementById('zoomFit').classList.toggle('active', state.zoom === 'fit');
    document.getElementById('zoom75').classList.toggle('active', state.zoom === '75');
    document.getElementById('zoom100').classList.toggle('active', state.zoom === '100');

    const wrap = document.getElementById('canvasArtboardWrap');
    const shell = document.getElementById('previewShell');
    const cDim = getCanvasDimensions();
    if (wrap) {
      wrap.classList.toggle('zoom-75', state.zoom === '75');
      wrap.classList.toggle('zoom-100', state.zoom === '100');
      if (state.zoom === 'fit') {
        wrap.style.maxWidth = cDim.vbH > cDim.vbW ? `${Math.round(520 * (cDim.vbW / cDim.vbH) + 180)}px` : '';
      } else {
        wrap.style.maxWidth = '';
      }
    }
    shell.classList.toggle('zoom-75', state.zoom === '75');
    shell.classList.toggle('zoom-100', state.zoom === '100');
    shell.classList.toggle('page-tall', state.pageSize === 'tall');
    shell.style.aspectRatio = `${cDim.vbW} / ${cDim.vbH}`;
    shell.classList.toggle('freeform-active', Boolean(state.freeformMode && !state.compareMode));
    const hudEg = document.getElementById('hudEditGrid');
    if (hudEg) hudEg.classList.toggle('active', Boolean(state.freeformMode));

    const ovPill = document.getElementById('overlayPill');
    const activeOverlays = [];
    if (state.sampleVisuals) activeOverlays.push('Sample Data');
    if (state.showZones) activeOverlays.push('Drop Zones');
    if (activeOverlays.length) {
      document.getElementById('overlayPillText').textContent = `${activeOverlays.join(' + ')} · Preview`;
      ovPill.classList.add('show');
    } else {
      ovPill.classList.remove('show');
    }

    const baseEl = document.getElementById('previewBase');
    const topEl = document.getElementById('previewCompareTop');
    const hotEl = document.getElementById('previewHotspots');
    const divEl = document.getElementById('compareDivider');
    const bL = document.getElementById('cmpBadgeL');
    const bR = document.getElementById('cmpBadgeR');

    if (state.compareMode) {
      baseEl.innerHTML = buildCanvasSVG(state.tplIndex, 'dark', {
        uid: `cmpD_${tpl.id}_`, forDomPreview: true, includeSamples: state.sampleVisuals, includeZones: state.showZones, captureZones: true, isCompareSide: true
      });
      topEl.innerHTML = buildCanvasSVG(state.tplIndex, 'light', {
        uid: `cmpL_${tpl.id}_`, forDomPreview: true, includeSamples: state.sampleVisuals, includeZones: state.showZones, isCompareSide: true
      });
      topEl.style.display = 'block';
      divEl.style.display = 'block';
      bL.style.display = 'inline-block';
      bR.style.display = 'inline-block';
      if (hotEl) hotEl.innerHTML = '';
    } else {
      baseEl.innerHTML = buildCanvasSVG(state.tplIndex, state.mode, {
        uid: `stage_${tpl.id}_${state.mode}_`, forDomPreview: true, includeSamples: state.sampleVisuals, includeZones: state.showZones, captureZones: true
      });
      topEl.style.display = 'none';
      divEl.style.display = 'none';
      bL.style.display = 'none';
      bR.style.display = 'none';
      if (hotEl) renderCanvasHotspots(tpl, window.__lastCanvasZones || []);
    }
    if (typeof renderProCanvasUI === 'function') {
      renderProCanvasUI();
    }
  } else if (state.view === 'cards') {
    renderCardsLab(pal);
  } else if (state.view === 'icons') {
    renderIconsStudio(pal);
  } else if (state.view === 'dax') {
    renderDaxWorkbench(pal);
  } else if (state.view === 'sql') {
    renderSqlHandbook(pal);
  } else if (state.view === 'pq') {
    renderPowerQueryWorkbench(pal);
  } else if (state.view === 'guide') {
    renderGuideWorkbench(pal);
  }
  if (typeof updateRailOverallProgress === 'function') {
    updateRailOverallProgress();
  }
  if (typeof syncAriaTabsAndNav === 'function') {
    syncAriaTabsAndNav();
  }
  if (typeof saveWorkspaceToStorage === 'function' && !opts.skipPersist) {
    saveWorkspaceToStorage();
  }
}

