/* ============================================================================
   8C. LEAN BI WORKFLOW GUIDE & DOMAIN KPIS CHEAT SHEET ENGINE
   ============================================================================ */
const GUIDE_STORAGE_KEY = 'pbi_guide_checks_v1';

const GUIDE_PHASES = [
  {
    id: 'p1', num: '01', short: 'Business & KPIs', time: '30m',
    goal: 'Lock the 1 main business question, 3–5 KPI formulas, grain & targets before writing code.',
    avoid: 'Skipping KPI grain or tracking 15 vanity metrics instead of 3–5 decision KPIs.',
    jumpLabel: 'View Domain KPIs →', jumpAction: "setGuideSub('kpis')",
    checks: [
      { id: 'g1_1', text: 'Write ONE sharp business question stakeholders need answered.' },
      { id: 'g1_2', text: 'Define 3–5 core KPIs with exact formula, grain, and target.' },
      { id: 'g1_3', text: 'Confirm who reads the dashboard and what action they take.' }
    ]
  },
  {
    id: 'p2', num: '02', short: 'Land Raw Data (Bronze)', time: '30m',
    goal: 'Load untouched source tables into Bronze, verify row counts, types, and primary keys.',
    avoid: 'Editing raw CSV/Excel files manually or overwriting untouched source snapshots.',
    jumpLabel: 'Open SQL Bronze →', jumpAction: "setView('sql'); setSqlLayer('bronze');",
    checks: [
      { id: 'g2_1', text: 'Save untouched raw files/tables in Bronze with ingestion date.' },
      { id: 'g2_2', text: 'Log row count & column count per source table.' },
      { id: 'g2_3', text: 'Confirm 1-row grain and join keys for each table.' }
    ]
  },
  {
    id: 'p3', num: '03', short: 'Data Quality Checks (Silver)', time: '1–2h',
    goal: 'Profile NULLs, duplicate PKs, bad dates, outliers & orphan FKs first — then clean.',
    avoid: 'Dropping meaningful NULLs blindly or cleaning before logging what is broken.',
    jumpLabel: 'Open Silver DQ →', jumpAction: "setView('sql'); setSqlLayer('silver');",
    checks: [
      { id: 'g3_1', text: 'Check PK uniqueness, NULL % & full-row duplicates.' },
      { id: 'g3_2', text: 'Check min/max numbers, negatives, spaces & date ranges.' },
      { id: 'g3_3', text: 'Check orphan FKs and log findings in Silver Run Log.' }
    ]
  },
  {
    id: 'p4', num: '04', short: 'Shape in Power Query (M)', time: '1–2h',
    goal: 'Set source parameters + folders: 00_Support → 01_Bronze → 02_Silver → 03_Gold (Facts/Dims).',
    avoid: 'Breaking Query Folding early or putting final business metrics in M instead of DAX.',
    jumpLabel: 'Open Power Query →', jumpAction: "setView('pq')",
    checks: [
      { id: 'g4_1', text: 'Create source parameter in 00_Support & load raw into 01_Bronze.' },
      { id: 'g4_2', text: 'Reference to 02_Silver and run all 6 cleaning stages.' },
      { id: 'g4_3', text: 'Split Gold outputs into 03_Gold / Facts & 03_Gold / Dims.' }
    ]
  },
  {
    id: 'p5', num: '05', short: 'Star Schema & DAX', time: '1–2h',
    goal: 'Build 1:* single-direction Dim → Fact links, add dim_Date, hide FKs & write DAX measures.',
    avoid: 'Using bi-directional filters everywhere, flat tables, or raw / instead of DIVIDE().',
    jumpLabel: 'Open DAX & Model →', jumpAction: "setView('dax')",
    checks: [
      { id: 'g5_1', text: 'Connect Dim → Fact (1:* single-direction) & mark dim_Date.' },
      { id: 'g5_2', text: 'Hide foreign keys & technical IDs on Fact tables.' },
      { id: 'g5_3', text: 'Run INFO.VIEW.* extractor & write measures in _Measures table.' }
    ]
  },
  {
    id: 'p6', num: '06', short: 'Exploratory Analysis', time: '1–2h',
    goal: 'Slice KPIs over time and key segments to isolate the real drivers behind the numbers.',
    avoid: 'Trusting averages without checking median/outliers or chasing off-topic charts.',
    jumpLabel: 'Open DAX Patterns →', jumpAction: "setView('dax'); setDaxSub('library');",
    checks: [
      { id: 'g6_1', text: 'Plot core KPI trends over time (MoM / YoY / Rolling 12M).' },
      { id: 'g6_2', text: 'Break down KPIs by top dimensions (segment, site, channel).' },
      { id: 'g6_3', text: 'Write 3 sharp evidence-backed insights ("Because X, Y moved Z").' }
    ]
  },
  {
    id: 'p7', num: '07', short: 'Validate Numbers', time: '30m',
    goal: 'Reconcile Power BI totals against raw SQL source before anyone sees the dashboard.',
    avoid: 'Skipping reconciliation because visuals look clean — catch join fan-out now.',
    jumpLabel: 'Open Visual ERD →', jumpAction: "setView('dax'); setDaxSub('erd');",
    checks: [
      { id: 'g7_1', text: 'Match headline Power BI totals to raw SQL totals exactly.' },
      { id: 'g7_2', text: 'Spot-check 5 sample IDs end-to-end (Source → Silver → BI).' },
      { id: 'g7_3', text: 'Clear hidden test filters and verify every slicer & date range.' }
    ]
  },
  {
    id: 'p8', num: '08', short: 'Build & Ship Dashboard', time: '2–3h',
    goal: 'Pick 1 clean 16:9 layout, apply client brand/logo, group slicers & ship Light/Dark ready.',
    avoid: 'Cramming 10+ visuals per page, rainbow palettes, or generic chart titles.',
    jumpLabel: 'Open BI Design →', jumpAction: "setView('canvas')",
    checks: [
      { id: 'g8_1', text: 'Pick 1 layout, apply client brand/logo & keep 1 slicer zone.' },
      { id: 'g8_2', text: 'Use takeaway titles, clean number formats & high contrast.' },
      { id: 'g8_3', text: 'Test Desktop focus, export .json theme & verify zero errors.' }
    ]
  }
];

function saveGuideToStorage() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(GUIDE_STORAGE_KEY, JSON.stringify({ checks: state.guideChecks || {} }));
  } catch (e) {}
}

function loadGuideFromStorage() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(GUIDE_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && saved.checks && typeof saved.checks === 'object') {
      state.guideChecks = saved.checks;
    }
  } catch (e) {}
}

function getGuideStats() {
  let doneChecks = 0;
  let totalChecks = 0;
  let donePhases = 0;
  for (const ph of GUIDE_PHASES) {
    let pDone = 0;
    for (const c of ph.checks) {
      totalChecks++;
      if (state.guideChecks && state.guideChecks[c.id]) { doneChecks++; pDone++; }
    }
    if (pDone === ph.checks.length) donePhases++;
  }
  const pct = totalChecks ? Math.round((doneChecks / totalChecks) * 100) : 0;
  return { doneChecks, totalChecks, donePhases, totalPhases: GUIDE_PHASES.length, pct };
}

function setGuideSub(sub) {
  if (sub !== 'checklist' && sub !== 'kpis') return;
  state.guideSub = sub;
  render({ skipSlotEditor: true });
}

function toggleGuideCheck(checkId, checked) {
  if (!state.guideChecks || typeof state.guideChecks !== 'object') state.guideChecks = {};
  state.guideChecks[checkId] = Boolean(checked);
  saveGuideToStorage();
  render({ skipSlotEditor: true });
}

function toggleGuidePhaseAll(phaseId) {
  const ph = GUIDE_PHASES.find(p => p.id === phaseId);
  if (!ph) return;
  if (!state.guideChecks || typeof state.guideChecks !== 'object') state.guideChecks = {};
  const allDone = ph.checks.every(c => state.guideChecks[c.id]);
  for (const c of ph.checks) state.guideChecks[c.id] = !allDone;
  saveGuideToStorage();
  render({ skipSlotEditor: true });
}

function resetGuideChecks() {
  state.guideChecks = {};
  saveGuideToStorage();
  render({ skipSlotEditor: true });
  showToast('Workflow checklist reset');
}

function buildGuideChecklistMd() {
  const dom = getActiveBusinessDomain();
  const stats = getGuideStats();
  const lines = [
    `# BI Analyst Workflow Checklist — ${dom.short}`,
    `Progress: ${stats.doneChecks}/${stats.totalChecks} checks (${stats.pct}%) · ${stats.donePhases}/${stats.totalPhases} phases complete`,
    ''
  ];
  for (const ph of GUIDE_PHASES) {
    lines.push(`## ${ph.num}. ${ph.short} (${ph.time})`);
    lines.push(`> ${ph.goal}`);
    for (const c of ph.checks) {
      lines.push(`- [${state.guideChecks && state.guideChecks[c.id] ? 'x' : ' '}] ${c.text}`);
    }
    lines.push(`- *Avoid:* ${ph.avoid}`);
    lines.push('');
  }
  return lines.join('\n');
}

function copyGuideChecklistMd() {
  copyText(buildGuideChecklistMd(), 'Copied BI Workflow Checklist (.md)');
}

function downloadGuideChecklistMd() {
  downloadBlob('bi-workflow-checklist.md', new Blob([buildGuideChecklistMd()], { type: 'text/markdown;charset=utf-8' }));
  showToast('Downloaded bi-workflow-checklist.md');
}

function buildDomainKpisMd() {
  const dom = getActiveBusinessDomain();
  const strip = (s) => String(s || '').replace(/<[^>]+>/g, '');
  return [
    `# ${dom.name} — Domain KPIs & Grain Cheat Sheet`,
    `> ${dom.tagline}`,
    '',
    `- **Fact Grain:** \`${dom.modelSummary.fact}\``,
    `- **Dimensions (1:*):** ${dom.modelSummary.dims.map(d => '\`' + d + '\`').join(', ')}`,
    '',
    '## Core KPIs',
    ...dom.kpis.map(k => `### ${k.name} (${k.pillar} · Target: ${k.target})\n- **Formula:** \`${k.formula}\`\n- **Watch Out:** ${k.trap}\n\`\`\`dax\n${k.dax}\n\`\`\`\n`),
    '## Domain Notes',
    ...dom.overview.moneyModel.map(s => `- ${strip(s)}`)
  ].join('\n');
}

function downloadDomainKpisMd() {
  const dom = getActiveBusinessDomain();
  const fname = `${dom.id}-kpis-cheat-sheet.md`;
  downloadBlob(fname, new Blob([buildDomainKpisMd()], { type: 'text/markdown;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}

function renderGuideWorkbench() {
  const host = document.getElementById('guideWorkspaceContent');
  if (!host) return;
  const sub = state.guideSub === 'kpis' ? 'kpis' : 'checklist';
  const chkBtn = document.getElementById('guideSubChecklistBtn');
  const kpiBtn = document.getElementById('guideSubKpisBtn');
  if (chkBtn) chkBtn.classList.toggle('active', sub === 'checklist');
  if (kpiBtn) kpiBtn.classList.toggle('active', sub === 'kpis');

  const dom = getActiveBusinessDomain();
  if (sub === 'checklist') {
    const stats = getGuideStats();
    const filter = state.guideFilter || 'all';
    const phases = GUIDE_PHASES.filter(ph => {
      const pDone = ph.checks.filter(c => state.guideChecks && state.guideChecks[c.id]).length;
      const isDone = pDone === ph.checks.length;
      if (filter === 'todo') return !isDone;
      if (filter === 'done') return isDone;
      return true;
    });
    const remainingCount = GUIDE_PHASES.length - stats.donePhases;

    host.innerHTML = `
      <div class="guide-top-bar">
        <div class="guide-top-left">
          <div class="guide-top-title">BI Project Guide — ${escXml(dom.short)}</div>
          <div class="guide-top-sub">8 lean steps from business question to shipped Power BI dashboard.</div>
        </div>
        <div class="guide-progress-wrap">
          <span class="guide-progress-stat">${stats.doneChecks}/${stats.totalChecks} checks · ${stats.donePhases}/8 phases</span>
          <div class="guide-progress-track" aria-hidden="true">
            <div class="guide-progress-fill ${stats.pct === 100 ? 'complete' : ''}" style="width:${stats.pct}%;"></div>
          </div>
          <button type="button" class="task-mini-btn" onclick="resetGuideChecks()">Reset</button>
        </div>
      </div>

      <div class="guide-filter-row" role="group" aria-label="Filter checklist phases">
        <div class="guide-filter-pills">
          <button type="button" class="cat-pill ${filter === 'all' ? 'active' : ''}" onclick="setGuideFilter('all')">All Phases (${GUIDE_PHASES.length})</button>
          <button type="button" class="cat-pill ${filter === 'todo' ? 'active' : ''}" onclick="setGuideFilter('todo')">Remaining (${remainingCount})</button>
          <button type="button" class="cat-pill ${filter === 'done' ? 'active' : ''}" onclick="setGuideFilter('done')">Completed (${stats.donePhases})</button>
        </div>
        <span class="sec-meta guide-cmd-tip">Tip: press <span class="kbd">Ctrl K</span> to jump to any tool</span>
      </div>

      <div class="guide-grid">
        ${phases.length ? phases.map(ph => {
          const pDone = ph.checks.filter(c => state.guideChecks && state.guideChecks[c.id]).length;
          const isDone = pDone === ph.checks.length;
          return `
            <article class="guide-card ${isDone ? 'is-done' : ''}">
              <div class="guide-card-head">
                <div class="guide-card-title-wrap">
                  <span class="guide-step-badge">${isDone ? '✓' : ph.num}</span>
                  <div>
                    <div class="guide-card-title">${escXml(ph.short)}</div>
                    <div class="guide-card-goal">${escXml(ph.goal)}</div>
                  </div>
                </div>
                <span class="guide-time-pill">${escXml(ph.time)} · ${pDone}/${ph.checks.length}</span>
              </div>

              <div class="guide-checks">
                ${ph.checks.map(c => {
                  const chk = Boolean(state.guideChecks && state.guideChecks[c.id]);
                  return `<label class="guide-check-row ${chk ? 'checked' : ''}">
                    <input type="checkbox" ${chk ? 'checked' : ''} onchange="toggleGuideCheck('${c.id}', this.checked)" />
                    <span>${escXml(c.text)}</span>
                  </label>`;
                }).join('')}
              </div>

              <div class="guide-avoid"><strong>Avoid:</strong> ${escXml(ph.avoid)}</div>

              <div class="guide-card-foot">
                <button type="button" class="task-mini-btn" onclick="toggleGuidePhaseAll('${ph.id}')">${isDone ? 'Uncheck Phase' : 'Mark Phase Done'}</button>
                <button type="button" class="btn btn-sm btn-accent-soft" onclick="${ph.jumpAction}">${escXml(ph.jumpLabel)}</button>
              </div>
            </article>`;
        }).join('') : `
          <div class="v1-empty-state">
            <div class="v1-empty-title">${filter === 'todo' ? 'All 8 workflow phases completed' : 'No completed phases yet'}</div>
            <div class="v1-empty-sub">${filter === 'todo' ? 'Your checklist is at 100% — open BI Design or run a final SQL/DAX validation.' : 'Check off steps inside any phase card to track progress here.'}</div>
            <button type="button" class="btn btn-sm" onclick="setGuideFilter('all')">Show All Phases</button>
          </div>`}
      </div>
    `;
    return;
  }

  // Sub-tab 2: Domain KPIs & Grain Cheat Sheet
  host.innerHTML = `
    <div class="guide-blueprint">
      <div class="guide-blueprint-head">
        <div>
          <span class="dom-badge">${escXml(dom.badge)}</span>
          <div class="guide-blueprint-title">${escXml(dom.name)}</div>
          <div class="guide-blueprint-sub">${escXml(dom.tagline)}</div>
        </div>
        <div class="guide-blueprint-actions">
          <button type="button" class="btn btn-sm" onclick="setView('sql')">SQL Checks &rarr;</button>
          <button type="button" class="btn btn-sm" onclick="setView('dax'); setDaxSub('library');">DAX Domain Pack &rarr;</button>
          <button type="button" class="btn btn-sm btn-primary" onclick="setView('canvas')">Open Canvas &rarr;</button>
        </div>
      </div>

      <div class="guide-grain-bar">
        <span><strong>Fact Grain:</strong> <code>${escXml(dom.modelSummary.fact)}</code></span>
        <span><strong>1:* Dims:</strong> ${dom.modelSummary.dims.map(d => `<code>${escXml(d)}</code>`).join(' · ')}</span>
      </div>

      <div class="dom-flow-strip">
        ${dom.overview.flow.map(st => `
          <div class="dom-flow-step">
            <span class="dom-flow-num">STEP ${escXml(st.n)}</span>
            <span class="dom-flow-name">${escXml(st.name)}</span>
            <span class="dom-flow-note">${escXml(st.note)}</span>
          </div>`).join('')}
      </div>
    </div>

    <div class="guide-kpi-wrap">
      <div class="sec-head" style="margin-bottom:10px;">
        <span class="sec-label">${escXml(dom.short)} — Core KPIs &amp; Formulas (${dom.kpis.length})</span>
        <button type="button" class="btn btn-sm" onclick="copyAllDomainDax()">Copy All DAX (DEFINE)</button>
      </div>
      <div class="dom-kpi-grid">
        ${dom.kpis.map((k, idx) => `
          <article class="dom-kpi-card">
            <div class="dom-kpi-top">
              <span class="dom-kpi-pillar">${escXml(k.pillar)}</span>
              <span class="dom-kpi-target">Target: ${escXml(k.target)}</span>
            </div>
            <div class="dom-kpi-name">${escXml(k.name)}</div>
            <div class="dom-kpi-desc">${escXml(k.desc)}</div>
            <div class="dom-kpi-formula">${escXml(k.formula)}</div>
            <div class="dom-kpi-trap"><strong>Watch Out:</strong> ${escXml(k.trap)}</div>
            <div class="dom-kpi-foot">
              <span class="sec-meta">Paste-ready DAX measure</span>
              <button type="button" class="btn btn-sm" onclick="copyDomainKpiDax(${idx})">Copy DAX</button>
            </div>
          </article>`).join('')}
      </div>
    </div>

    <details class="guide-details-card">
      <summary>
        <span>Domain Notes — Business Model, Nuances, Stakeholders &amp; Systems</span>
        <span class="sec-meta">Click to expand</span>
      </summary>
      <div class="guide-details-body">
        <div class="dom-panel">
          <div class="dom-panel-head"><span class="dom-panel-title">How It Makes Money</span></div>
          <ul class="dom-list">${dom.overview.moneyModel.map(li => `<li>${li}</li>`).join('')}</ul>
        </div>
        <div class="dom-panel">
          <div class="dom-panel-head"><span class="dom-panel-title">${escXml(dom.overview.regionalTitle)}</span></div>
          <ul class="dom-list">${dom.overview.regionalPoints.map(li => `<li>${li}</li>`).join('')}</ul>
        </div>
        <div class="dom-panel">
          <div class="dom-panel-head"><span class="dom-panel-title">Stakeholders &amp; Cadence</span></div>
          <ul class="dom-list">
            ${dom.overview.stakeholders.map(li => `<li>${li}</li>`).join('')}
            ${dom.dailyRole.cadence.map(c => `<li><strong>${escXml(c.freq)}:</strong> ${escXml(c.task)}</li>`).join('')}
          </ul>
        </div>
        <div class="dom-panel">
          <div class="dom-panel-head"><span class="dom-panel-title">Typical Source Systems</span></div>
          <ul class="dom-list">${dom.dailyRole.systems.map(s => `<li>${escXml(s)}</li>`).join('')}</ul>
        </div>
      </div>
    </details>
  `;
}

