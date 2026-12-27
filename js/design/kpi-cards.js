/* ============================================================================
   3. EIGHT UPGRADED KPI CARD COMPONENT ARCHETYPES (282×134 + Dynamic DAX)
   ============================================================================ */
const KPI_CARD_ARCHETYPES = [
  { id: '01_classic',   num: '01', name: 'Classic + YoY Pill',     tag: 'Executive Default' },
  { id: '02_progress',  num: '02', name: 'Target Progress Bar',    tag: 'Quota & Pace' },
  { id: '03_sparkline', num: '03', name: 'Inline Area Sparkline',  tag: 'Trend Momentum' },
  { id: '04_hero',      num: '04', name: 'Brand Hero Anchor',      tag: 'Primary North Star' },
  { id: '05_editorial', num: '05', name: 'Editorial Underlined',   tag: 'Boardroom Minimal' },
  { id: '06_dual',      num: '06', name: 'Dual-Metric Comparison', tag: 'Actual vs. Plan' },
  { id: '07_gauge',     num: '07', name: 'Radial Attainment Ring', tag: 'Exact SVG Arc' },
  { id: '08_glass',     num: '08', name: 'Frosted VisionOS Glass', tag: 'Translucent Crystal' }
];

function buildKpiCardInner(archId, ox, oy, data, pal, isDark, uid, radius) {
  const rc = rad(14, radius, 18);
  const rp = rad(8, radius, 11);
  const cardBg = isDark ? '#131A27' : '#FFFFFF';
  const cardStroke = isDark ? '#232F44' : '#E2E8F0';
  const divLine = isDark ? '#1E293B' : '#EEF2F6';
  const ink = isDark ? '#F8FAFC' : '#0F172A';
  const sub = isDark ? '#94A3B8' : '#64748B';
  const track = isDark ? '#1E293B' : '#EDF2F7';

  const isUp = data.status !== 'down';
  const posFg = isDark ? '#34D399' : '#059669';
  const posBg = isDark ? 'rgba(16,185,129,0.16)' : 'rgba(5,150,105,0.10)';
  const warnFg = isDark ? '#FBBF24' : '#B45309';
  const negFg = isDark ? '#FB7185' : '#DC2626';
  const negBg = isDark ? 'rgba(244,63,94,0.16)' : 'rgba(220,38,38,0.10)';
  const statFg = isUp ? posFg : negFg;
  const statBg = isUp ? posBg : negBg;
  const arrow = isUp ? '&#9650;' : '&#9660;';

  const rawTitle = String(data.title ?? '').trim();
  const rawVal = String(data.val ?? '').trim();
  const rawDelta = String(data.delta ?? '').trim();
  const rawTarget = String(data.target ?? '').trim();
  const rawSub = String(data.sub ?? '').trim();
  const hasTarget = rawTarget.length > 0;

  const title = escXml(rawTitle || 'KPI METRIC');
  const val = escXml(rawVal || '—');
  const delta = escXml(rawDelta || '0.0%');
  const target = hasTarget ? escXml(rawTarget) : '—';
  const pct = (data.pct === '' || data.pct === null || data.pct === undefined || Number.isNaN(Number(data.pct)))
    ? 0
    : clamp(Math.round(Number(data.pct)), 0, 150);
  const barPct = clamp(pct, 0, 100);
  const iconSlug = data.icon || 'revenue';

  // Honest attainment status (never claims "On Track" or "Exceeding Goal" when pct is low!)
  const attainState = pct >= 100
    ? (isUp ? { c2: 'On Track', c7: 'Exceeding Goal', fg: posFg } : { c2: 'At Target', c7: 'Watch Trend', fg: warnFg })
    : pct >= 80
      ? (isUp ? { c2: 'On Track', c7: 'Near Goal', fg: posFg } : { c2: 'Below Pace', c7: 'Watch Trend', fg: warnFg })
      : pct >= 50
        ? { c2: 'In Progress', c7: 'Below Goal', fg: warnFg }
        : { c2: 'Off Track', c7: 'Needs Review', fg: negFg };

  const clipTxt = (s, max) => s.length > max ? s.slice(0, max - 1) + '…' : s;
  const refLabel = hasTarget
    ? escXml('vs ' + clipTxt(rawTarget, 16))
    : (rawSub ? escXml(clipTxt(rawSub, 20)) : 'vs Prior');
  const editorialSub = rawSub
    ? escXml(clipTxt(rawSub, 34))
    : (hasTarget ? escXml('Target Benchmark: ' + clipTxt(rawTarget, 18)) : 'Performance Metric');

  if (archId === '01_classic') {
    return `<g id="KPI_01_Executive_Classic" font-family="Segoe UI, -apple-system, sans-serif">
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="${cardBg}" stroke="${cardStroke}" stroke-width="1" filter="url(#${uid}sh)"/>
      <text x="${ox + 20}" y="${oy + 28}" font-size="10.5" font-weight="700" fill="${sub}" letter-spacing="0.5">${title}</text>
      <rect x="${ox + 234}" y="${oy + 14}" width="30" height="30" rx="${rp}" fill="${pal.brand}" fill-opacity="${isDark ? 0.16 : 0.10}"/>
      ${renderIconAt(iconSlug, ox + 249, oy + 29, 16, pal.brandText, 1.65)}
      <text x="${ox + 20}" y="${oy + 76}" font-size="28" font-weight="700" fill="${ink}" letter-spacing="-0.6">${val}</text>
      <rect x="${ox + 20}" y="${oy + 94}" width="78" height="22" rx="11" fill="${statBg}"/>
      <text x="${ox + 59}" y="${oy + 109}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${statFg}">${arrow} ${delta}</text>
      <text x="${ox + 106}" y="${oy + 109}" font-size="10.5" fill="${sub}">${refLabel}</text>
    </g>`;
  }

  if (archId === '02_progress') {
    const barW = Math.round(242 * (barPct / 100));
    const ratioTxt = hasTarget ? `${val} / ${target}` : val;
    const footTarget = hasTarget ? `Target: ${target}` : 'Target: Not set';
    return `<g id="KPI_02_Target_Progress" font-family="Segoe UI, -apple-system, sans-serif">
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="${cardBg}" stroke="${cardStroke}" stroke-width="1" filter="url(#${uid}sh)"/>
      <text x="${ox + 20}" y="${oy + 28}" font-size="10.5" font-weight="700" fill="${sub}" letter-spacing="0.5">${title}</text>
      <rect x="${ox + 234}" y="${oy + 14}" width="30" height="30" rx="${rp}" fill="${pal.brand}" fill-opacity="${isDark ? 0.16 : 0.10}"/>
      ${renderIconAt(iconSlug, ox + 249, oy + 29, 16, pal.brandText, 1.65)}
      <text x="${ox + 20}" y="${oy + 70}" font-size="27" font-weight="700" fill="${ink}" letter-spacing="-0.5">${pct}%</text>
      <text x="${ox + 262}" y="${oy + 70}" text-anchor="end" font-size="10.5" font-weight="700" fill="${pal.brandText}">${ratioTxt}</text>
      <rect x="${ox + 20}" y="${oy + 88}" width="242" height="8" rx="4" fill="${track}"/>
      ${barW > 0 ? `<rect x="${ox + 20}" y="${oy + 88}" width="${barW}" height="8" rx="4" fill="url(#${uid}hero)"/>` : ''}
      <!-- Target Benchmark Marker -->
      <line x1="${ox + 238}" y1="${oy + 85}" x2="${ox + 238}" y2="${oy + 99}" stroke="${ink}" stroke-opacity="0.45" stroke-width="1.4" stroke-linecap="round"/>
      <text x="${ox + 20}" y="${oy + 115}" font-size="10" fill="${sub}">${footTarget}</text>
      <text x="${ox + 262}" y="${oy + 115}" text-anchor="end" font-size="10" font-weight="700" fill="${attainState.fg}">${attainState.c2}</text>
    </g>`;
  }

  if (archId === '03_sparkline') {
    const pts = isUp
      ? [116, 108, 111, 99, 103, 91, 94, 83, 76]
      : [80, 86, 84, 94, 91, 102, 99, 109, 114];
    const step = 242 / (pts.length - 1);
    const coords = pts.map((py, i) => `${(ox + 20 + i * step).toFixed(1)},${oy + py}`);
    const linePts = coords.join(' ');
    const areaD = `M${(ox + 20).toFixed(1)} ${oy + pts[0]} ` + pts.slice(1).map((py, i) => `L${(ox + 20 + (i + 1) * step).toFixed(1)} ${oy + py}`).join(' ') + ` L${ox + 262} ${oy + 122} L${ox + 20} ${oy + 122} Z`;
    const lastY = oy + pts[pts.length - 1];
    return `<g id="KPI_03_Sparkline_Trend" font-family="Segoe UI, -apple-system, sans-serif">
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="${cardBg}" stroke="${cardStroke}" stroke-width="1" filter="url(#${uid}sh)"/>
      <text x="${ox + 20}" y="${oy + 28}" font-size="10.5" font-weight="700" fill="${sub}" letter-spacing="0.5">${title}</text>
      <rect x="${ox + 200}" y="${oy + 14}" width="62" height="22" rx="11" fill="${statBg}"/>
      <text x="${ox + 231}" y="${oy + 29}" text-anchor="middle" font-size="10" font-weight="700" fill="${statFg}">${delta}</text>
      <text x="${ox + 20}" y="${oy + 67}" font-size="26" font-weight="700" fill="${ink}" letter-spacing="-0.5">${val}</text>
      <path d="${areaD}" fill="url(#${uid}spark)"/>
      <polyline points="${linePts}" stroke="${pal.brandText}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${ox + 262}" cy="${lastY}" r="3.6" fill="${cardBg}" stroke="${pal.brandText}" stroke-width="2"/>
    </g>`;
  }

  if (archId === '04_hero') {
    const heroChipBg = pal.inkOnBrand === '#FFFFFF' ? 'rgba(255,255,255,0.20)' : 'rgba(9,12,18,0.14)';
    return `<g id="KPI_04_Hero_Brand_Anchor" font-family="Segoe UI, -apple-system, sans-serif">
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="url(#${uid}hero)" filter="url(#${uid}sh)"/>
      <g clip-path="url(#${uid}c4)">
        <circle cx="${ox + 264}" cy="${oy + 120}" r="62" fill="#FFFFFF" fill-opacity="0.10"/>
        <circle cx="${ox + 264}" cy="${oy + 120}" r="38" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="1" fill="none"/>
      </g>
      <text x="${ox + 20}" y="${oy + 28}" font-size="10.5" font-weight="700" fill="${pal.inkOnBrand}" fill-opacity="0.88" letter-spacing="0.5">${title}</text>
      <rect x="${ox + 234}" y="${oy + 14}" width="30" height="30" rx="${rp}" fill="${heroChipBg}"/>
      ${renderIconAt(iconSlug, ox + 249, oy + 29, 16, pal.inkOnBrand, 1.65)}
      <text x="${ox + 20}" y="${oy + 76}" font-size="28" font-weight="700" fill="${pal.inkOnBrand}" letter-spacing="-0.6">${val}</text>
      <rect x="${ox + 20}" y="${oy + 94}" width="78" height="22" rx="11" fill="${heroChipBg}"/>
      <text x="${ox + 59}" y="${oy + 109}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${pal.inkOnBrand}">${arrow} ${delta}</text>
      <text x="${ox + 106}" y="${oy + 109}" font-size="10.5" fill="${pal.inkOnBrand}" fill-opacity="0.82">${refLabel}</text>
    </g>`;
  }

  if (archId === '05_editorial') {
    const ruleW = Math.round(242 * barPct / 100);
    return `<g id="KPI_05_Editorial_Underlined" font-family="Segoe UI, -apple-system, sans-serif">
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="${cardBg}" stroke="${cardStroke}" stroke-width="1" filter="url(#${uid}sh)"/>
      <text x="${ox + 20}" y="${oy + 28}" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">${title}</text>
      <text x="${ox + 20}" y="${oy + 41}" font-size="9.2" fill="${sub}">${editorialSub}</text>
      <rect x="${ox + 234}" y="${oy + 14}" width="30" height="30" rx="${rp}" fill="${pal.brand}" fill-opacity="${isDark ? 0.14 : 0.08}"/>
      ${renderIconAt(iconSlug, ox + 249, oy + 29, 16, pal.brandText, 1.6)}
      <text x="${ox + 20}" y="${oy + 90}" font-size="28" font-weight="700" fill="${ink}" letter-spacing="-0.6">${val}</text>
      <rect x="${ox + 190}" y="${oy + 70}" width="72" height="22" rx="11" fill="${statBg}"/>
      <text x="${ox + 226}" y="${oy + 84.5}" text-anchor="middle" font-size="10" font-weight="700" fill="${statFg}">${arrow} ${delta}</text>
      <!-- Single Architectural Bottom Rule (No Cluttered Double Bar) -->
      <rect x="${ox + 20}" y="${oy + 116}" width="242" height="3" rx="1.5" fill="${track}"/>
      ${ruleW > 0 ? `<rect x="${ox + 20}" y="${oy + 116}" width="${ruleW}" height="3" rx="1.5" fill="${pal.brand}"/>` : ''}
    </g>`;
  }

  if (archId === '06_dual') {
    return `<g id="KPI_06_Dual_Metric_Split" font-family="Segoe UI, -apple-system, sans-serif">
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="${cardBg}" stroke="${cardStroke}" stroke-width="1" filter="url(#${uid}sh)"/>
      <text x="${ox + 20}" y="${oy + 27}" font-size="10.5" font-weight="700" fill="${sub}" letter-spacing="0.5">${title}</text>
      <text x="${ox + 262}" y="${oy + 27}" text-anchor="end" font-size="9.5" font-weight="600" fill="${pal.brandText}">ACTUAL VS TARGET</text>
      <line x1="${ox + 20}" y1="${oy + 39}" x2="${ox + 262}" y2="${oy + 39}" stroke="${divLine}" stroke-width="1"/>
      <text x="${ox + 20}" y="${oy + 61}" font-size="9.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.4">ACTUAL</text>
      <text x="${ox + 20}" y="${oy + 90}" font-size="22" font-weight="700" fill="${ink}">${val}</text>
      <text x="${ox + 20}" y="${oy + 112}" font-size="10" font-weight="700" fill="${statFg}">${delta} Variance</text>
      <line x1="${ox + 141}" y1="${oy + 52}" x2="${ox + 141}" y2="${oy + 116}" stroke="${divLine}" stroke-width="1"/>
      <text x="${ox + 158}" y="${oy + 61}" font-size="9.5" font-weight="700" fill="${sub}" letter-spacing="0.4">TARGET</text>
      <text x="${ox + 158}" y="${oy + 90}" font-size="22" font-weight="700" fill="${sub}">${target}</text>
      <text x="${ox + 158}" y="${oy + 112}" font-size="10" fill="${sub}">${pct}% Attained</text>
    </g>`;
  }

  if (archId === '07_gauge') {
    const r = 36;
    const circ = 2 * Math.PI * r;
    const filled = (circ * barPct) / 100;
    const cx = ox + 220, cy = oy + 68;
    const gaugeTarget = hasTarget ? `Target: ${target}` : 'Target: Not set';
    return `<g id="KPI_07_Radial_Gauge_KPI" font-family="Segoe UI, -apple-system, sans-serif">
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="${cardBg}" stroke="${cardStroke}" stroke-width="1" filter="url(#${uid}sh)"/>
      <text x="${ox + 20}" y="${oy + 30}" font-size="10.5" font-weight="700" fill="${sub}" letter-spacing="0.5">${title}</text>
      <text x="${ox + 20}" y="${oy + 74}" font-size="27" font-weight="700" fill="${ink}" letter-spacing="-0.6">${val}</text>
      <text x="${ox + 20}" y="${oy + 96}" font-size="10" fill="${sub}">${gaugeTarget}</text>
      <circle cx="${ox + 24}" cy="${oy + 112}" r="3.2" fill="${attainState.fg}"/>
      <text x="${ox + 33}" y="${oy + 115.5}" font-size="10" font-weight="700" fill="${attainState.fg}">${attainState.c7}</text>
      <circle cx="${cx}" cy="${cy}" r="${r}" stroke="${track}" stroke-width="8" fill="none"/>
      ${filled > 0 ? `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${pal.brand}" stroke-width="8" stroke-dasharray="${filled.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 ${cx} ${cy})" fill="none"/>` : ''}
      <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${pal.brandText}">${pct}%</text>
    </g>`;
  }

  // 08_glass
  const glassGoal = hasTarget ? `Goal: ${target}` : (rawSub ? escXml(clipTxt(rawSub, 20)) : '');
  return `<g id="KPI_08_Glassmorphism_KPI" font-family="Segoe UI, -apple-system, sans-serif">
    <g clip-path="url(#${uid}c8)">
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="${isDark ? '#0E1526' : '#FFFFFF'}"/>
      <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="url(#${uid}gorb)"/>
    </g>
    <rect x="${ox}" y="${oy}" width="282" height="134" rx="${rc}" fill="${isDark ? '#162138' : '#FFFFFF'}" fill-opacity="${isDark ? 0.56 : 0.62}" stroke="url(#${uid}grim)" stroke-width="1.3" filter="url(#${uid}sh)"/>
    <line x1="${ox + rc}" y1="${oy + 1}" x2="${ox + 282 - rc}" y2="${oy + 1}" stroke="#FFFFFF" stroke-opacity="${isDark ? 0.28 : 0.90}" stroke-width="1.2"/>
    <text x="${ox + 20}" y="${oy + 29}" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">${title}</text>
    <circle cx="${ox + 249}" cy="${oy + 28}" r="15" fill="${pal.brand}" fill-opacity="${isDark ? 0.18 : 0.12}" stroke="#FFFFFF" stroke-opacity="${isDark ? 0.22 : 0.85}" stroke-width="1"/>
    ${renderIconAt(iconSlug, ox + 249, oy + 28, 15, pal.brandText, 1.65)}
    <text x="${ox + 20}" y="${oy + 76}" font-size="28" font-weight="700" fill="${ink}" letter-spacing="-0.6">${val}</text>
    <line x1="${ox + 20}" y1="${oy + 94}" x2="${ox + 262}" y2="${oy + 94}" stroke="${isDark ? '#FFFFFF' : '#0F172A'}" stroke-opacity="0.09" stroke-width="1"/>
    <text x="${ox + 20}" y="${oy + 115}" font-size="10.5" font-weight="700" fill="${statFg}">${arrow} ${delta}</text>
    <text x="${ox + 262}" y="${oy + 115}" text-anchor="end" font-size="10" fill="${sub}">${glassGoal}</text>
  </g>`;
}

function buildKpiCardDefs(uid, pal, isDark, rc, c4Box, c8Box) {
  return `  <defs>
    <filter id="${uid}sh" x="-5%" y="-8%" width="110%" height="126%">
      <feDropShadow dx="0" dy="${isDark ? 6 : 4}" stdDeviation="${isDark ? 10 : 8}" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.42 : 0.055}"/>
    </filter>
    <linearGradient id="${uid}hero" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.brand}"/>
      <stop offset="100%" stop-color="${pal.brandDeep}"/>
    </linearGradient>
    <linearGradient id="${uid}spark" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${isDark ? 0.30 : 0.24}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${uid}grim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isDark ? 0.30 : 0.96}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0.34"/>
    </linearGradient>
    <radialGradient id="${uid}gorb" cx="84%" cy="82%" r="72%">
      <stop offset="0%" stop-color="${pal.brandGlow}" stop-opacity="${isDark ? 0.34 : 0.24}"/>
      <stop offset="55%" stop-color="${pal.brand2}" stop-opacity="${isDark ? 0.14 : 0.10}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${uid}c4"><rect x="${c4Box.x}" y="${c4Box.y}" width="282" height="134" rx="${rc}"/></clipPath>
    <clipPath id="${uid}c8"><rect x="${c8Box.x}" y="${c8Box.y}" width="282" height="134" rx="${rc}"/></clipPath>
  </defs>`;
}

function buildSingleKpiCardSVG(archId, data, mode, uidPrefix) {
  const pal = buildPalette(state.color, mode, state.harmony, state.wash, state.customBrand2);
  const isDark = mode === 'dark';
  const rc = rad(14, state.radius, 18);
  const uid = uidPrefix || `card_${archId}_${mode}_`;
  const defs = buildKpiCardDefs(uid, pal, isDark, rc, { x: 10, y: 10 }, { x: 10, y: 10 });
  const inner = buildKpiCardInner(archId, 10, 10, data, pal, isDark, uid, state.radius);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="302" height="154" viewBox="0 0 302 154" fill="none">
${defs}
  ${inner}
</svg>
`;
}

function buildFullKitSheetSVG(mode, uidPrefix) {
  const pal = buildPalette(state.color, mode, state.harmony, state.wash, state.customBrand2);
  const isDark = mode === 'dark';
  const rc = rad(14, state.radius, 18);
  const uid = uidPrefix || `kit_${mode}_`;
  const bg = isDark ? '#0B0F17' : '#F4F6FA';
  const ink = isDark ? '#F8FAFC' : '#0F172A';
  const sub = isDark ? '#94A3B8' : '#64748B';

  const pos = [
    { x: 52,  y: 86  }, { x: 350, y: 86  }, { x: 648, y: 86  }, { x: 946, y: 86  },
    { x: 52,  y: 278 }, { x: 350, y: 278 }, { x: 648, y: 278 }, { x: 946, y: 278 }
  ];
  const defs = buildKpiCardDefs(uid, pal, isDark, rc, pos[3], pos[7]);
  const d = state.cardLab;
  const cardsMarkup = KPI_CARD_ARCHETYPES.map((arch, idx) => {
    const p = pos[idx];
    return `  <text x="${p.x}" y="${p.y - 9}" font-family="Segoe UI, sans-serif" font-size="9.5" font-weight="700" fill="${sub}" letter-spacing="0.4">${arch.num} • ${escXml(arch.name.toUpperCase())}</text>\n  ${buildKpiCardInner(arch.id, p.x, p.y, d, pal, isDark, uid, state.radius)}`;
  }).join('\n\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="456" viewBox="0 0 1280 456" fill="none">
  <!--
    ==========================================================================
    POWER BI EXECUTIVE KPI CARDS COMPONENT KIT (${mode.toUpperCase()} EDITION · 1280x456)
    Brand: ${pal.brand} | Harmony: ${pal.brand2} | Contrast-Checked Text: ${pal.brandText}
    Paste directly into Figma / Figcraft — all 8 card groups stay 100% editable.
    ==========================================================================
  -->
${defs}
  <rect width="1280" height="456" fill="${bg}"/>
  <g id="00_Sheet_Header" font-family="Segoe UI, -apple-system, sans-serif">
    <text x="52" y="38" font-size="16" font-weight="700" fill="${ink}">${escXml((state.customBrand.trim() || 'ACME CORP'))} — Power BI KPI Cards Component Kit (${isDark ? 'Dark' : 'Light'})</text>
    <text x="52" y="55" font-size="10.5" fill="${sub}">8 editable 282×134 executive KPI archetypes • Brand ${pal.brand} • Copy any card group onto your 1280×720 dashboard</text>
  </g>
${cardsMarkup}
</svg>
`;
}

function buildDynamicCardDaxMeasure(arch, mode) {
  const pal = buildPalette(state.color, mode, state.harmony, state.wash, state.customBrand2);
  const isDark = mode === 'dark';
  const d = state.cardLab;
  const rc = rad(14, state.radius, 18);
  const bg = isDark ? '%23131A27' : '%23FFFFFF';
  const stroke = isDark ? '%23232F44' : '%23E2E8F0';
  const ink = isDark ? '%23F8FAFC' : '%230F172A';
  const sub = isDark ? '%2394A3B8' : '%2364748B';
  const track = isDark ? '%231E293B' : '%23EDF2F7';
  const brEnc = pal.brand.replace('#', '%23');
  const brTextEnc = pal.brandText.replace('#', '%23');
  const inkBrandEnc = pal.inkOnBrand.replace('#', '%23');
  const posHex = isDark ? '%2334D399' : '%23059669';
  const negHex = isDark ? '%23FB7185' : '%23DC2626';

  // Derive synced measure names and DAX FORMAT string from the active KPI Card
  const rawTitle = (d.title || 'KPI Metric').trim();
  const escDaxSvgText = (str) => String(str || '')
    .replace(/%/g, '%25')
    .replace(/#/g, '%23')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '""');
  const safeLabel = escDaxSvgText(rawTitle);
  const cleanMeasureBase = rawTitle
    .replace(/[\[\]]/g, '')
    .replace(/\s+/g, ' ')
    .split(' ')
    .map(w => /^[A-Z0-9()/:%-]+$/.test(w) && w.length <= 4 ? w : (w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(' ') || 'Total Revenue';
  const actualRef = `[${cleanMeasureBase}]`;
  const targetRef = `[${cleanMeasureBase} Target]`;
  const priorRef  = `[${cleanMeasureBase} PY]`;

  const rawVal = String(d.val || '').trim();
  const rawDelta = String(d.delta || '').trim();
  const valFmt = rawVal.includes('%') ? '0.0%'
    : (/\$.*M$/i.test(rawVal) ? '$#,0.0,,""M""'
    : (/\$.*K$/i.test(rawVal) ? '$#,0.0,""K""'
    : (rawVal.startsWith('$') ? (rawVal.includes('.') ? '$#,0.00' : '$#,0')
    : (/x$/i.test(rawVal) ? '0.0""x""'
    : (rawVal.includes(':') ? '0""s""' : '#,0')))));
  const isPp = /pp$/i.test(rawDelta);
  const deltaFmt = isPp ? '+0.0""pp"";-0.0""pp"";0.0""pp""' : '+0.0%;-0.0%;0.0%';
  const deltaExpr = isPp ? '(_Val - _PY) * 100' : 'DIVIDE(_Val - _PY, _PY, 0)';

  if (arch.id === '02_progress') {
    return `SVG KPI Card - ${arch.name} =
// Purpose: Dynamic target-attainment progress KPI card bound to ${actualRef} & ${targetRef}.
// Setup: Set Data Category -> Image URL (use in Table, Matrix, or Native Image / New Card).
VAR _Actual = ${actualRef}
VAR _Target = ${targetRef}
VAR _PctRaw = DIVIDE(_Actual, _Target, 0)
VAR _Pct    = MIN(MAX(_PctRaw, 0), 1)
VAR _BarW   = ROUND(242 * _Pct, 0)
VAR _Label  = "${safeLabel}"
VAR _Status = IF(_PctRaw >= 1, "On Track", IF(_PctRaw >= 0.8, "Near Target", "Off Track"))
VAR _StatCol = IF(_PctRaw >= 0.8, "${posHex}", "${negHex}")
RETURN
"data:image/svg+xml;utf8," &
"<svg xmlns='http://www.w3.org/2000/svg' width='282' height='134' viewBox='0 0 282 134' fill='none'>" &
  "<rect x='0.5' y='0.5' width='281' height='133' rx='${rc}' fill='${bg}' stroke='${stroke}'/>" &
  "<text x='20' y='28' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='${sub}'>" & _Label & "</text>" &
  "<text x='20' y='70' font-family='Segoe UI' font-size='27' font-weight='700' fill='${ink}'>" & FORMAT(_PctRaw, "0%") & "</text>" &
  "<text x='262' y='70' text-anchor='end' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='${brTextEnc}'>" & FORMAT(_Actual, "${valFmt}") & " / " & FORMAT(_Target, "${valFmt}") & "</text>" &
  "<rect x='20' y='88' width='242' height='8' rx='4' fill='${track}'/>" &
  "<rect x='20' y='88' width='" & _BarW & "' height='8' rx='4' fill='${brEnc}'/>" &
  "<text x='20' y='115' font-family='Segoe UI' font-size='10' fill='${sub}'>Target: " & FORMAT(_Target, "${valFmt}") & "</text>" &
  "<text x='262' y='115' text-anchor='end' font-family='Segoe UI' font-size='10' font-weight='700' fill='" & _StatCol & "'>" & _Status & "</text>" &
"</svg>"`;
  }

  if (arch.id === '07_gauge') {
    return `SVG KPI Card - ${arch.name} =
// Purpose: Dynamic exact-circumference radial attainment ring bound to ${actualRef} & ${targetRef}.
// Setup: Set Data Category -> Image URL.
VAR _Actual = ${actualRef}
VAR _Target = ${targetRef}
VAR _PctRaw = DIVIDE(_Actual, _Target, 0)
VAR _Pct    = MIN(MAX(_PctRaw, 0), 1)
VAR _Circ   = 226.2
VAR _Fill   = ROUND(_Circ * _Pct, 1)
VAR _Status = IF(_PctRaw >= 1, "Exceeding Goal", IF(_PctRaw >= 0.8, "Near Goal", "Needs Review"))
VAR _StatCol = IF(_PctRaw >= 0.8, "${posHex}", "${negHex}")
RETURN
"data:image/svg+xml;utf8," &
"<svg xmlns='http://www.w3.org/2000/svg' width='282' height='134' viewBox='0 0 282 134' fill='none'>" &
  "<rect x='0.5' y='0.5' width='281' height='133' rx='${rc}' fill='${bg}' stroke='${stroke}'/>" &
  "<text x='20' y='30' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='${sub}'>${safeLabel}</text>" &
  "<text x='20' y='74' font-family='Segoe UI' font-size='27' font-weight='700' fill='${ink}'>" & FORMAT(_Actual, "${valFmt}") & "</text>" &
  "<text x='20' y='96' font-family='Segoe UI' font-size='10' fill='${sub}'>Target: " & FORMAT(_Target, "${valFmt}") & "</text>" &
  "<text x='20' y='115' font-family='Segoe UI' font-size='10' font-weight='700' fill='" & _StatCol & "'>" & _Status & "</text>" &
  "<circle cx='220' cy='68' r='36' stroke='${track}' stroke-width='8' fill='none'/>" &
  "<circle cx='220' cy='68' r='36' stroke='${brEnc}' stroke-width='8' stroke-dasharray='" & _Fill & " " & _Circ & "' stroke-linecap='round' transform='rotate(-90 220 68)' fill='none'/>" &
  "<text x='220' y='73' text-anchor='middle' font-family='Segoe UI' font-size='13.5' font-weight='700' fill='${brTextEnc}'>" & FORMAT(_PctRaw, "0%") & "</text>" &
"</svg>"`;
  }

  if (arch.id === '03_sparkline') {
    return `SVG KPI Card - ${arch.name} =
// Purpose: Dynamic KPI card with inline momentum sparkline bound to ${actualRef} & ${priorRef}.
// Setup: Set Data Category -> Image URL.
VAR _Val    = ${actualRef}
VAR _PY     = ${priorRef}
VAR _Delta  = ${deltaExpr}
VAR _IsPos  = _Delta >= 0
VAR _Arrow  = IF(_IsPos, "▲ ", "▼ ")
VAR _Col    = IF(_IsPos, "${posHex}", "${negHex}")
RETURN
"data:image/svg+xml;utf8," &
"<svg xmlns='http://www.w3.org/2000/svg' width='282' height='134' viewBox='0 0 282 134' fill='none'>" &
  "<rect x='0.5' y='0.5' width='281' height='133' rx='${rc}' fill='${bg}' stroke='${stroke}'/>" &
  "<text x='20' y='28' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='${sub}'>${safeLabel}</text>" &
  "<rect x='204' y='15' width='58' height='20' rx='10' fill='" & _Col & "' fill-opacity='0.14'/>" &
  "<text x='233' y='29' text-anchor='middle' font-family='Segoe UI' font-size='9.5' font-weight='700' fill='" & _Col & "'>" & _Arrow & FORMAT(_Delta, "${deltaFmt}") & "</text>" &
  "<text x='20' y='66' font-family='Segoe UI' font-size='26' font-weight='700' fill='${ink}'>" & FORMAT(_Val, "${valFmt}") & "</text>" &
  "<polyline points='20,116 62,108 104,112 146,96 188,101 230,86 262,78' stroke='${brEnc}' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' fill='none'/>" &
  "<circle cx='262' cy='78' r='3.5' fill='${brEnc}'/>" &
"</svg>"`;
  }

  if (arch.id === '05_editorial') {
    return `SVG KPI Card - ${arch.name} =
// Purpose: Minimal editorial KPI card with left accent bar bound to ${actualRef} & ${priorRef}.
// Setup: Set Data Category -> Image URL.
VAR _Val    = ${actualRef}
VAR _PY     = ${priorRef}
VAR _Delta  = ${deltaExpr}
VAR _IsPos  = _Delta >= 0
VAR _Arrow  = IF(_IsPos, "▲ ", "▼ ")
VAR _DeltaC = IF(_IsPos, "${posHex}", "${negHex}")
RETURN
"data:image/svg+xml;utf8," &
"<svg xmlns='http://www.w3.org/2000/svg' width='282' height='134' viewBox='0 0 282 134' fill='none'>" &
  "<rect x='0.5' y='0.5' width='281' height='133' rx='${rc}' fill='${bg}' stroke='${stroke}'/>" &
  "<rect x='0.5' y='18' width='4' height='98' rx='2' fill='${brEnc}'/>" &
  "<text x='22' y='30' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='${sub}'>${safeLabel}</text>" &
  "<text x='22' y='78' font-family='Segoe UI' font-size='28' font-weight='700' fill='${ink}'>" & FORMAT(_Val, "${valFmt}") & "</text>" &
  "<line x1='22' y1='94' x2='260' y2='94' stroke='${stroke}' stroke-width='1'/>" &
  "<text x='22' y='115' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='" & _DeltaC & "'>" & _Arrow & FORMAT(_Delta, "${deltaFmt}") & " vs Prior</text>" &
"</svg>"`;
  }

  if (arch.id === '06_dual') {
    return `SVG KPI Card - ${arch.name} =
// Purpose: Dual-metric Actual vs Target comparison card bound to ${actualRef} & ${targetRef}.
// Setup: Set Data Category -> Image URL.
VAR _Actual = ${actualRef}
VAR _Target = ${targetRef}
VAR _Var    = DIVIDE(_Actual - _Target, _Target, 0)
VAR _IsPos  = _Var >= 0
VAR _Arrow  = IF(_IsPos, "▲ ", "▼ ")
VAR _VarCol = IF(_IsPos, "${posHex}", "${negHex}")
RETURN
"data:image/svg+xml;utf8," &
"<svg xmlns='http://www.w3.org/2000/svg' width='282' height='134' viewBox='0 0 282 134' fill='none'>" &
  "<rect x='0.5' y='0.5' width='281' height='133' rx='${rc}' fill='${bg}' stroke='${stroke}'/>" &
  "<text x='20' y='28' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='${sub}'>${safeLabel}</text>" &
  "<line x1='141' y1='42' x2='141' y2='118' stroke='${stroke}' stroke-width='1'/>" &
  "<text x='20' y='54' font-family='Segoe UI' font-size='9' font-weight='700' fill='${brTextEnc}'>ACTUAL</text>" &
  "<text x='20' y='84' font-family='Segoe UI' font-size='21' font-weight='700' fill='${ink}'>" & FORMAT(_Actual, "${valFmt}") & "</text>" &
  "<text x='20' y='112' font-family='Segoe UI' font-size='10' font-weight='700' fill='" & _VarCol & "'>" & _Arrow & FORMAT(_Var, "+0.0%;-0.0%;0.0%") & " vs Plan</text>" &
  "<text x='158' y='54' font-family='Segoe UI' font-size='9' font-weight='700' fill='${sub}'>TARGET</text>" &
  "<text x='158' y='84' font-family='Segoe UI' font-size='21' font-weight='700' fill='${sub}'>" & FORMAT(_Target, "${valFmt}") & "</text>" &
  "<text x='158' y='112' font-family='Segoe UI' font-size='10' fill='${sub}'>" & FORMAT(DIVIDE(_Actual, _Target, 0), "0%") & " Achieved</text>" &
"</svg>"`;
  }

  if (arch.id === '08_glass') {
    return `SVG KPI Card - ${arch.name} =
// Purpose: Translucent frosted glass KPI card bound to ${actualRef}, ${priorRef} & ${targetRef}.
// Setup: Set Data Category -> Image URL.
VAR _Val    = ${actualRef}
VAR _PY     = ${priorRef}
VAR _Target = ${targetRef}
VAR _Delta  = ${deltaExpr}
VAR _IsPos  = _Delta >= 0
VAR _Arrow  = IF(_IsPos, "▲ ", "▼ ")
VAR _DeltaC = IF(_IsPos, "${posHex}", "${negHex}")
RETURN
"data:image/svg+xml;utf8," &
"<svg xmlns='http://www.w3.org/2000/svg' width='282' height='134' viewBox='0 0 282 134' fill='none'>" &
  "<rect x='0.5' y='0.5' width='281' height='133' rx='${rc}' fill='${bg}' fill-opacity='0.88' stroke='${brEnc}' stroke-opacity='0.42'/>" &
  "<line x1='16' y1='1.5' x2='266' y2='1.5' stroke='${brEnc}' stroke-opacity='0.65' stroke-width='2' stroke-linecap='round'/>" &
  "<text x='20' y='30' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='${sub}'>${safeLabel}</text>" &
  "<text x='20' y='74' font-family='Segoe UI' font-size='28' font-weight='700' fill='${ink}'>" & FORMAT(_Val, "${valFmt}") & "</text>" &
  "<text x='20' y='112' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='" & _DeltaC & "'>" & _Arrow & FORMAT(_Delta, "${deltaFmt}") & " vs LY</text>" &
  "<text x='262' y='112' text-anchor='end' font-family='Segoe UI' font-size='10' fill='${sub}'>Goal: " & FORMAT(_Target, "${valFmt}") & "</text>" &
"</svg>"`;
  }

  // Classic & Brand Hero dynamic KPI Card DAX
  const isHero = arch.id === '04_hero';
  const fillCol = isHero ? brEnc : bg;
  const titleCol = isHero ? inkBrandEnc : sub;
  const valCol = isHero ? inkBrandEnc : ink;
  return `SVG KPI Card - ${arch.name} =
// Purpose: Dynamic Power BI KPI card bound to live ${actualRef} and ${priorRef} measures.
// Setup: Set Data Category -> Image URL.
VAR _Val    = ${actualRef}
VAR _PY     = ${priorRef}
VAR _Delta  = ${deltaExpr}
VAR _IsPos  = _Delta >= 0
VAR _Arrow  = IF(_IsPos, "▲ ", "▼ ")
VAR _DeltaC = IF(_IsPos, "${isHero ? inkBrandEnc : posHex}", "${isHero ? inkBrandEnc : negHex}")
RETURN
"data:image/svg+xml;utf8," &
"<svg xmlns='http://www.w3.org/2000/svg' width='282' height='134' viewBox='0 0 282 134' fill='none'>" &
  "<rect x='0.5' y='0.5' width='281' height='133' rx='${rc}' fill='${fillCol}' stroke='${isHero ? brEnc : stroke}'/>" &
  "<text x='20' y='28' font-family='Segoe UI' font-size='10.5' font-weight='700' fill='${titleCol}'>${safeLabel}</text>" &
  "<text x='20' y='76' font-family='Segoe UI' font-size='28' font-weight='700' fill='${valCol}'>" & FORMAT(_Val, "${valFmt}") & "</text>" &
  "<text x='20' y='109' font-family='Segoe UI' font-size='11' font-weight='700' fill='" & _DeltaC & "'>" & _Arrow & FORMAT(_Delta, "${deltaFmt}") & " vs Prior</text>" &
"</svg>"`;
}

