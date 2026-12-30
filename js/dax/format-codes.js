/* ============================================================================
   8B-2. POWER BI NUMERIC, KPI, DATE & TIME FORMAT CODES LIBRARY
   ============================================================================ */
function parseFmtSampleDate(str) {
  const s = String(str || '').trim();
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? new Date(2026, 7, 19, 14, 35, 8) : d;
}

function fmtNumFixed(n, dec) {
  return Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

function getPowerBiFormatLibrary(cur, sampleNum, sampleDateObj) {
  const n = Number(String(sampleNum || '').replace(/,/g, ''));
  const v = isNaN(n) ? 1482450.75 : n;
  const pctVal = Math.abs(v) <= 2 ? v : (v > 0 ? 0.142 : -0.142);
  const ppVal = Math.abs(v) <= 100 ? (Math.abs(v) <= 2 ? v * 100 : v) : 2.4;
  const d = sampleDateObj || new Date(2026, 7, 19, 14, 35, 8);
  const pad2 = (x) => String(x).padStart(2, '0');
  const yr = d.getFullYear(), mo = d.getMonth(), dy = d.getDate();
  const hr24 = d.getHours(), mn = d.getMinutes(), sc = d.getSeconds();
  const hr12 = hr24 % 12 === 0 ? 12 : hr24 % 12;
  const ampm = hr24 >= 12 ? 'PM' : 'AM';
  const mShort = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][mo];
  const mFull  = ['January','February','March','April','May','June','July','August','September','October','November','December'][mo];
  const dShort = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
  const dFull  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()];
  const qtr = Math.floor(mo / 3) + 1;
  const sign = v < 0 ? '-' : '';
  const cEsc = cur.includes(' ') ? `"${cur}"` : cur;
  const dynKmb = Math.abs(v) >= 1e9 ? `${sign}${cur}${fmtNumFixed(v / 1e9, 2)}B`
    : Math.abs(v) >= 1e6 ? `${sign}${cur}${fmtNumFixed(v / 1e6, 2)}M`
    : Math.abs(v) >= 1e3 ? `${sign}${cur}${fmtNumFixed(v / 1e3, 1)}K`
    : `${sign}${cur}${fmtNumFixed(v, 0)}`;

  return [
    // CURRENCY & SCALING
    {
      cat: 'Currency & Scaling', title: 'Currency (Whole)',
      code: `${cEsc}#,0`,
      preview: `${sign}${cur}${fmtNumFixed(v, 0)}`,
      note: 'Executive KPI cards & high-level revenue totals.'
    },
    {
      cat: 'Currency & Scaling', title: 'Currency (2 Decimals)',
      code: `${cEsc}#,0.00`,
      preview: `${sign}${cur}${fmtNumFixed(v, 2)}`,
      note: 'Unit prices, invoices, ARPU, and finance tables.'
    },
    {
      cat: 'Currency & Scaling', title: 'Currency — Thousands (K)',
      code: `${cEsc}#,0.0,"K"`,
      preview: `${sign}${cur}${fmtNumFixed(v / 1e3, 1)}K`,
      note: 'One trailing comma divides by 1,000 cleanly.'
    },
    {
      cat: 'Currency & Scaling', title: 'Currency — Millions (M)',
      code: `${cEsc}#,0.00,,"M"`,
      preview: `${sign}${cur}${fmtNumFixed(v / 1e6, 2)}M`,
      note: 'Two trailing commas divide by 1,000,000.'
    },
    {
      cat: 'Currency & Scaling', title: 'Currency — Billions (B)',
      code: `${cEsc}#,0.00,,,"B"`,
      preview: `${sign}${cur}${fmtNumFixed(v / 1e9, 2)}B`,
      note: 'Three trailing commas divide by 1,000,000,000.'
    },
    {
      cat: 'Currency & Scaling', title: 'Accounting (Parens + Dash Zero)',
      code: `${cEsc}#,0;(${cEsc}#,0);"-"`,
      preview: v === 0 ? '-' : (v < 0 ? `(${cur}${fmtNumFixed(v, 0)})` : `${cur}${fmtNumFixed(v, 0)}`),
      note: 'CFO P&L standard — negatives in () and zero as "-".'
    },

    // NUMBERS & WHOLE
    {
      cat: 'Numbers & Whole', title: 'Whole Number (Comma)',
      code: '#,0',
      preview: `${sign}${fmtNumFixed(v, 0)}`,
      note: 'Counts, orders, headcount, and IDs with grouping.'
    },
    {
      cat: 'Numbers & Whole', title: 'Decimal (1 Place)',
      code: '#,0.0',
      preview: `${sign}${fmtNumFixed(v, 1)}`,
      note: 'Averages, ratings, scores, and tenure metrics.'
    },
    {
      cat: 'Numbers & Whole', title: 'Decimal (2 Places)',
      code: '#,0.00',
      preview: `${sign}${fmtNumFixed(v, 2)}`,
      note: 'Precise ratios, rates, and benchmark indices.'
    },
    {
      cat: 'Numbers & Whole', title: 'Compact Thousands (K)',
      code: '#,0.0,"K"',
      preview: `${sign}${fmtNumFixed(v / 1e3, 1)}K`,
      note: 'Clean chart data labels for non-currency counts.'
    },
    {
      cat: 'Numbers & Whole', title: 'Compact Millions (M)',
      code: '#,0.00,,"M"',
      preview: `${sign}${fmtNumFixed(v / 1e6, 2)}M`,
      note: 'Large event, click, or transaction volumes.'
    },
    {
      cat: 'Numbers & Whole', title: 'Hide Zero (Blank / Dash)',
      code: '#,0;-#,0;"—"',
      preview: v === 0 ? '—' : `${sign}${fmtNumFixed(v, 0)}`,
      note: 'Keeps matrix tables clean by replacing 0 with "—".'
    },

    // PERCENT & VARIANCE
    {
      cat: 'Percent & Variance', title: 'Percentage (Whole)',
      code: '0%',
      preview: `${pctVal < 0 ? '-' : ''}${fmtNumFixed(pctVal * 100, 0)}%`,
      note: 'Progress bars, attainment rings, and mix charts.'
    },
    {
      cat: 'Percent & Variance', title: 'Percentage (1 Decimal)',
      code: '0.0%',
      preview: `${pctVal < 0 ? '-' : ''}${fmtNumFixed(pctVal * 100, 1)}%`,
      note: 'Default for Gross Margin %, Retention, and Churn.'
    },
    {
      cat: 'Percent & Variance', title: 'Signed YoY % (+ / -)',
      code: '+0.0%;-0.0%;0.0%',
      preview: pctVal === 0 ? '0.0%' : `${pctVal > 0 ? '+' : '-'}${fmtNumFixed(pctVal * 100, 1)}%`,
      note: 'Always shows explicit "+" on positive growth.'
    },
    {
      cat: 'Percent & Variance', title: 'Percentage Points (pp)',
      code: '+0.0"pp";-0.0"pp";0.0"pp"',
      preview: v === 0 ? '0.0pp' : `${ppVal >= 0 ? '+' : '-'}${fmtNumFixed(ppVal, 1)}pp`,
      note: 'Best practice for margin or rate deltas (e.g. +2.4pp).'
    },

    // ARROWS & KPIS
    {
      cat: 'Arrows & KPIs', title: 'KPI Trend % (▲ / ▼ Arrows)',
      code: '▲ +0.0%;▼ -0.0%;0.0%',
      preview: pctVal === 0 ? '0.0%' : (pctVal > 0 ? `▲ +${fmtNumFixed(pctVal * 100, 1)}%` : `▼ -${fmtNumFixed(pctVal * 100, 1)}%`),
      note: 'Most popular Power BI KPI card delta format string.'
    },
    {
      cat: 'Arrows & KPIs', title: 'KPI Trend Currency (▲ / ▼)',
      code: `▲ +${cEsc}#,0;▼ -${cEsc}#,0;${cEsc}0`,
      preview: v === 0 ? `${cur}0` : (v > 0 ? `▲ +${cur}${fmtNumFixed(v, 0)}` : `▼ -${cur}${fmtNumFixed(v, 0)}`),
      note: 'Shows directional currency variance vs Budget or PY.'
    },
    {
      cat: 'Arrows & KPIs', title: 'Signed Integer Variance',
      code: '+#,0;-#,0;0',
      preview: v === 0 ? '0' : `${v > 0 ? '+' : '-'}${fmtNumFixed(v, 0)}`,
      note: 'Headcount, customer net adds, or ticket deltas.'
    },
    {
      cat: 'Arrows & KPIs', title: 'Dynamic Auto K / M / B (Dynamic Format)',
      code: `VAR v = ABS ( SELECTEDMEASURE () ) RETURN SWITCH ( TRUE (), v >= 1E9, "${cEsc}#,0.00,,,\\"B\\"", v >= 1E6, "${cEsc}#,0.00,,\\"M\\"", v >= 1E3, "${cEsc}#,0.0,\\"K\\"", "${cEsc}#,0" )`,
      preview: dynKmb,
      isDynamicDax: true,
      note: 'Paste into Format -> Dynamic in Power BI Measure Tools.'
    },

    // DATE FORMATS
    {
      cat: 'Date Formats', title: 'ISO Standard Date',
      code: 'yyyy-MM-dd',
      preview: `${yr}-${pad2(mo + 1)}-${pad2(dy)}`,
      note: 'Unambiguous international & database standard.'
    },
    {
      cat: 'Date Formats', title: 'Short Month + Year (Axis)',
      code: 'mmm yyyy',
      preview: `${mShort} ${yr}`,
      note: 'Cleanest X-axis label for monthly trend charts.'
    },
    {
      cat: 'Date Formats', title: 'Year-Month (Sortable)',
      code: 'yyyy-MM',
      preview: `${yr}-${pad2(mo + 1)}`,
      note: 'Sorts chronologically even as text (e.g. 2026-08).'
    },
    {
      cat: 'Date Formats', title: 'Executive Readable Date',
      code: 'dd mmm yyyy',
      preview: `${pad2(dy)} ${mShort} ${yr}`,
      note: 'Zero US vs UK ambiguity in executive tables.'
    },
    {
      cat: 'Date Formats', title: 'US Slash Date',
      code: 'MM/dd/yyyy',
      preview: `${pad2(mo + 1)}/${pad2(dy)}/${yr}`,
      note: 'Standard US business reporting date format.'
    },
    {
      cat: 'Date Formats', title: 'Full Weekday + Date',
      code: 'dddd, mmm dd, yyyy',
      preview: `${dFull}, ${mShort} ${pad2(dy)}, ${yr}`,
      note: 'Great for "Last Refreshed" banners & report titles.'
    },
    {
      cat: 'Date Formats', title: 'Quarter & Year (DAX)',
      code: `"Q" & QUARTER ( [Date] ) & " " & YEAR ( [Date] )`,
      preview: `Q${qtr} ${yr}`,
      isDynamicDax: true,
      note: 'Power BI custom format has no Q token — use DAX.'
    },

    // TIME & DATETIME
    {
      cat: 'Time & DateTime', title: '24-Hour Time (HH:mm)',
      code: 'HH:mm',
      preview: `${pad2(hr24)}:${pad2(mn)}`,
      note: 'Operations, SLAs, logistics, and shift logs.'
    },
    {
      cat: 'Time & DateTime', title: '24-Hour with Seconds',
      code: 'HH:mm:ss',
      preview: `${pad2(hr24)}:${pad2(mn)}:${pad2(sc)}`,
      note: 'Call centers, ETL refresh timings, and telemetry.'
    },
    {
      cat: 'Time & DateTime', title: '12-Hour AM / PM',
      code: 'hh:mm AM/PM',
      preview: `${pad2(hr12)}:${pad2(mn)} ${ampm}`,
      note: 'Executive-friendly refresh timestamps & schedules.'
    },
    {
      cat: 'Time & DateTime', title: 'ISO Timestamp (Date + 24h)',
      code: 'yyyy-MM-dd HH:mm',
      preview: `${yr}-${pad2(mo + 1)}-${pad2(dy)} ${pad2(hr24)}:${pad2(mn)}`,
      note: 'Audit logs, order timestamps, and data refresh headers.'
    },
    {
      cat: 'Time & DateTime', title: 'Readable Date + 12h Time',
      code: 'dd mmm yyyy · hh:mm AM/PM',
      preview: `${pad2(dy)} ${mShort} ${yr} · ${pad2(hr12)}:${pad2(mn)} ${ampm}`,
      note: 'Clean report footer "Data as of ..." timestamp.'
    },
    {
      cat: 'Time & DateTime', title: 'Duration in Days / Hours',
      code: '#,0.0" hrs"',
      preview: `${sign}${fmtNumFixed(Math.abs(v) > 1000 ? 14.5 : v, 1)} hrs`,
      note: 'Swap " hrs" for "d", " min", or "s" for SLA durations.'
    }
  ];
}

function renderDaxFormatsPane() {
  const numIn = document.getElementById('fmtSampleNumIn');
  const dateIn = document.getElementById('fmtSampleDateIn');
  const curSel = document.getElementById('fmtCurrencySel');
  const srchIn = document.getElementById('fmtSearchIn');
  if (numIn && document.activeElement !== numIn) numIn.value = state.fmtSampleNum;
  if (dateIn && document.activeElement !== dateIn) dateIn.value = state.fmtSampleDate;
  if (curSel) curSel.value = state.fmtCurrency;
  if (srchIn && document.activeElement !== srchIn) srchIn.value = state.fmtSearch;

  const cats = ['All', 'Currency & Scaling', 'Numbers & Whole', 'Percent & Variance', 'Arrows & KPIs', 'Date Formats', 'Time & DateTime'];
  const pillsEl = document.getElementById('fmtCatPills');
  if (pillsEl) {
    pillsEl.innerHTML = cats.map(c =>
      `<button type="button" class="cat-pill ${state.fmtCat === c ? 'active' : ''}" onclick="setFmtCat('${c}')">${escXml(c)}</button>`
    ).join('');
  }

  const allItems = getPowerBiFormatLibrary(state.fmtCurrency, state.fmtSampleNum, parseFmtSampleDate(state.fmtSampleDate));
  const q = (state.fmtSearch || '').trim().toLowerCase();
  const visible = allItems.filter(it =>
    (state.fmtCat === 'All' || it.cat === state.fmtCat) &&
    (!q || it.title.toLowerCase().includes(q) || it.code.toLowerCase().includes(q) || it.note.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q))
  );
  window.__visibleFmtItems = visible;

  const gridEl = document.getElementById('fmtCodesGrid');
  if (!gridEl) return;
  gridEl.innerHTML = visible.length ? visible.map((it, idx) => `
    <article class="fmt-card">
      <div class="fmt-card-top">
        <span class="fmt-card-title">${escXml(it.title)}</span>
        <span class="slot-tag">${escXml(it.cat.split(' ')[0])}</span>
      </div>
      <div class="fmt-card-body">
        <div class="fmt-preview-box">
          <span class="fmt-preview-val">${escXml(it.preview)}</span>
          <span class="fmt-preview-lbl">Preview</span>
        </div>
        <div class="fmt-code-row" title="${escXml(it.code)}">
          <span class="fmt-code-txt">${escXml(it.code)}</span>
        </div>
        <div class="fmt-card-note">${escXml(it.note)}</div>
      </div>
      <div class="fmt-card-actions">
        <button type="button" class="btn btn-sm btn-accent-soft" onclick="copyFmtCode(${idx}, false)">${it.isDynamicDax ? 'Copy DAX' : 'Copy Format'}</button>
        <button type="button" class="btn btn-sm" onclick="copyFmtCode(${idx}, true)">${it.isDynamicDax ? 'Copy Raw' : 'DAX FORMAT()'}</button>
      </div>
    </article>
  `).join('') : `<div class="paste-card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);font-size:12px;">No format codes match "${escXml(state.fmtSearch)}".</div>`;
}

function setFmtCat(cat) { state.fmtCat = cat; renderDaxFormatsPane(); }
function setFmtSearch(q) { state.fmtSearch = q; renderDaxFormatsPane(); }
function updateFmtSample(which, val) {
  if (which === 'num') state.fmtSampleNum = val;
  else if (which === 'date') state.fmtSampleDate = val;
  else if (which === 'currency') state.fmtCurrency = val;
  renderDaxFormatsPane();
}
function applyFmtPreset(numStr) {
  state.fmtSampleNum = numStr;
  renderDaxFormatsPane();
}
function copyFmtCode(idx, asDax) {
  const it = (window.__visibleFmtItems || [])[idx];
  if (!it) return;
  if (it.isDynamicDax) {
    copyText(it.code, `Copied ${it.title}`);
    return;
  }
  if (asDax) {
    const escaped = it.code.replace(/"/g, '""');
    copyText(`FORMAT ( [Measure], "${escaped}" )`, `Copied DAX FORMAT() for ${it.title}`);
  } else {
    copyText(it.code, `Copied format string: ${it.code}`);
  }
}

// DAX Workbench actions
function setDaxSub(sub) { state.daxSub = sub; render({ skipSlotEditor: true }); }
function setAiGoal(goal) { state.aiGoal = goal; render({ skipSlotEditor: true }); }
function setDaxLibCat(cat) { state.daxLibCat = cat; render({ skipSlotEditor: true }); }
function toggleAiGuardrail(k, val) { state.aiGuardrails[k] = val; render({ skipSlotEditor: true }); }

function clearPasteBox(which) {
  const key = which === 'cols' ? 'daxPasteCols' : which === 'rels' ? 'daxPasteRels' : 'daxPasteMeas';
  state[key] = '';
  state.daxIsSample = false;
  if (which === 'cols') state.daxMap = { factTable: '', amountCol: '', costCol: '', keyCol: '', dateRef: '', dimRef: '' };
  if (!state.aiTaskCustom) state.aiTask = '';
  render({ skipSlotEditor: true });
  showToast(`Cleared Tab ${which === 'cols' ? '1 (Columns)' : which === 'rels' ? '2 (Relationships)' : '3 (Measures)'}`);
}

function inspectTableFromExtract(tblName) {
  state.erdSelectedTable = tblName;
  state.erdColFilter = '';
  state.daxSub = 'erd';
  render({ skipSlotEditor: true });
}

function selectErdTable(tblName) {
  state.erdSelectedTable = tblName;
  state.erdColFilter = '';
  render({ skipSlotEditor: true });
}

function setErdColFilter(val) {
  state.erdColFilter = val;
  renderErdInspector(parseSemanticModel());
  const inp = document.getElementById('erdColFilterInput');
  if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
}

function askAiAboutTable(tblName) {
  const model = parseSemanticModel();
  const tbl = model.tables.find(t => t.name === tblName);
  const rels = model.relationships.filter(r => r.fromTable === tblName || r.toTable === tblName);
  state.aiGoal = tbl && tbl.role === 'fact' ? 'new_dax' : 'model_review';
  state.aiTask = tbl && tbl.role === 'fact'
    ? `Write focused executive DAX measures specifically for ${tblName} (${tbl.columns.length} columns, ${rels.length} relationships) — covering key aggregations, ratios, segment breakdowns, and conditional formatting.`
    : `Review table ${tblName} (${tbl ? tbl.columns.length : 0} columns, ${rels.length} relationships) for Star Schema modeling best practices, key hiding, Sort-By-Column pairs, and slicing patterns.`;
  state.aiTaskCustom = true;
  state.daxSub = 'prompt';
  render({ skipSlotEditor: true });
  showToast(`AI Prompt focused on ${tblName}`);
}

function mapTableInPatterns(tblName) {
  const model = parseSemanticModel();
  const tbl = model.tables.find(t => t.name === tblName);
  if (tbl && tbl.columns.length > 0) {
    if (tbl.role === 'fact' || tbl.role === 'bridge') {
      state.daxMap.factTable = tblName;
      state.daxMap.amountCol = '';
      state.daxMap.costCol = '';
      state.daxMap.keyCol = '';
    } else if (tbl.role === 'dim') {
      const txtCol = tbl.columns.find(c => !c.isHidden && /string|text/i.test(c.dataType));
      if (txtCol) state.daxMap.dimRef = `${tblName}[${txtCol.name}]`;
    } else if (tbl.role === 'date') {
      const dtCol = tbl.columns.find(c => /date/i.test(c.dataType)) || tbl.columns[0];
      if (dtCol) state.daxMap.dateRef = `${tblName}[${dtCol.name}]`;
    }
  }
  state.daxSub = 'library';
  render({ skipSlotEditor: true });
  showToast(`Mapped ${tblName} in DAX Pattern Library`);
}

function sendWarningsToAi() {
  state.aiGoal = 'model_review';
  state.aiTaskCustom = false;
  state.daxSub = 'prompt';
  render({ skipSlotEditor: true });
  showToast('Loaded model audit warnings into AI Prompt Builder');
}

function sendAuditFindingToAi(idx) {
  const f = (window.__lastAuditFindings || [])[idx];
  if (!f) return;
  state.aiGoal = f.actionType === 'ai_dax' ? 'audit_dax' : 'model_review';
  state.aiTask = `Resolve this specific audit finding in my semantic model:\n- ${f.title}: ${f.desc}\nProvide exact step-by-step instructions and ready-to-paste DAX or Power BI Desktop actions.`;
  state.aiTaskCustom = true;
  state.daxSub = 'prompt';
  render({ skipSlotEditor: true });
  showToast(`Sent finding "${f.title}" to AI Prompt Builder`);
}

function jumpToDimDatePattern() {
  state.daxLibCat = 'Modeling & dim_Date';
  state.daxLibSearch = '';
  state.daxSub = 'library';
  render({ skipSlotEditor: true });
}

function syncCanvasKpisFromModel() {
  const model = parseSemanticModel();
  const s = summarizeModelForPrompt(model);
  const maxSlots = (state.kpiSlots || []).length || 6;
  const picks = [];
  const cleanMeas = model.measures.filter(m => !/html|svg|css|color|hex/i.test(m.name));
  for (const m of cleanMeas) {
    if (picks.length >= maxSlots) break;
    picks.push({ title: m.name.slice(0, 22), sub: `From ${m.table}` });
  }
  for (const col of s.topMetrics) {
    if (picks.length >= maxSlots) break;
    const lbl = humanizeColName(col);
    if (!picks.some(p => p.title.toLowerCase().includes(lbl.toLowerCase()))) {
      picks.push({ title: lbl.slice(0, 22), sub: s.primaryFact ? s.primaryFact.name : 'Model metric' });
    }
  }
  if (!picks.length) {
    showToast('Paste a semantic model first to sync KPI slots');
    return;
  }
  picks.forEach((p, idx) => {
    if (state.kpiSlots[idx]) {
      state.kpiSlots[idx].title = p.title;
      state.kpiSlots[idx].sub = p.sub;
    }
  });
  if (typeof syncCardLabFromSlot === 'function') syncCardLabFromSlot(state.activeCardSlot || 0);
  render();
  showToast(`Synced ${picks.length} Canvas KPI slots & Card Lab from your semantic model!`);
}

function applyQuickAiTask(idx) {
  const list = window.__quickAiTasks || [];
  if (list[idx]) {
    state.aiTask = list[idx].text;
    state.aiTaskCustom = true;
    render({ skipSlotEditor: true });
  }
}

function autoFillAiTask() {
  state.aiTaskCustom = false;
  const model = parseSemanticModel();
  state.aiTask = generateSchemaAiTask(model, state.aiGoal);
  const ta = document.getElementById('aiTaskInput');
  if (ta) ta.value = state.aiTask;
  render({ skipSlotEditor: true });
  showToast(model.tables.length ? 'Updated task to match your pasted schema' : 'Paste your schema in Sub-View 1 first');
}

function clearAiTask() {
  state.aiTask = '';
  state.aiTaskCustom = true;
  const ta = document.getElementById('aiTaskInput');
  if (ta) { ta.value = ''; ta.focus(); }
  render({ skipSlotEditor: true });
}

function loadSampleModel() {
  const dom = typeof getActiveBusinessDomain === 'function' ? getActiveBusinessDomain() : null;
  const src = dom && dom.daxSamplePaste ? dom.daxSamplePaste : SAMPLE_MODEL_PASTE;
  state.daxPasteCols = src.cols;
  state.daxPasteRels = src.rels;
  state.daxPasteMeas = src.meas;
  state.daxIsSample = true;
  state.aiTaskCustom = false;
  state.aiTask = dom ? dom.aiDefaultTask : SAMPLE_AI_TASK;
  state.erdSelectedTable = '';
  state.erdColFilter = '';
  state.daxErdPositions = {};
  state.daxErdRoles = {};
  state.daxErdSelectedRel = -1;
  state.daxErdComposer = '';
  state.daxMap = { factTable: '', amountCol: '', costCol: '', keyCol: '', dateRef: '', dimRef: '' };
  render({ skipSlotEditor: true });
  showToast(`Loaded Sample ${dom ? dom.short : 'Retail'} Star Schema`);
}

function clearPastedModel() {
  state.daxPasteCols = '';
  state.daxPasteRels = '';
  state.daxPasteMeas = '';
  state.daxIsSample = false;
  state.erdSelectedTable = '';
  state.erdColFilter = '';
  state.daxErdPositions = {};
  state.daxErdRoles = {};
  state.daxErdSelectedRel = -1;
  state.daxErdComposer = '';
  state.daxMap = { factTable: '', amountCol: '', costCol: '', keyCol: '', dateRef: '', dimRef: '' };
  if (!state.aiTaskCustom) state.aiTask = '';
  render({ skipSlotEditor: true });
  showToast('Cleared model — paste your Power BI INFO.VIEW.* outputs');
}

function copyInfoQuery(id) {
  const q = INFO_VIEW_QUERIES.find(x => x.id === id);
  if (q) copyText(q.dax, `Copied ${q.badge} (${q.title.split('(')[0].trim()})`);
}

function getCombinedInfoQueries() {
  return INFO_VIEW_QUERIES.slice(0, 3).map(q => q.dax).join('\n\n\n');
}

function copyAllInfoQueries() {
  copyText(getCombinedInfoQueries(), 'Copied all 3 INFO.VIEW.* queries — run in Power BI DAX Query View');
}

function downloadAllInfoQueries() {
  downloadBlob('powerbi-info-view-extractors.dax', new Blob([getCombinedInfoQueries()], { type: 'text/plain;charset=utf-8' }));
  showToast('Downloaded powerbi-info-view-extractors.dax');
}

function copyAiPrompt() {
  const txt = buildAiPrompt(parseSemanticModel());
  copyText(txt, 'Copied complete AI DAX & Modeling Prompt!');
}

function downloadModelSpecMd() {
  const model = parseSemanticModel();
  const txt = buildAiPrompt(model);
  const s = summarizeModelForPrompt(model);
  const rawName = state.customBrand.trim() || (!state.daxIsSample && s.primaryFact ? s.primaryFact.name : 'powerbi');
  const slug = rawName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'powerbi';
  downloadBlob(`${slug}-semantic-model-ai-prompt.md`, new Blob([txt], { type: 'text/markdown;charset=utf-8' }));
  showToast(`Downloaded ${slug}-semantic-model-ai-prompt.md`);
}

function copyErdSVG() {
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const svg = buildErdSVG(parseSemanticModel(), pal, state.mode === 'dark', `erd_${state.mode}_`);
  copyText(svg, 'Copied Star Schema ERD SVG — Ctrl+V in Figma or Docs');
}

function downloadErdSVG() {
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const svg = buildErdSVG(parseSemanticModel(), pal, state.mode === 'dark', `erd_${state.mode}_`);
  const fname = `powerbi-star-schema-${state.mode}-${state.color.slice(1)}.svg`;
  downloadBlob(fname, new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}

function downloadErdPNG() {
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const svg = buildErdSVG(parseSemanticModel(), pal, state.mode === 'dark', `erd_${state.mode}_`);
  const wm = svg.match(/width="(\d+)"/);
  const hm = svg.match(/height="(\d+)"/);
  const w = wm ? parseInt(wm[1], 10) : 1160;
  const h = hm ? parseInt(hm[1], 10) : 520;
  rasterizeSvgToPng(svg, w * 2, h * 2, `powerbi-star-schema-${state.mode}-${state.color.slice(1)}-2x.png`);
}

function splitDaxMeasureBlocks(code) {
  return String(code || '').trim().split(/\n\n(?=(?!VAR\b|RETURN\b|\/\/)[A-Za-z0-9%][^\n=]*?\s*=(?:\s|$))/).map(s => s.trim()).filter(Boolean);
}

function toDaxQueryViewBatch(codeBlocks, headerTitle) {
  const measures = [];
  const tables = [];
  codeBlocks.forEach(item => {
    const raw = typeof item === 'string' ? item : item.code;
    const isTbl = typeof item === 'object' && Boolean(item.isTable);
    if (isTbl) { tables.push(raw.trim()); return; }
    splitDaxMeasureBlocks(raw).forEach(blk => {
      const m = blk.match(/^([^\n=]+?)\s*=\s*([\s\S]*)$/);
      if (!m) return;
      const name = m[1].trim().replace(/^\[|\]$/g, '').replace(/\]/g, ']]');
      const expr = m[2].trim().split('\n').map(l => '        ' + l).join('\n');
      measures.push(`    MEASURE '_Measures'[${name}] =\n${expr}`);
    });
  });
  let out = `// ============================================================================\n// ${headerTitle}\n// Paste in Power BI Desktop -> DAX Query View -> "Update model: Add all new measures"\n// (Make sure a '_Measures' table exists, or replace '_Measures' with your table name)\n// ============================================================================\nDEFINE\n${measures.join('\n\n')}\n\nEVALUATE\n    ROW ( "Status", "Click 'Update model' above to add all measures to your model" )`;
  if (tables.length) {
    out += `\n\n// ----------------------------------------------------------------------------\n// CALCULATED TABLE (Paste separately in Modeling -> New Table, NOT DAX Query View)\n// ----------------------------------------------------------------------------\n/*\n${tables.join('\n\n')}\n*/`;
  }
  return out;
}

function copyDaxPattern(idx, subIdx) {
  const p = (window.__visibleDaxPatterns || [])[idx];
  if (!p) return;
  const parts = splitDaxMeasureBlocks(p.code);
  const target = (typeof subIdx === 'number' && parts[subIdx]) ? parts[subIdx] : parts[0] || p.code;
  const firstLine = (target.split('\n')[0] || p.name).replace(/\s*=$/, '');
  copyText(target, `Copied Power BI measure: ${firstLine}`);
}

function copyCoreDaxPack() {
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const model = parseSemanticModel();
  const map = getResolvedDaxMapping(model);
  const all = getDaxPatterns(map, pal, model);
  const chosen = all.filter(p => p.cat !== 'Modeling & dim_Date' && !p.isTable && (map.hasRealDate || !p.requiresDate));
  const pack = toDaxQueryViewBatch(chosen, `CORE DAX STARTER PACK (${map.factTable})`);
  copyText(pack, `Copied ${chosen.length}-Pattern Core DAX Pack (DAX Query View ready)`);
}

function downloadCoreDaxPack() {
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const model = parseSemanticModel();
  const map = getResolvedDaxMapping(model);
  const all = getDaxPatterns(map, pal, model);
  const chosen = all.filter(p => p.cat !== 'Modeling & dim_Date' && !p.isTable && (map.hasRealDate || !p.requiresDate));
  const pack = toDaxQueryViewBatch(chosen, `CORE DAX STARTER PACK (${map.factTable})`);
  const slug = map.factTable.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'powerbi';
  downloadBlob(`${slug}-core-dax-pack.dax`, new Blob([pack], { type: 'text/plain;charset=utf-8' }));
  showToast(`Downloaded ${slug}-core-dax-pack.dax`);
}

function copyVisibleFormatCodes() {
  const items = window.__visibleFmtItems || getPowerBiFormatLibrary(state.fmtCurrency, state.fmtSampleNum, parseFmtSampleDate(state.fmtSampleDate));
  const txt = items.map(it => `${it.title}: ${it.code}  (e.g. ${it.preview})`).join('\n');
  copyText(txt, `Copied ${items.length} Power BI format codes`);
}

function downloadFormatCodesMd() {
  const items = window.__visibleFmtItems || getPowerBiFormatLibrary(state.fmtCurrency, state.fmtSampleNum, parseFmtSampleDate(state.fmtSampleDate));
  const md = `# Power BI Format Codes Reference\n\n| Format Name | Category | Code | Example |\n|---|---|---|---|\n` +
    items.map(it => `| ${it.title} | ${it.cat} | \`${it.code}\` | ${it.preview} |`).join('\n');
  downloadBlob('powerbi-format-codes.md', new Blob([md], { type: 'text/markdown;charset=utf-8' }));
  showToast('Downloaded powerbi-format-codes.md');
}

function loadContextSampleSchema() {
  if (state.view === 'sql') loadSqlExtractSample();
  else loadSampleModel();
}

