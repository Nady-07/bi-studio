/* ============================================================================
   8D. SHARED MULTI-PRESET ERD LAYOUT ENGINE & LIVE STRUCTURAL EDITOR
       Powers both SQL Server Database ERD and Power BI Star Schema ERD
   ============================================================================ */

const ERD_SNAP_GRID = 16;

function getErdCfg(kind) {
  const isSql = kind === 'sql';
  return {
    isSql,
    kind: isSql ? 'sql' : 'dax',
    previewId: isSql ? 'sqlErdPreview' : 'erdPreview',
    composerId: isSql ? 'sqlErdComposer' : 'daxErdComposer',
    inspectorId: isSql ? 'sqlErdTableInspector' : 'erdTableInspector',
    layoutKey: isSql ? 'sqlErdLayout' : 'daxErdLayout',
    detailKey: isSql ? 'sqlErdDetail' : 'daxErdDetail',
    zoomKey: isSql ? 'sqlErdZoom' : 'daxErdZoom',
    posKey: isSql ? 'sqlErdPositions' : 'daxErdPositions',
    selTableKey: isSql ? 'sqlErdSelectedTable' : 'erdSelectedTable',
    selRelKey: isSql ? 'sqlErdSelectedRel' : 'daxErdSelectedRel',
    colFilterKey: isSql ? 'sqlErdColFilter' : 'erdColFilter',
    compKey: isSql ? 'sqlErdComposer' : 'daxErdComposer',
    persist: () => {
      if (isSql) { if (typeof saveSqlHandbookToStorage === 'function') saveSqlHandbookToStorage(); }
      else { if (typeof saveWorkspaceToStorage === 'function') saveWorkspaceToStorage(); }
    },
    getModel: () => (isSql ? parseSqlServerModel() : parseSemanticModel()),
    tableKeyOf: (t) => (isSql ? t.fullName : t.name)
  };
}

function getErdVisibleColumns(kind, t, detail, relKeyCols) {
  const isSql = kind === 'sql';
  const allCols = Array.isArray(t.columns) ? t.columns : [];
  if (!allCols.length) return { shown: [], hiddenCount: 0 };

  const isKeyCol = (c) => {
    const k = isSql ? `${t.fullName}.${c.name}` : `${t.name}.${c.name}`;
    return Boolean(c.isPk || c.isKey || c.isFk || (relKeyCols && relKeyCols.has(k)));
  };

  if (detail === 'keys') {
    const keys = allCols.filter(isKeyCol);
    const chosen = keys.length ? keys : allCols.slice(0, 2);
    return { shown: chosen, hiddenCount: Math.max(0, allCols.length - chosen.length) };
  }
  if (detail === 'all') {
    const cap = 40;
    const chosen = allCols.slice(0, cap);
    return { shown: chosen, hiddenCount: Math.max(0, allCols.length - chosen.length) };
  }
  // 'compact' — prioritize PK/FK/rel keys first, up to 8 rows
  const prioritized = [...allCols].sort((a, b) => (isKeyCol(b) ? 1 : 0) - (isKeyCol(a) ? 1 : 0));
  const chosen = prioritized.slice(0, 8);
  return { shown: chosen, hiddenCount: Math.max(0, allCols.length - chosen.length) };
}

function computeErdAutoPositions(kind, visibleTables, relationships, calcH, cardW, layout) {
  const isSql = kind === 'sql';
  const tKey = (t) => (isSql ? t.fullName : t.name);
  const pos = new Map();
  const lanes = [];
  if (!visibleTables.length) return { pos, lanes };

  const rFrom = (r) => (isSql ? r.fromFull : r.fromTable);
  const rTo = (r) => (isSql ? r.toFull : r.toTable);

  const deg = new Map();
  const adj = new Map();
  const bump = (k, other) => {
    deg.set(k, (deg.get(k) || 0) + 1);
    if (!adj.has(k)) adj.set(k, []);
    adj.get(k).push(other);
  };
  relationships.forEach(r => { bump(rFrom(r), rTo(r)); bump(rTo(r), rFrom(r)); });

  const stackCol = (list, xPos, startY = 68, gap = 24) => {
    let y = startY;
    list.forEach(t => {
      pos.set(tKey(t), { x: Math.round(xPos), y: Math.round(y) });
      y += calcH(t) + gap;
    });
    return y;
  };

  if (layout === 'grid') {
    const cols = visibleTables.length <= 4 ? 2 : 3;
    const gapX = 56, gapY = 28, startX = 48, startY = 68;
    const colY = new Array(cols).fill(startY);
    const ordered = [...visibleTables].sort((a, b) => (deg.get(tKey(b)) || 0) - (deg.get(tKey(a)) || 0));
    ordered.forEach(t => {
      let best = 0;
      for (let i = 1; i < cols; i++) if (colY[i] < colY[best]) best = i;
      pos.set(tKey(t), { x: startX + best * (cardW + gapX), y: colY[best] });
      colY[best] += calcH(t) + gapY;
    });
    return { pos, lanes };
  }

  if (layout === 'layers') {
    const laneDefs = isSql
      ? [
          { title: 'BRONZE / STAGING', match: t => t.role === 'bronze' },
          { title: 'SILVER / FACTS',   match: t => t.role === 'fact' || t.role === 'silver' || t.role === 'bridge' },
          { title: 'DIMENSIONS & DATE',match: t => t.role === 'dim' || t.role === 'date' || t.role === 'gold' || t.role === 'table' },
          { title: 'VIEWS',            match: t => t.role === 'view' }
        ]
      : [
          { title: 'DATE',             match: t => t.role === 'date' },
          { title: 'FACTS & BRIDGES',  match: t => t.role === 'fact' || t.role === 'bridge' },
          { title: 'DIMENSIONS',       match: t => t.role !== 'date' && t.role !== 'fact' && t.role !== 'bridge' }
        ];
    const used = new Set();
    const activeLanes = laneDefs.map(ld => {
      const items = visibleTables.filter(t => !used.has(tKey(t)) && ld.match(t));
      items.forEach(t => used.add(tKey(t)));
      return { title: ld.title, items };
    }).filter(l => l.items.length > 0);
    const leftover = visibleTables.filter(t => !used.has(tKey(t)));
    if (leftover.length) activeLanes.push({ title: 'OTHER TABLES', items: leftover });

    const laneGap = 96;
    let x = 44;
    activeLanes.forEach(ln => {
      const bottomY = stackCol(ln.items, x, 92, 24);
      lanes.push({ title: ln.title, x: x - 12, w: cardW + 24, y: 58, h: Math.max(120, bottomY - 72) });
      x += cardW + laneGap;
    });
    return { pos, lanes };
  }

  // Default: 'star' — clean Star Schema + dedicated Staging & Views shelf below
  const shelf = visibleTables.filter(t =>
    (t.role === 'view') || (t.role === 'bronze' && (deg.get(tKey(t)) || 0) === 0)
  );
  const starPool = visibleTables.filter(t => !shelf.includes(t));
  if (!starPool.length && shelf.length) {
    starPool.push(...shelf.splice(0, shelf.length));
  }

  const center = starPool.filter(t => t.role === 'fact' || t.role === 'bridge' || (isSql && t.role === 'silver'));
  const sides = starPool.filter(t => !center.includes(t));
  if (!center.length && sides.length) center.push(sides.shift());

  // Sort sides by their primary connected center table index, then degree descending to avoid crossing lines
  const centerIdx = new Map(center.map((t, i) => [tKey(t), i]));
  sides.sort((a, b) => {
    const pickIdx = (t) => {
      const nbs = (adj.get(tKey(t)) || []).filter(n => centerIdx.has(n));
      return nbs.length ? Math.min(...nbs.map(n => centerIdx.get(n))) : 99;
    };
    const diff = pickIdx(a) - pickIdx(b);
    return diff !== 0 ? diff : (deg.get(tKey(b)) || 0) - (deg.get(tKey(a)) || 0);
  });

  const left = [], right = [];
  let leftH = 0, rightH = 0;
  sides.forEach(t => {
    const h = calcH(t) + 24;
    if (leftH <= rightH) { left.push(t); leftH += h; }
    else { right.push(t); rightH += h; }
  });

  const colGapX = 112;
  const xLeft = 40;
  const xCenter = xLeft + cardW + colGapX;
  const xRight = xCenter + cardW + colGapX;

  const leftEnd = stackCol(left, xLeft, 72, 24);
  const rightEnd = stackCol(right, xRight, 72, 24);
  const sideSpan = Math.max(leftEnd, rightEnd) - 72;
  const centerTotalH = center.reduce((a, t) => a + calcH(t), 0) + Math.max(0, center.length - 1) * 26;
  const centerStartY = Math.max(72, Math.round(72 + (sideSpan - centerTotalH) / 2));
  const centerEnd = stackCol(center, xCenter, centerStartY, 26);

  if (shelf.length) {
    const shelfY = Math.max(leftEnd, rightEnd, centerEnd) + 46;
    const perRow = Math.max(1, Math.floor((xRight + cardW - xLeft + 32) / (cardW + 32)));
    let sx = xLeft, sy = shelfY, rowMax = 0;
    const shelfStartY = shelfY;
    shelf.forEach((t, i) => {
      if (i > 0 && i % perRow === 0) {
        sx = xLeft;
        sy += rowMax + 24;
        rowMax = 0;
      }
      const h = calcH(t);
      pos.set(tKey(t), { x: sx, y: sy });
      sx += cardW + 32;
      rowMax = Math.max(rowMax, h);
    });
    lanes.push({
      title: 'STAGING & VIEWS SHELF (DRAG ANY CARD TO REPOSITION)',
      x: xLeft - 12,
      w: (xRight + cardW) - xLeft + 24,
      y: shelfStartY - 32,
      h: (sy + rowMax) - shelfStartY + 48,
      isShelf: true
    });
  }

  return { pos, lanes };
}

function buildUnifiedErdSVG(kind, model, pal, isDark, uidPrefix = 'erd_', opts = {}) {
  const cfg = getErdCfg(kind);
  const isSql = cfg.isSql;
  const interactive = Boolean(opts.interactive);
  const layout = state[cfg.layoutKey] || 'star';
  const detail = state[cfg.detailKey] || 'compact';
  const customPos = state[cfg.posKey] || {};
  const selectedTable = interactive && state[cfg.selTableKey] !== '__NONE__' ? (state[cfg.selTableKey] || '') : '';
  const selectedRelIdx = interactive ? (typeof state[cfg.selRelKey] === 'number' ? state[cfg.selRelKey] : -1) : -1;

  const bg = isDark ? '#0B0F17' : '#F6F8FA';
  const cardBg = isDark ? '#131A26' : '#FFFFFF';
  const cardStroke = isDark ? '#263348' : '#D4DCE8';
  const ink = isDark ? '#F8FAFC' : '#0F172A';
  const sub = isDark ? '#94A3B8' : '#64748B';
  const rowDiv = isDark ? '#1D2739' : '#EEF2F6';
  const warnCol = '#F59E0B';
  const errCol = '#EF4444';
  const bronzeCol = isDark ? '#FBBF24' : '#92400E';
  const viewCol = isDark ? '#C084FC' : '#6D28D9';
  const rc = rad(10, state.radius, 14);

  const visibleTables = isSql
    ? model.tables.filter(t => t.columns.length > 0 || t.objectType === 'TABLE' || t.objectType === 'VIEW')
    : model.tables.filter(t => t.role !== 'measures');

  if (!visibleTables.length) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="300" viewBox="0 0 1160 300" fill="none">
      <rect width="1160" height="300" fill="${bg}"/>
      <text x="580" y="146" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14" font-weight="600" fill="${sub}">${isSql ? 'Paste Tab 1/2 output, click Sample, or press + Table above to build your SQL Server ERD.' : 'Paste Tab 1/2 output, click Sample, or press + Table above to build your Star Schema ERD.'}</text>
    </svg>`;
  }

  const rFrom = (r) => (isSql ? r.fromFull : r.fromTable);
  const rTo = (r) => (isSql ? r.toFull : r.toTable);
  const tKey = cfg.tableKeyOf;

  const relKeyCols = new Set();
  const pkSet = new Set();
  const fkSet = new Set();
  model.relationships.forEach(r => {
    relKeyCols.add(`${rFrom(r)}.${r.fromColumn}`);
    relKeyCols.add(`${rTo(r)}.${r.toColumn}`);
    if (!isSql) {
      if (/many/i.test(r.fromCard) || !/one/i.test(r.fromCard)) fkSet.add(`${r.fromTable}.${r.fromColumn}`);
      if (/one/i.test(r.toCard)) pkSet.add(`${r.toTable}.${r.toColumn}`);
    }
  });

  const cardW = isSql ? 308 : 290;
  const colCache = new Map();
  visibleTables.forEach(t => colCache.set(tKey(t), getErdVisibleColumns(kind, t, detail, relKeyCols)));
  const calcH = (t) => {
    const vc = colCache.get(tKey(t));
    const rows = Math.max(1, vc.shown.length);
    return 44 + rows * 22 + (vc.hiddenCount > 0 ? 22 : 8);
  };

  const auto = computeErdAutoPositions(kind, visibleTables, model.relationships, calcH, cardW, layout);
  const allBoxes = visibleTables.map(t => {
    const key = tKey(t);
    const saved = customPos[key];
    const autoP = auto.pos.get(key) || { x: 40, y: 72 };
    const x = (saved && typeof saved.x === 'number') ? saved.x : autoP.x;
    const y = (saved && typeof saved.y === 'number') ? saved.y : autoP.y;
    return { key, table: t, x, y, w: cardW, h: calcH(t), vc: colCache.get(key) };
  });
  const boxByKey = new Map(allBoxes.map(b => [b.key, b]));

  const maxRight = Math.max(1116, ...allBoxes.map(b => b.x + b.w), ...auto.lanes.map(l => l.x + l.w));
  const maxBottom = Math.max(460, ...allBoxes.map(b => b.y + b.h), ...auto.lanes.map(l => l.y + l.h));
  const W = Math.round(maxRight + 48);
  const H = Math.round(maxBottom + 56);

  // Build lane/shelf background markup (hide lane outlines only if user switched away, otherwise show cleanly)
  let lanesMarkup = '';
  const hasAnyCustom = allBoxes.some(b => customPos[b.key] && typeof customPos[b.key].x === 'number');
  if (auto.lanes.length && (!hasAnyCustom || layout === 'layers')) {
    auto.lanes.forEach(ln => {
      lanesMarkup += `  <g class="erd-lane" opacity="${ln.isShelf ? 0.88 : 0.92}">
    <rect x="${ln.x}" y="${ln.y}" width="${ln.w}" height="${ln.h}" rx="14" fill="${isDark ? '#FFFFFF' : '#0F172A'}" fill-opacity="${isDark ? 0.02 : 0.022}" stroke="${cardStroke}" stroke-width="1" stroke-dasharray="5 5"/>
    <text x="${ln.x + 14}" y="${ln.y + 18}" font-family="Consolas, monospace" font-size="9" font-weight="700" letter-spacing="0.06em" fill="${sub}">${escXml(ln.title)}</text>
  </g>\n`;
    });
  }

  // Spread fallback side ports when a linked column isn't visible inside the card
  const getColRowY = (box, colName) => {
    const idx = box.vc.shown.findIndex(c => c.name === colName);
    if (idx < 0) return null;
    return box.y + 44 + idx * 22 + 6;
  };
  const sidePorts = new Map();
  const addPort = (pk, idx, sortVal) => {
    if (!sidePorts.has(pk)) sidePorts.set(pk, []);
    sidePorts.get(pk).push({ idx, sortVal });
  };
  model.relationships.forEach((rel, idx) => {
    const fb = boxByKey.get(rFrom(rel)), tb = boxByKey.get(rTo(rel));
    if (!fb || !tb) return;
    if (fb.x + fb.w <= tb.x - 16) {
      addPort(`${fb.key}:R`, idx, tb.y + tb.h / 2);
      addPort(`${tb.key}:L`, idx, fb.y + fb.h / 2);
    } else if (fb.x >= tb.x + tb.w + 16) {
      addPort(`${fb.key}:L`, idx, tb.y + tb.h / 2);
      addPort(`${tb.key}:R`, idx, fb.y + fb.h / 2);
    } else {
      addPort(`${fb.key}:R`, idx, tb.y + tb.h / 2);
      addPort(`${tb.key}:R`, idx, fb.y + fb.h / 2);
    }
  });
  sidePorts.forEach(arr => arr.sort((a, b) => a.sortVal - b.sortVal));
  const fallbackY = (pk, idx, box) => {
    const arr = sidePorts.get(pk) || [];
    const pos = arr.findIndex(x => x.idx === idx);
    if (arr.length <= 1 || pos < 0) return box.y + box.h / 2;
    const step = Math.min(30, Math.max(18, (box.h - 68) / Math.max(1, arr.length - 1)));
    return box.y + box.h / 2 + (pos - (arr.length - 1) / 2) * step;
  };

  const pairGroups = new Map();
  model.relationships.forEach((rel, idx) => {
    const a = rFrom(rel), b = rTo(rel);
    const pk = a < b ? `${a}||${b}` : `${b}||${a}`;
    if (!pairGroups.has(pk)) pairGroups.set(pk, []);
    pairGroups.get(pk).push(idx);
  });

  let pathsMarkup = '';
  let pillsMarkup = '';
  model.relationships.forEach((rel, idx) => {
    const fb = boxByKey.get(rFrom(rel)), tb = boxByKey.get(rTo(rel));
    if (!fb || !tb) return;

    const pKey = fb.key < tb.key ? `${fb.key}||${tb.key}` : `${tb.key}||${fb.key}`;
    const pArr = pairGroups.get(pKey) || [idx];
    const pPos = pArr.indexOf(idx);
    const parallelOff = pArr.length > 1 ? (pPos - (pArr.length - 1) / 2) * 28 : 0;

    const isIssue = isSql ? (rel.isDisabled || rel.isNotTrusted) : (/both|bi/i.test(rel.crossFilter) || (/many/i.test(rel.fromCard) && /many/i.test(rel.toCard)));
    const isInactive = isSql ? rel.isDisabled : !rel.isActive;
    const col = isSql
      ? (rel.isDisabled ? errCol : rel.isNotTrusted ? warnCol : pal.brand)
      : (isIssue ? warnCol : (rel.isActive ? pal.brand : sub));
    const isRelSel = interactive && selectedRelIdx === idx;
    const touchesSel = isRelSel || (!selectedTable || fb.key === selectedTable || tb.key === selectedTable);
    const edgeOpacity = isRelSel ? 1 : (touchesSel ? (isInactive ? 0.8 : 0.94) : 0.22);
    const edgeW = isRelSel ? 3 : (touchesSel && selectedTable ? 2.4 : 2);
    const dash = (isInactive || (isSql && rel.isNotTrusted)) ? ' stroke-dasharray="6 4"' : '';

    let x1, x2, y1, y2, c1x, c2x, fromBX, fromBY, toBX, toBY, mx, ly, pillText;
    const fColY = getColRowY(fb, rel.fromColumn);
    const tColY = getColRowY(tb, rel.toColumn);
    const isFromMany = isSql ? true : /many/i.test(rel.fromCard);
    const isToMany = isSql ? false : /many/i.test(rel.toCard);
    const fromSym = isFromMany ? '*' : '1';
    const toSym = isToMany ? '*' : '1';
    const isBi = !isSql && /both|bi/i.test(rel.crossFilter);

    if (fb.x + fb.w <= tb.x - 16) {
      x1 = fb.x + fb.w; x2 = tb.x;
      y1 = fColY !== null ? fColY : fallbackY(`${fb.key}:R`, idx, fb);
      y2 = tColY !== null ? tColY : fallbackY(`${tb.key}:L`, idx, tb);
      const tension = Math.max(46, Math.abs(x2 - x1) * 0.48);
      c1x = x1 + tension; c2x = x2 - tension;
      mx = (x1 + x2) / 2; ly = (y1 + y2) / 2 + parallelOff;
      fromBX = x1 + 13; fromBY = y1; toBX = x2 - 13; toBY = y2;
      pillText = isSql
        ? (rel.isDisabled ? '* off' : rel.isNotTrusted ? '* ! 1' : '* → 1')
        : (!rel.isActive ? `${fromSym} · off` : `${fromSym} ${isBi ? '↔' : (isFromMany && !isToMany ? '◂' : '→')} ${toSym}`);
    } else if (fb.x >= tb.x + tb.w + 16) {
      x1 = fb.x; x2 = tb.x + tb.w;
      y1 = fColY !== null ? fColY : fallbackY(`${fb.key}:L`, idx, fb);
      y2 = tColY !== null ? tColY : fallbackY(`${tb.key}:R`, idx, tb);
      const tension = Math.max(46, Math.abs(x1 - x2) * 0.48);
      c1x = x1 - tension; c2x = x2 + tension;
      mx = (x1 + x2) / 2; ly = (y1 + y2) / 2 + parallelOff;
      fromBX = x1 - 13; fromBY = y1; toBX = x2 + 13; toBY = y2;
      pillText = isSql
        ? (rel.isDisabled ? 'off *' : rel.isNotTrusted ? '1 ! *' : '1 ← *')
        : (!rel.isActive ? `off · ${fromSym}` : `${toSym} ${isBi ? '↔' : (isFromMany && !isToMany ? '▸' : '→')} ${fromSym}`);
    } else {
      // Vertically stacked or overlapping columns: clean outer right-side C-curve so line never cuts through cards!
      x1 = fb.x + fb.w; x2 = tb.x + tb.w;
      y1 = fColY !== null ? fColY : fallbackY(`${fb.key}:R`, idx, fb);
      y2 = tColY !== null ? tColY : fallbackY(`${tb.key}:R`, idx, tb);
      const railX = Math.max(x1, x2) + 46 + (idx % 3) * 18;
      c1x = railX; c2x = railX;
      mx = railX - 6; ly = (y1 + y2) / 2 + parallelOff;
      fromBX = x1 + 13; fromBY = y1; toBX = x2 + 13; toBY = y2;
      pillText = isSql
        ? (rel.isDisabled ? 'off' : rel.isNotTrusted ? '! FK' : '*:1')
        : (!rel.isActive ? 'off' : `${fromSym}:${toSym}`);
    }

    const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} C${c1x.toFixed(1)} ${y1.toFixed(1)}, ${c2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    const pw = Math.max(46, pillText.length * 6.8 + 16);
    const relTip = isSql
      ? `${rel.fkName}: ${rel.fromFull}.${rel.fromColumn} → ${rel.toFull}.${rel.toColumn}`
      : `${rel.fromTable}[${rel.fromColumn}] → ${rel.toTable}[${rel.toColumn}]`;

    pathsMarkup += `    <path d="${d}" stroke="${col}" stroke-width="${edgeW}"${dash} fill="none" stroke-opacity="${edgeOpacity}"/>
    <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="${isRelSel ? 4.5 : 3.8}" fill="${col}" fill-opacity="${edgeOpacity}"/>
    <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${isRelSel ? 4.5 : 3.8}" fill="${col}" fill-opacity="${edgeOpacity}"/>\n`;

    const relClick = interactive ? ` class="erd-rel-pill" onclick="selectErdRel('${kind}', ${idx})"` : '';
    const pillStrokeW = isRelSel ? 2.2 : 1;
    pillsMarkup += `    <g${relClick} opacity="${touchesSel ? 1 : 0.32}">
      <title>${escXml(relTip)}${interactive ? ' (click to edit/delete)' : ''}</title>
      <rect x="${(fromBX - 9).toFixed(1)}" y="${(fromBY - 9).toFixed(1)}" width="18" height="18" rx="4" fill="${cardBg}" stroke="${col}" stroke-width="1"/>
      <text x="${fromBX.toFixed(1)}" y="${(fromBY + (fromSym === '*' ? 5 : 3.5)).toFixed(1)}" text-anchor="middle" font-family="Consolas, monospace" font-size="${fromSym === '*' ? '12' : '9.5'}" font-weight="700" fill="${col}">${fromSym}</text>
      <rect x="${(toBX - 9).toFixed(1)}" y="${(toBY - 9).toFixed(1)}" width="18" height="18" rx="4" fill="${cardBg}" stroke="${col}" stroke-width="1"/>
      <text x="${toBX.toFixed(1)}" y="${(toBY + (toSym === '*' ? 5 : 3.5)).toFixed(1)}" text-anchor="middle" font-family="Consolas, monospace" font-size="${toSym === '*' ? '12' : '9.5'}" font-weight="700" fill="${col}">${toSym}</text>
      <rect x="${(mx - pw / 2).toFixed(1)}" y="${(ly - 11).toFixed(1)}" width="${pw.toFixed(1)}" height="22" rx="6" fill="${isRelSel ? col : cardBg}" stroke="${col}" stroke-width="${pillStrokeW}"/>
      <text x="${mx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="${isRelSel ? (contrastRatio('#FFFFFF', col) >= contrastRatio('#090C12', col) ? '#FFFFFF' : '#090C12') : col}">${escXml(pillText)}</text>
    </g>\n`;
  });

  const roleStyles = isDark ? {
    fact:   { headBg: '#2563EB', headInk: '#FFFFFF', strip: '#60A5FA', stroke: '#3B82F6' },
    dim:    { headBg: '#0F3D34', headInk: '#5EEAD4', strip: '#2DD4BF', stroke: '#14B8A6' },
    date:   { headBg: '#14532D', headInk: '#86EFAC', strip: '#4ADE80', stroke: '#22C55E' },
    bridge: { headBg: '#431407', headInk: '#FDBA74', strip: '#FB923C', stroke: '#F97316' },
    bronze: { headBg: '#3A280A', headInk: '#FBBF24', strip: '#F59E0B', stroke: '#D97706' },
    view:   { headBg: '#2E1065', headInk: '#D8B4FE', strip: '#A855F7', stroke: '#9333EA' },
    other:  { headBg: '#1E293B', headInk: '#E2E8F0', strip: '#94A3B8', stroke: cardStroke }
  } : {
    fact:   { headBg: '#1D4ED8', headInk: '#FFFFFF', strip: '#1E40AF', stroke: '#2563EB' },
    dim:    { headBg: '#CCFBF1', headInk: '#0F766E', strip: '#0D9488', stroke: '#0D9488' },
    date:   { headBg: '#DCFCE7', headInk: '#166534', strip: '#16A34A', stroke: '#16A34A' },
    bridge: { headBg: '#FFEDD5', headInk: '#9A3412', strip: '#EA580C', stroke: '#EA580C' },
    bronze: { headBg: '#FEF3C7', headInk: '#92400E', strip: '#D97706', stroke: '#D97706' },
    view:   { headBg: '#F3E8FF', headInk: '#6B21A8', strip: '#9333EA', stroke: '#9333EA' },
    other:  { headBg: '#EEF2F7', headInk: '#0F172A', strip: '#64748B', stroke: cardStroke }
  };

  // Render table nodes
  let nodesMarkup = '';
  for (const b of allBoxes) {
    const t = b.table;
    const isFact = t.role === 'fact';
    const isSelected = interactive && selectedTable === b.key;
    const rs = roleStyles[t.role] || roleStyles.other;

    const accentStrip = rs.strip;
    const headBg = rs.headBg;
    const headInk = rs.headInk;

    const hdrText = isSql ? `[${t.schema}].[${t.name}]` : t.name;
    const roleStr = t.role.toUpperCase() + (isSql && t.rowCount !== null ? ` · ${fmtCompactRows(t.rowCount)}` : '');

    let rowsMarkup = '';
    b.vc.shown.forEach((c, idx) => {
      const ry = b.y + 44 + idx * 22;
      const isPk = isSql ? c.isPk : (c.isKey || pkSet.has(`${t.name}.${c.name}`));
      const isFk = isSql ? c.isFk : fkSet.has(`${t.name}.${c.name}`);
      const badge = isPk ? 'PK' : isFk ? 'FK' : (isSql ? (c.isNullable ? 'NULL' : '') : (c.isHidden ? 'HID' : ''));
      const badgeCol = isPk ? pal.brandText : isFk ? warnCol : sub;
      const bw = badge === 'NULL' ? 32 : 24;
      if (idx > 0) rowsMarkup += `<line x1="${b.x + 12}" y1="${ry - 6}" x2="${b.x + b.w - 12}" y2="${ry - 6}" stroke="${rowDiv}" stroke-width="1"/>`;
      rowsMarkup += `<text x="${b.x + 14}" y="${ry + 9}" font-size="10.2" font-weight="${isPk || isFk ? 600 : 400}" fill="${!isSql && c.isHidden ? sub : ink}">${escXml(c.name.slice(0, isSql ? 21 : 22))}</text>`;
      rowsMarkup += `<text x="${b.x + b.w - (badge ? bw + 20 : 14)}" y="${ry + 9}" text-anchor="end" font-family="Consolas, monospace" font-size="8.6" fill="${sub}">${escXml(String(c.dataType || '').slice(0, 14))}</text>`;
      if (badge) {
        rowsMarkup += `<rect x="${b.x + b.w - bw - 12}" y="${ry - 1}" width="${bw}" height="14" rx="3.5" fill="${badgeCol}" fill-opacity="0.16"/>`;
        rowsMarkup += `<text x="${b.x + b.w - bw / 2 - 12}" y="${ry + 9}" text-anchor="middle" font-family="Consolas, monospace" font-size="7.6" font-weight="700" fill="${badgeCol}">${badge}</text>`;
      }
    });
    if (!b.vc.shown.length) {
      rowsMarkup += `<text x="${b.x + 14}" y="${b.y + 55}" font-size="9.5" fill="${sub}">No columns yet — add in Inspector below</text>`;
    } else if (b.vc.hiddenCount > 0) {
      const my = b.y + 44 + b.vc.shown.length * 22 + 8;
      rowsMarkup += `<text x="${b.x + 14}" y="${my}" font-size="9.3" fill="${interactive ? pal.brandText : sub}" font-weight="${interactive ? 600 : 400}">+ ${b.vc.hiddenCount} more columns${interactive ? ' (switch All or inspect)' : ''}</text>`;
    }

    const clipId = `${uidPrefix}c_${b.key.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const safeAttr = escXml(b.key);
    const dataAttr = isSql ? `data-sql-table="${safeAttr}"` : `data-erd-table="${safeAttr}"`;
    const dragAttr = interactive ? ` class="erd-node" data-erd-kind="${kind}" data-erd-key="${safeAttr}" ${dataAttr}` : '';
    const shellStroke = isSelected ? pal.brand : rs.stroke;
    const shellW = isSelected ? 2.4 : (isFact ? 1.5 : 1.25);
    const selGlow = isSelected ? `<rect x="${b.x - 4}" y="${b.y - 4}" width="${b.w + 8}" height="${b.h + 8}" rx="${rc + 3}" fill="none" stroke="${pal.brand}" stroke-opacity="0.30" stroke-width="3"/>` : '';
    const gripDots = interactive ? `
      <g fill="${headInk}" fill-opacity="0.45">
        <circle cx="${b.x + 9}" cy="${b.y + 13}" r="1.15"/><circle cx="${b.x + 13.5}" cy="${b.y + 13}" r="1.15"/>
        <circle cx="${b.x + 9}" cy="${b.y + 17.5}" r="1.15"/><circle cx="${b.x + 13.5}" cy="${b.y + 17.5}" r="1.15"/>
        <circle cx="${b.x + 9}" cy="${b.y + 22}" r="1.15"/><circle cx="${b.x + 13.5}" cy="${b.y + 22}" r="1.15"/>
      </g>` : '';
    const titleX = interactive ? b.x + 21 : b.x + 14;

    nodesMarkup += `  <g id="${isSql ? 'SqlTable' : 'Table'}_${escXml(b.key.replace(/[^a-zA-Z0-9_]/g, '_'))}"${dragAttr} font-family="Segoe UI, sans-serif" filter="url(#${uidPrefix}sh)">
    ${selGlow}
    <clipPath id="${clipId}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${rc}"/></clipPath>
    <rect class="erd-card-shell" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${rc}" fill="${cardBg}" stroke="${shellStroke}" stroke-width="${shellW}"/>
    <g clip-path="url(#${clipId})">
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="34" fill="${headBg}"/>
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="3" fill="${accentStrip}"/>
    </g>
    ${gripDots}
    <text x="${titleX}" y="${b.y + 21.5}" font-size="10.4" font-weight="700" fill="${headInk}">${escXml(hdrText.slice(0, isSql ? 28 : 26))}</text>
    <text x="${b.x + b.w - 12}" y="${b.y + 21}" text-anchor="end" font-family="Consolas, monospace" font-size="8.0" font-weight="700" fill="${headInk}" fill-opacity="0.82">${escXml(roleStr)}</text>
    ${rowsMarkup}
  </g>\n`;
  }

  const headerTitle = isSql
    ? `${state.customBrand.trim() || (model.schemas.length ? model.schemas.join(' / ').toUpperCase() : 'SQL SERVER')} — SQL Server Database ERD`
    : `${state.customBrand.trim() || (!state.daxIsSample && allBoxes[0] ? allBoxes[0].table.name : 'ACME CORP')} — Power BI Star Schema Diagram`;
  const headerMeta = isSql
    ? `${visibleTables.length} Tables · ${model.columns.length} Columns · ${model.relationships.length} FKs · ${model.views.length} Views`
    : `${visibleTables.length} Tables · ${model.columns.length} Columns · ${model.relationships.length} Relationships · ${model.measures.length} Measures`;
  const legendY = H - 18;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <defs>
    <filter id="${uidPrefix}sh" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="${isDark ? 6 : 3}" stdDeviation="${isDark ? 9 : 6}" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.36 : 0.05}"/>
    </filter>
    <pattern id="${uidPrefix}dot" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.9" fill="${sub}" fill-opacity="0.16"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${bg}"/>
  <rect width="${W}" height="${H}" fill="url(#${uidPrefix}dot)"/>
  <g id="00_ERD_Header" font-family="Segoe UI, sans-serif">
    <text x="36" y="34" font-size="14" font-weight="700" fill="${ink}">${escXml(headerTitle)}</text>
    <text x="${W - 36}" y="34" text-anchor="end" font-family="Consolas, monospace" font-size="10" fill="${sub}">${escXml(headerMeta)}</text>
  </g>
  <g id="00_Lanes">
${lanesMarkup}  </g>
  <g id="01_Relationships">
${pathsMarkup}${pillsMarkup}  </g>
  <g id="02_Tables">
${nodesMarkup}  </g>
  <g id="03_Legend" font-family="Consolas, monospace" font-size="9" fill="${sub}">
    <line x1="36" y1="${legendY - 3}" x2="58" y2="${legendY - 3}" stroke="${pal.brand}" stroke-width="2"/>
    <text x="64" y="${legendY}">Active ${isSql ? 'FK (*→1)' : '1:*'}</text>
    <line x1="158" y1="${legendY - 3}" x2="180" y2="${legendY - 3}" stroke="${warnCol}" stroke-width="2" stroke-dasharray="5 3"/>
    <text x="186" y="${legendY}">${isSql ? 'Untrusted / Warning' : 'Bi-Dir / M:M Warning'}</text>
    <line x1="322" y1="${legendY - 3}" x2="344" y2="${legendY - 3}" stroke="${isSql ? errCol : sub}" stroke-width="2" stroke-dasharray="5 3"/>
    <text x="350" y="${legendY}">${isSql ? 'Disabled FK' : 'Inactive (USERELATIONSHIP)'}</text>
    <rect x="524" y="${legendY - 8}" width="10" height="10" rx="2.5" fill="${roleStyles.fact.headBg}" stroke="${roleStyles.fact.stroke}" stroke-width="1"/>
    <text x="539" y="${legendY}">Fact</text>
    <rect x="578" y="${legendY - 8}" width="10" height="10" rx="2.5" fill="${roleStyles.dim.headBg}" stroke="${roleStyles.dim.stroke}" stroke-width="1"/>
    <text x="593" y="${legendY}">Dim</text>
    <rect x="628" y="${legendY - 8}" width="10" height="10" rx="2.5" fill="${roleStyles.date.headBg}" stroke="${roleStyles.date.stroke}" stroke-width="1"/>
    <text x="643" y="${legendY}">Date</text>
    <text x="${W - 36}" y="${legendY}" text-anchor="end">Layout: ${escXml(layout.toUpperCase())} · Drag cards or click pills to edit</text>
  </g>
</svg>
`;
}

// ---------------------------------------------------------------------------
// Two-Way TSV Serializers (visual edits flow right back to Extract & AI Prompt)
// ---------------------------------------------------------------------------
function serializeSqlModelToPaste(model) {
  const cols = ['Schema Name\tTable Name\tColumn Name\tData Type\tIs PK\tIs FK\tIs Nullable\tIs Identity'];
  const rels = ['FK Name\tFrom Schema\tFrom Table\tFrom Column\tTo Schema\tTo Table\tTo Column\tDelete Action\tIs Disabled\tIs Not Trusted'];
  const meta = ['Schema Name\tObject Name\tObject Type\tRow Count\tHas Clustered Index'];
  (model.tables || []).forEach(t => {
    (t.columns || []).forEach(c => {
      cols.push([
        t.schema || c.schema || 'dbo', t.name || c.table, c.name, c.dataType || 'varchar(50)',
        c.isPk ? 'TRUE' : 'FALSE', c.isFk ? 'TRUE' : 'FALSE',
        c.isNullable ? 'TRUE' : 'FALSE', c.isIdentity ? 'TRUE' : 'FALSE'
      ].join('\t'));
    });
    if (t.rowCount !== null || t.objectType === 'VIEW' || t.hasClustered !== null) {
      meta.push([
        t.schema || 'dbo', t.name, t.objectType || 'TABLE',
        t.rowCount !== null && t.rowCount !== undefined ? String(t.rowCount) : 'NULL',
        t.hasClustered === null || t.hasClustered === undefined ? 'NULL' : (t.hasClustered ? 'TRUE' : 'FALSE')
      ].join('\t'));
    }
  });
  (model.relationships || []).forEach(r => {
    rels.push([
      r.fkName, r.fromSchema, r.fromTable, r.fromColumn,
      r.toSchema, r.toTable, r.toColumn,
      r.deleteAction || 'NO_ACTION', r.isDisabled ? 'TRUE' : 'FALSE', r.isNotTrusted ? 'TRUE' : 'FALSE'
    ].join('\t'));
  });
  state.sqlPasteCols = cols.length > 1 ? cols.join('\n') : '';
  state.sqlPasteRels = rels.length > 1 ? rels.join('\n') : '';
  state.sqlPasteMeta = meta.length > 1 ? meta.join('\n') : '';
  state.sqlExtractIsSample = false;
  if (typeof saveSqlHandbookToStorage === 'function') saveSqlHandbookToStorage();
}

function serializeDaxModelToPaste(model) {
  const cols = ['Table Name\tColumn Name\tData Type\tIs Unique\tIs Key\tIs Hidden'];
  const rels = ['Relationship\tFrom Table\tFrom Column\tFrom Cardinality\tTo Table\tTo Column\tTo Cardinality\tCross Filter\tIs Active'];
  (model.tables || []).forEach(t => {
    if (t.role === 'measures') return;
    (t.columns || []).forEach(c => {
      cols.push([
        t.name, c.name, c.dataType || 'String',
        c.isUnique ? 'TRUE' : 'FALSE', c.isKey ? 'TRUE' : 'FALSE', c.isHidden ? 'TRUE' : 'FALSE'
      ].join('\t'));
    });
  });
  (model.relationships || []).forEach(r => {
    rels.push([
      r.name || `${r.fromTable}[${r.fromColumn}] -> ${r.toTable}[${r.toColumn}]`,
      r.fromTable, r.fromColumn, r.fromCard || 'Many',
      r.toTable, r.toColumn, r.toCard || 'One',
      r.crossFilter || 'OneDirection', r.isActive ? 'TRUE' : 'FALSE'
    ].join('\t'));
  });
  state.daxPasteCols = cols.length > 1 ? cols.join('\n') : '';
  state.daxPasteRels = rels.length > 1 ? rels.join('\n') : '';
  state.daxIsSample = false;
  if (typeof saveWorkspaceToStorage === 'function') saveWorkspaceToStorage();
}

function saveErdModel(kind, model) {
  if (kind === 'sql') serializeSqlModelToPaste(model);
  else serializeDaxModelToPaste(model);
}

// ---------------------------------------------------------------------------
// Toolbar Controls (Layout, Detail, Zoom, Reset) & Drag-and-Drop Pointer Engine
// ---------------------------------------------------------------------------
function updateErdToolbarUI(kind) {
  const cfg = getErdCfg(kind);
  const pfx = cfg.isSql ? 'sqlErd' : 'daxErd';
  ['star', 'layers', 'grid'].forEach(v => {
    const b = document.getElementById(`${pfx}Layout${v.charAt(0).toUpperCase() + v.slice(1)}`);
    if (b) b.classList.toggle('active', state[cfg.layoutKey] === v);
  });
  ['keys', 'compact', 'all'].forEach(v => {
    const b = document.getElementById(`${pfx}Detail${v.charAt(0).toUpperCase() + v.slice(1)}`);
    if (b) b.classList.toggle('active', state[cfg.detailKey] === v);
  });
  [['75', '75'], ['fit', 'Fit'], ['100', '100'], ['125', '125']].forEach(([val, suf]) => {
    const b = document.getElementById(`${pfx}Zoom${suf}`);
    if (b) b.classList.toggle('active', state[cfg.zoomKey] === val);
  });
  const frame = document.getElementById(cfg.previewId);
  if (frame) {
    const z = state[cfg.zoomKey] || 'fit';
    if (z === 'fit') { frame.style.width = '100%'; frame.style.minWidth = ''; }
    else {
      const pct = Number(z) || 100;
      frame.style.width = `${Math.round(1160 * pct / 100)}px`;
      frame.style.minWidth = `${Math.round(1160 * pct / 100)}px`;
    }
  }
}

function setErdLayout(kind, layout) {
  if (!['star', 'layers', 'grid'].includes(layout)) return;
  const cfg = getErdCfg(kind);
  state[cfg.layoutKey] = layout;
  state[cfg.posKey] = {};
  cfg.persist();
  render({ skipSlotEditor: true });
  showToast(`Diagram layout set to ${layout.toUpperCase()}`);
}

function setErdDetail(kind, detail) {
  if (!['keys', 'compact', 'all'].includes(detail)) return;
  const cfg = getErdCfg(kind);
  state[cfg.detailKey] = detail;
  cfg.persist();
  render({ skipSlotEditor: true });
}

function setErdZoom(kind, zoom) {
  if (!['75', 'fit', '100', '125'].includes(zoom)) return;
  const cfg = getErdCfg(kind);
  state[cfg.zoomKey] = zoom;
  cfg.persist();
  updateErdToolbarUI(kind);
}

function resetErdLayout(kind) {
  const cfg = getErdCfg(kind);
  state[cfg.posKey] = {};
  state[cfg.selRelKey] = -1;
  cfg.persist();
  render({ skipSlotEditor: true });
  showToast('Reset diagram positions to auto-layout');
}

function setErdNodePosition(kind, key, x, y, skipRender = false) {
  const cfg = getErdCfg(kind);
  if (!state[cfg.posKey] || typeof state[cfg.posKey] !== 'object') state[cfg.posKey] = {};
  state[cfg.posKey][key] = { x: Math.max(20, Math.round(x)), y: Math.max(56, Math.round(y)) };
  if (!skipRender) {
    cfg.persist();
    render({ skipSlotEditor: true });
  }
}

function attachErdDragHandlers(kind) {
  const cfg = getErdCfg(kind);
  const frame = document.getElementById(cfg.previewId);
  if (!frame || !frame.addEventListener || (frame.dataset && frame.dataset.dragBound === '1')) return;
  if (frame.dataset) frame.dataset.dragBound = '1';

  let drag = null;
  let rafId = 0;

  const paintDragFrame = () => {
    rafId = 0;
    if (!drag) return;
    const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
    const model = cfg.getModel();
    frame.innerHTML = buildUnifiedErdSVG(kind, model, pal, state.mode === 'dark', `${kind}erdview_${state.mode}_`, { interactive: true });
  };

  frame.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType !== 'touch') return;
    const relHit = e.target && e.target.closest ? e.target.closest('.erd-rel-pill') : null;
    if (relHit) return;
    const node = e.target && e.target.closest ? e.target.closest('.erd-node') : null;
    if (!node) return;
    const svg = frame.querySelector ? frame.querySelector('svg') : null;
    if (!svg || !svg.getBoundingClientRect) return;
    const key = node.getAttribute('data-erd-key');
    if (!key) return;

    const shell = node.querySelector ? node.querySelector('rect.erd-card-shell') : null;
    const startNodeX = shell ? parseFloat(shell.getAttribute('x')) || 40 : 40;
    const startNodeY = shell ? parseFloat(shell.getAttribute('y')) || 72 : 72;
    const vb = (svg.getAttribute('viewBox') || '0 0 1160 520').split(/\s+/).map(Number);
    const rect = svg.getBoundingClientRect();
    const scaleX = rect.width ? (vb[2] || 1160) / rect.width : 1;
    const scaleY = rect.height ? (vb[3] || 520) / rect.height : 1;

    drag = {
      key,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startNodeX,
      startNodeY,
      scaleX,
      scaleY,
      moved: false,
      pointerId: e.pointerId
    };
    if (node.classList) node.classList.add('dragging');
    if (frame.setPointerCapture && e.pointerId !== undefined) {
      try { frame.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  frame.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const rawDx = e.clientX - drag.startClientX;
    const rawDy = e.clientY - drag.startClientY;
    if (!drag.moved && Math.hypot(rawDx, rawDy) < 5) return;
    drag.moved = true;
    const step = e.shiftKey ? 4 : ERD_SNAP_GRID;
    const nx = Math.max(20, Math.round((drag.startNodeX + rawDx * drag.scaleX) / step) * step);
    const ny = Math.max(56, Math.round((drag.startNodeY + rawDy * drag.scaleY) / step) * step);
    setErdNodePosition(kind, drag.key, nx, ny, true);
    if (!rafId) {
      if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(paintDragFrame);
      else paintDragFrame();
    }
  });

  const finishDrag = () => {
    if (!drag) return;
    const finished = drag;
    drag = null;
    if (rafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(rafId); rafId = 0; }
    if (finished.moved) {
      state[cfg.selTableKey] = finished.key;
      state[cfg.selRelKey] = -1;
      cfg.persist();
      render({ skipSlotEditor: true });
    } else {
      state[cfg.selRelKey] = -1;
      if (cfg.isSql) selectSqlErdTable(finished.key);
      else selectErdTable(finished.key);
    }
  };
  frame.addEventListener('pointerup', finishDrag);
  frame.addEventListener('pointercancel', finishDrag);
}

// ---------------------------------------------------------------------------
// Inline Composers (+ Table / + Link) & Relationship Selection Bar
// ---------------------------------------------------------------------------
function openErdComposer(kind, mode) {
  const cfg = getErdCfg(kind);
  state[cfg.compKey] = state[cfg.compKey] === mode ? '' : mode;
  state[cfg.selRelKey] = -1;
  renderErdComposer(kind, cfg.getModel());
}

function closeErdComposer(kind) {
  const cfg = getErdCfg(kind);
  state[cfg.compKey] = '';
  state[cfg.selRelKey] = -1;
  renderErdComposer(kind, cfg.getModel());
}

function selectErdRel(kind, idx) {
  const cfg = getErdCfg(kind);
  state[cfg.compKey] = '';
  state[cfg.selRelKey] = state[cfg.selRelKey] === idx ? -1 : idx;
  render({ skipSlotEditor: true });
}

function populateErdLinkCols(kind, side) {
  const cfg = getErdCfg(kind);
  const model = cfg.getModel();
  const tblSel = document.getElementById(`${kind}Rel${side}Tbl`);
  const colSel = document.getElementById(`${kind}Rel${side}Col`);
  if (!tblSel || !colSel) return;
  const tbl = model.tables.find(t => cfg.tableKeyOf(t) === tblSel.value);
  const cols = tbl ? tbl.columns : [];
  colSel.innerHTML = cols.map(c => `<option value="${escXml(c.name)}">${escXml(c.name)}</option>`).join('') || '<option value="">(no cols)</option>';
}

function renderErdComposer(kind, model) {
  const cfg = getErdCfg(kind);
  const el = document.getElementById(cfg.composerId);
  if (!el) return;
  const mode = state[cfg.compKey] || '';
  const relIdx = typeof state[cfg.selRelKey] === 'number' ? state[cfg.selRelKey] : -1;

  if (relIdx >= 0 && model.relationships[relIdx]) {
    const r = model.relationships[relIdx];
    const lbl = cfg.isSql
      ? `${r.fkName}: [${r.fromSchema}].[${r.fromTable}].${r.fromColumn} (*) → [${r.toSchema}].[${r.toTable}].${r.toColumn} (1)`
      : `${r.fromTable}[${r.fromColumn}] (${r.fromCard}) → ${r.toTable}[${r.toColumn}] (${r.toCard})`;
    el.style.display = 'flex';
    el.innerHTML = `
      <div class="erd-composer-head">
        <strong>Edit Relationship</strong>
        <span class="erd-rel-badge">${escXml(lbl)}</span>
        <div class="u-flex-wrap u-gap-2 u-ml-auto">
          ${cfg.isSql
            ? `<button type="button" class="btn btn-sm" onclick="toggleErdRelFlag('sql', ${relIdx}, 'disabled')">${r.isDisabled ? 'Enable FK' : 'Disable FK'}</button>
               <button type="button" class="btn btn-sm" onclick="toggleErdRelFlag('sql', ${relIdx}, 'trusted')">${r.isNotTrusted ? 'Mark Trusted' : 'Mark Untrusted'}</button>`
            : `<button type="button" class="btn btn-sm" onclick="toggleErdRelFlag('dax', ${relIdx}, 'active')">${r.isActive ? 'Set Inactive' : 'Set Active'}</button>
               <button type="button" class="btn btn-sm" onclick="toggleErdRelFlag('dax', ${relIdx}, 'cross')">${/both|bi/i.test(r.crossFilter) ? 'Set 1-Way' : 'Set Bi-Dir'}</button>`}
          <button type="button" class="btn btn-sm" onclick="swapErdRelDirection('${kind}', ${relIdx})">Swap &harr;</button>
          <button type="button" class="btn btn-sm erd-btn-danger" onclick="deleteErdRel('${kind}', ${relIdx})">Delete Link</button>
          <button type="button" class="task-mini-btn" onclick="closeErdComposer('${kind}')">Done</button>
        </div>
      </div>`;
    return;
  }

  if (!mode) { el.style.display = 'none'; el.innerHTML = ''; return; }
  el.style.display = 'flex';

  if (mode === 'table') {
    const defSchema = cfg.isSql ? (model.schemas[0] || 'gold') : '';
    const roles = cfg.isSql
      ? ['fact', 'dim', 'date', 'bronze', 'silver', 'gold', 'view']
      : ['fact', 'dim', 'date', 'bridge'];
    const types = cfg.isSql
      ? ['int', 'bigint', 'varchar(50)', 'nvarchar(120)', 'decimal(18,2)', 'date', 'datetime2', 'bit']
      : ['Integer', 'String', 'Decimal', 'DateTime', 'Boolean'];
    el.innerHTML = `
      <div class="erd-composer-head">
        <strong>+ Add New Table</strong>
        <button type="button" class="task-mini-btn u-ml-auto" onclick="closeErdComposer('${kind}')">Cancel</button>
      </div>
      <div class="erd-composer-grid">
        ${cfg.isSql ? `<div class="field"><label for="${kind}NewTblSchema">Schema</label><input id="${kind}NewTblSchema" class="text-input pb-cell-mono" value="${escXml(defSchema)}" placeholder="gold" /></div>` : ''}
        <div class="field"><label for="${kind}NewTblName">Table Name</label><input id="${kind}NewTblName" class="text-input pb-cell-mono" placeholder="${cfg.isSql ? 'dim_Channel' : 'dim_Channel'}" /></div>
        <div class="field"><label for="${kind}NewTblRole">Role</label><select id="${kind}NewTblRole" class="select-input">${roles.map(r => `<option value="${r}">${r.toUpperCase()}</option>`).join('')}</select></div>
        <div class="field"><label for="${kind}NewTblPk">First / PK Column</label><input id="${kind}NewTblPk" class="text-input pb-cell-mono" value="id_key" placeholder="table_key" /></div>
        <div class="field"><label for="${kind}NewTblType">Data Type</label><select id="${kind}NewTblType" class="select-input">${types.map(tp => `<option value="${tp}">${tp}</option>`).join('')}</select></div>
        <div class="erd-composer-actions">
          <button type="button" class="btn btn-sm btn-primary" onclick="submitAddErdTable('${kind}')">Add Table</button>
        </div>
      </div>`;
    return;
  }

  // mode === 'rel'
  const tbls = model.tables.filter(t => t.role !== 'measures' && t.columns.length > 0);
  if (tbls.length < 2) {
    el.innerHTML = `<div class="erd-composer-head"><strong>+ Add Relationship</strong><span class="sec-meta">Add at least 2 tables with columns first.</span><button type="button" class="task-mini-btn u-ml-auto" onclick="closeErdComposer('${kind}')">Close</button></div>`;
    return;
  }
  const tOpts = (defIdx) => tbls.map((t, i) => {
    const k = cfg.tableKeyOf(t);
    return `<option value="${escXml(k)}"${i === defIdx ? ' selected' : ''}>${escXml(k)}</option>`;
  }).join('');
  const cOpts = (t) => (t ? t.columns : []).map(c => `<option value="${escXml(c.name)}">${escXml(c.name)}</option>`).join('');

  el.innerHTML = `
    <div class="erd-composer-head">
      <strong>+ Add ${cfg.isSql ? 'Foreign Key' : 'Relationship'}</strong>
      <button type="button" class="task-mini-btn u-ml-auto" onclick="closeErdComposer('${kind}')">Cancel</button>
    </div>
    <div class="erd-composer-grid">
      <div class="field"><label for="${kind}RelFromTbl">From Table (Many / Child)</label><select id="${kind}RelFromTbl" class="select-input" onchange="populateErdLinkCols('${kind}','From')">${tOpts(0)}</select></div>
      <div class="field"><label for="${kind}RelFromCol">From Column</label><select id="${kind}RelFromCol" class="select-input">${cOpts(tbls[0])}</select></div>
      <div class="field"><label for="${kind}RelToTbl">To Table (One / Parent)</label><select id="${kind}RelToTbl" class="select-input" onchange="populateErdLinkCols('${kind}','To')">${tOpts(1)}</select></div>
      <div class="field"><label for="${kind}RelToCol">To Column</label><select id="${kind}RelToCol" class="select-input">${cOpts(tbls[1])}</select></div>
      ${cfg.isSql
        ? `<div class="field"><label for="sqlRelFkName">FK Name (Optional)</label><input id="sqlRelFkName" class="text-input pb-cell-mono" placeholder="Auto FK_From_To" /></div>`
        : `<div class="field"><label for="daxRelCross">Cross Filter</label><select id="daxRelCross" class="select-input"><option value="OneDirection">OneDirection (Recommended)</option><option value="Both">Both (Bi-Dir)</option></select></div>`}
      <div class="erd-composer-actions">
        <button type="button" class="btn btn-sm btn-primary" onclick="submitAddErdRel('${kind}')">Add Link</button>
      </div>
    </div>`;
}

// ---------------------------------------------------------------------------
// CRUD Mutations (Table, Column, Relationship) with Two-Way Sync
// ---------------------------------------------------------------------------
function submitAddErdTable(kind) {
  const cfg = getErdCfg(kind);
  const nameIn = document.getElementById(`${kind}NewTblName`);
  const roleIn = document.getElementById(`${kind}NewTblRole`);
  const pkIn = document.getElementById(`${kind}NewTblPk`);
  const typeIn = document.getElementById(`${kind}NewTblType`);
  const rawName = (nameIn ? nameIn.value : '').trim().replace(/[\[\]\t\r\n]/g, '');
  if (!rawName) { showToast('Enter a table name first'); return; }
  const role = roleIn ? roleIn.value : 'dim';
  const pkName = ((pkIn ? pkIn.value : '').trim() || 'id_key').replace(/[\[\]\t\r\n]/g, '');
  const pkType = typeIn ? typeIn.value : (cfg.isSql ? 'int' : 'Integer');
  const model = cfg.getModel();

  if (cfg.isSql) {
    const schemaIn = document.getElementById(`${kind}NewTblSchema`);
    const rawSchema = ((schemaIn ? schemaIn.value : '').trim() || (role === 'bronze' ? 'bronze' : role === 'silver' ? 'silver' : 'gold')).replace(/[\[\]\t\r\n]/g, '');
    const fullName = `${rawSchema}.${rawName}`;
    if (model.tables.some(t => t.fullName.toLowerCase() === fullName.toLowerCase())) {
      showToast(`Table [${rawSchema}].[${rawName}] already exists`);
      return;
    }
    const newTbl = {
      fullName, schema: rawSchema, name: rawName, role,
      objectType: role === 'view' ? 'VIEW' : 'TABLE',
      rowCount: null, hasClustered: role === 'view' ? null : true,
      columns: [{ schema: rawSchema, table: rawName, fullTable: fullName, name: pkName, dataType: pkType, isPk: role !== 'view', isFk: false, isNullable: role === 'view', isIdentity: false }]
    };
    model.tables.push(newTbl);
    if (!state.sqlErdRoles || typeof state.sqlErdRoles !== 'object') state.sqlErdRoles = {};
    state.sqlErdRoles[fullName] = role;
    state.sqlErdSelectedTable = fullName;
  } else {
    if (model.tables.some(t => t.name.toLowerCase() === rawName.toLowerCase())) {
      showToast(`Table ${rawName} already exists`);
      return;
    }
    model.tables.push({
      name: rawName, role, measures: [],
      columns: [{ table: rawName, name: pkName, dataType: pkType, isUnique: true, isKey: true, isHidden: role === 'fact' }]
    });
    if (!state.daxErdRoles || typeof state.daxErdRoles !== 'object') state.daxErdRoles = {};
    state.daxErdRoles[rawName] = role;
    state.erdSelectedTable = rawName;
  }
  state[cfg.compKey] = '';
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
  showToast(`Added table ${rawName} to diagram`);
}

function submitAddErdRel(kind) {
  const cfg = getErdCfg(kind);
  const fTbl = (document.getElementById(`${kind}RelFromTbl`) || {}).value || '';
  const fCol = (document.getElementById(`${kind}RelFromCol`) || {}).value || '';
  const tTbl = (document.getElementById(`${kind}RelToTbl`) || {}).value || '';
  const tCol = (document.getElementById(`${kind}RelToCol`) || {}).value || '';
  if (!fTbl || !tTbl || !fCol || !tCol) { showToast('Pick From & To tables and columns'); return; }
  if (fTbl === tTbl && fCol === tCol) { showToast('Cannot link a column to itself'); return; }
  const model = cfg.getModel();

  if (cfg.isSql) {
    const fObj = model.tables.find(t => t.fullName === fTbl);
    const tObj = model.tables.find(t => t.fullName === tTbl);
    if (!fObj || !tObj) return;
    const fkIn = document.getElementById('sqlRelFkName');
    const fkName = ((fkIn ? fkIn.value : '').trim() || `FK_${fObj.name}_${tObj.name}`).replace(/[\t\r\n]/g, '');
    model.relationships.push({
      fkName, fromSchema: fObj.schema, fromTable: fObj.name, fromFull: fObj.fullName, fromColumn: fCol,
      toSchema: tObj.schema, toTable: tObj.name, toFull: tObj.fullName, toColumn: tCol,
      deleteAction: 'NO_ACTION', isDisabled: false, isNotTrusted: false
    });
    const colObj = fObj.columns.find(c => c.name === fCol);
    if (colObj) colObj.isFk = true;
  } else {
    const cross = (document.getElementById('daxRelCross') || {}).value || 'OneDirection';
    model.relationships.push({
      name: `${fTbl}[${fCol}] -> ${tTbl}[${tCol}]`,
      fromTable: fTbl, fromColumn: fCol, fromCard: 'Many',
      toTable: tTbl, toColumn: tCol, toCard: 'One',
      crossFilter: cross, isActive: true
    });
  }
  state[cfg.compKey] = '';
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
  showToast(`Added relationship ${fTbl}.${fCol} → ${tTbl}.${tCol}`);
}

function addErdColumn(kind, tblKey) {
  const cfg = getErdCfg(kind);
  const nameEl = document.getElementById(`${kind}AddColName`);
  const typeEl = document.getElementById(`${kind}AddColType`);
  const pkEl = document.getElementById(`${kind}AddColPk`);
  const flagEl = document.getElementById(`${kind}AddColFlag`);
  const colName = (nameEl ? nameEl.value : '').trim().replace(/[\[\]\t\r\n]/g, '');
  if (!colName) { showToast('Enter a column name'); return; }
  const model = cfg.getModel();
  const tbl = model.tables.find(t => cfg.tableKeyOf(t) === tblKey);
  if (!tbl) return;
  if (tbl.columns.some(c => c.name.toLowerCase() === colName.toLowerCase())) {
    showToast(`Column ${colName} already exists in ${tblKey}`);
    return;
  }
  const dt = (typeEl ? typeEl.value : '') || (cfg.isSql ? 'varchar(50)' : 'String');
  const isPk = Boolean(pkEl && pkEl.checked);
  const flag = Boolean(flagEl && flagEl.checked);
  if (cfg.isSql) {
    tbl.columns.push({ schema: tbl.schema, table: tbl.name, fullTable: tbl.fullName, name: colName, dataType: dt, isPk, isFk: flag, isNullable: !isPk, isIdentity: false });
  } else {
    tbl.columns.push({ table: tbl.name, name: colName, dataType: dt, isUnique: isPk, isKey: isPk, isHidden: flag });
  }
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
  showToast(`Added column ${colName}`);
}

function toggleErdColFlag(kind, tblKey, colName, flag) {
  const cfg = getErdCfg(kind);
  const model = cfg.getModel();
  const tbl = model.tables.find(t => cfg.tableKeyOf(t) === tblKey);
  const col = tbl ? tbl.columns.find(c => c.name === colName) : null;
  if (!col) return;
  if (flag === 'pk') {
    if (cfg.isSql) { col.isPk = !col.isPk; if (col.isPk) col.isNullable = false; }
    else { col.isKey = !col.isKey; if (col.isKey) col.isUnique = true; }
  } else if (flag === 'fk' && cfg.isSql) {
    col.isFk = !col.isFk;
  } else if (flag === 'null' && cfg.isSql) {
    col.isNullable = !col.isNullable;
  } else if (flag === 'hid' && !cfg.isSql) {
    col.isHidden = !col.isHidden;
  }
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
}

function deleteErdColumn(kind, tblKey, colName) {
  const cfg = getErdCfg(kind);
  const model = cfg.getModel();
  const tbl = model.tables.find(t => cfg.tableKeyOf(t) === tblKey);
  if (!tbl) return;
  tbl.columns = tbl.columns.filter(c => c.name !== colName);
  if (cfg.isSql) {
    model.relationships = model.relationships.filter(r => !(r.fromFull === tblKey && r.fromColumn === colName) && !(r.toFull === tblKey && r.toColumn === colName));
  } else {
    model.relationships = model.relationships.filter(r => !(r.fromTable === tblKey && r.fromColumn === colName) && !(r.toTable === tblKey && r.toColumn === colName));
  }
  state[cfg.selRelKey] = -1;
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
  showToast(`Removed column ${colName}`);
}

function renameErdTable(kind, oldKey) {
  const cfg = getErdCfg(kind);
  const newNameEl = document.getElementById(`${kind}RenameTbl`);
  const newSchemaEl = document.getElementById(`${kind}RenameSchema`);
  const rawName = (newNameEl ? newNameEl.value : '').trim().replace(/[\[\]\t\r\n]/g, '');
  if (!rawName) { showToast('Table name cannot be empty'); return; }
  const model = cfg.getModel();
  const tbl = model.tables.find(t => cfg.tableKeyOf(t) === oldKey);
  if (!tbl) return;

  if (cfg.isSql) {
    const rawSchema = ((newSchemaEl ? newSchemaEl.value : '').trim() || tbl.schema || 'dbo').replace(/[\[\]\t\r\n]/g, '');
    const newFull = `${rawSchema}.${rawName}`;
    if (newFull === oldKey) return;
    if (model.tables.some(t => t.fullName === newFull)) { showToast(`${newFull} already exists`); return; }
    tbl.schema = rawSchema; tbl.name = rawName; tbl.fullName = newFull;
    tbl.columns.forEach(c => { c.schema = rawSchema; c.table = rawName; c.fullTable = newFull; });
    model.relationships.forEach(r => {
      if (r.fromFull === oldKey) { r.fromSchema = rawSchema; r.fromTable = rawName; r.fromFull = newFull; }
      if (r.toFull === oldKey) { r.toSchema = rawSchema; r.toTable = rawName; r.toFull = newFull; }
    });
    if (state.sqlErdPositions && state.sqlErdPositions[oldKey]) {
      state.sqlErdPositions[newFull] = state.sqlErdPositions[oldKey];
      delete state.sqlErdPositions[oldKey];
    }
    if (state.sqlErdRoles && state.sqlErdRoles[oldKey]) {
      state.sqlErdRoles[newFull] = state.sqlErdRoles[oldKey];
      delete state.sqlErdRoles[oldKey];
    }
    state.sqlErdSelectedTable = newFull;
  } else {
    if (rawName === oldKey) return;
    if (model.tables.some(t => t.name === rawName)) { showToast(`${rawName} already exists`); return; }
    tbl.name = rawName;
    tbl.columns.forEach(c => { c.table = rawName; });
    model.relationships.forEach(r => {
      if (r.fromTable === oldKey) r.fromTable = rawName;
      if (r.toTable === oldKey) r.toTable = rawName;
      r.name = `${r.fromTable}[${r.fromColumn}] -> ${r.toTable}[${r.toColumn}]`;
    });
    if (state.daxErdPositions && state.daxErdPositions[oldKey]) {
      state.daxErdPositions[rawName] = state.daxErdPositions[oldKey];
      delete state.daxErdPositions[oldKey];
    }
    if (state.daxErdRoles && state.daxErdRoles[oldKey]) {
      state.daxErdRoles[rawName] = state.daxErdRoles[oldKey];
      delete state.daxErdRoles[oldKey];
    }
    state.erdSelectedTable = rawName;
  }
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
  showToast(`Renamed table to ${cfg.isSql ? state.sqlErdSelectedTable : rawName}`);
}

function deleteErdTable(kind, tblKey) {
  const cfg = getErdCfg(kind);
  const model = cfg.getModel();
  model.tables = model.tables.filter(t => cfg.tableKeyOf(t) !== tblKey);
  if (cfg.isSql) {
    model.relationships = model.relationships.filter(r => r.fromFull !== tblKey && r.toFull !== tblKey);
  } else {
    model.relationships = model.relationships.filter(r => r.fromTable !== tblKey && r.toTable !== tblKey);
  }
  if (state[cfg.posKey] && state[cfg.posKey][tblKey]) delete state[cfg.posKey][tblKey];
  const roleKey = cfg.isSql ? 'sqlErdRoles' : 'daxErdRoles';
  if (state[roleKey] && state[roleKey][tblKey]) delete state[roleKey][tblKey];
  state[cfg.selTableKey] = '';
  state[cfg.selRelKey] = -1;
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
  showToast(`Deleted table ${tblKey}`);
}

function setErdTableRole(kind, tblKey, role) {
  const cfg = getErdCfg(kind);
  const allowed = cfg.isSql
    ? ['fact', 'dim', 'date', 'bridge', 'bronze', 'silver', 'gold', 'view', 'table']
    : ['fact', 'dim', 'date', 'bridge'];
  if (!allowed.includes(role)) return;
  const roleKey = cfg.isSql ? 'sqlErdRoles' : 'daxErdRoles';
  if (!state[roleKey] || typeof state[roleKey] !== 'object') state[roleKey] = {};
  state[roleKey][tblKey] = role;
  cfg.persist();
  render({ skipSlotEditor: true });
  showToast(`Set ${tblKey} role to ${role.toUpperCase()}`);
}

function toggleErdRelFlag(kind, idx, flag) {
  const cfg = getErdCfg(kind);
  const model = cfg.getModel();
  const r = model.relationships[idx];
  if (!r) return;
  if (cfg.isSql) {
    if (flag === 'disabled') r.isDisabled = !r.isDisabled;
    if (flag === 'trusted') r.isNotTrusted = !r.isNotTrusted;
  } else {
    if (flag === 'active') r.isActive = !r.isActive;
    if (flag === 'cross') r.crossFilter = /both|bi/i.test(r.crossFilter) ? 'OneDirection' : 'Both';
  }
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
}

function swapErdRelDirection(kind, idx) {
  const cfg = getErdCfg(kind);
  const model = cfg.getModel();
  const r = model.relationships[idx];
  if (!r) return;
  if (cfg.isSql) {
    [r.fromSchema, r.toSchema] = [r.toSchema, r.fromSchema];
    [r.fromTable, r.toTable] = [r.toTable, r.fromTable];
    [r.fromFull, r.toFull] = [r.toFull, r.fromFull];
    [r.fromColumn, r.toColumn] = [r.toColumn, r.fromColumn];
  } else {
    [r.fromTable, r.toTable] = [r.toTable, r.fromTable];
    [r.fromColumn, r.toColumn] = [r.toColumn, r.fromColumn];
    r.name = `${r.fromTable}[${r.fromColumn}] -> ${r.toTable}[${r.toColumn}]`;
  }
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
  showToast('Swapped relationship direction');
}

function deleteErdRel(kind, idx) {
  const cfg = getErdCfg(kind);
  const model = cfg.getModel();
  const removed = model.relationships[idx];
  if (!removed) return;
  model.relationships.splice(idx, 1);
  if (cfg.isSql) {
    const stillUsed = model.relationships.some(r => r.fromFull === removed.fromFull && r.fromColumn === removed.fromColumn);
    if (!stillUsed) {
      const ft = model.tables.find(t => t.fullName === removed.fromFull);
      const fc = ft ? ft.columns.find(c => c.name === removed.fromColumn) : null;
      if (fc) fc.isFk = false;
    }
  }
  state[cfg.selRelKey] = -1;
  saveErdModel(kind, model);
  render({ skipSlotEditor: true });
  showToast('Deleted relationship');
}

function buildErdSVG(model, pal, isDark, uidPrefix = 'erd_', opts = {}) {
  return buildUnifiedErdSVG('dax', model, pal, isDark, uidPrefix, opts);
}

function summarizeModelForPrompt(model) {
  const dataTables = model.tables.filter(t => t.columns.length > 0 && t.role !== 'measures');
  const factTables = dataTables.filter(t => t.role === 'fact' || t.role === 'bridge');
  const dateTables = dataTables.filter(t => t.role === 'date');
  const dimTables = dataTables.filter(t => t.role === 'dim');
  const primaryFact = factTables[0] || dataTables[0] || null;
  const primaryDate = dateTables[0] || null;

  const isNumericType = (dt) => /int|dec|double|float|curr|num|money|real/i.test(dt || '');
  const isTextType = (dt) => /str|text|char/i.test(dt || '');
  const isSortOrKey = (name) => /(key|sort|id|number|code|idx)$/i.test(name);

  const factCols = primaryFact ? primaryFact.columns.filter(c => !c.isHidden && !c.isKey) : [];
  const numericFactCols = factCols.filter(c => isNumericType(c.dataType) && !isSortOrKey(c.name) && !/^is_/i.test(c.name));
  const tier1Re = /revenue|sales|amount|income|salary|profit|margin|cost|risk|score|tenure|years|satisfaction|performance|hike|balance|qty|quantity|budget|spend|price/i;
  const tier2Re = /age|rate|distance|hours|count|days|training|companies|level/i;
  const preferredMetrics = [
    ...numericFactCols.filter(c => tier1Re.test(c.name)),
    ...numericFactCols.filter(c => !tier1Re.test(c.name) && tier2Re.test(c.name)),
    ...numericFactCols.filter(c => !tier1Re.test(c.name) && !tier2Re.test(c.name))
  ];
  const topMetrics = preferredMetrics.slice(0, 6).map(c => c.name);

  const dimAttrs = [];
  for (const d of dimTables) {
    const attrs = d.columns.filter(c => !c.isHidden && !c.isKey && isTextType(c.dataType) && !isSortOrKey(c.name));
    if (attrs.length) {
      const best = attrs.find(c => /department|role|category|segment|region|country|product|customer|band|overtime|status|gender|channel|tier|type/i.test(c.name)) || attrs[0];
      dimAttrs.push(`${d.name}[${best.name}]`);
    }
  }

  const inactiveRels = model.relationships.filter(r => !r.isActive);
  const dateColObj = model.columns.find(c => primaryDate && c.table === primaryDate.name && (/date/i.test(c.dataType) || /^date$/i.test(c.name)))
    || model.columns.find(c => /date/i.test(c.dataType));
  const dateColRef = dateColObj ? `${dateColObj.table}[${dateColObj.name}]` : '';

  const nonVisualMeasures = model.measures.filter(m => !/html|svg|css|color|hex/i.test(m.name));
  const headlineRe = /^(total|active|attrition|retention|gross|net|avg|average|revenue|sales|margin|count|order)/i;
  const prioritizedMeas = [
    ...nonVisualMeasures.filter(m => headlineRe.test(m.name)),
    ...nonVisualMeasures.filter(m => !headlineRe.test(m.name))
  ];
  const existingNames = prioritizedMeas.slice(0, 4).map(m => `[${m.name}]`);

  return {
    dataTables, factTables, dimTables, dateTables, primaryFact, primaryDate,
    topMetrics, dimAttrs, inactiveRels, dateColRef, existingNames,
    hasDate: Boolean(primaryDate || dateColRef)
  };
}

function generateSchemaAiTask(model, goal) {
  if (state.daxIsSample && goal === 'new_dax') return SAMPLE_AI_TASK;
  const s = summarizeModelForPrompt(model);
  if (!s.primaryFact) return '';

  const factLabel = s.factTables.length ? s.factTables.map(t => t.name).join(', ') : s.primaryFact.name;
  const dimList = s.dimTables.length ? s.dimTables.map(t => t.name).join(', ') : 'the model dimensions';
  const dimAttrPair = s.dimAttrs.slice(0, 2).join(' and ') || dimList;
  const metricList = s.topMetrics.length ? s.topMetrics.slice(0, 3).join(', ') : 'key fact metrics';
  const dateClause = s.hasDate
    ? `, plus Time Intelligence (YTD, Prior Year, YoY %, Rolling 12M) anchored on ${s.dateColRef || s.primaryDate.name}`
    : '';

  if (goal === 'audit_dax') {
    return `Audit all ${model.measures.length} existing measures for ${factLabel} — flag empty/broken formulas, duplicate logic, unsafe "/" division, filter-context bugs, and slow iterators, and return clean refactored DAX.`;
  }
  if (goal === 'model_review') {
    return `Review the ${factLabel} Star Schema (${model.relationships.length} relationship(s), dimensions: ${dimList}) — check key hiding, sort-by-column pairs, filter direction, and whether a dedicated Date or bridge table is needed.`;
  }
  if (goal === 'canvas_kpis') {
    return `Map the dashboard KPI slots below to the real tables and columns in ${factLabel} (${dimList}), reusing existing measures where possible and replacing any placeholder KPI concepts with domain-accurate metrics.`;
  }

  if (model.measures.length > 0) {
    const reuseNote = s.existingNames.length ? ` (reusing existing measures like ${s.existingNames.join(', ')} rather than duplicating them)` : '';
    return `Extend the ${factLabel} semantic model (dimensions: ${dimList}) with high-impact executive DAX measures${reuseNote}. Include segment share (% of total via REMOVEFILTERS), Top/Bottom rankings by ${dimAttrPair}, comparative variance/gap metrics across ${metricList}${dateClause}, and conditional KPI status indicators.`;
  }
  return `Create a foundational executive KPI measure suite for ${factLabel} (key fields: ${metricList}) sliced by ${dimList} — including base aggregations, rates/averages, % of total shares, Top/Bottom rankings by ${dimAttrPair}${dateClause}, and conditional KPI status indicators.`;
}

function getEffectiveAiTask(model) {
  if (state.aiTaskCustom) return state.aiTask;
  return generateSchemaAiTask(model, state.aiGoal);
}

function buildQuickPrompts(model) {
  const s = summarizeModelForPrompt(model);
  if (!s.primaryFact) {
    return [
      { label: 'Core KPI Suite', text: 'Create foundational executive KPI measures (totals, averages, ratios, and safe DIVIDE percentages) for this semantic model.' },
      { label: 'Time Intelligence', text: 'Create YTD, MTD, Prior Year (PY), YoY %, and Rolling 12M measures using the model Date table.' },
      { label: 'Top N & % Share', text: 'Build Top 10 ranking, % of Total (REMOVEFILTERS), and cumulative Pareto share measures with HASONEVALUE() guards.' },
      { label: 'KPI Status & Colors', text: `Build dynamic KPI status labels, arrow variance formatting, and hex color measures synced to brand accent ${state.color}.` }
    ];
  }

  const factName = s.primaryFact.name;
  const topDim = s.dimAttrs[0] || (s.dimTables[0] ? s.dimTables[0].name : factName);
  const topDims = s.dimAttrs.slice(0, 3).join(', ') || (s.dimTables.map(t => t.name).join(', ') || factName);
  const topMetric = s.topMetrics[0] || 'key metrics';
  const primaryMeas = s.existingNames[0] || `base ${factName} metrics`;
  const chips = [];

  if (s.hasDate) {
    chips.push({
      label: 'Time Intel Suite',
      text: `Create YTD, MTD, QTD, Prior Year (PY), YoY %, and Rolling 12M measures for ${primaryMeas} in ${factName} using ${s.dateColRef || s.primaryDate.name}.`
    });
  } else {
    chips.push({
      label: 'Segment % Shares',
      text: `Create % of Total and within-group share measures for ${primaryMeas} across ${topDims} using CALCULATE() + REMOVEFILTERS().`
    });
  }

  chips.push({
    label: 'Top N & Ranking',
    text: `Build Top/Bottom 5 rankings, % of Total share, and Pareto cumulative share by ${topDim} based on ${primaryMeas} with HASONEVALUE() total-row guards.`
  });

  if (model.measures.length > 0) {
    chips.push({
      label: 'Gap & Cohort Variance',
      text: `Using my ${model.measures.length} existing measures (such as ${s.existingNames.slice(0, 3).join(', ')}), create cohort comparison, variance vs overall benchmark, and outlier/risk segmentation measures for ${factName}.`
    });
  } else {
    chips.push({
      label: 'Core KPI Foundation',
      text: `Write clean base aggregation, average, distinct-count, and ratio measures for ${factName} covering ${s.topMetrics.join(', ') || topMetric}.`
    });
  }

  if (s.inactiveRels.length > 0) {
    const r0 = s.inactiveRels[0];
    chips.push({
      label: 'Role-Playing (USERELATIONSHIP)',
      text: `Create alternate-role measures activating the inactive relationship ${r0.fromTable}[${r0.fromColumn}] -> ${r0.toTable}[${r0.toColumn}] using USERELATIONSHIP().`
    });
  } else {
    chips.push({
      label: 'KPI Cards & Dynamic Titles',
      text: `Build conditional KPI status labels, threshold hex color measures (brand accent ${state.color}), and slicer-aware dynamic report titles for ${factName} filtered by ${topDim}.`
    });
  }

  return chips;
}

function buildAiPrompt(model) {
  const g = state.aiGuardrails;
  const tpl = TEMPLATES[state.tplIndex];
  const audit = auditSemanticModel(model);
  const s = summarizeModelForPrompt(model);
  const effectiveTask = getEffectiveAiTask(model).trim();

  const schemaLines = model.tables.filter(t => t.columns.length > 0).map(t => {
    const cols = t.columns.map(c => {
      const tags = [];
      if (c.isKey) tags.push('PK');
      if (c.isHidden) tags.push('hidden');
      return `${c.name} (${c.dataType}${tags.length ? ', ' + tags.join('/') : ''})`;
    }).join(', ');
    return `- **${t.name}** [${t.role.toUpperCase()}]: ${cols}`;
  }).join('\n') || '- (No columns pasted yet — paste Tab 1 INFO.VIEW.COLUMNS() output first)';

  const relLines = model.relationships.map(r =>
    `- ${r.fromTable}[${r.fromColumn}] (${r.fromCard}) -> ${r.toTable}[${r.toColumn}] (${r.toCard}) | CrossFilter: ${r.crossFilter} | Active: ${r.isActive ? 'TRUE' : 'FALSE (use USERELATIONSHIP)'}`
  ).join('\n') || '- (No relationships pasted yet)';

  const measLines = model.measures.map(m => {
    const cleanF = String(m.formula || '').replace(/\r\n/g, '\n').trim();
    const fmt = m.format ? `, Format: ${m.format}` : '';
    if (!cleanF) return `- [${m.name}] (in ${m.table}${fmt}): (empty formula)`;
    if (cleanF.includes('\n') || cleanF.length > 140 || cleanF.includes('`')) {
      const indented = cleanF.split('\n').map(l => '  ' + l).join('\n');
      return `- [${m.name}] (in ${m.table}${fmt}):\n  \`\`\`dax\n${indented}\n  \`\`\``;
    }
    return `- [${m.name}] (in ${m.table}${fmt}): \`${cleanF}\``;
  }).join('\n') || '- (None provided)';

  const rules = [];
  if (g.strictSchema) rules.push('Use ONLY the exact table and column names listed in the schema below — never invent or guess columns.');
  if (g.divide) rules.push('Always use DIVIDE(numerator, denominator, BLANK()) instead of the raw "/" operator.');
  if (g.removefilters) rules.push('Prefer CALCULATE() + REMOVEFILTERS() over deprecated ALL() where appropriate.');
  if (g.measuresTable) rules.push('Place every measure in a dedicated `_Measures` table in valid Power BI Desktop New Measure syntax: `Measure Name =` on line 1 (NEVER put `[ ]` brackets on the left of `=` and NEVER put `//` comments above line 1 — put `// Purpose`, `// Dependencies`, and `// Format` comments AFTER the `=` sign).');
  if (g.starSchema) {
    rules.push(s.inactiveRels.length
      ? 'Follow Star Schema best practices: single-direction 1:* relationships (Dim -> Fact), hidden FKs and surrogate keys, and USERELATIONSHIP() for inactive roles.'
      : 'Follow Star Schema best practices: single-direction 1:* relationships (Dim -> Fact), hidden FKs and surrogate keys, and proper Sort-By columns for banded/label attributes.');
  }
  if (g.noVolatileToday) {
    const dateAnchor = s.dateColRef ? `LASTDATE(${s.dateColRef}) or MAX(${s.dateColRef})` : 'LASTDATE() or MAX(<DateColumn>)';
    rules.push(`Avoid volatile TODAY() or NOW() inside cached measures; anchor relative time windows to ${dateAnchor}.`);
  }

  let objectiveBlock = '';
  let outputFormatBlock = '';
  if (state.aiGoal === 'canvas_kpis') {
    const kpiBullets = state.kpiSlots.map((sl, i) => `  ${i + 1}. **${sl.title}** (Card Subtitle: "${sl.sub}", Target Visual Example: ${sl.val} / ${sl.delta})`).join('\n');
    const timeStep = s.hasDate
      ? `2. Prior Period / PY comparison measure\n3. Variance % measure (with safe DIVIDE)`
      : `2. Overall benchmark or cohort comparison measure\n3. Share / variance % measure (with safe DIVIDE)`;
    objectiveBlock = `### Goal: Build Complete DAX Suite for Active Dashboard Layout ("${tpl.name}")
Generate the production DAX measures required to power EVERY KPI card on my dashboard canvas (if a slot still has a placeholder title, map it to the closest real metric in my schema below):
${kpiBullets}

For each KPI above, provide:
1. Base measure (reusing existing measures from Section 3 when available)
${timeStep}
4. Conditional status label & hex color measure (Brand Accent: ${state.color})
${effectiveTask ? `\nAdditional Notes:\n${effectiveTask}` : ''}`;
    outputFormatBlock = `For each measure, return:
- Clean formatted DAX with \`// Measure\`, \`// Purpose\`, and \`// Dependencies\` comments
- Recommended Display Folder & Format String
- Any filter-context caveats${s.hasDate || s.inactiveRels.length ? ' or required Date Table / USERELATIONSHIP notes' : ''}.`;
  } else if (state.aiGoal === 'audit_dax') {
    objectiveBlock = `### Goal: Audit, Optimize & Refactor Existing DAX Measures
Review every existing measure in Section 3 below against VertiPaq performance, filter context correctness, and Power BI best practices. Identify bugs, duplicates, unsafe divisions, or slow row-by-row iterators, and output refactored drop-in replacements.
${effectiveTask ? `\nFocus Areas:\n${effectiveTask}` : ''}`;
    outputFormatBlock = `Return:
- Summary audit table (Measure, Severity, Issue Found)
- Refactored drop-in DAX for each affected measure with \`// Measure\`, \`// Purpose\`, and \`// Dependencies\` comments
- Recommended Display Folder, Format String, and VertiPaq performance notes.`;
  } else if (state.aiGoal === 'model_review') {
    const warnLines = audit.findings.filter(f => f.sev === 'crit' || f.sev === 'warn').map(f => `- [${f.sev.toUpperCase()}] ${f.title}: ${f.desc}`).join('\n') || '- No automated warnings detected.';
    objectiveBlock = `### Goal: Semantic Model & Star Schema Architecture Review
Evaluate the tables and relationships below, resolve any modeling smells, recommend surrogate/FK hiding, sort-by-column settings, and Power Query refactoring steps.

Automated Pre-Audit Findings (Score ${audit.score}/100):
${warnLines}
${effectiveTask ? `\nSpecific Modeling Questions:\n${effectiveTask}` : ''}`;
    outputFormatBlock = `Return:
- Prioritized architecture findings (Critical / Warning / Optimization)
- Exact table, column hiding, Sort-By-Column, and relationship changes needed
- Power Query or calculated-table recommendations (only if relevant to this model).`;
  } else {
    objectiveBlock = `### Goal: Write Production-Ready DAX Measures
${effectiveTask || 'Write clean, well-documented executive DAX measures tailored strictly to the semantic model below.'}`;
    outputFormatBlock = `For each measure, return:
- Clean formatted DAX with \`// Measure\`, \`// Purpose\`, and \`// Dependencies\` comments
- Recommended Display Folder & Format String
- Any filter-context caveats${s.hasDate || s.inactiveRels.length ? ' or required Date Table / inactive relationship notes' : ''}.`;
  }

  const rulesBlock = rules.length
    ? `\n### Enterprise DAX & Modeling Standards\n${rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}\n`
    : '\n';

  const domCtx = (state.businessDomain !== 'general' && typeof getActiveBusinessDomain === 'function') ? getActiveBusinessDomain() : null;
  const personaLine = domCtx ? domCtx.aiPersona : 'You are a Senior Power BI Developer & Semantic Model Architect.';
  const domainNote = domCtx ? `\n### Business Domain Context (${domCtx.name})\n${domCtx.aiDomainNote}\n` : '';

  return `${personaLine}
${domainNote}
${objectiveBlock}
${rulesBlock}
### 1. Semantic Model — Tables & Columns
${schemaLines}

### 2. Semantic Model — Relationships
${relLines}

### 3. Existing Measures (Reuse — Do Not Duplicate)
${measLines}

### Output Format Required
${outputFormatBlock}`;
}

function humanizeColName(col) {
  let s = String(col || 'Metric')
    .replace(/^(fact|dim|fct|tbl|is)_/i, '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b(Amount|Amt)\b/i, '')
    .trim();
  if (!s) s = String(col || 'Metric').replace(/_/g, ' ');
  return s.replace(/\s+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
}

function humanizeEntityName(col) {
  let s = String(col || 'Record')
    .replace(/(Key|ID|Id|Number|Num|No|Code)$/i, '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim();
  if (!s) s = 'Record';
  const singular = s.replace(/\s+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
  const plural = /s$/i.test(singular) ? singular : (singular.endsWith('y') && !/[aeiou]y$/i.test(singular) ? singular.slice(0, -1) + 'ies' : singular + 's');
  return { singular, plural };
}

function getResolvedDaxMapping(model) {
  const factTbls = model.tables.filter(t => t.role === 'fact');
  const allDataTbls = model.tables.filter(t => t.columns.length > 0);
  const factTable = state.daxMap.factTable && model.tables.some(t => t.name === state.daxMap.factTable)
    ? state.daxMap.factTable
    : (factTbls[0]?.name || allDataTbls[0]?.name || 'fact_Sales');

  const fCols = model.columns.filter(c => c.table === factTable);
  const pickCol = (saved, regex, fallback, preferMetric = false) => {
    if (saved && fCols.some(c => c.name === saved)) return saved;
    const isNum = (dt) => /int|dec|double|float|curr|num|money|real/i.test(dt || '');
    const numMetricCands = fCols.filter(c => !c.isKey && !c.isHidden && !/(key|id|sort)$/i.test(c.name) && isNum(c.dataType));
    const candidates = preferMetric
      ? (numMetricCands.length ? numMetricCands : fCols.filter(c => !c.isKey && !c.isHidden && !/(key|id|sort)$/i.test(c.name)))
      : fCols.filter(c => !c.isKey && !c.isHidden);
    const hit = candidates.find(c => regex.test(c.name)) || (preferMetric ? numMetricCands[0] : null) || fCols.find(c => regex.test(c.name));
    return hit ? hit.name : (candidates[0]?.name || fCols[0]?.name || fallback);
  };

  const amountCol = pickCol(state.daxMap.amountCol, /amount|revenue|sales|income|salary|profit|price|value|score|total/i, 'SalesAmount', true);
  const costCol   = pickCol(state.daxMap.costCol,   /cost|cogs|expense|spend|rate|distance/i, 'CostAmount', true);
  const keyCol    = pickCol(state.daxMap.keyCol,    /orderid|invoice|transaction|employee|customer|number|key|id$/i, 'OrderID', false);

  const dateColObjs = model.columns.filter(c => /date/i.test(c.dataType) || (/date/i.test(c.table) && /^date$/i.test(c.name)));
  const hasRealDate = dateColObjs.length > 0;
  const dateRefs = dateColObjs.map(c => `${c.table}[${c.name}]`);
  const dimDatePref = dateRefs.find(r => /^dim_?date\[date\]$/i.test(r)) || dateRefs.find(r => /date/i.test(r.split('[')[0])) || dateRefs[0] || 'dim_Date[Date]';
  const dateRef = state.daxMap.dateRef && dateRefs.includes(state.daxMap.dateRef) ? state.daxMap.dateRef : dimDatePref;

  const dimColObjs = model.columns.filter(c => {
    const t = model.tables.find(x => x.name === c.table);
    return t && t.role === 'dim' && !c.isHidden && /string|text/i.test(c.dataType);
  });
  const factTextFallback = dimColObjs.length ? [] : fCols.filter(c => !c.isHidden && /string|text/i.test(c.dataType));
  const dimRefs = [...dimColObjs, ...factTextFallback].map(c => `${c.table}[${c.name}]`);
  const dimPref = dimRefs.find(r => /department|role|category|segment|region|product/i.test(r)) || dimRefs.find(r => /band|overtime|status|gender/i.test(r)) || dimRefs[0] || 'dim_Product[Category]';
  const dimRef = state.daxMap.dimRef && dimRefs.includes(state.daxMap.dimRef) ? state.daxMap.dimRef : dimPref;

  const inactiveRel = model.relationships.find(r => !r.isActive) || null;

  return {
    factTable, amountCol, costCol, keyCol, dateRef, dimRef, hasRealDate, inactiveRel,
    dateTable: dateRef.split('[')[0],
    dimTable: dimRef.split('[')[0],
    dimCol: (dimRef.split('[')[1] || 'Category').replace(']', ''),
    allDataTbls, fCols,
    dateRefs: dateRefs.length ? dateRefs : ['dim_Date[Date]'],
    dimRefs: dimRefs.length ? dimRefs : ['dim_Product[Category]']
  };
}

function getDaxPatterns(m, pal, model) {
  const metricLbl = humanizeColName(m.amountCol);
  const secLbl = humanizeColName(m.costCol);
  const ent = humanizeEntityName(m.keyCol);
  const isMarginModel = /cost|cogs|expense|spend/i.test(m.costCol) && /sale|rev|amount|price|income/i.test(m.amountCol);
  const baseMeas = `[Total ${metricLbl}]`;
  const baseName = `Total ${metricLbl}`;
  const brandOrModel = state.customBrand.trim() || (!state.daxIsSample ? humanizeColName(m.factTable) : 'ACME CORP');
  const dateWarn = m.hasRealDate ? `// Prerequisite: ${m.dateTable} marked as Date Table` : `// Requires adding & linking ${m.dateTable} first (see dim_Date pattern below)`;

  const secPattern = isMarginModel
    ? {
        cat: 'Core Aggs',
        name: '[Gross Margin & Margin %]',
        desc: `Profit & margin % via DIVIDE().`,
        code: `Gross Margin =\n    SUM ( ${m.factTable}[${m.amountCol}] ) - SUM ( ${m.factTable}[${m.costCol}] )\n\nGross Margin % =\n    DIVIDE ( [Gross Margin], ${baseMeas}, BLANK () )`
      }
    : {
        cat: 'Core Aggs',
        name: `[Avg ${metricLbl} & ${secLbl} Ratio]`,
        desc: `Average ${metricLbl} & safe ratio via DIVIDE().`,
        code: `Avg ${metricLbl} =\n    AVERAGE ( ${m.factTable}[${m.amountCol}] )\n\n${secLbl} to ${metricLbl} Ratio =\n    DIVIDE (\n        SUM ( ${m.factTable}[${m.costCol}] ),\n        ${baseMeas},\n        BLANK ()\n    )`
      };

  const kpiDeltaMeasure = m.hasRealDate ? `[${metricLbl} YoY %]` : `[${metricLbl} vs Benchmark %]`;
  const kpiStatusPattern = m.hasRealDate
    ? {
        cat: 'KPI & Dynamic',
        name: `[${metricLbl} YoY Arrow & Status Hex]`,
        desc: 'KPI arrow label + active brand hex color.',
        code: `${metricLbl} YoY Arrow =\n    VAR _Pct = ${kpiDeltaMeasure}\n    RETURN\n        IF (\n            ISBLANK ( _Pct ),\n            "—",\n            IF ( _Pct >= 0, "▲ " & FORMAT ( _Pct, "0.0%" ), "▼ " & FORMAT ( ABS ( _Pct ), "0.0%" ) )\n        )\n\nKPI Status Color =\n    SWITCH (\n        TRUE (),\n        ${kpiDeltaMeasure} >= 0.05, "${pal.brand}",\n        ${kpiDeltaMeasure} >= 0,    "#10B981",\n        ${kpiDeltaMeasure} >= -0.05,"#F59E0B",\n        "#EF4444"\n    )`
      }
    : {
        cat: 'KPI & Dynamic',
        name: `[${metricLbl} Benchmark Variance & Status Hex]`,
        desc: `${m.dimCol} average vs overall benchmark + hex color.`,
        code: `${metricLbl} vs Benchmark % =\n    VAR _Current = AVERAGE ( ${m.factTable}[${m.amountCol}] )\n    VAR _Overall = CALCULATE ( AVERAGE ( ${m.factTable}[${m.amountCol}] ), REMOVEFILTERS ( ${m.dimTable} ) )\n    RETURN\n        DIVIDE ( _Current - _Overall, _Overall, BLANK () )\n\nKPI Status Color =\n    SWITCH (\n        TRUE (),\n        ${kpiDeltaMeasure} >= 0.05, "${pal.brand}",\n        ${kpiDeltaMeasure} >= 0,    "#10B981",\n        ${kpiDeltaMeasure} >= -0.05,"#F59E0B",\n        "#EF4444"\n    )`
      };

  const roleOrBenchPattern = m.inactiveRel
    ? {
        cat: 'Modeling & dim_Date',
        name: `[USERELATIONSHIP (${m.inactiveRel.fromColumn})]`,
        desc: `Activates inactive ${m.inactiveRel.fromColumn} join.`,
        code: `${metricLbl} by ${humanizeColName(m.inactiveRel.fromColumn)} =\n    // Activates inactive relationship in your model\n    CALCULATE (\n        ${baseMeas},\n        USERELATIONSHIP ( ${m.inactiveRel.fromTable}[${m.inactiveRel.fromColumn}], ${m.inactiveRel.toTable}[${m.inactiveRel.toColumn}] )\n    )`
      }
    : {
        cat: 'Modeling & dim_Date',
        name: `[Segment vs Overall (${m.dimCol})]`,
        desc: `${m.dimCol} vs overall total via REMOVEFILTERS().`,
        code: `${metricLbl} All ${m.dimCol} =\n    // Compares active ${m.dimRef} slice against full ${m.dimTable} benchmark\n    CALCULATE (\n        ${baseMeas},\n        REMOVEFILTERS ( ${m.dimTable} )\n    )\n\n${metricLbl} Above Avg Flag =\n    VAR _Slice = AVERAGE ( ${m.factTable}[${m.amountCol}] )\n    VAR _Bench = CALCULATE ( AVERAGE ( ${m.factTable}[${m.amountCol}] ), REMOVEFILTERS ( ${m.dimTable} ) )\n    RETURN\n        IF ( _Slice >= _Bench, "Above Benchmark", "Below Benchmark" )`
      };

  const basePatterns = [
    { cat: 'Core Aggs', name: baseMeas, desc: `Base additive aggregation on ${m.factTable}[${m.amountCol}] (never use implicit sums).`, code: `${baseName} =\n    // Dependencies: ${m.factTable}[${m.amountCol}]\n    SUM ( ${m.factTable}[${m.amountCol}] )` },
    secPattern,
    { cat: 'Core Aggs', name: `[Total ${ent.plural} & Avg per ${ent.singular}]`, desc: `Distinct count of ${m.keyCol} + safe average ${metricLbl} per ${ent.singular.toLowerCase()}.`, code: `Total ${ent.plural} =\n    DISTINCTCOUNT ( ${m.factTable}[${m.keyCol}] )\n\nAvg ${metricLbl} per ${ent.singular} =\n    DIVIDE ( ${baseMeas}, [Total ${ent.plural}], 0 )` },
    { cat: 'Time Intelligence', requiresDate: true, name: `[${metricLbl} YTD / MTD]`, desc: `Year-to-date and Month-to-date cumulative ${metricLbl.toLowerCase()}.`, code: `${metricLbl} YTD =\n    ${dateWarn}\n    CALCULATE ( ${baseMeas}, DATESYTD ( ${m.dateRef} ) )\n\n${metricLbl} MTD =\n    ${dateWarn}\n    CALCULATE ( ${baseMeas}, DATESMTD ( ${m.dateRef} ) )` },
    { cat: 'Time Intelligence', requiresDate: true, name: `[${metricLbl} Prior Year & YoY %]`, desc: 'Same-period last year benchmark and safe YoY percentage.', code: `${metricLbl} PY =\n    ${dateWarn}\n    CALCULATE ( ${baseMeas}, SAMEPERIODLASTYEAR ( ${m.dateRef} ) )\n\n${metricLbl} YoY % =\n    ${dateWarn}\n    DIVIDE ( ${baseMeas} - [${metricLbl} PY], [${metricLbl} PY], BLANK () )` },
    { cat: 'Time Intelligence', requiresDate: true, name: `[${metricLbl} Rolling 12M & Running Total]`, desc: 'Trailing 12 months window + cumulative running total.', code: `${metricLbl} Rolling 12M =\n    ${dateWarn}\n    CALCULATE (\n        ${baseMeas},\n        DATESINPERIOD ( ${m.dateRef}, LASTDATE ( ${m.dateRef} ), -12, MONTH )\n    )\n\n${metricLbl} Running Total =\n    ${dateWarn}\n    CALCULATE (\n        ${baseMeas},\n        FILTER ( ALLSELECTED ( ${m.dateRef} ), ${m.dateRef} <= MAX ( ${m.dateRef} ) )\n    )` },
    { cat: 'Shares & Rank', name: `[% of Total ${metricLbl} (REMOVEFILTERS)]`, desc: `Share of ${m.dimTable} total using modern REMOVEFILTERS().`, code: `% of Total ${metricLbl} =\n    // Dependencies: ${baseMeas}, ${m.dimTable}\n    DIVIDE (\n        ${baseMeas},\n        CALCULATE ( ${baseMeas}, REMOVEFILTERS ( ${m.dimTable} ) ),\n        0\n    )` },
    { cat: 'Shares & Rank', name: `[Rank by ${metricLbl} (HASONEVALUE)]`, desc: `Safe dense ranking across ${m.dimRef} guarded against total-row pollution.`, code: `Rank by ${metricLbl} =\n    IF (\n        HASONEVALUE ( ${m.dimRef} ),\n        RANKX ( ALLSELECTED ( ${m.dimTable} ), ${baseMeas}, , DESC, DENSE ),\n        BLANK ()\n    )` },
    kpiStatusPattern,
    { cat: 'KPI & Dynamic', name: '[Dynamic Report Header Title]', desc: `Context-aware dashboard title responding to active ${m.dimCol} slicers.`, code: `Dynamic Report Title =\n    "${brandOrModel.replace(/"/g, '""')} — Executive Overview | "\n        & IF ( HASONEVALUE ( ${m.dimRef} ), SELECTEDVALUE ( ${m.dimRef} ), "All ${m.dimCol}" )` },
    roleOrBenchPattern,
    { cat: 'Modeling & dim_Date', isTable: true, name: 'dim_Date Full Calculated Table', desc: 'Paste in Modeling -> New Table, then Mark as Date Table (dim_Date[Date]).', code: `dim_Date =\n// Right-click after creating -> Mark as Date Table (dim_Date[Date])\nVAR StartDate = DATE ( 2022, 1, 1 )\nVAR EndDate   = DATE ( 2030, 12, 31 )\nRETURN\nADDCOLUMNS (\n    CALENDAR ( StartDate, EndDate ),\n    "DateKey",       FORMAT ( [Date], "YYYYMMDD" ) + 0,\n    "Year",          YEAR ( [Date] ),\n    "QuarterNumber", QUARTER ( [Date] ),\n    "QuarterLabel",  "Q" & QUARTER ( [Date] ) & " " & YEAR ( [Date] ),\n    "MonthNumber",   MONTH ( [Date] ),\n    "MonthName",     FORMAT ( [Date], "MMMM" ),\n    "MonthShort",    FORMAT ( [Date], "MMM" ),\n    "MonthYear",     FORMAT ( [Date], "MMM YYYY" ),\n    "YearMonth",     YEAR ( [Date] ) * 100 + MONTH ( [Date] ),\n    "DayOfWeek",     WEEKDAY ( [Date], 2 ),\n    "Is_Weekend",    WEEKDAY ( [Date], 2 ) >= 6,\n    "FiscalYear",    IF ( MONTH ( [Date] ) >= 7, YEAR ( [Date] ) + 1, YEAR ( [Date] ) )\n)` }
  ];
  if (state.businessDomain !== 'general' && typeof getActiveBusinessDomain === 'function') {
    const dom = getActiveBusinessDomain();
    if (dom && Array.isArray(dom.daxPack) && dom.daxPack.length) {
      const domPatterns = dom.daxPack.map(d => ({
        cat: 'Domain Pack',
        name: d.name,
        desc: `[${dom.badge}] ${d.desc}`,
        code: d.code
      }));
      return [...domPatterns, ...basePatterns];
    }
  }
  return basePatterns;
}

function highlightDax(raw) {
  let s = escXml(raw);
  // Protect comments and strings with tokens
  const store = [];
  const hold = (cls, txt) => {
    const k = `@@TOK${store.length}@@`;
    store.push(`<span class="${cls}">${txt}</span>`);
    return k;
  };
  s = s.replace(/(\/\/[^\n]*)/g, m => hold('dax-cm', m));
  s = s.replace(/(&quot;[^&]*?&quot;)/g, m => hold('dax-str', m));
  s = s.replace(/(\[[^\]]+\])/g, '<span class="dax-col">$1</span>');
  s = s.replace(/\b(EVALUATE|DEFINE|MEASURE|VAR|RETURN|ORDER BY|ASC|DESC|NOT|AND|OR|TRUE|FALSE)\b/g, '<span class="dax-kw">$1</span>');
  s = s.replace(/\b(SELECTCOLUMNS|ADDCOLUMNS|FILTER|CALCULATE|DIVIDE|SUM|SUMX|AVERAGE|AVERAGEX|COUNTROWS|DISTINCTCOUNT|MIN|MAX|ABS|COALESCE|REMOVEFILTERS|ALL|ALLEXCEPT|ALLSELECTED|HASONEVALUE|ISINSCOPE|SELECTEDVALUE|VALUES|TOPN|RANKX|SWITCH|IF|ISBLANK|BLANK|FORMAT|DATESYTD|DATESMTD|DATESQTD|SAMEPERIODLASTYEAR|DATESINPERIOD|LASTDATE|USERELATIONSHIP|TREATAS|CALENDAR|DATE|YEAR|QUARTER|MONTH|WEEKDAY|CONTAINSSTRING|INFO\.VIEW\.COLUMNS|INFO\.VIEW\.RELATIONSHIPS|INFO\.VIEW\.MEASURES|INFO\.VIEW\.TABLES)\b/g, '<span class="dax-fn">$1</span>');
  store.forEach((v, idx) => { s = s.replace(`@@TOK${idx}@@`, () => v); });
  return s;
}

function renderErdInspector(model) {
  const el = document.getElementById('erdTableInspector');
  if (!el) return;
  const nonMeas = model.tables.filter(t => t.role !== 'measures');
  if (!nonMeas.length) {
    el.style.display = 'none';
    return;
  }
  if (state.erdSelectedTable === '__NONE__') {
    el.style.display = 'none';
    return;
  }
  if (!state.erdSelectedTable || !model.tables.some(t => t.name === state.erdSelectedTable)) {
    const defTbl = nonMeas.find(t => t.role === 'fact') || nonMeas[0];
    state.erdSelectedTable = defTbl ? defTbl.name : '';
  }
  const tbl = model.tables.find(t => t.name === state.erdSelectedTable);
  if (!tbl) {
    el.style.display = 'none';
    return;
  }

  const fkSet = new Set(model.relationships.filter(r => /many/i.test(r.fromCard) || !/one/i.test(r.fromCard)).map(r => `${r.fromTable}.${r.fromColumn}`));
  const pkSet = new Set(model.relationships.filter(r => /one/i.test(r.toCard)).map(r => `${r.toTable}.${r.toColumn}`));
  const rels = model.relationships.filter(r => r.fromTable === tbl.name || r.toTable === tbl.name);
  const q = (state.erdColFilter || '').trim().toLowerCase();
  const cols = tbl.columns.filter(c => !q || c.name.toLowerCase().includes(q) || c.dataType.toLowerCase().includes(q));
  const safeJsName = tbl.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  el.style.display = 'flex';
  el.innerHTML = `
    <div class="erd-insp-head">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="role-tag role-${tbl.role}">${tbl.role.toUpperCase()}</span>
        <strong style="font-size:13px;">${escXml(tbl.name)}</strong>
        <span class="sec-meta">${tbl.columns.length} cols · ${rels.length} rels${tbl.measures.length ? ` · ${tbl.measures.length} measures` : ''}</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <input id="erdColFilterInput" class="text-input" style="width:160px;padding:4px 8px;font-size:11px;" type="search" value="${escXml(state.erdColFilter)}" placeholder="Filter columns..." oninput="setErdColFilter(this.value)" />
        <button type="button" class="btn btn-sm btn-accent-soft" onclick="askAiAboutTable('${escXml(safeJsName)}')">Ask AI about Table &rarr;</button>
        <button type="button" class="btn btn-sm" onclick="mapTableInPatterns('${escXml(safeJsName)}')">Map in Patterns &rarr;</button>
        <button type="button" class="btn btn-sm erd-btn-danger" onclick="deleteErdTable('dax','${escXml(safeJsName)}')">Delete Table</button>
        <button type="button" class="task-mini-btn" onclick="selectErdTable('__NONE__')" title="Collapse inspector">Hide</button>
      </div>
    </div>
    <div class="erd-edit-bar">
      <span class="erd-toolbar-lbl">Rename</span>
      <input id="daxRenameTbl" class="text-input pb-cell-mono" type="text" value="${escXml(tbl.name)}" aria-label="Rename table" />
      <button type="button" class="btn btn-sm" onclick="renameErdTable('dax','${escXml(safeJsName)}')">Save</button>
      <span class="erd-toolbar-lbl">Role</span>
      <select class="select-input" aria-label="Override table role" onchange="setErdTableRole('dax','${escXml(safeJsName)}',this.value)">
        ${['fact', 'dim', 'date', 'bridge'].map(r => `<option value="${r}"${tbl.role === r ? ' selected' : ''}>${r.toUpperCase()}</option>`).join('')}
      </select>
      <span class="subtab-sep" aria-hidden="true"></span>
      <span class="erd-toolbar-lbl">+ Column</span>
      <input id="daxAddColName" class="text-input pb-cell-mono" type="text" placeholder="column_name" style="width:130px;" />
      <select id="daxAddColType" class="select-input">
        <option value="String">String</option><option value="Integer">Integer</option><option value="Decimal">Decimal</option><option value="DateTime">DateTime</option><option value="Boolean">Boolean</option>
      </select>
      <label class="sec-meta" style="display:inline-flex;align-items:center;gap:3px;cursor:pointer;"><input type="checkbox" id="daxAddColPk" />PK</label>
      <label class="sec-meta" style="display:inline-flex;align-items:center;gap:3px;cursor:pointer;"><input type="checkbox" id="daxAddColFlag" />HID</label>
      <button type="button" class="btn btn-sm btn-primary" onclick="addErdColumn('dax','${escXml(safeJsName)}')">+ Add</button>
    </div>
    ${rels.length ? `<div class="erd-insp-rels">${rels.map(r => {
      const rIdx = model.relationships.indexOf(r);
      const isBi = /both|bi/i.test(r.crossFilter);
      const isFromMany = /many/i.test(r.fromCard);
      const isToMany = /many/i.test(r.toCard);
      const oneSide = (!isToMany && isFromMany) ? `${r.toTable}[${r.toColumn}]` : `${r.fromTable}[${r.fromColumn}]`;
      const manySide = (!isToMany && isFromMany) ? `${r.fromTable}[${r.fromColumn}]` : `${r.toTable}[${r.toColumn}]`;
      const card = (!isToMany && isFromMany) ? '1:*' : `${isFromMany ? '*' : '1'}:${isToMany ? '*' : '1'}`;
      const arrow = isBi ? '&harr;' : '&rarr;';
      return `<span class="erd-rel-chip-wrap">
        <span>${escXml(oneSide)} (${card}) ${arrow} ${escXml(manySide)}</span>
        <button type="button" class="erd-flag-btn ${r.isActive ? 'on' : 'on-warn'}" onclick="toggleErdRelFlag('dax', ${rIdx}, 'active')" title="Toggle active/inactive">${r.isActive ? 'ON' : 'OFF'}</button>
        <button type="button" class="erd-flag-btn ${isBi ? 'on-warn' : ''}" onclick="toggleErdRelFlag('dax', ${rIdx}, 'cross')" title="Toggle 1-way / bidirectional">${isBi ? 'BI' : '1W'}</button>
        <button type="button" class="erd-flag-btn del" onclick="deleteErdRel('dax', ${rIdx})" title="Delete relationship">&times;</button>
      </span>`;
    }).join('')}</div>` : ''}
    ${cols.length ? `<div class="erd-insp-cols">${cols.map(c => {
      const isPk = c.isKey || pkSet.has(`${tbl.name}.${c.name}`);
      const safeCol = c.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      return `<div class="erd-col-chip" title="${escXml(c.name)} (${escXml(c.dataType)})">
        <span class="col-name" style="${c.isHidden ? 'color:var(--text-muted);' : ''}">${escXml(c.name)}</span>
        <div class="erd-col-edit">
          <span class="col-meta" style="font-size:10.5px;">${escXml(c.dataType)}</span>
          <button type="button" class="erd-flag-btn ${isPk ? 'on' : ''}" onclick="toggleErdColFlag('dax','${escXml(safeJsName)}','${escXml(safeCol)}','pk')" title="Toggle PK/Key">PK</button>
          <button type="button" class="erd-flag-btn ${c.isHidden ? 'on-warn' : ''}" onclick="toggleErdColFlag('dax','${escXml(safeJsName)}','${escXml(safeCol)}','hid')" title="Toggle hidden">HID</button>
          <button type="button" class="erd-flag-btn del" onclick="deleteErdColumn('dax','${escXml(safeJsName)}','${escXml(safeCol)}')" title="Delete column">&times;</button>
        </div>
      </div>`;
    }).join('')}</div>` : `<div style="font-size:11px;color:var(--text-muted);">${tbl.columns.length ? 'No columns match your filter.' : `${tbl.measures.length} measures housed in this measures table.`}</div>`}
  `;
}

function renderDaxWorkbench(pal) {
  const model = parseSemanticModel();
  const audit = auditSemanticModel(model);
  window.__lastAuditFindings = audit.findings;

  // Sub-tab active states
  ['extract', 'prompt', 'erd', 'library', 'formats'].forEach(s => {
    const cap = s.charAt(0).toUpperCase() + s.slice(1);
    const btn = document.getElementById(`daxSub${cap}Btn`);
    const pane = document.getElementById(`daxPane${cap}`);
    if (btn) btn.classList.toggle('active', state.daxSub === s);
    if (pane) pane.style.display = state.daxSub === s ? 'block' : 'none';
  });

  // Interactive telemetry strip
  const isLightUi = state.uiTheme === 'light';
  const scoreCol = audit.score >= 85
    ? (isLightUi ? '#000000' : '#ffffff')
    : audit.score >= 65
      ? (isLightUi ? '#52525b' : '#99b3ad')
      : (isLightUi ? '#71717a' : '#9797a2');
  document.getElementById('daxStatsStrip').innerHTML = `
    <button type="button" class="stat-chip stat-chip-btn" onclick="setDaxSub('erd')" title="Inspect tables in Visual ERD"><strong>${model.tables.length}</strong><span>Tables</span></button>
    <button type="button" class="stat-chip stat-chip-btn" onclick="setDaxSub('erd')" title="Inspect columns in Visual ERD"><strong>${model.columns.length}</strong><span>Cols</span></button>
    <button type="button" class="stat-chip stat-chip-btn" onclick="setDaxSub('erd')" title="Inspect relationships in Visual ERD"><strong>${model.relationships.length}</strong><span>Rels</span></button>
    <button type="button" class="stat-chip stat-chip-btn" onclick="setDaxSub(state.daxSub === 'extract' ? 'prompt' : 'extract')" title="View or audit existing measures"><strong>${model.measures.length}</strong><span>Measures</span></button>
    <button type="button" class="stat-chip stat-chip-btn" onclick="setDaxSub('erd')" title="View automated model health audit"><strong style="color:${scoreCol}">${audit.score}</strong><span>Health</span></button>
  `;
  document.getElementById('daxStatusLine').textContent = state.daxIsSample
    ? `Sample ${state.businessDomain !== 'general' && typeof getActiveBusinessDomain === 'function' ? getActiveBusinessDomain().short : 'Retail'} model loaded — paste your Power BI INFO.VIEW.* outputs anytime.`
    : (model.tables.length
      ? `Live model: ${model.tables.length} tables · ${model.columns.length} cols · ${model.relationships.length} rels · ${model.measures.length} measures.`
      : 'Paste Tab 1–3 outputs from Power BI below, or click Sample.');

  if (state.daxSub === 'extract') {
    const qList = document.getElementById('infoQueriesList');
    if (qList && !qList.dataset.rendered) {
      qList.innerHTML = INFO_VIEW_QUERIES.map(q => `
        <div class="code-card">
          <div class="code-card-head">
            <div>
              <div class="code-card-title"><span class="slot-tag">${q.badge}</span> ${q.title}</div>
              <div class="code-card-sub">${q.desc}</div>
            </div>
            <button class="btn btn-sm" onclick="copyInfoQuery('${q.id}')">Copy DAX</button>
          </div>
          <pre class="code-pre">${highlightDax(q.dax)}</pre>
        </div>
      `).join('');
      qList.dataset.rendered = '1';
    }

    const syncTa = (id, val) => { const el = document.getElementById(id); if (document.activeElement !== el) el.value = val; };
    syncTa('pasteCols', state.daxPasteCols);
    syncTa('pasteRels', state.daxPasteRels);
    syncTa('pasteMeas', state.daxPasteMeas);
    document.getElementById('pasteColsCount').textContent = `${model.columns.length} cols`;
    document.getElementById('pasteRelsCount').textContent = `${model.relationships.length} rels`;
    document.getElementById('pasteMeasCount').textContent = `${model.measures.length} measures`;

    const modeBadge = document.getElementById('parseModeBadge');
    if (modeBadge) {
      const sampleSrc = state.daxPasteCols || state.daxPasteRels || state.daxPasteMeas;
      const fmt = sampleSrc ? (sampleSrc.includes('\t') ? 'TSV' : 'CSV') : '';
      modeBadge.textContent = state.daxIsSample
        ? 'Sample Mode (Retail)'
        : (model.tables.length ? `Live ${fmt} · ${model.tables.length} Tables` : 'Empty — Paste Output');
    }

    const previewEl = document.getElementById('parsedSchemaPreview');
    if (previewEl) {
      if (!model.tables.length) {
        previewEl.innerHTML = `<span style="font-size:11px;color:var(--text-muted);">Detected tables will appear here as clickable pills once you paste Tab 1–3 outputs.</span>`;
      } else {
        previewEl.innerHTML = model.tables.map(t => {
          const safeJs = t.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
          const cnt = t.role === 'measures' ? `${t.measures.length}m` : `${t.columns.length}c`;
          return `<button type="button" class="schema-table-pill" onclick="inspectTableFromExtract('${safeJs}')" title="Inspect ${escXml(t.name)} in Visual ERD">
            <span class="role-tag role-${t.role}">${t.role.toUpperCase()}</span>
            <span>${escXml(t.name)}</span>
            <span style="font-family:var(--font-mono);font-size:9.5px;color:var(--text-muted);">${cnt}</span>
          </button>`;
        }).join('');
      }
    }
  } else if (state.daxSub === 'prompt') {
    document.querySelectorAll('#aiGoalGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.aiGoal));
    const sInfo = summarizeModelForPrompt(model);
    const goalMeta = document.getElementById('aiGoalMeta');
    if (goalMeta) {
      goalMeta.textContent = state.aiGoal === 'canvas_kpis'
        ? `Synced to ${state.kpiSlots.length} Canvas KPIs`
        : (sInfo.primaryFact ? `${sInfo.primaryFact.name} · ${model.measures.length}m` : 'Schema-aware');
    }

    const syncStrip = document.getElementById('canvasKpiSyncStrip');
    if (syncStrip) {
      if (state.aiGoal === 'canvas_kpis') {
        syncStrip.style.display = 'flex';
        syncStrip.innerHTML = `
          <div class="canvas-sync-head">
            <span>Active Canvas KPI slots injected into prompt:</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="task-mini-btn" onclick="syncCanvasKpisFromModel()">Sync KPIs from Model</button>
              <button type="button" class="task-mini-btn" onclick="setView('canvas')">Edit in Canvas &rarr;</button>
            </div>
          </div>
          <div class="canvas-sync-chips">${state.kpiSlots.map((sl, i) => `<span class="canvas-kpi-mini">${i + 1}. ${escXml(sl.title)}</span>`).join('')}</div>
        `;
      } else {
        syncStrip.style.display = 'none';
      }
    }

    const effectiveTask = getEffectiveAiTask(model);
    if (!state.aiTaskCustom) state.aiTask = effectiveTask;
    const ta = document.getElementById('aiTaskInput');
    if (document.activeElement !== ta) ta.value = effectiveTask;
    const badge = document.getElementById('aiTaskBadge');
    if (badge) {
      badge.textContent = state.aiTaskCustom
        ? 'Custom prompt'
        : (state.daxIsSample ? 'Sample default' : (model.tables.length ? 'Auto-matched to schema' : 'Waiting for schema'));
    }

    const quickPrompts = buildQuickPrompts(model);
    document.getElementById('aiQuickChips').innerHTML = quickPrompts.map((p, idx) =>
      `<button class="goal-chip" onclick="applyQuickAiTask(${idx})">+ ${escXml(p.label)}</button>`
    ).join('');
    window.__quickAiTasks = quickPrompts;

    const guardDefs = [
      { key: 'divide',          label: 'Enforce DIVIDE() & BLANK()' },
      { key: 'removefilters',   label: 'Use REMOVEFILTERS() over ALL()' },
      { key: 'measuresTable',   label: 'House in _Measures + comments' },
      { key: 'starSchema',      label: 'Star Schema 1:* single-direction' },
      { key: 'strictSchema',    label: 'Strict exact pasted schema only' },
      { key: 'noVolatileToday', label: 'Avoid volatile TODAY()/NOW()' }
    ];
    document.getElementById('aiGuardrailsGrid').innerHTML = guardDefs.map(g => `
      <label class="check-pill">
        <input type="checkbox" ${state.aiGuardrails[g.key] ? 'checked' : ''} onchange="toggleAiGuardrail('${g.key}', this.checked)" />
        <span>${g.label}</span>
      </label>
    `).join('');

    const promptText = buildAiPrompt(model);
    document.getElementById('assembledPrompt').value = promptText;
    const approxTokens = Math.round(promptText.length / 4);
    document.getElementById('promptTokenMeta').textContent = `${promptText.length.toLocaleString()} chars · ~${approxTokens.toLocaleString()} tokens`;
  } else if (state.daxSub === 'erd') {
    updateErdToolbarUI('dax');
    renderErdComposer('dax', model);
    const erdFrame = document.getElementById('erdPreview');
    erdFrame.style.background = state.mode === 'dark' ? '#0a0a0a' : '#fbfbf5';
    erdFrame.innerHTML = buildErdSVG(model, pal, state.mode === 'dark', `erdview_${state.mode}_`, { interactive: true });
    attachErdDragHandlers('dax');
    renderErdInspector(model);

    const r = 42, circ = 2 * Math.PI * r, fill = (circ * audit.score) / 100;
    const verdict = audit.score >= 85 ? 'Production Ready' : audit.score >= 65 ? 'Needs Cleanup' : 'Refactor Recommended';
    document.getElementById('auditScoreBox').innerHTML = `
      <div class="sec-label">Model Health Score</div>
      <div class="score-ring">
        <svg width="104" height="104" viewBox="0 0 104 104" style="position:absolute;inset:0;">
          <circle cx="52" cy="52" r="${r}" stroke="${isLightUi ? '#e4e4e7' : '#1e2c31'}" stroke-width="8" fill="none"/>
          <circle cx="52" cy="52" r="${r}" stroke="${scoreCol}" stroke-width="8" stroke-dasharray="${fill.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 52 52)" fill="none"/>
        </svg>
        <span class="score-num" style="color:${scoreCol}">${audit.score}</span>
      </div>
      <div style="font-size:12.5px;font-weight:700;">${verdict}</div>
      <div style="font-size:10.5px;color:var(--text-muted);line-height:1.4;">Star Schema &amp; DAX rules.</div>
      <button class="btn btn-sm btn-accent-soft" style="width:100%;margin-top:4px;" onclick="sendWarningsToAi()">Send Warnings to AI</button>
    `;
    document.getElementById('auditFindingsList').innerHTML = audit.findings.map((f, idx) => {
      const actions = [];
      if (f.actionType === 'dim_date') actions.push(`<button type="button" class="task-mini-btn" onclick="jumpToDimDatePattern()">Get dim_Date DAX &rarr;</button>`);
      if (f.actionType === 'ai_model' || f.actionType === 'ai_dax' || f.actionType === 'dim_date') {
        actions.push(`<button type="button" class="task-mini-btn" onclick="sendAuditFindingToAi(${idx})">Fix with AI &rarr;</button>`);
      }
      return `
      <div class="audit-item">
        <span class="sev-dot sev-${f.sev}"></span>
        <div class="audit-body">
          <div class="audit-title">${escXml(f.title)}</div>
          <div class="audit-desc">${escXml(f.desc)}</div>
          ${actions.length ? `<div class="audit-actions">${actions.join('')}</div>` : ''}
        </div>
      </div>`;
    }).join('');
  } else if (state.daxSub === 'library') {
    const map = getResolvedDaxMapping(model);
    const fillSel = (id, opts, cur, labelFn = null) => {
      const el = document.getElementById(id);
      const list = opts.length ? opts : [cur];
      el.innerHTML = list.map(v => `<option value="${escXml(v)}"${v === cur ? ' selected' : ''}>${escXml(labelFn ? labelFn(v) : v)}</option>`).join('');
    };
    fillSel('mapFactTable', map.allDataTbls.map(t => t.name), map.factTable);
    fillSel('mapAmountCol', map.fCols.map(c => c.name), map.amountCol);
    fillSel('mapCostCol',   map.fCols.map(c => c.name), map.costCol);
    fillSel('mapKeyCol',    map.fCols.map(c => c.name), map.keyCol);
    fillSel('mapDateRef',   map.dateRefs, map.dateRef, v => map.hasRealDate ? v : `${v} (placeholder)`);
    fillSel('mapDimRef',    map.dimRefs, map.dimRef);

    const noticeEl = document.getElementById('daxLibNotice');
    if (noticeEl) {
      if (!map.hasRealDate && model.tables.length > 0) {
        noticeEl.style.display = 'flex';
        noticeEl.innerHTML = `
          <span>No Date column detected in <strong>${escXml(map.factTable)}</strong> — Core, Share/Rank, and Benchmark patterns are ready to paste now; Time Intelligence uses placeholder <code>dim_Date[Date]</code>.</span>
          <button type="button" class="task-mini-btn" onclick="jumpToDimDatePattern()">Show dim_Date Template &rarr;</button>
        `;
      } else {
        noticeEl.style.display = 'none';
      }
    }

    const patterns = getDaxPatterns(map, pal, model);
    const cats = state.businessDomain !== 'general'
      ? ['All', 'Domain Pack', 'Core Aggs', 'Time Intelligence', 'Shares & Rank', 'KPI & Dynamic', 'Modeling & dim_Date']
      : ['All', 'Core Aggs', 'Time Intelligence', 'Shares & Rank', 'KPI & Dynamic', 'Modeling & dim_Date'];
    if (!cats.includes(state.daxLibCat)) state.daxLibCat = 'All';
    document.getElementById('daxLibCatPills').innerHTML = cats.map(c =>
      `<button class="cat-pill ${state.daxLibCat === c ? 'active' : ''}" onclick="setDaxLibCat('${c}')">${c}</button>`
    ).join('');

    const searchInput = document.getElementById('daxLibSearch');
    if (searchInput && document.activeElement !== searchInput) searchInput.value = state.daxLibSearch;
    const q = (state.daxLibSearch || '').trim().toLowerCase();

    const visible = patterns.filter(p =>
      (state.daxLibCat === 'All' || p.cat === state.daxLibCat) &&
      (!q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.code.toLowerCase().includes(q))
    );
    window.__visibleDaxPatterns = visible;
    document.getElementById('daxLibGrid').innerHTML = visible.length ? visible.map((p, idx) => {
      const parts = splitDaxMeasureBlocks(p.code);
      const btns = parts.length > 1
        ? parts.map((pt, si) => `<button type="button" class="btn btn-sm" onclick="copyDaxPattern(${idx}, ${si})" title="Copy single measure for Power BI New Measure formula bar">Copy #${si + 1}</button>`).join('')
        : `<button type="button" class="btn btn-sm" onclick="copyDaxPattern(${idx})">${p.isTable ? 'Copy Table' : 'Copy DAX'}</button>`;
      return `
      <div class="code-card">
        <div class="code-card-head">
          <div>
            <div class="code-card-title">${escXml(p.name)}</div>
            <div class="code-card-sub">${escXml(p.desc)}</div>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;flex-shrink:0;">${btns}</div>
        </div>
        <pre class="code-pre">${highlightDax(p.code)}</pre>
      </div>`;
    }).join('') : `<div class="paste-card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);font-size:12px;">No DAX patterns match "${escXml(state.daxLibSearch)}".</div>`;
  } else if (state.daxSub === 'formats') {
    renderDaxFormatsPane();
  }
}

