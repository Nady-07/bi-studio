/* ============================================================================
   4. SAMPLE POWER BI VISUALS & PIXEL ZONE GUIDES OVERLAYS (PREVIEW ONLY)
   ============================================================================ */
function buildSampleVisualsOverlay(zones, pal, isDark) {
  const sparkPatterns = [
    [22, 18, 20, 14, 15, 9, 10, 4],
    [18, 17, 15, 16, 12, 11, 9, 6],
    [20, 21, 17, 15, 14, 11, 8, 5],
    [10, 12, 9, 11, 13, 12, 14, 13],
    [19, 17, 16, 13, 12, 10, 7, 5]
  ];

  let kIdx = 0;
  let out = `<g id="99_Preview_Sample_Visuals" font-family="Segoe UI, -apple-system, sans-serif" pointer-events="none">`;

  for (const z of zones) {
    const zDark = z.forceDarkSample ? true : (z.forceLightSample ? false : isDark);
    const ink = zDark ? '#F8FAFC' : '#0F172A';
    const muted = zDark ? '#94A3B8' : '#64748B';
    const grid = zDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.07)';
    const track = zDark ? 'rgba(255,255,255,0.11)' : 'rgba(15,23,42,0.07)';
    const posBg = zDark ? 'rgba(16,185,129,0.18)' : 'rgba(16,185,129,0.12)';
    const posFg = zDark ? '#34D399' : '#059669';
    const negBg = zDark ? 'rgba(244,63,94,0.18)' : 'rgba(225,29,72,0.10)';
    const negFg = zDark ? '#FB7185' : '#E11D48';
    const accentLine = (zDark && !isDark) ? '#38BDF8' : ((!zDark && isDark) ? pal.brand : pal.brandText);
    const padX = z.padX ?? 20;
    const x0 = z.x + padX;
    const x1 = z.x + z.w - padX;
    const w = x1 - x0;

    if (z.kind === 'kpi-hero' || z.kind === 'kpi') {
      const slot = state.kpiSlots[kIdx % state.kpiSlots.length];
      const pts = sparkPatterns[kIdx % sparkPatterns.length];
      kIdx++;
      const isHero = z.kind === 'kpi-hero';
      const valColor = isHero ? pal.inkOnBrand : ink;
      const chipBg = isHero ? (pal.inkOnBrand === '#FFFFFF' ? 'rgba(255,255,255,0.20)' : 'rgba(9,12,18,0.14)') : (slot.up ? posBg : negBg);
      const chipFg = isHero ? pal.inkOnBrand : (slot.up ? posFg : negFg);
      if (z.w < 195) {
        const valY = z.y + Math.round(z.h * 0.50);
        out += `<text x="${x0}" y="${valY}" font-size="18.5" font-weight="700" fill="${valColor}" letter-spacing="-0.4">${escXml(slot.val)}</text>`;
        const badgeW = 48;
        const by = valY + 6;
        out += `<rect x="${x0}" y="${by}" width="${badgeW}" height="17" rx="5" fill="${chipBg}"/>`;
        out += `<text x="${x0 + badgeW / 2}" y="${by + 11.5}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${chipFg}">${escXml(slot.delta)}</text>`;
      } else {
        const valY = z.y + Math.round(z.h * 0.56);
        const fs = z.w < 240 ? 21 : (z.w < 268 ? 24 : 28);
        out += `<text x="${x0}" y="${valY}" font-size="${fs}" font-weight="700" fill="${valColor}" letter-spacing="-0.6">${escXml(slot.val)}</text>`;
        const badgeW = z.w < 240 ? 48 : 56;
        const badgeFs = z.w < 240 ? 9.5 : 10.5;
        const bx = x1 - badgeW;
        const by = valY - 18;
        out += `<rect x="${bx}" y="${by}" width="${badgeW}" height="20" rx="6" fill="${chipBg}"/>`;
        out += `<text x="${bx + badgeW / 2}" y="${by + 13.5}" text-anchor="middle" font-size="${badgeFs}" font-weight="700" fill="${chipFg}">${escXml(slot.delta)}</text>`;

        if (z.h >= 126 && w >= 200) {
          const sy = valY + 8;
          const sw = Math.min(112, w * 0.45);
          const sx = x1 - sw;
          const step = sw / (pts.length - 1);
          const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${(sx + i * step).toFixed(1)} ${(sy + p * 0.65).toFixed(1)}`).join(' ');
          const spColor = isHero ? pal.inkOnBrand : (slot.up ? pal.brandText : negFg);
          out += `<path d="${d}" stroke="${spColor}" stroke-opacity="${isHero ? 0.72 : 0.75}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
        }
      }
    } else if (z.kind === 'kpi-tall') {
      const slot = state.kpiSlots[0];
      kIdx++;
      const valColor = pal.inkOnBrand;
      const badgeBg = pal.inkOnBrand === '#FFFFFF' ? 'rgba(255,255,255,0.20)' : 'rgba(9,12,18,0.14)';
      out += `<text x="${x0}" y="${z.y + 106}" font-size="36" font-weight="800" fill="${valColor}" letter-spacing="-1">${escXml(slot.val)}</text>`;
      out += `<rect x="${x0}" y="${z.y + 120}" width="114" height="22" rx="6" fill="${badgeBg}"/>`;
      out += `<text x="${x0 + 57}" y="${z.y + 135}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${valColor}">${escXml(slot.delta)} vs PY</text>`;

      const spTop = z.y + 196;
      const pts = [34, 28, 30, 22, 24, 16, 18, 11, 13, 6, 4];
      const step = w / (pts.length - 1);
      const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${(x0 + i * step).toFixed(1)} ${(spTop + p).toFixed(1)}`).join(' ');
      const areaD = `${lineD} L${x1.toFixed(1)} ${(spTop + 44).toFixed(1)} L${x0.toFixed(1)} ${(spTop + 44).toFixed(1)} Z`;
      out += `<path d="${areaD}" fill="${valColor}" fill-opacity="0.12"/>`;
      out += `<path d="${lineD}" stroke="${valColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
      out += `<circle cx="${x1}" cy="${spTop + 4}" r="3.5" fill="${valColor}"/>`;
      const py = z.y + z.h - 24;
      out += `<rect x="${x0}" y="${py}" width="${w}" height="6" rx="3" fill="${valColor}" fill-opacity="0.20"/>`;
      out += `<rect x="${x0}" y="${py}" width="${Math.round(w * 0.84)}" height="6" rx="3" fill="${valColor}" fill-opacity="0.92"/>`;
    } else if (z.kind === 'trend') {
      const top = z.y + (z.headH ?? 68);
      const bot = z.y + z.h - 26;
      const ch = Math.max(60, bot - top);
      const gx0 = x0 + 28, gx1 = x1 - 4, gw = gx1 - gx0;
      const yTicks = ['20M', '15M', '10M', '5M'];
      for (let i = 0; i < 4; i++) {
        const gy = top + (ch * i) / 3;
        out += `<line x1="${gx0}" y1="${gy.toFixed(1)}" x2="${gx1}" y2="${gy.toFixed(1)}" stroke="${grid}" stroke-width="1" stroke-dasharray="${i === 3 ? '' : '3 3'}"/>`;
        out += `<text x="${gx0 - 6}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" font-size="9" fill="${muted}">${yTicks[i]}</text>`;
      }
      const actual = [0.68, 0.62, 0.54, 0.58, 0.45, 0.41, 0.34, 0.38, 0.25, 0.21, 0.16, 0.11];
      const prior  = [0.78, 0.74, 0.71, 0.69, 0.63, 0.60, 0.55, 0.56, 0.48, 0.45, 0.41, 0.37];
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const step = gw / (actual.length - 1);
      const mkPath = (arr) => arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${(gx0 + i * step).toFixed(1)} ${(top + v * ch).toFixed(1)}`).join(' ');
      const actD = mkPath(actual);
      const priD = mkPath(prior);
      const areaD = `${actD} L${gx1.toFixed(1)} ${bot.toFixed(1)} L${gx0.toFixed(1)} ${bot.toFixed(1)} Z`;
      out += `<path d="${areaD}" fill="${z.forceDarkSample ? accentLine : pal.brand}" fill-opacity="${zDark ? 0.18 : 0.10}"/>`;
      out += `<path d="${priD}" stroke="${muted}" stroke-opacity="0.55" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>`;
      out += `<path d="${actD}" stroke="${accentLine}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
      const lx = gx0 + 9 * step, ly = top + actual[9] * ch;
      out += `<line x1="${lx.toFixed(1)}" y1="${top}" x2="${lx.toFixed(1)}" y2="${bot}" stroke="${accentLine}" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="2 2"/>`;
      out += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4.5" fill="${zDark ? '#0B0F17' : '#FFFFFF'}" stroke="${accentLine}" stroke-width="2.2"/>`;
      const mod = gw < 200 ? 3 : (gw < 360 ? 2 : 1);
      for (let i = 0; i < months.length; i += mod) {
        out += `<text x="${(gx0 + i * step).toFixed(1)}" y="${bot + 14}" text-anchor="middle" font-size="9" fill="${muted}">${months[i]}</text>`;
      }
    } else if (z.kind === 'donut') {
      const top = z.y + (z.headH ?? 66);
      const bodyH = z.y + z.h - top - 14;
      const compact = w < 265;
      const r = Math.min(compact ? 38 : 48, Math.max(26, bodyH * 0.34));
      const tryCx = compact ? x0 + r + 14 : x0 + r + 24;
      const tryLegX = tryCx + r + (compact ? 18 : 26);
      const showLegend = tryLegX + 76 < x1 + 10;
      const cx = showLegend ? tryCx : z.x + z.w / 2;
      const cy = top + bodyH * 0.5;
      const circ = 2 * Math.PI * r;
      const domId = state.businessDomain || 'general';
      const segLabels = domId === 'bpo' ? ['Voice (Arabic)', 'WhatsApp', 'Voice (English)', 'Email / Web']
        : domId === 'ecom' ? ['Direct Web', 'Mobile App', 'Marketplace', 'Social']
        : domId === 'hr' ? ['R&D', 'Sales', 'Operations', 'Corporate']
        : ['Enterprise', 'Mid-Market', 'Commercial', 'Partner'];
      const segs = [
        { pct: 0.44, label: segLabels[0], color: pal.brand },
        { pct: 0.28, label: segLabels[1], color: pal.brand2 },
        { pct: 0.17, label: segLabels[2], color: isDark ? '#64748B' : '#94A3B8' },
        { pct: 0.11, label: segLabels[3], color: isDark ? '#334155' : '#CBD5E1' }
      ];
      let acc = 0;
      out += `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${track}" stroke-width="13" fill="none"/>`;
      for (const s of segs) {
        const dash = Math.max(2, s.pct * circ - 3);
        const offset = -acc * circ;
        out += `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${s.color}" stroke-width="13" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="butt" transform="rotate(-90 ${cx} ${cy})" fill="none"/>`;
        acc += s.pct;
      }
      out += `<text x="${cx}" y="${cy - 1}" text-anchor="middle" font-size="${r < 34 ? 11.5 : 14}" font-weight="700" fill="${ink}">${escXml(state.kpiSlots[0].val)}</text>`;
      out += `<text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="8.5" fill="${muted}">TOTAL MIX</text>`;

      if (showLegend) {
        const legX = tryLegX;
        const startY = cy - ((segs.length - 1) * 22) / 2;
        segs.forEach((s, i) => {
          const ly = startY + i * 22;
          out += `<circle cx="${legX}" cy="${ly - 3}" r="3.5" fill="${s.color}"/>`;
          out += `<text x="${legX + 10}" y="${ly}" font-size="10" font-weight="500" fill="${ink}">${escXml(s.label)}</text>`;
          out += `<text x="${x1}" y="${ly}" text-anchor="end" font-size="10" font-weight="700" fill="${muted}">${Math.round(s.pct * 100)}%</text>`;
        });
      }
    } else if (z.kind === 'bars' || z.kind === 'ranking') {
      const top = z.y + (z.headH ?? 68);
      const bodyH = z.y + z.h - top - 14;
      const domIdB = state.businessDomain || 'general';
      const rows = domIdB === 'bpo' ? [
        { name: 'KSA Telecom',   val: '87.2%', pct: 0.92 },
        { name: 'UAE Banking',   val: '85.4%', pct: 0.78 },
        { name: 'Qatar Retail',  val: '82.1%', pct: 0.62 },
        { name: 'Kuwait Care',   val: '79.6%', pct: 0.48 },
        { name: 'Bahrain Tech',  val: '77.8%', pct: 0.34 },
        { name: 'Oman Travel',   val: '74.5%', pct: 0.22 }
      ] : domIdB === 'ecom' ? [
        { name: 'Electronics',   val: '$6.4M', pct: 0.92 },
        { name: 'Apparel',       val: '$4.8M', pct: 0.72 },
        { name: 'Home & Living', val: '$3.2M', pct: 0.54 },
        { name: 'Beauty',        val: '$2.1M', pct: 0.36 },
        { name: 'Sports',        val: '$1.2M', pct: 0.24 },
        { name: 'Accessories',   val: '$0.7M', pct: 0.16 }
      ] : domIdB === 'hr' ? [
        { name: 'Sales Rep',     val: '39.8%', pct: 0.92 },
        { name: 'Lab Tech',      val: '23.9%', pct: 0.66 },
        { name: 'HR Generalist', val: '23.1%', pct: 0.60 },
        { name: 'Sales Exec',    val: '17.5%', pct: 0.46 },
        { name: 'Research Sci',  val: '16.1%', pct: 0.40 },
        { name: 'Manager',       val: '4.9%',  pct: 0.16 }
      ] : [
        { name: 'North America', val: '$5.8M', pct: 0.92 },
        { name: 'EMEA Core',     val: '$4.2M', pct: 0.72 },
        { name: 'APAC Growth',   val: '$2.9M', pct: 0.54 },
        { name: 'LATAM',         val: '$1.3M', pct: 0.34 },
        { name: 'Nordics',       val: '$0.9M', pct: 0.24 },
        { name: 'ANZ',           val: '$0.6M', pct: 0.17 }
      ];
      const count = clamp(Math.floor(bodyH / 32), 3, rows.length);
      const rowH = bodyH / count;
      for (let i = 0; i < count; i++) {
        const ry = top + i * rowH;
        const r = rows[i];
        out += `<text x="${x0}" y="${(ry + 11).toFixed(1)}" font-size="10" font-weight="${i === 0 ? 700 : 500}" fill="${ink}">${escXml(r.name)}</text>`;
        out += `<text x="${x1}" y="${(ry + 11).toFixed(1)}" text-anchor="end" font-size="10" font-weight="600" fill="${i === 0 ? pal.brandText : muted}">${escXml(r.val)}</text>`;
        out += `<rect x="${x0}" y="${(ry + 17).toFixed(1)}" width="${w}" height="6" rx="3" fill="${track}"/>`;
        out += `<rect x="${x0}" y="${(ry + 17).toFixed(1)}" width="${Math.round(w * r.pct)}" height="6" rx="3" fill="${i === 0 ? pal.brand : (i === 1 ? pal.brand2 : (isDark ? '#475569' : '#94A3B8'))}"/>`;
      }
    } else if (z.kind === 'gauge') {
      const top = z.y + (z.headH ?? 64);
      const bodyH = z.y + z.h - top - 16;
      const r = Math.min(58, Math.max(36, bodyH * 0.56));
      const cx = z.x + z.w / 2;
      const cy = top + bodyH * 0.72;
      const semi = Math.PI * r;
      const pctNum = clamp(Math.round(Number(state.cardLab.pct) || 0), 0, 150);
      const pct = Math.min(pctNum, 100) / 100;
      const gTgt = String(state.cardLab.target || '').trim();
      out += `<path d="M${(cx - r).toFixed(1)} ${cy.toFixed(1)} A${r} ${r} 0 0 1 ${(cx + r).toFixed(1)} ${cy.toFixed(1)}" stroke="${track}" stroke-width="12" stroke-linecap="round" fill="none"/>`;
      out += `<path d="M${(cx - r).toFixed(1)} ${cy.toFixed(1)} A${r} ${r} 0 0 1 ${(cx + r).toFixed(1)} ${cy.toFixed(1)}" stroke="${pal.brand}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(semi * pct).toFixed(1)} ${semi.toFixed(1)}" fill="none"/>`;
      out += `<text x="${cx}" y="${(cy - 10).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="800" fill="${ink}">${pctNum}%</text>`;
      out += `<text x="${cx}" y="${(cy + 8).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="${muted}">${gTgt ? 'TARGET ' + escXml(gTgt) : escXml(state.cardLab.title || 'ATTAINMENT')}</text>`;
    } else if (z.kind === 'table') {
      const top = z.y + (z.headH ?? 66);
      const bodyH = z.y + z.h - top - 12;
      const domIdT = state.businessDomain || 'general';
      const wide = w > 480;
      const tight = w < 245;
      const cols = wide ? [0, 0.34, 0.52, 0.68, 0.84, 1.0] : (tight ? [0, 0.66, 1.0] : [0, 0.44, 0.72, 1.0]);
      const headers = domIdT === 'bpo'
        ? (wide ? ['GCC Account', 'SLA %', 'Target', 'AHT', 'QA %', 'Status'] : (tight ? ['Account', 'SLA %', 'Δ'] : ['Account', 'SLA %', 'Var', 'Status']))
        : domIdT === 'ecom'
        ? (wide ? ['Channel', 'GMV', 'Plan', 'Var %', 'Margin', 'Status'] : (tight ? ['Channel', 'GMV', 'YoY'] : ['Channel', 'GMV', 'YoY', 'Status']))
        : domIdT === 'hr'
        ? (wide ? ['Department', 'Headct', 'Exits', 'Attr %', 'Risk', 'Status'] : (tight ? ['Dept', 'Attr %', 'Δ'] : ['Dept', 'Attr %', 'Var', 'Status']))
        : (wide ? ['Segment', 'Actual', 'Plan', 'Var %', 'Margin', 'Status'] : (tight ? ['Region', 'Actual', 'YoY'] : ['Segment', 'Actual', 'YoY', 'Status']));
      const data = domIdT === 'bpo'
        ? (wide ? [
            ['KSA Telecom',  '87.2%', '80.0%', '4:18', '93.1%', 'Ahead'],
            ['UAE Banking',  '85.4%', '80.0%', '4:31', '91.4%', 'On Track'],
            ['Qatar Retail', '82.1%', '80.0%', '4:49', '89.8%', 'On Track'],
            ['Kuwait Care',  '77.6%', '80.0%', '5:12', '86.5%', 'Watch'],
            ['Bahrain Tech', '83.9%', '80.0%', '4:26', '92.0%', 'On Track']
          ] : (tight ? [['KSA Tel.', '87.2%', '+7.2pp'], ['UAE Bank', '85.4%', '+5.4pp'], ['Qatar', '82.1%', '+2.1pp'], ['Kuwait', '77.6%', '-2.4pp']]
            : [['KSA Telecom', '87.2%', '+7.2pp', 'Ahead'], ['UAE Banking', '85.4%', '+5.4pp', 'On Track'], ['Qatar Retail', '82.1%', '+2.1pp', 'On Track'], ['Kuwait Care', '77.6%', '-2.4pp', 'Watch']]))
        : domIdT === 'ecom'
        ? (wide ? [
            ['Mobile App',   '$6.42M', '$5.90M', '+8.8%',  '34.2%', 'Ahead'],
            ['Web Direct',   '$4.81M', '$4.60M', '+4.6%',  '31.8%', 'On Track'],
            ['Marketplace',  '$3.12M', '$3.05M', '+2.3%',  '24.5%', 'On Track'],
            ['Social Shop',  '$1.24M', '$1.40M', '-11.4%', '28.9%', 'Watch'],
            ['B2B Portal',   '$0.84M', '$0.78M', '+7.7%',  '38.0%', 'On Track']
          ] : (tight ? [['Mobile', '$6.4M', '+8.8%'], ['Web', '$4.8M', '+4.6%'], ['Mktpl.', '$3.1M', '+2.3%'], ['Social', '$1.2M', '-11.4%']]
            : [['Mobile App', '$6.4M', '+8.8%', 'Ahead'], ['Web Direct', '$4.8M', '+4.6%', 'On Track'], ['Marketplace', '$3.1M', '+2.3%', 'On Track'], ['Social Shop', '$1.2M', '-11.4%', 'Watch']]))
        : domIdT === 'hr'
        ? (wide ? [
            ['Sales',        '446', '92', '20.6%', 'High', 'Watch'],
            ['R&D',          '961', '133','13.8%', 'Low',  'On Track'],
            ['Human Res.',   '63',  '12', '19.0%', 'Med',  'Watch'],
            ['Engineering',  '312', '29', '9.3%',  'Low',  'Ahead'],
            ['Operations',   '188', '21', '11.2%', 'Low',  'On Track']
          ] : (tight ? [['Sales', '20.6%', '+4.5pp'], ['R&D', '13.8%', '-2.3pp'], ['HR', '19.0%', '+2.9pp'], ['Eng.', '9.3%', '-6.8pp']]
            : [['Sales', '20.6%', '+4.5pp', 'Watch'], ['R&D', '13.8%', '-2.3pp', 'On Track'], ['Human Res.', '19.0%', '+2.9pp', 'Watch'], ['Engineering', '9.3%', '-6.8pp', 'Ahead']]))
        : (wide ? [
            ['North America', '$5.84M', '$5.20M', '+12.3%', '44.2%', 'On Track'],
            ['EMEA Core',     '$4.21M', '$4.05M', '+3.9%',  '41.6%', 'On Track'],
            ['APAC Growth',   '$2.94M', '$2.65M', '+10.9%', '39.8%', 'Ahead'],
            ['LATAM Region',  '$1.31M', '$1.42M', '-7.7%',  '35.1%', 'Watch'],
            ['Global Direct', '$0.52M', '$0.48M', '+8.3%',  '46.0%', 'On Track']
          ] : (tight ? [['N. America', '$5.8M', '+12.3%'], ['EMEA Core', '$4.2M', '+3.9%'], ['APAC', '$2.9M', '+10.9%'], ['LATAM', '$1.3M', '-7.7%']]
            : [['North America', '$5.84M', '+12.3%', 'On Track'], ['EMEA Core', '$4.21M', '+3.9%', 'On Track'], ['APAC Growth', '$2.94M', '+10.9%', 'Ahead'], ['LATAM Region', '$1.31M', '-7.7%', 'Watch']]));
      out += `<rect x="${x0}" y="${top}" width="${w}" height="22" rx="5" fill="${track}"/>`;
      headers.forEach((h, i) => {
        const align = i === 0 ? 'start' : 'end';
        const tx = i === 0 ? x0 + 8 : x0 + w * cols[i] - (i === headers.length - 1 ? 8 : 10);
        out += `<text x="${tx.toFixed(1)}" y="${top + 14.5}" text-anchor="${align}" font-size="9" font-weight="700" fill="${muted}">${escXml(h.toUpperCase())}</text>`;
      });
      const rowCount = clamp(Math.floor((bodyH - 26) / 26), 3, data.length);
      const rh = (bodyH - 26) / rowCount;
      for (let r = 0; r < rowCount; r++) {
        const ry = top + 26 + r * rh;
        const row = data[r];
        if (r > 0) out += `<line x1="${x0}" y1="${ry.toFixed(1)}" x2="${x1}" y2="${ry.toFixed(1)}" stroke="${grid}" stroke-width="1"/>`;
        row.forEach((cell, i) => {
          const tx = i === 0 ? x0 + 8 : x0 + w * cols[i] - (i === row.length - 1 ? 8 : 10);
          const isLast = i === row.length - 1;
          const col = isLast
            ? (cell === 'Watch' ? negFg : posFg)
            : (cell.startsWith('-') ? negFg : (cell.startsWith('+') ? posFg : (i === 0 ? ink : muted)));
          out += `<text x="${tx.toFixed(1)}" y="${(ry + rh * 0.62).toFixed(1)}" text-anchor="${i === 0 ? 'start' : 'end'}" font-size="10" font-weight="${i === 0 || isLast ? 600 : 500}" fill="${col}">${escXml(cell)}</text>`;
        });
      }
    } else if (z.kind === 'insights') {
      const top = z.y + (z.headH ?? 66);
      const bodyH = z.y + z.h - top - 12;
      const domIdI = state.businessDomain || 'general';
      const items = domIdI === 'bpo' ? [
        { k: 'SLA MOMENTUM', v: '84.6% (+3.2pp) beating 80/20 GCC target', up: true },
        { k: 'AHT EFFICIENCY', v: '4:38 avg handle time across voice queues', up: true },
        { k: 'WATCH QUEUE', v: 'Kuwait Care dipped to 77.6% at peak shift', up: false }
      ] : domIdI === 'ecom' ? [
        { k: 'GMV PACE', v: '+18.4% vs plan driven by Mobile App', up: true },
        { k: 'REPEAT BUYERS', v: '42.6% cohort retention over last 90d', up: true },
        { k: 'WATCH CHANNEL', v: 'Social Shop trails target by $160K', up: false }
      ] : domIdI === 'hr' ? [
        { k: 'RETENTION PACE', v: '83.9% active workforce across 3 sites', up: true },
        { k: 'HIGH-RISK COUNT', v: '184 employees flagged in flight-risk model', up: false },
        { k: 'KEY DRIVER', v: 'OverTime=Yes shows 3x higher attrition rate', up: false }
      ] : [
        { k: 'REVENUE PACE', v: '+14.2% above Q4 plan across Enterprise', up: true },
        { k: 'MARGIN LIFT',  v: '+240 bps gross margin from pricing mix', up: true },
        { k: 'WATCH ITEM',   v: 'LATAM renewal pipeline trails by $110K', up: false }
      ];
      const count = clamp(Math.floor(bodyH / 38), 2, 3);
      const rh = bodyH / count;
      for (let i = 0; i < count; i++) {
        const ry = top + i * rh;
        const it = items[i];
        out += `<rect x="${x0}" y="${(ry + 2).toFixed(1)}" width="${w}" height="${(rh - 8).toFixed(1)}" rx="7" fill="${track}"/>`;
        out += `<circle cx="${x0 + 12}" cy="${(ry + 15).toFixed(1)}" r="3" fill="${it.up ? pal.brand : negFg}"/>`;
        out += `<text x="${x0 + 22}" y="${(ry + 18).toFixed(1)}" font-size="9" font-weight="700" fill="${it.up ? pal.brandText : negFg}" letter-spacing="0.4">${it.k}</text>`;
        out += `<text x="${x0 + 12}" y="${(ry + 31).toFixed(1)}" font-size="9.5" fill="${muted}">${escXml(it.v.slice(0, Math.floor(w / 5.5)))}</text>`;
      }
    } else if (z.kind === 'slicers') {
      const custSl = state.customSlicers ? state.customSlicers.split(',').map(s => s.trim()).filter(Boolean) : [];
      const items = [
        { k: (custSl[0] || 'FISCAL YEAR').toUpperCase().slice(0, 18), v: custSl[0] ? 'All Values' : 'FY 2026 (YTD)' },
        { k: (custSl[1] || 'TERRITORY').toUpperCase().slice(0, 18),   v: custSl[1] ? 'All Values' : 'All Regions' },
        { k: (custSl[2] || 'SEGMENT').toUpperCase().slice(0, 18),     v: custSl[2] ? 'All Values' : 'Enterprise + Mid' }
      ];
      items.forEach((it, i) => {
        const sy = z.y + 34 + i * 50;
        out += `<text x="${z.x + 14}" y="${sy}" font-size="8.5" font-weight="700" fill="#94A3B8" letter-spacing="0.6">${escXml(it.k)}</text>`;
        out += `<rect x="${z.x + 14}" y="${sy + 6}" width="${z.w - 28}" height="28" rx="6" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>`;
        out += `<text x="${z.x + 24}" y="${sy + 23.5}" font-size="10" font-weight="600" fill="#F8FAFC">${it.v}</text>`;
        out += `<path d="M${z.x + z.w - 28} ${sy + 18}L${z.x + z.w - 24} ${sy + 22}L${z.x + z.w - 20} ${sy + 18}" stroke="#94A3B8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
      });
    }
  }

  out += `</g>`;
  return out;
}

function buildZoneGuidesOverlay(zones, pal, isDark) {
  const stroke = isDark ? '#38BDF8' : '#0284C7';
  const fill = isDark ? 'rgba(56,189,248,0.06)' : 'rgba(2,132,199,0.05)';
  const pillBg = isDark ? '#0B1220' : '#0F172A';
  let out = `<g id="98_Preview_Zone_Guides" font-family="JetBrains Mono, Consolas, monospace" pointer-events="none">`;
  out += `<rect x="20" y="20" width="1240" height="680" fill="none" stroke="${stroke}" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="3 4"/>`;
  out += `<text x="26" y="15" font-size="7.5" font-weight="600" fill="${stroke}" fill-opacity="0.72">POWER BI SAFE MARGIN · 20PX INSET (1240×680)</text>`;
  for (const z of zones) {
    out += `<rect x="${z.x + 1}" y="${z.y + 1}" width="${z.w - 2}" height="${z.h - 2}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="5 3"/>`;
    const tag = `${z.label} · ${z.w}×${z.h}`;
    const tw = Math.min(z.w - 14, tag.length * 5.6 + 14);
    const tx = z.x + z.w - tw - 7;
    const ty = z.y + 6;
    out += `<rect x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" width="${tw.toFixed(1)}" height="18" rx="4" fill="${pillBg}" fill-opacity="0.92" stroke="${stroke}" stroke-width="0.85"/>`;
    out += `<text x="${(tx + tw / 2).toFixed(1)}" y="${(ty + 12).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#F8FAFC">${escXml(tag)}</text>`;
    out += `<text x="${z.x + z.w - 8}" y="${z.y + z.h - 6}" text-anchor="end" font-size="8" font-weight="600" fill="${stroke}">x:${z.x} y:${z.y}</text>`;
  }
  out += `</g>`;
  return out;
}

