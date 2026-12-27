/* ============================================================================
   9. INITIALIZATION, LISTENERS, SPLIT DRAG & SHORTCUTS
   ============================================================================ */
// Populate KPI Cards Lab Icon dropdown
document.getElementById('cardIconSel').innerHTML = KPI_ICONS.map(ic =>
  `<option value="${ic.slug}"${ic.slug === state.cardLab.icon ? ' selected' : ''}>${ic.label}</option>`
).join('');

// Sidebar & Brand listeners
document.getElementById('colorPicker').addEventListener('input', e => setColor(e.target.value));
document.getElementById('hexInput').addEventListener('input', e => {
  let v = e.target.value.trim().toUpperCase();
  if (v && !v.startsWith('#')) v = '#' + v;
  if (/^#[0-9A-F]{6}$/.test(v)) setColor(v);
});
const companyLogoFileEl = document.getElementById('companyLogoFileInput');
if (companyLogoFileEl) {
  companyLogoFileEl.addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    if (f) handleCompanyLogoFile(f);
  });
}
const companyLogoDropEl = document.getElementById('companyLogoDropzone');
if (companyLogoDropEl) {
  companyLogoDropEl.addEventListener('dragover', e => { e.preventDefault(); companyLogoDropEl.classList.add('drag-over'); });
  companyLogoDropEl.addEventListener('dragleave', () => companyLogoDropEl.classList.remove('drag-over'));
  companyLogoDropEl.addEventListener('drop', e => {
    e.preventDefault();
    companyLogoDropEl.classList.remove('drag-over');
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleCompanyLogoFile(f);
  });
  companyLogoDropEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerCompanyLogoUpload(); }
  });
}
const toggleWmEl = document.getElementById('toggleLogoWatermark');
if (toggleWmEl) {
  toggleWmEl.addEventListener('change', e => { state.companyLogo.watermark = e.target.checked; render(); });
}
document.getElementById('inputBrand').addEventListener('input', e => { state.customBrand = e.target.value; render({ skipSlotEditor: true }); });
document.getElementById('inputTitle').addEventListener('input', e => { state.customTitle = e.target.value; render({ skipSlotEditor: true }); });
document.getElementById('inputPeriod').addEventListener('input', e => { state.customPeriod = e.target.value; render({ skipSlotEditor: true }); });

// KPI Cards Lab live editor listeners (2-way synced with active Canvas KPI Slot)
document.getElementById('cardTitleIn').addEventListener('input', e => { state.cardLab.title = e.target.value; syncActiveSlotFromCardLab(); render({ skipSlotEditor: false }); });
document.getElementById('cardValIn').addEventListener('input', e => { state.cardLab.val = e.target.value; syncActiveSlotFromCardLab(); render({ skipSlotEditor: false }); });
document.getElementById('cardDeltaIn').addEventListener('input', e => { state.cardLab.delta = e.target.value; syncActiveSlotFromCardLab(); render({ skipSlotEditor: false }); });
document.getElementById('cardTargetIn').addEventListener('input', e => { state.cardLab.target = e.target.value; syncActiveSlotFromCardLab(); render({ skipSlotEditor: true }); });
document.getElementById('cardPctIn').addEventListener('input', e => {
  const rawV = String(e.target.value ?? '').trim();
  state.cardLab.pct = rawV === '' ? 0 : clamp(Math.round(Number(rawV) || 0), 0, 150);
  syncActiveSlotFromCardLab();
  render({ skipSlotEditor: true });
});
document.getElementById('cardIconSel').addEventListener('change', e => { state.cardLab.icon = e.target.value; syncActiveSlotFromCardLab(); render({ skipSlotEditor: false }); });
document.getElementById('cardStatusSel').addEventListener('change', e => { state.cardLab.status = e.target.value; syncActiveSlotFromCardLab(); render({ skipSlotEditor: false }); });

// Icons Studio listeners
document.getElementById('iconSearch').addEventListener('input', e => { state.iconSearch = e.target.value; render({ skipSlotEditor: true }); });
document.getElementById('iconBadgeStyle').addEventListener('change', e => { state.iconBadgeStyle = e.target.value; render({ skipSlotEditor: true }); });
document.getElementById('iconStrokeSel').addEventListener('change', e => { state.iconStroke = parseFloat(e.target.value); render({ skipSlotEditor: true }); });
document.getElementById('assignTargetSlot').addEventListener('change', e => { state.assignTargetSlot = parseInt(e.target.value, 10) || 0; render(); });

// DAX & Model Workbench listeners
['pasteCols', 'pasteRels', 'pasteMeas'].forEach(id => {
  const stateKey = id === 'pasteCols' ? 'daxPasteCols' : id === 'pasteRels' ? 'daxPasteRels' : 'daxPasteMeas';
  const el = document.getElementById(id);
  const switchFromSample = (newVal) => {
    if (stateKey !== 'daxPasteCols') state.daxPasteCols = '';
    if (stateKey !== 'daxPasteRels') state.daxPasteRels = '';
    if (stateKey !== 'daxPasteMeas') state.daxPasteMeas = '';
    state.daxMap = { factTable: '', amountCol: '', costCol: '', keyCol: '', dateRef: '', dimRef: '' };
    state.erdSelectedTable = '';
    state.erdColFilter = '';
    if (!state.aiTaskCustom) state.aiTask = '';
    state[stateKey] = newVal;
    state.daxIsSample = false;
  };
  el.addEventListener('paste', e => {
    if (!state.daxIsSample) return;
    const clip = (e.clipboardData || window.clipboardData)?.getData('text');
    if (!clip) return;
    e.preventDefault();
    el.value = clip;
    switchFromSample(clip);
    render({ skipSlotEditor: true });
    showToast('Replaced Sample with your live schema — paste remaining tabs as needed');
  });
  el.addEventListener('input', e => {
    const wasSample = state.daxIsSample;
    if (wasSample) {
      switchFromSample(e.target.value);
    } else {
      state[stateKey] = e.target.value;
      state.daxIsSample = false;
    }
    render({ skipSlotEditor: true });
    if (wasSample) showToast('Switched from Sample to your live schema — paste remaining tabs as needed');
  });
});
document.getElementById('aiTaskInput').addEventListener('input', e => {
  state.aiTask = e.target.value;
  state.aiTaskCustom = true;
  render({ skipSlotEditor: true });
});
document.getElementById('daxLibSearch').addEventListener('input', e => {
  state.daxLibSearch = e.target.value;
  render({ skipSlotEditor: true });
});
[
  ['mapFactTable', 'factTable'], ['mapAmountCol', 'amountCol'], ['mapCostCol', 'costCol'],
  ['mapKeyCol', 'keyCol'], ['mapDateRef', 'dateRef'], ['mapDimRef', 'dimRef']
].forEach(([elId, key]) => {
  document.getElementById(elId).addEventListener('change', e => {
    state.daxMap[key] = e.target.value;
    if (key === 'factTable') { state.daxMap.amountCol = ''; state.daxMap.costCol = ''; state.daxMap.keyCol = ''; }
    render({ skipSlotEditor: true });
  });
});

// Pre-load sample retail star schema so ERD, Audit & Prompt Builder are live on first open
state.daxPasteCols = SAMPLE_MODEL_PASTE.cols;
state.daxPasteRels = SAMPLE_MODEL_PASTE.rels;
state.daxPasteMeas = SAMPLE_MODEL_PASTE.meas;

// SQL Server Extract paste box listeners (mirror DAX Sample -> Live auto-replace)
['sqlPasteCols', 'sqlPasteRels', 'sqlPasteMeta'].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  const switchSqlFromSample = (newVal) => {
    if (id !== 'sqlPasteCols') state.sqlPasteCols = '';
    if (id !== 'sqlPasteRels') state.sqlPasteRels = '';
    if (id !== 'sqlPasteMeta') state.sqlPasteMeta = '';
    state.sqlErdSelectedTable = '';
    state.sqlErdColFilter = '';
    state.sqlErdPositions = {};
    state.sqlErdRoles = {};
    state.sqlErdSelectedRel = -1;
    if (!state.sqlAiTaskCustom) state.sqlAiTask = '';
    state[id] = newVal;
    state.sqlExtractIsSample = false;
  };
  el.addEventListener('paste', e => {
    if (!state.sqlExtractIsSample) return;
    const clip = (e.clipboardData || window.clipboardData)?.getData('text');
    if (!clip) return;
    e.preventDefault();
    el.value = clip;
    switchSqlFromSample(clip);
    saveSqlHandbookToStorage();
    render({ skipSlotEditor: true });
    showToast('Replaced Sample with your live SQL Server output — paste remaining tabs as needed');
  });
  el.addEventListener('input', e => {
    const wasSample = state.sqlExtractIsSample;
    if (wasSample) {
      switchSqlFromSample(e.target.value);
    } else {
      state[id] = e.target.value;
      state.sqlExtractIsSample = false;
    }
    saveSqlHandbookToStorage();
    render({ skipSlotEditor: true });
    if (wasSample) showToast('Switched from Sample to your live SQL Server schema');
  });
});
const sqlTaskEl = document.getElementById('sqlAiTaskInput');
if (sqlTaskEl) {
  sqlTaskEl.addEventListener('input', e => {
    state.sqlAiTask = e.target.value;
    state.sqlAiTaskCustom = true;
    saveSqlHandbookToStorage();
    render({ skipSlotEditor: true });
  });
}

// Pre-load sample SQL Server schema so SQL Extract, AI Prompt & Visual DB ERD are live on first open
const initSqlSample = getSqlExtractSampleForDomain('general');
state.sqlPasteCols = initSqlSample.cols;
state.sqlPasteRels = initSqlSample.rels;
state.sqlPasteMeta = initSqlSample.meta;

// Light / Dark Split Compare Drag Handler
(() => {
  const divider = document.getElementById('compareDivider');
  const shell = document.getElementById('previewShell');
  let dragging = false;
  const updateFromClientX = (clientX) => {
    const rect = shell.getBoundingClientRect();
    const pct = clamp(((clientX - rect.left) / rect.width) * 100, 4, 96);
    state.splitPct = Math.round(pct * 10) / 10;
    document.documentElement.style.setProperty('--split', `${state.splitPct}%`);
    divider.setAttribute('aria-valuenow', String(Math.round(state.splitPct)));
  };
  divider.addEventListener('pointerdown', (e) => { dragging = true; divider.setPointerCapture(e.pointerId); updateFromClientX(e.clientX); });
  divider.addEventListener('pointermove', (e) => { if (dragging) updateFromClientX(e.clientX); });
  divider.addEventListener('pointerup', () => { dragging = false; });
  divider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { state.splitPct = clamp(state.splitPct - 4, 4, 96); render(); }
    if (e.key === 'ArrowRight') { state.splitPct = clamp(state.splitPct + 4, 4, 96); render(); }
  });
})();

function toggleFocusMode() {
  state.focusMode = !state.focusMode;
  render({ skipSlotEditor: true });
  showToast(state.focusMode ? 'Focus Mode on — sidebars hidden (press F to exit)' : 'Focus Mode off');
}

