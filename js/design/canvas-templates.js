/* ============================================================================
   5. EIGHT EXECUTIVE POWER BI CANVAS TEMPLATES (WIRED TO LIVE KPI SLOTS & 36 ICONS)
   ============================================================================ */
function svgHeaderComment(tplName, mode, pal) {
  return `  <!--
    ==========================================================================
    POWER BI EXECUTIVE CANVAS — ${escXml(tplName.toUpperCase())} (${mode.toUpperCase()} EDITION · 1280x720 / 16:9)
    Built in Power BI Design Studio for Power BI Canvas Background, Figma and Figcraft
    ==========================================================================
    BRAND TOKENS:
      - PRIMARY BRAND : ${pal.brand}
      - HARMONY ACCENT: ${pal.brand2}
      - READABLE TEXT : ${pal.brandText} (WCAG ${pal.brandTextContrast.toFixed(1)}:1)
      - ON-BRAND INK  : ${pal.inkOnBrand} (WCAG ${pal.heroContrast.toFixed(1)}:1)
    ==========================================================================
  -->`;
}

function wrapLabelsGroup(showLabels, inner) {
  const attrs = showLabels ? '' : ' display="none" opacity="0"';
  return `  <!-- ==================== 06. OPTIONAL EDITABLE LABELS ==================== -->
  <g id="06_Optional_Labels" font-family="Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif"${attrs}>
${inner}
  </g>`;
}

function clipTxt(str, maxLen) {
  const s = String(str || '').trim();
  return s.length > maxLen ? s.slice(0, Math.max(1, maxLen - 1)).trimEnd() + '…' : s;
}
function chartCopy(charts, idx, fbTitle, fbSub, maxTitle = 38, maxSub = 54) {
  const c = Array.isArray(charts) && charts[idx] ? charts[idx] : null;
  const title = (c && c.title && String(c.title).trim()) || fbTitle;
  const sub = (c && c.sub && String(c.sub).trim()) || fbSub;
  return { title: clipTxt(title, maxTitle), sub: clipTxt(sub, maxSub) };
}

const TEMPLATES = [
  /* 1. GLASSMORPHISM */
  {
    id: 'glass',
    name: 'Frosted Glassmorphism',
    badge: '4-2-3',
    desc: 'Glass panes + soft brand orbs',
    defaultTitle: 'Executive Glass Overview',
    defaultSubtitle: 'PERFORMANCE ANALYTICS',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#0E1525"/><circle cx="14" cy="10" r="14" fill="${c}" fill-opacity="0.45"/><circle cx="60" cy="30" r="15" fill="${c}" fill-opacity="0.32"/><rect x="4" y="3" width="68" height="5" rx="2" fill="#FFF" fill-opacity="0.22"/><rect x="4" y="10" width="15.5" height="8" rx="2" fill="${c}" fill-opacity="0.88"/><rect x="21.5" y="10" width="15.5" height="8" rx="2" fill="#FFF" fill-opacity="0.18"/><rect x="39" y="10" width="15.5" height="8" rx="2" fill="#FFF" fill-opacity="0.18"/><rect x="56.5" y="10" width="15.5" height="8" rx="2" fill="#FFF" fill-opacity="0.18"/><rect x="4" y="20" width="44" height="11" rx="2" fill="#FFF" fill-opacity="0.18"/><rect x="50" y="20" width="22" height="11" rx="2" fill="#FFF" fill-opacity="0.18"/><rect x="4" y="33" width="21.3" height="8.5" rx="2" fill="#FFF" fill-opacity="0.18"/><rect x="27.3" y="33" width="21.3" height="8.5" rx="2" fill="#FFF" fill-opacity="0.18"/><rect x="50.6" y="33" width="21.4" height="8.5" rx="2" fill="${c}" fill-opacity="0.30"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Performance Trend & Forecast', 'Monthly actuals benchmarked against prior year and budget', 38, 56),
        chartCopy(charts, 1, 'Portfolio Mix', 'Contribution share across primary segments', 26, 44),
        chartCopy(charts, 2, 'Top Performers', 'Leading territories and product lines', 26, 44),
        chartCopy(charts, 3, 'Regional Comparison', 'Actuals, variance, and target health', 26, 44),
        chartCopy(charts, 4, 'Executive Insights', 'Key takeaways & automated commentary', 26, 44)
      ];
      const rc = rad(18, radius, 22), rh = rad(15, radius, 20), rp = rad(9, radius, 12);
      const wm = pal.washMul;
      const ink = isDark ? '#F8FAFC' : '#0F172A', sub = isDark ? '#94A3B8' : '#64748B';
      const divLine = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.07)';
      const heroDiv = pal.inkOnBrand === '#FFFFFF' ? 'rgba(255,255,255,0.22)' : 'rgba(9,12,18,0.16)';

      const zones = [
        { x: 32,  y: 92,  w: 292, h: 118, kind: 'kpi-hero', label: 'KPI 01 HERO' },
        { x: 340, y: 92,  w: 292, h: 118, kind: 'kpi',      label: 'KPI 02' },
        { x: 648, y: 92,  w: 292, h: 118, kind: 'kpi',      label: 'KPI 03' },
        { x: 956, y: 92,  w: 292, h: 118, kind: 'kpi',      label: 'KPI 04' },
        { x: 32,  y: 226, w: 796, h: 238, kind: 'trend',    label: 'PRIMARY TREND', headH: 68 },
        { x: 844, y: 226, w: 404, h: 238, kind: 'donut',    label: 'PORTFOLIO MIX', headH: 68 },
        { x: 32,  y: 480, w: 394, h: 216, kind: 'bars',     label: 'TOP PERFORMERS', headH: 68 },
        { x: 442, y: 480, w: 394, h: 216, kind: 'table',    label: 'REGIONAL MATRIX', headH: 68 },
        { x: 852, y: 480, w: 396, h: 216, kind: 'insights', label: 'SPOTLIGHT INSIGHTS', headH: 68 }
      ];

      const defs = `  <defs>
    <linearGradient id="${uid}bg" x1="0" y1="0" x2="1280" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${isDark ? '#050811' : '#ECF2F9'}"/>
      <stop offset="50%" stop-color="${isDark ? '#090F1D' : '#F4F7FC'}"/>
      <stop offset="100%" stop-color="${isDark ? '#060A14' : '#E8EFF8'}"/>
    </linearGradient>
    <radialGradient id="${uid}orb1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${pal.brandGlow}" stop-opacity="${op(isDark ? 0.42 : 0.32, wm)}"/>
      <stop offset="48%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.14 : 0.12, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${uid}orb2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${pal.brand2}" stop-opacity="${op(isDark ? 0.34 : 0.26, wm)}"/>
      <stop offset="50%" stop-color="${pal.brand2}" stop-opacity="${op(isDark ? 0.10 : 0.08, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${uid}orb3" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${pal.brandLight}" stop-opacity="${op(isDark ? 0.28 : 0.24, wm)}"/>
      <stop offset="55%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.08 : 0.07, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}pane" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isDark ? '#1B2842' : '#FFFFFF'}" stop-opacity="${isDark ? 0.68 : 0.84}"/>
      <stop offset="52%" stop-color="${isDark ? '#121B2E' : '#FFFFFF'}" stop-opacity="${isDark ? 0.56 : 0.68}"/>
      <stop offset="100%" stop-color="${isDark ? '#0F1727' : '#F8FAFC'}" stop-opacity="${isDark ? 0.64 : 0.58}"/>
    </linearGradient>
    <linearGradient id="${uid}rim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isDark ? 0.30 : 0.98}"/>
      <stop offset="38%" stop-color="#FFFFFF" stop-opacity="${isDark ? 0.11 : 0.62}"/>
      <stop offset="100%" stop-color="${isDark ? '#64748B' : '#CBD5E1'}" stop-opacity="${isDark ? 0.12 : 0.52}"/>
    </linearGradient>
    <linearGradient id="${uid}hero" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${isDark ? 0.92 : 0.94}"/>
      <stop offset="100%" stop-color="${pal.brandDeep}" stop-opacity="${isDark ? 0.84 : 0.88}"/>
    </linearGradient>
    <linearGradient id="${uid}spot" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isDark ? '#1A263E' : '#FFFFFF'}" stop-opacity="${isDark ? 0.72 : 0.82}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="${isDark ? 0.22 : 0.14}"/>
    </linearGradient>
    <radialGradient id="${uid}glint" cx="14%" cy="8%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isDark ? 0.22 : 0.34}"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}topedge" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="22%" stop-color="#FFFFFF" stop-opacity="${isDark ? 0.28 : 0.88}"/>
      <stop offset="78%" stop-color="#FFFFFF" stop-opacity="${isDark ? 0.12 : 0.45}"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <filter id="${uid}sh" x="-5%" y="-8%" width="110%" height="124%">
      <feDropShadow dx="0" dy="${isDark ? 12 : 10}" stdDeviation="${isDark ? 16 : 14}" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.46 : 0.065}"/>
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.24 : 0.03}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
    <clipPath id="${uid}heroclip"><rect x="32" y="92" width="292" height="118" rx="${rc}"/></clipPath>
  </defs>`;

      const glassCard = (id, x, y, w, h, fillUrl, accentColor, withPill = false) => `    <g id="${id}" filter="url(#${uid}sh)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rc}" fill="url(#${fillUrl})" stroke="url(#${uid}rim)" stroke-width="1.25"/>
      <line x1="${x + rc}" y1="${y + 1}" x2="${x + w - rc}" y2="${y + 1}" stroke="url(#${uid}topedge)" stroke-width="1.2"/>
      <rect x="${x + 20}" y="${y + 16}" width="22" height="3" rx="1.5" fill="${accentColor}"/>
      <line x1="${x + 20}" y1="${y + 60}" x2="${x + w - 20}" y2="${y + 60}" stroke="${divLine}" stroke-width="1"/>${withPill ? `
      <rect x="${x + w - 98}" y="${y + 20}" width="78" height="24" rx="${rad(8, radius, 10)}" fill="${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.75)'}" stroke="${isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.95)'}" stroke-width="1"/>` : ''}
    </g>`;

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect id="BG_Canvas_Base" x="0" y="0" width="1280" height="720" fill="url(#${uid}bg)"/>
    <ellipse id="BG_Orb_TopLeft"     cx="180"  cy="115" rx="370" ry="260" fill="url(#${uid}orb1)"/>
    <ellipse id="BG_Orb_CenterRight" cx="890"  cy="275" rx="420" ry="290" fill="url(#${uid}orb2)"/>
    <ellipse id="BG_Orb_BottomLeft"  cx="240"  cy="650" rx="380" ry="250" fill="url(#${uid}orb3)"/>
    <ellipse id="BG_Orb_BottomRight" cx="1150" cy="640" rx="340" ry="240" fill="url(#${uid}orb1)"/>
    <circle id="BG_Crystal_Arc_1" cx="1220" cy="64"  r="210" stroke="${pal.brand}" stroke-opacity="${op(isDark ? 0.16 : 0.12, wm)}" stroke-width="1" fill="none"/>
    <circle id="BG_Crystal_Arc_2" cx="1220" cy="64"  r="142" stroke="${pal.brand2}" stroke-opacity="${op(isDark ? 0.12 : 0.09, wm)}" stroke-width="1" fill="none"/>
    <circle id="BG_Crystal_Arc_3" cx="68"   cy="672" r="185" stroke="${pal.brand2}" stroke-opacity="${op(isDark ? 0.14 : 0.10, wm)}" stroke-width="1" fill="none"/>
  </g>

  <g id="02_Glass_Header">
    <rect id="Header_Glass_Surface" x="32" y="20" width="1216" height="56" rx="${rh}" fill="url(#${uid}pane)" stroke="url(#${uid}rim)" stroke-width="1.25" filter="url(#${uid}sh)"/>
    <line x1="${32 + rh}" y1="21" x2="${1248 - rh}" y2="21" stroke="url(#${uid}topedge)" stroke-width="1.2"/>
    <g id="Header_Logo">
      <rect x="48" y="32" width="32" height="32" rx="${rp}" fill="url(#${uid}hero)"/>
      <rect x="48" y="32" width="32" height="32" rx="${rp}" fill="url(#${uid}glint)"/>
      <circle cx="64" cy="48" r="7" stroke="${pal.inkOnBrand}" stroke-width="2" fill="none"/>
      <circle cx="64" cy="48" r="2.4" fill="${pal.inkOnBrand}"/>
    </g>
    <g id="Header_Nav_Pills">
      <rect x="864" y="31" width="252" height="34" rx="${rp}" fill="${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.54)'}" stroke="${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.86)'}" stroke-width="1"/>
      <rect x="868" y="34" width="80" height="28" rx="${Math.max(4, rp - 2)}" fill="${pal.brand}"/>
    </g>
    <g id="Header_Filter_Pill">
      <rect x="1128" y="31" width="104" height="34" rx="${rp}" fill="${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.72)'}" stroke="${isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.92)'}" stroke-width="1"/>
      ${renderIconAt('conversion', 1212, 48, 14, pal.brandText, 1.5)}
    </g>
  </g>

  <g id="03_Row1_Glass_KPIs">
    <g id="Glass_KPI_01_Hero" filter="url(#${uid}sh)">
      <rect x="32" y="92" width="292" height="118" rx="${rc}" fill="url(#${uid}hero)" stroke="#FFFFFF" stroke-opacity="${isDark ? 0.32 : 0.48}" stroke-width="1.25"/>
      <g clip-path="url(#${uid}heroclip)">
        <rect x="32" y="92" width="292" height="118" fill="url(#${uid}glint)"/>
        <circle cx="304" cy="196" r="64" fill="#FFFFFF" fill-opacity="0.10"/>
        <circle cx="304" cy="196" r="38" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1" fill="none"/>
      </g>
      <circle cx="294" cy="120" r="15" fill="${pal.inkOnBrand}" fill-opacity="0.16" stroke="${pal.inkOnBrand}" stroke-opacity="0.28" stroke-width="1"/>
      ${renderIconAt(kpis[0].icon, 294, 120, 15, pal.inkOnBrand, 1.65)}
      <line x1="52" y1="180" x2="304" y2="180" stroke="${heroDiv}" stroke-width="1"/>
    </g>

    <g id="Glass_KPI_02" filter="url(#${uid}sh)">
      <rect x="340" y="92" width="292" height="118" rx="${rc}" fill="url(#${uid}pane)" stroke="url(#${uid}rim)" stroke-width="1.25"/>
      <line x1="${340 + rc}" y1="93" x2="${632 - rc}" y2="93" stroke="url(#${uid}topedge)" stroke-width="1.2"/>
      <circle cx="602" cy="120" r="15" fill="${pal.brand}" fill-opacity="${isDark ? 0.18 : 0.11}" stroke="${isDark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.88)'}" stroke-width="1"/>
      ${renderIconAt(kpis[1].icon, 602, 120, 15, pal.brandText, 1.65)}
      <line x1="360" y1="180" x2="612" y2="180" stroke="${divLine}" stroke-width="1"/>
    </g>

    <g id="Glass_KPI_03" filter="url(#${uid}sh)">
      <rect x="648" y="92" width="292" height="118" rx="${rc}" fill="url(#${uid}pane)" stroke="url(#${uid}rim)" stroke-width="1.25"/>
      <line x1="${648 + rc}" y1="93" x2="${940 - rc}" y2="93" stroke="url(#${uid}topedge)" stroke-width="1.2"/>
      <circle cx="910" cy="120" r="15" fill="${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.72)'}" stroke="${isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.92)'}" stroke-width="1"/>
      ${renderIconAt(kpis[2].icon, 910, 120, 15, isDark ? '#CBD5E1' : '#334155', 1.6)}
      <line x1="668" y1="180" x2="920" y2="180" stroke="${divLine}" stroke-width="1"/>
    </g>

    <g id="Glass_KPI_04" filter="url(#${uid}sh)">
      <rect x="956" y="92" width="292" height="118" rx="${rc}" fill="url(#${uid}pane)" stroke="url(#${uid}rim)" stroke-width="1.25"/>
      <line x1="${956 + rc}" y1="93" x2="${1248 - rc}" y2="93" stroke="url(#${uid}topedge)" stroke-width="1.2"/>
      <circle cx="1218" cy="120" r="15" fill="${pal.brand2}" fill-opacity="${isDark ? 0.20 : 0.12}" stroke="${isDark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.88)'}" stroke-width="1"/>
      ${renderIconAt(kpis[3].icon, 1218, 120, 15, pal.brand2Text, 1.6)}
      <line x1="976" y1="180" x2="1228" y2="180" stroke="${divLine}" stroke-width="1"/>
    </g>
  </g>

  <g id="04_Row2_Glass_Charts">
${glassCard('Glass_Primary_Trend', 32, 226, 796, 238, `${uid}pane`, pal.brand, true)}
${glassCard('Glass_Secondary_Mix', 844, 226, 404, 238, `${uid}pane`, pal.brand2, false)}
  </g>

  <g id="05_Row3_Glass_Bottom">
${glassCard('Glass_Bottom_Left', 32, 480, 394, 216, `${uid}pane`, pal.brand, false)}
${glassCard('Glass_Bottom_Center', 442, 480, 394, 216, `${uid}pane`, isDark ? '#64748B' : '#475569', false)}
${glassCard('Glass_Bottom_Right_Spotlight', 852, 480, 396, 216, `${uid}spot`, pal.brand, false)}
  </g>`;

      const labels = `    <text x="92" y="45" font-size="15.5" font-weight="700" fill="${ink}">${escXml(copy.title)}</text>
    <text x="92" y="60" font-size="9.5" font-weight="600" fill="${sub}" letter-spacing="0.5">${escXml(copy.brand.toUpperCase())}  •  ${escXml(copy.period.toUpperCase())}</text>
    <text x="908"  y="52" text-anchor="middle" font-size="11" font-weight="700" fill="${pal.inkOnBrand}">Overview</text>
    <text x="990"  y="52" text-anchor="middle" font-size="11" font-weight="500" fill="${isDark ? '#CBD5E1' : '#475569'}">Trends</text>
    <text x="1072" y="52" text-anchor="middle" font-size="11" font-weight="500" fill="${isDark ? '#CBD5E1' : '#475569'}">Details</text>
    <text x="1146" y="52" font-size="11.5" font-weight="600" fill="${ink}">Filters</text>

    <text x="52"  y="121" font-size="10.5" font-weight="700" fill="${pal.inkOnBrand}" fill-opacity="0.92" letter-spacing="0.5">${escXml(kpis[0].title)}</text>
    <text x="52"  y="197" font-size="9.5"  font-weight="500" fill="${pal.inkOnBrand}" fill-opacity="0.78">${escXml(kpis[0].sub)}</text>
    <text x="360" y="121" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">${escXml(kpis[1].title)}</text>
    <text x="360" y="197" font-size="9.5"  font-weight="400" fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="668" y="121" font-size="10.5" font-weight="700" fill="${isDark ? '#E2E8F0' : '#334155'}" letter-spacing="0.5">${escXml(kpis[2].title)}</text>
    <text x="668" y="197" font-size="9.5"  font-weight="400" fill="${sub}">${escXml(kpis[2].sub)}</text>
    <text x="976" y="121" font-size="10.5" font-weight="700" fill="${pal.brand2Text}" letter-spacing="0.5">${escXml(kpis[3].title)}</text>
    <text x="976" y="197" font-size="9.5"  font-weight="400" fill="${sub}">${escXml(kpis[3].sub)}</text>

    <text x="52"  y="260" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="52"  y="275" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="769" y="261.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">MONTHLY</text>
    <text x="864" y="260" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="864" y="275" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="52"  y="514" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="52"  y="529" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[2].sub)}</text>
    <text x="462" y="514" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[3].title)}</text>
    <text x="462" y="529" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[3].sub)}</text>
    <text x="872" y="514" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[4].title)}</text>
    <text x="872" y="529" font-size="10"   font-weight="400" fill="${isDark ? '#CBD5E1' : '#475569'}">${escXml(ch[4].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 2. ARCHITECTURAL BENTO */
  {
    id: 'bento1',
    name: 'Architectural Bento',
    badge: '4×3',
    desc: '4×3 Bento mosaic + hero tile',
    defaultTitle: 'Executive Bento Overview',
    defaultSubtitle: 'PERFORMANCE SCORECARD',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#10151E"/><rect x="4" y="3" width="22" height="3.5" rx="1" fill="#FFF" fill-opacity="0.35"/><rect x="52" y="3" width="20" height="3.5" rx="1.2" fill="#FFF" fill-opacity="0.16"/><rect x="4" y="9" width="15.5" height="9" rx="2" fill="${c}"/><rect x="21.5" y="9" width="15.5" height="9" rx="2" fill="#FFF" fill-opacity="0.14"/><rect x="39" y="9" width="15.5" height="9" rx="2" fill="#FFF" fill-opacity="0.14"/><rect x="56.5" y="9" width="15.5" height="22.5" rx="2" fill="#FFF" fill-opacity="0.16"/><rect x="4" y="20" width="33" height="11.5" rx="2" fill="#FFF" fill-opacity="0.14"/><rect x="39" y="20" width="15.5" height="11.5" rx="2" fill="#FFF" fill-opacity="0.14"/><rect x="4" y="33.5" width="15.5" height="8" rx="2" fill="#FFF" fill-opacity="0.14"/><rect x="21.5" y="33.5" width="50.5" height="8" rx="2" fill="#FFF" fill-opacity="0.14"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Performance Trajectory & Benchmark', 'Monthly actuals compared to prior period', 38, 52),
        chartCopy(charts, 1, 'Category Mix', 'Contribution share', 22, 34),
        chartCopy(charts, 2, 'Top Performers', 'Ranked leaders & share', 22, 34),
        chartCopy(charts, 3, 'Detailed Performance Matrix', 'Full breakdown across segments and KPIs', 44, 62),
        chartCopy(charts, 4, 'Goal Attainment', 'Period target pace', 22, 32)
      ];
      const rc = rad(14, radius, 18), rp = rad(9, radius, 12);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0A0E14' : '#F6F8FA', cardFill = isDark ? '#121822' : '#FFFFFF';
      const cardStroke = isDark ? '#1F2938' : '#E3E8EF', divLine = isDark ? '#1D2635' : '#EEF2F6';
      const ink = isDark ? '#F8FAFC' : '#0F172A', sub = isDark ? '#94A3B8' : '#64748B';

      const zones = [
        { x: 32,  y: 88,  w: 292, h: 128, kind: 'kpi-hero', label: 'HERO KPI 01' },
        { x: 340, y: 88,  w: 292, h: 128, kind: 'kpi',      label: 'KPI 02' },
        { x: 648, y: 88,  w: 292, h: 128, kind: 'kpi',      label: 'KPI 03' },
        { x: 956, y: 88,  w: 292, h: 386, kind: 'ranking',  label: 'TALL PILLAR', headH: 68 },
        { x: 32,  y: 232, w: 600, h: 242, kind: 'trend',    label: 'REVENUE TREND', headH: 68 },
        { x: 648, y: 232, w: 292, h: 242, kind: 'donut',    label: 'CATEGORY MIX', headH: 68 },
        { x: 32,  y: 490, w: 292, h: 206, kind: 'gauge',    label: 'GOAL GAUGE', headH: 66 },
        { x: 340, y: 490, w: 908, h: 206, kind: 'table',    label: 'WIDE MATRIX', headH: 68 }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}w1" cx="95%" cy="5%" r="54%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.22 : 0.13, wm)}"/>
      <stop offset="50%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.06 : 0.035, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${uid}w2" cx="4%" cy="96%" r="52%">
      <stop offset="0%" stop-color="${pal.brand2}" stop-opacity="${op(isDark ? 0.18 : 0.11, wm)}"/>
      <stop offset="50%" stop-color="${pal.brand2}" stop-opacity="${op(isDark ? 0.05 : 0.03, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}hero" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.brand}"/>
      <stop offset="100%" stop-color="${pal.brandDeep}"/>
    </linearGradient>
    <pattern id="${uid}dots" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${pal.brand}" fill-opacity="${op(isDark ? 0.16 : 0.12, wm)}"/>
    </pattern>
    <filter id="${uid}sh" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="${isDark ? 6 : 4}" stdDeviation="${isDark ? 10 : 7}" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.38 : 0.048}"/>
      <feDropShadow dx="0" dy="1" stdDeviation="1.5" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.20 : 0.025}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
    <clipPath id="${uid}heroclip"><rect x="32" y="88" width="292" height="128" rx="${rc}"/></clipPath>
  </defs>`;

      const card = (id, x, y, w, h, barCol) => `    <g id="${id}" filter="url(#${uid}sh)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="${x + 20}" y="${y + 16}" width="20" height="3" rx="1.5" fill="${barCol}"/>
      <line x1="${x + 20}" y1="${y + 60}" x2="${x + w - 20}" y2="${y + 60}" stroke="${divLine}" stroke-width="1"/>
    </g>`;

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect id="BG_Base" x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect id="BG_Wash_TopRight"   x="0" y="0" width="1280" height="720" fill="url(#${uid}w1)"/>
    <rect id="BG_Wash_BottomLeft" x="0" y="0" width="1280" height="720" fill="url(#${uid}w2)"/>
    <rect id="BG_Dots_TR" x="1080" y="0" width="200" height="160" fill="url(#${uid}dots)" opacity="0.7"/>
    <rect id="BG_Dots_BL" x="0" y="576" width="192" height="144" fill="url(#${uid}dots)" opacity="0.65"/>
  </g>

  <g id="02_Header_Bar">
    <g id="Header_Logo">
      <rect x="32" y="24" width="38" height="38" rx="${rp}" fill="url(#${uid}hero)"/>
      <rect x="41" y="33" width="8.5" height="11.5" rx="2" fill="${pal.inkOnBrand}"/>
      <rect x="51.5" y="33" width="8.5" height="6.5" rx="2" fill="${pal.inkOnBrand}" fill-opacity="0.70"/>
      <rect x="41" y="46.5" width="8.5" height="5.5" rx="1.8" fill="${pal.inkOnBrand}" fill-opacity="0.70"/>
      <rect x="51.5" y="41.5" width="8.5" height="10.5" rx="2" fill="${pal.inkOnBrand}"/>
    </g>
    <g id="Header_Controls">
      <rect id="Header_Period_Slot" x="936" y="26" width="184" height="34" rx="${rp}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1" filter="url(#${uid}sh)"/>
      <circle cx="953" cy="43" r="3.5" fill="${pal.brand}"/>
      <g id="Header_Filter_Btn" filter="url(#${uid}sh)">
        <rect x="1132" y="26" width="116" height="34" rx="${rp}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
        ${renderIconAt('conversion', 1226, 43, 14, pal.brandText, 1.5)}
      </g>
    </g>
    <line x1="32" y1="74" x2="1248" y2="74" stroke="${divLine}" stroke-width="1"/>
  </g>

  <g id="03_Bento_Grid">
    <g id="Bento_01_Hero_KPI" filter="url(#${uid}sh)">
      <rect x="32" y="88" width="292" height="128" rx="${rc}" fill="url(#${uid}hero)"/>
      <g clip-path="url(#${uid}heroclip)">
        <circle cx="308" cy="202" r="68" fill="#FFFFFF" fill-opacity="0.08"/>
        <circle cx="308" cy="202" r="42" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1" fill="none"/>
      </g>
      <rect x="276" y="102" width="30" height="30" rx="${rp}" fill="${pal.inkOnBrand}" fill-opacity="0.16"/>
      ${renderIconAt(kpis[0].icon, 291, 117, 15, pal.inkOnBrand, 1.65)}
      <line x1="52" y1="184" x2="304" y2="184" stroke="${pal.inkOnBrand}" stroke-opacity="0.18" stroke-width="1"/>
    </g>

    <g id="Bento_02_KPI" filter="url(#${uid}sh)">
      <rect x="340" y="88" width="292" height="128" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="584" y="102" width="30" height="30" rx="${rp}" fill="${pal.brand}" fill-opacity="${isDark ? 0.16 : 0.09}"/>
      ${renderIconAt(kpis[1].icon, 599, 117, 15, pal.brandText, 1.65)}
      <line x1="360" y1="184" x2="612" y2="184" stroke="${divLine}" stroke-width="1"/>
    </g>

    <g id="Bento_03_KPI" filter="url(#${uid}sh)">
      <rect x="648" y="88" width="292" height="128" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="892" y="102" width="30" height="30" rx="${rp}" fill="${isDark ? '#1B2433' : '#F1F5F9'}"/>
      ${renderIconAt(kpis[2].icon, 907, 117, 15, isDark ? '#94A3B8' : '#334155', 1.6)}
      <line x1="668" y1="184" x2="920" y2="184" stroke="${divLine}" stroke-width="1"/>
    </g>

${card('Bento_04_Tall_Right_Pillar', 956, 88, 292, 386, pal.brand)}
${card('Bento_05_Primary_Trend', 32, 232, 600, 242, pal.brand)}
${card('Bento_06_Mix_Square', 648, 232, 292, 242, pal.brand2)}
${card('Bento_07_Bottom_Left_Tile', 32, 490, 292, 206, pal.brand)}
${card('Bento_08_Bottom_Wide_Matrix', 340, 490, 908, 206, isDark ? '#64748B' : '#334155')}
  </g>`;

      const labels = `    <text x="84" y="41" font-size="16" font-weight="700" fill="${ink}">${escXml(copy.title)}</text>
    <text x="84" y="57" font-size="10" font-weight="600" fill="${sub}" letter-spacing="0.4">${escXml(copy.brand.toUpperCase())}  •  ${escXml(copy.period.toUpperCase())}</text>
    <text x="966" y="47" font-size="11" font-weight="600" fill="${isDark ? '#CBD5E1' : '#334155'}">${escXml(clipTxt(copy.period, 22))}</text>
    <text x="1152" y="47" font-size="11.5" font-weight="600" fill="${ink}">Filters</text>

    <text x="52" y="117" font-size="10.5" font-weight="700" fill="${pal.inkOnBrand}" fill-opacity="0.90" letter-spacing="0.5">${escXml(kpis[0].title)}</text>
    <text x="52" y="202" font-size="9.5"  font-weight="500" fill="${pal.inkOnBrand}" fill-opacity="0.78">${escXml(kpis[0].sub)}</text>
    <text x="360" y="117" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">${escXml(kpis[1].title)}</text>
    <text x="360" y="202" font-size="9.5"  font-weight="400" fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="668" y="117" font-size="10.5" font-weight="700" fill="${isDark ? '#CBD5E1' : '#334155'}" letter-spacing="0.5">${escXml(kpis[2].title)}</text>
    <text x="668" y="202" font-size="9.5"  font-weight="400" fill="${sub}">${escXml(kpis[2].sub)}</text>

    <text x="976" y="122" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="976" y="137" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[2].sub)}</text>
    <text x="52"  y="266" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="52"  y="281" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="668" y="266" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="668" y="281" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="52"  y="524" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[4].title)}</text>
    <text x="52"  y="539" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[4].sub)}</text>
    <text x="360" y="524" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[3].title)}</text>
    <text x="360" y="539" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[3].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 3. BENTO SPOTLIGHT */
  {
    id: 'bento2',
    name: 'Bento Spotlight',
    badge: 'Hero',
    desc: 'Brand left pillar + wide chart',
    defaultTitle: 'Executive Bento Spotlight',
    defaultSubtitle: 'STRATEGIC OVERVIEW',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#0F1320"/><rect x="4" y="3" width="22" height="3.5" rx="1" fill="#FFF" fill-opacity="0.32"/><rect x="48" y="3" width="24" height="3.5" rx="1.2" fill="#FFF" fill-opacity="0.16"/><rect x="4" y="9" width="16.5" height="16" rx="2" fill="${c}"/><rect x="22.5" y="9" width="32" height="16" rx="2" fill="#FFF" fill-opacity="0.14"/><rect x="56.5" y="9" width="15.5" height="7" rx="1.8" fill="#FFF" fill-opacity="0.14"/><rect x="56.5" y="18" width="15.5" height="7" rx="1.8" fill="#FFF" fill-opacity="0.14"/><rect x="4" y="27" width="16.5" height="6.5" rx="1.8" fill="#FFF" fill-opacity="0.14"/><rect x="4" y="35.5" width="16.5" height="6.5" rx="1.8" fill="${c}" fill-opacity="0.28"/><rect x="22.5" y="27" width="16.5" height="15" rx="2" fill="#FFF" fill-opacity="0.14"/><rect x="41" y="27" width="31" height="15" rx="2" fill="#FFF" fill-opacity="0.14"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Primary Performance Trajectory', 'Actuals vs. prior year and strategic benchmark', 38, 52),
        chartCopy(charts, 1, 'Portfolio Mix', 'Segment contribution breakdown', 22, 34),
        chartCopy(charts, 3, 'Executive Breakdown Matrix', 'Detailed segment and scorecard breakdown', 36, 54)
      ];
      const rc = rad(16, radius, 20), rp = rad(9, radius, 12);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0A0D15' : '#F6F7FB', cardFill = isDark ? '#121724' : '#FFFFFF';
      const cardStroke = isDark ? '#20293D' : '#E4E7EE', divLine = isDark ? '#1C2436' : '#EEF2F7';
      const ink = isDark ? '#F8FAFC' : '#0F172A', sub = isDark ? '#94A3B8' : '#64748B';

      const zones = [
        { x: 32,  y: 88,  w: 304, h: 288, kind: 'kpi-tall', label: 'NORTH STAR HERO' },
        { x: 352, y: 88,  w: 592, h: 288, kind: 'trend',    label: 'PRIMARY TRAJECTORY', headH: 68 },
        { x: 960, y: 88,  w: 288, h: 136, kind: 'kpi',      label: 'KPI 02' },
        { x: 960, y: 240, w: 288, h: 136, kind: 'kpi',      label: 'KPI 03' },
        { x: 32,  y: 392, w: 304, h: 144, kind: 'kpi',      label: 'KPI 04' },
        { x: 32,  y: 552, w: 304, h: 144, kind: 'kpi',      label: 'KPI 05 SPOTLIGHT' },
        { x: 352, y: 392, w: 304, h: 304, kind: 'donut',    label: 'PORTFOLIO MIX', headH: 68 },
        { x: 672, y: 392, w: 576, h: 304, kind: 'table',    label: 'EXECUTIVE MATRIX', headH: 68 }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}g1" cx="10%" cy="12%" r="54%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.25 : 0.14, wm)}"/>
      <stop offset="52%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.06 : 0.04, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${uid}g2" cx="92%" cy="92%" r="52%">
      <stop offset="0%" stop-color="${pal.brand2}" stop-opacity="${op(isDark ? 0.22 : 0.13, wm)}"/>
      <stop offset="52%" stop-color="${pal.brand2}" stop-opacity="${op(isDark ? 0.05 : 0.035, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}hero" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.brand}"/>
      <stop offset="100%" stop-color="${pal.brandDeep}"/>
    </linearGradient>
    <linearGradient id="${uid}softtile" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${cardFill}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="${isDark ? 0.16 : 0.09}"/>
    </linearGradient>
    <filter id="${uid}sh" x="-4%" y="-5%" width="108%" height="116%">
      <feDropShadow dx="0" dy="${isDark ? 6 : 4}" stdDeviation="${isDark ? 10 : 7}" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.40 : 0.048}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
    <clipPath id="${uid}heroclip"><rect x="32" y="88" width="304" height="288" rx="${rc}"/></clipPath>
  </defs>`;

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect id="BG_Base" x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect id="BG_Glow_TL" x="0" y="0" width="1280" height="720" fill="url(#${uid}g1)"/>
    <rect id="BG_Glow_BR" x="0" y="0" width="1280" height="720" fill="url(#${uid}g2)"/>
    <circle cx="1248" cy="688" r="180" stroke="${pal.brand2}" stroke-opacity="${op(isDark ? 0.14 : 0.10, wm)}" stroke-width="1" fill="none"/>
    <circle cx="1248" cy="688" r="120" stroke="${pal.brand}" stroke-opacity="${op(isDark ? 0.16 : 0.12, wm)}" stroke-width="1" fill="none"/>
  </g>

  <g id="02_Header_Bar">
    <g id="Header_Logo">
      <rect x="32" y="24" width="38" height="38" rx="${rp}" fill="url(#${uid}hero)"/>
      <rect x="41.5" y="33" width="7.5" height="20" rx="2" fill="${pal.inkOnBrand}"/>
      <rect x="51" y="33" width="9.5" height="9" rx="2" fill="${pal.inkOnBrand}" fill-opacity="0.68"/>
      <rect x="51" y="44" width="9.5" height="9" rx="2" fill="${pal.inkOnBrand}" fill-opacity="0.90"/>
    </g>
    <g id="Header_Controls">
      <g id="Header_Page_Tabs" filter="url(#${uid}sh)">
        <rect x="864" y="26" width="256" height="34" rx="${rp}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
        <rect x="868" y="29" width="82" height="28" rx="${Math.max(4, rp - 2)}" fill="${pal.brand}"/>
      </g>
      <g id="Header_Filter_Btn" filter="url(#${uid}sh)">
        <rect x="1132" y="26" width="116" height="34" rx="${rp}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
        ${renderIconAt('conversion', 1226, 43, 14, pal.brandText, 1.5)}
      </g>
    </g>
  </g>

  <g id="03_Bento_Grid">
    <g id="Bento_01_Tall_Hero_Brand" filter="url(#${uid}sh)">
      <rect x="32" y="88" width="304" height="288" rx="${rc}" fill="url(#${uid}hero)"/>
      <g clip-path="url(#${uid}heroclip)">
        <circle cx="310" cy="340" r="110" fill="#FFFFFF" fill-opacity="0.065"/>
        <circle cx="310" cy="340" r="72" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1" fill="none"/>
        <path d="M32 88L210 88L32 230Z" fill="#FFFFFF" fill-opacity="0.045"/>
      </g>
      <rect x="288" y="104" width="30" height="30" rx="${rp}" fill="${pal.inkOnBrand}" fill-opacity="0.16"/>
      ${renderIconAt(kpis[0].icon, 303, 119, 15, pal.inkOnBrand, 1.65)}
      <line x1="52" y1="248" x2="316" y2="248" stroke="${pal.inkOnBrand}" stroke-opacity="0.18" stroke-width="1"/>
    </g>

    <g id="Bento_02_Center_Hero_Chart" filter="url(#${uid}sh)">
      <rect x="352" y="88" width="592" height="288" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="372" y="104" width="20" height="3" rx="1.5" fill="${pal.brand}"/>
      <line x1="372" y1="148" x2="924" y2="148" stroke="${divLine}" stroke-width="1"/>
      <rect x="846" y="108" width="78" height="24" rx="${rad(7, radius, 9)}" fill="${pal.brand}" fill-opacity="${isDark ? 0.18 : 0.09}"/>
    </g>

    <g id="Bento_03_KPI_TopRight" filter="url(#${uid}sh)">
      <rect x="960" y="88" width="288" height="136" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="1198" y="104" width="30" height="30" rx="${rp}" fill="${pal.brand}" fill-opacity="${isDark ? 0.16 : 0.09}"/>
      ${renderIconAt(kpis[1].icon, 1213, 119, 15, pal.brandText, 1.65)}
      <line x1="980" y1="192" x2="1228" y2="192" stroke="${divLine}" stroke-width="1"/>
    </g>

    <g id="Bento_04_KPI_MidRight" filter="url(#${uid}sh)">
      <rect x="960" y="240" width="288" height="136" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="1198" y="256" width="30" height="30" rx="${rp}" fill="${isDark ? '#1B2335' : '#F1F5F9'}"/>
      ${renderIconAt(kpis[2].icon, 1213, 271, 15, isDark ? '#94A3B8' : '#334155', 1.6)}
      <line x1="980" y1="344" x2="1228" y2="344" stroke="${divLine}" stroke-width="1"/>
    </g>

    <g id="Bento_05_KPI_BottomLeft_Top" filter="url(#${uid}sh)">
      <rect x="32" y="392" width="304" height="144" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="288" y="408" width="30" height="30" rx="${rp}" fill="${isDark ? '#1B2335' : '#F1F5F9'}"/>
      ${renderIconAt(kpis[3].icon, 303, 423, 15, isDark ? '#94A3B8' : '#334155', 1.6)}
      <line x1="52" y1="504" x2="316" y2="504" stroke="${divLine}" stroke-width="1"/>
    </g>

    <g id="Bento_06_KPI_BottomLeft_Low" filter="url(#${uid}sh)">
      <rect x="32" y="552" width="304" height="144" rx="${rc}" fill="${cardFill}" stroke="${pal.brand}" stroke-opacity="${isDark ? 0.36 : 0.24}" stroke-width="1"/>
      <rect x="32" y="552" width="304" height="144" rx="${rc}" fill="url(#${uid}softtile)"/>
      <rect x="288" y="568" width="30" height="30" rx="${rp}" fill="${pal.brand}" fill-opacity="${isDark ? 0.22 : 0.12}"/>
      ${renderIconAt(kpis[4].icon, 303, 583, 15, pal.brandText, 1.65)}
      <line x1="52" y1="664" x2="316" y2="664" stroke="${pal.brand}" stroke-opacity="${isDark ? 0.22 : 0.14}" stroke-width="1"/>
    </g>

    <g id="Bento_07_Bottom_Square_Mix" filter="url(#${uid}sh)">
      <rect x="352" y="392" width="304" height="304" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="372" y="408" width="20" height="3" rx="1.5" fill="${pal.brand2}"/>
      <line x1="372" y1="452" x2="636" y2="452" stroke="${divLine}" stroke-width="1"/>
    </g>

    <g id="Bento_08_Bottom_Wide_Matrix" filter="url(#${uid}sh)">
      <rect x="672" y="392" width="576" height="304" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="692" y="408" width="20" height="3" rx="1.5" fill="${pal.brand}"/>
      <line x1="692" y1="452" x2="1228" y2="452" stroke="${divLine}" stroke-width="1"/>
    </g>
  </g>`;

      const labels = `    <text x="84" y="41" font-size="16" font-weight="700" fill="${ink}">${escXml(copy.title)}</text>
    <text x="84" y="57" font-size="10" font-weight="600" fill="${sub}" letter-spacing="0.4">${escXml(copy.brand.toUpperCase())}  •  ${escXml(copy.period.toUpperCase())}</text>
    <text x="909"  y="47" text-anchor="middle" font-size="11" font-weight="700" fill="${pal.inkOnBrand}">Overview</text>
    <text x="992"  y="47" text-anchor="middle" font-size="11" font-weight="500" fill="${sub}">Trends</text>
    <text x="1076" y="47" text-anchor="middle" font-size="11" font-weight="500" fill="${sub}">Details</text>
    <text x="1152" y="47" font-size="11.5" font-weight="600" fill="${ink}">Filters</text>

    <text x="52" y="118" font-size="10.5" font-weight="700" fill="${pal.inkOnBrand}" fill-opacity="0.92" letter-spacing="0.6">${escXml(kpis[0].title)}</text>
    <text x="52" y="133" font-size="9.5"  font-weight="400" fill="${pal.inkOnBrand}" fill-opacity="0.72">${escXml(kpis[0].sub)}</text>
    <text x="52" y="270" font-size="9.5"  font-weight="600" fill="${pal.inkOnBrand}" fill-opacity="0.82">Trajectory Sparkline &amp; Target Attainment</text>

    <text x="372" y="122" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="372" y="137" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="885" y="123.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.4">FY 2026</text>

    <text x="980" y="119" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">${escXml(kpis[1].title)}</text>
    <text x="980" y="210" font-size="9.5"  font-weight="400" fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="980" y="271" font-size="10.5" font-weight="700" fill="${isDark ? '#CBD5E1' : '#334155'}" letter-spacing="0.5">${escXml(kpis[2].title)}</text>
    <text x="980" y="362" font-size="9.5"  font-weight="400" fill="${sub}">${escXml(kpis[2].sub)}</text>
    <text x="52"  y="423" font-size="10.5" font-weight="700" fill="${isDark ? '#CBD5E1' : '#334155'}" letter-spacing="0.5">${escXml(kpis[3].title)}</text>
    <text x="52"  y="522" font-size="9.5"  font-weight="400" fill="${sub}">${escXml(kpis[3].sub)}</text>
    <text x="52"  y="583" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">${escXml(kpis[4].title)}</text>
    <text x="52"  y="682" font-size="9.5"  font-weight="600" fill="${pal.brandText}">${escXml(kpis[4].sub)}</text>

    <text x="372" y="426" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="372" y="441" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="692" y="426" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="692" y="441" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[2].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 4. SWISS EDITORIAL */
  {
    id: 'vertical',
    name: 'Vertical-KPI Command',
    badge: 'Rail',
    desc: 'Left 4-KPI stack + wide stage',
    defaultTitle: 'Executive Financial & Operations Overview',
    defaultSubtitle: 'FY 2026 MANAGEMENT REPORT',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#0D121D"/><rect x="4" y="3" width="24" height="3.5" rx="1" fill="#FFF" fill-opacity="0.32"/><rect x="50" y="3" width="22" height="3.5" rx="1.2" fill="#FFF" fill-opacity="0.16"/><rect x="4" y="9" width="16" height="6.8" rx="1.5" fill="#FFF" fill-opacity="0.16"/><rect x="4" y="9" width="16" height="1.2" fill="${c}"/><rect x="4" y="17.5" width="16" height="6.8" rx="1.5" fill="#FFF" fill-opacity="0.14"/><rect x="4" y="26" width="16" height="6.8" rx="1.5" fill="#FFF" fill-opacity="0.14"/><rect x="4" y="34.5" width="16" height="6.8" rx="1.5" fill="#FFF" fill-opacity="0.16"/><rect x="4" y="34.5" width="16" height="1.2" fill="${c}"/><rect x="22" y="9" width="50" height="16.5" rx="1.8" fill="#FFF" fill-opacity="0.15"/><rect x="22" y="27.5" width="27.5" height="14" rx="1.8" fill="#FFF" fill-opacity="0.14"/><rect x="51.5" y="27.5" width="20.5" height="14" rx="1.8" fill="#FFF" fill-opacity="0.14"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Panoramic Performance Trend & Forecast', 'Full-width timeline for actuals, prior year, and target', 44, 64),
        chartCopy(charts, 2, 'Segment & Category Contribution', 'Ranked horizontal comparison across units', 32, 48),
        chartCopy(charts, 3, 'Summary Matrix', 'Key figures, variance %, and status', 26, 40)
      ];
      const rc = rad(12, radius, 16), rp = rad(8, radius, 11);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0A0E17' : '#F7F8FC', cardFill = isDark ? '#121825' : '#FFFFFF';
      const cardStroke = isDark ? '#202A3E' : '#E3E7F0', divLine = isDark ? '#1B2436' : '#EFF2F7';
      const ink = isDark ? '#F8FAFC' : '#0F172A', sub = isDark ? '#94A3B8' : '#64748B';

      const zones = [
        { x: 32,  y: 88,  w: 288, h: 140, kind: 'kpi',   label: 'KPI 01' },
        { x: 32,  y: 244, w: 288, h: 140, kind: 'kpi',   label: 'KPI 02' },
        { x: 32,  y: 400, w: 288, h: 140, kind: 'kpi',   label: 'KPI 03' },
        { x: 32,  y: 556, w: 288, h: 140, kind: 'kpi',   label: 'KPI 04' },
        { x: 336, y: 88,  w: 912, h: 312, kind: 'trend', label: 'PANORAMIC TREND', headH: 66 },
        { x: 336, y: 416, w: 508, h: 280, kind: 'bars',  label: 'UNIT CONTRIBUTION', headH: 66 },
        { x: 860, y: 416, w: 388, h: 280, kind: 'table', label: 'REGIONAL MATRIX', headH: 66 }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}tl" cx="6%" cy="8%" r="48%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.22 : 0.12, wm)}"/>
      <stop offset="52%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.05 : 0.03, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${uid}br" cx="94%" cy="94%" r="54%">
      <stop offset="0%" stop-color="${pal.brand2}" stop-opacity="${op(isDark ? 0.22 : 0.13, wm)}"/>
      <stop offset="50%" stop-color="${pal.brand2}" stop-opacity="${op(isDark ? 0.05 : 0.035, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand2}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${uid}grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="${pal.brand}" stroke-opacity="${op(isDark ? 0.07 : 0.05, wm)}" stroke-width="0.8"/>
    </pattern>
    <filter id="${uid}sh" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="${isDark ? 6 : 3}" stdDeviation="${isDark ? 10 : 6}" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.38 : 0.045}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
    <clipPath id="${uid}kc1"><rect x="32" y="88"  width="288" height="140" rx="${rc}"/></clipPath>
    <clipPath id="${uid}kc4"><rect x="32" y="556" width="288" height="140" rx="${rc}"/></clipPath>
  </defs>`;

      const vKpi = (id, y, num, isAccent, clipId, icon) => `    <g id="${id}" filter="url(#${uid}sh)">
      <rect x="32" y="${y}" width="288" height="140" rx="${rc}" fill="${cardFill}" stroke="${isAccent ? pal.brand : cardStroke}" stroke-opacity="${isAccent ? (isDark ? 0.36 : 0.24) : 1}" stroke-width="1"/>${isAccent ? `
      <g clip-path="url(#${clipId})">
        <rect x="32" y="${y}" width="288" height="3" fill="${pal.brand}"/>
      </g>` : ''}
      <rect x="50" y="${y + 16}" width="24" height="18" rx="4.5" fill="${isAccent ? pal.brand : (isDark ? '#1B2335' : '#F1F5F9')}" fill-opacity="${isAccent ? (isDark ? 0.18 : 0.11) : 1}"/>
      <text x="62" y="${y + 28.5}" text-anchor="middle" font-family="Consolas, Menlo, monospace" font-size="9.5" font-weight="700" fill="${isAccent ? pal.brandText : sub}">${num}</text>
      <rect x="276" y="${y + 14}" width="26" height="26" rx="6" fill="${isAccent ? pal.brand : (isDark ? '#1B2335' : '#F1F5F9')}" fill-opacity="${isAccent ? (isDark ? 0.16 : 0.09) : 1}"/>
      ${renderIconAt(icon, 289, y + 27, 14, isAccent ? pal.brandText : sub, 1.55)}
      <line x1="50" y1="${y + 108}" x2="302" y2="${y + 108}" stroke="${divLine}" stroke-width="1"/>
    </g>`;

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect id="BG_Base" x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect id="BG_Wash_TopLeft"     x="0" y="0" width="1280" height="720" fill="url(#${uid}tl)"/>
    <rect id="BG_Wash_BottomRight" x="0" y="0" width="1280" height="720" fill="url(#${uid}br)"/>
    <rect id="BG_Grid_TR" x="960" y="0" width="320" height="192" fill="url(#${uid}grid)"/>
    <rect id="BG_Grid_BL" x="0" y="544" width="288" height="176" fill="url(#${uid}grid)"/>
  </g>

  <g id="02_Header_Bar">
    <g id="Header_Logo">
      <rect x="32" y="22" width="36" height="36" rx="${rp}" fill="${pal.brand}"/>
      <path d="M43 47L50 32.5L57 47M45.6 42.5H54.4" stroke="${pal.inkOnBrand}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g id="Header_Page_Switcher" filter="url(#${uid}sh)">
      <rect x="852" y="24" width="268" height="34" rx="${rp}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="856" y="27" width="88" height="28" rx="${Math.max(4, rp - 2)}" fill="${pal.brand}"/>
    </g>
    <g id="Header_Filter_Btn" filter="url(#${uid}sh)">
      <rect x="1132" y="24" width="116" height="34" rx="${rp}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      ${renderIconAt('conversion', 1226, 41, 14, pal.brandText, 1.5)}
    </g>
  </g>

  <g id="03_Left_KPI_Column">
${vKpi('KPI_Vertical_01', 88,  '01', true,  `${uid}kc1`, kpis[0].icon)}
${vKpi('KPI_Vertical_02', 244, '02', false, '',          kpis[1].icon)}
${vKpi('KPI_Vertical_03', 400, '03', false, '',          kpis[2].icon)}
${vKpi('KPI_Vertical_04', 556, '04', true,  `${uid}kc4`, kpis[3].icon)}
  </g>

  <g id="04_Right_Analytical_Stage">
    <g id="Stage_Panoramic_Top" filter="url(#${uid}sh)">
      <rect x="336" y="88" width="912" height="312" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <line x1="358" y1="146" x2="1226" y2="146" stroke="${divLine}" stroke-width="1"/>
      <rect x="1136" y="106" width="90" height="24" rx="${rad(6, radius, 8)}" fill="${pal.brand}" fill-opacity="${isDark ? 0.16 : 0.08}"/>
    </g>
    <g id="Stage_Bottom_Left" filter="url(#${uid}sh)">
      <rect x="336" y="416" width="508" height="280" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <line x1="358" y1="474" x2="822" y2="474" stroke="${divLine}" stroke-width="1"/>
    </g>
    <g id="Stage_Bottom_Right" filter="url(#${uid}sh)">
      <rect x="860" y="416" width="388" height="280" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <line x1="882" y1="474" x2="1226" y2="474" stroke="${divLine}" stroke-width="1"/>
    </g>
  </g>`;

      const labels = `    <text x="82" y="38" font-size="16" font-weight="700" fill="${ink}">${escXml(copy.title)}</text>
    <text x="82" y="54" font-size="10" font-weight="600" fill="${sub}" letter-spacing="0.4">${escXml(copy.brand.toUpperCase())}  •  ${escXml(copy.period.toUpperCase())}</text>
    <text x="900"  y="45" text-anchor="middle" font-size="11" font-weight="700" fill="${pal.inkOnBrand}">Summary</text>
    <text x="986"  y="45" text-anchor="middle" font-size="11" font-weight="500" fill="${sub}">Deep Dive</text>
    <text x="1074" y="45" text-anchor="middle" font-size="11" font-weight="500" fill="${sub}">Details</text>
    <text x="1152" y="45" font-size="11.5" font-weight="600" fill="${ink}">Filters</text>

    <text x="82" y="117" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.4">${escXml(kpis[0].title)}</text>
    <text x="50" y="214" font-size="9.5"  fill="${sub}">${escXml(kpis[0].sub)}</text>
    <text x="82" y="273" font-size="10.5" font-weight="700" fill="${isDark ? '#CBD5E1' : '#334155'}" letter-spacing="0.4">${escXml(kpis[1].title)}</text>
    <text x="50" y="370" font-size="9.5"  fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="82" y="429" font-size="10.5" font-weight="700" fill="${isDark ? '#CBD5E1' : '#334155'}" letter-spacing="0.4">${escXml(kpis[2].title)}</text>
    <text x="50" y="526" font-size="9.5"  fill="${sub}">${escXml(kpis[2].sub)}</text>
    <text x="82" y="585" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.4">${escXml(kpis[3].title)}</text>
    <text x="50" y="682" font-size="9.5"  fill="${sub}">${escXml(kpis[3].sub)}</text>

    <text x="358"  y="116" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="358"  y="132" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="1181" y="121.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">MONTHLY</text>
    <text x="358" y="444" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="358" y="460" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="882" y="444" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="882" y="460" font-size="10"   font-weight="400" fill="${sub}">${escXml(ch[2].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 6. FACETED 5-KPI BOARD */
  {
    id: 'sidebar',
    name: 'Enterprise Sidebar',
    badge: 'Rail',
    desc: 'Side nav rail + slicer dock',
    defaultTitle: 'Executive Workspace Overview',
    defaultSubtitle: 'ENTERPRISE BI SUITE',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#0F1420"/><rect x="0" y="0" width="15" height="44" fill="#182032"/><rect x="2.5" y="9" width="10" height="3.2" rx="1" fill="${c}"/><rect x="2.5" y="14" width="10" height="2.4" rx="1" fill="#FFF" fill-opacity="0.16"/><rect x="2.5" y="18" width="10" height="2.4" rx="1" fill="#FFF" fill-opacity="0.16"/><rect x="2.5" y="27" width="10" height="11" rx="1.4" fill="#FFF" fill-opacity="0.09"/><rect x="18" y="9" width="12.5" height="7.5" rx="1.5" fill="${c}"/><rect x="32" y="9" width="12.5" height="7.5" rx="1.5" fill="#FFF" fill-opacity="0.14"/><rect x="46" y="9" width="12.5" height="7.5" rx="1.5" fill="#FFF" fill-opacity="0.14"/><rect x="60" y="9" width="12.5" height="7.5" rx="1.5" fill="#FFF" fill-opacity="0.14"/><rect x="18" y="18.5" width="35" height="12" rx="1.6" fill="#FFF" fill-opacity="0.14"/><rect x="55" y="18.5" width="17.5" height="12" rx="1.6" fill="#FFF" fill-opacity="0.14"/><rect x="18" y="32.5" width="54.5" height="9" rx="1.6" fill="#FFF" fill-opacity="0.14"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Performance Trajectory & Variance', 'Monthly actual performance compared against prior year', 38, 52),
        chartCopy(charts, 1, 'Segment Mix', 'Distribution across tiers', 24, 38),
        chartCopy(charts, 3, 'Executive Detail Matrix', 'Drill-ready breakdown with variance and KPI status', 44, 68)
      ];
      const rc = rad(12, radius, 16), rp = rad(8, radius, 11);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0A0E16' : '#F4F6FA', railFill = isDark ? '#0F1521' : '#0F172A';
      const railBorder = isDark ? '#1D273A' : '#1E293B', cardFill = isDark ? '#131A27' : '#FFFFFF';
      const cardStroke = isDark ? '#202B3F' : '#E2E8F0', divLine = isDark ? '#1D273A' : '#EEF2F6';
      const ink = isDark ? '#F8FAFC' : '#0F172A', sub = isDark ? '#94A3B8' : '#64748B';

      const zones = [
        { x: 16,   y: 416, w: 184, h: 198, kind: 'slicers',  label: 'SLICER DOCK' },
        { x: 240,  y: 88,  w: 242, h: 116, kind: 'kpi-hero', label: 'HERO KPI 01', padX: 18 },
        { x: 498,  y: 88,  w: 242, h: 116, kind: 'kpi',      label: 'KPI 02', padX: 18 },
        { x: 756,  y: 88,  w: 242, h: 116, kind: 'kpi',      label: 'KPI 03', padX: 18 },
        { x: 1014, y: 88,  w: 242, h: 116, kind: 'kpi',      label: 'KPI 04', padX: 18 },
        { x: 240,  y: 220, w: 644, h: 246, kind: 'trend',    label: 'PRIMARY TREND', headH: 66 },
        { x: 900,  y: 220, w: 356, h: 246, kind: 'donut',    label: 'SEGMENT MIX', headH: 66 },
        { x: 240,  y: 482, w: 1016, h: 214, kind: 'table',   label: 'DETAIL MATRIX', headH: 66 }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}glow" cx="92%" cy="8%" r="48%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.20 : 0.10, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}hero" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.brand}"/>
      <stop offset="100%" stop-color="${pal.brandDeep}"/>
    </linearGradient>
    <filter id="${uid}sh" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="${isDark ? 5 : 3}" stdDeviation="${isDark ? 9 : 6}" flood-color="${isDark ? '#000000' : '#0F172A'}" flood-opacity="${isDark ? 0.36 : 0.042}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
    <clipPath id="${uid}heroclip"><rect x="240" y="88" width="242" height="116" rx="${rc}"/></clipPath>
  </defs>`;

      const navItems = [
        { y: 106, icon: 'home',         label: 'Executive Overview', active: true },
        { y: 150, icon: 'bar-metric',   label: 'KPI Breakdown',   active: false },
        { y: 194, icon: 'customers',    label: 'Customer Cohort',    active: false },
        { y: 238, icon: 'region-globe', label: 'Regional Atlas',     active: false },
        { y: 282, icon: 'inventory',    label: 'Forecast & Plan',    active: false }
      ];

      const navShapes = navItems.map((it, idx) => `      <g id="Nav_Item_0${idx + 1}">
        ${it.active
          ? `<rect x="14" y="${it.y}" width="188" height="36" rx="${rp}" fill="${pal.brand}"/>`
          : `<rect x="14" y="${it.y}" width="188" height="36" rx="${rp}" fill="#FFFFFF" fill-opacity="0.03"/>`}
        ${renderIconAt(it.icon, 34, it.y + 18, 15, it.active ? pal.inkOnBrand : '#94A3B8', 1.5)}
      </g>`).join('\n');

      const navTexts = navItems.map(it =>
        `    <text x="52" y="${it.y + 22}" font-size="11.5" font-weight="${it.active ? 700 : 500}" fill="${it.active ? pal.inkOnBrand : '#CBD5E1'}">${escXml(it.label)}</text>`
      ).join('\n');

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect id="BG_Workspace" x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect id="BG_Wash_TR"   x="216" y="0" width="1064" height="720" fill="url(#${uid}glow)"/>
  </g>

  <g id="02_Sidebar_Rail">
    <rect id="Sidebar_Surface" x="0" y="0" width="216" height="720" fill="${railFill}"/>
    <line x1="215.5" y1="0" x2="215.5" y2="720" stroke="${railBorder}" stroke-width="1"/>
    <g id="Sidebar_Logo">
      <rect x="18" y="24" width="34" height="34" rx="${rp}" fill="url(#${uid}hero)"/>
      <rect x="26.5" y="32" width="7" height="18" rx="1.8" fill="${pal.inkOnBrand}"/>
      <rect x="35.5" y="32" width="7.5" height="8" rx="1.8" fill="${pal.inkOnBrand}" fill-opacity="0.72"/>
      <rect x="35.5" y="42" width="7.5" height="8" rx="1.8" fill="${pal.inkOnBrand}"/>
    </g>
    <line x1="18" y1="76" x2="198" y2="76" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
    <g id="Sidebar_Nav">
${navShapes}
    </g>
    <g id="Sidebar_Slicer_Dock">
      <rect x="16" y="416" width="184" height="198" rx="${rc}" fill="#FFFFFF" fill-opacity="0.04" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>
      <line x1="28" y1="444" x2="188" y2="444" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1"/>
    </g>
    <g id="Sidebar_Status">
      <rect x="16" y="632" width="184" height="64" rx="${rp}" fill="#FFFFFF" fill-opacity="0.04" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
      <circle cx="32" cy="654" r="3.5" fill="#10B981"/>
    </g>
  </g>

  <g id="03_Workspace_Header">
    <rect id="Header_Period_Pill" x="960" y="26" width="168" height="34" rx="${rp}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1" filter="url(#${uid}sh)"/>
    <circle cx="976" cy="43" r="3.2" fill="${pal.brand}"/>
    <g id="Header_Reset_Btn" filter="url(#${uid}sh)">
      <rect x="1140" y="26" width="116" height="34" rx="${rp}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      ${renderIconAt('sliders', 1234, 43, 14, pal.brandText, 1.5)}
    </g>
    <line x1="240" y1="74" x2="1256" y2="74" stroke="${divLine}" stroke-width="1"/>
  </g>

  <g id="04_Row1_KPIs">
    <g id="KPI_01_Hero" filter="url(#${uid}sh)">
      <rect x="240" y="88" width="242" height="116" rx="${rc}" fill="url(#${uid}hero)"/>
      <g clip-path="url(#${uid}heroclip)">
        <circle cx="468" cy="192" r="56" fill="#FFFFFF" fill-opacity="0.09"/>
      </g>
      <rect x="440" y="102" width="28" height="28" rx="${Math.max(4, rp - 1)}" fill="${pal.inkOnBrand}" fill-opacity="0.16"/>
      ${renderIconAt(kpis[0].icon, 454, 116, 14, pal.inkOnBrand, 1.6)}
      <line x1="258" y1="176" x2="464" y2="176" stroke="${pal.inkOnBrand}" stroke-opacity="0.18" stroke-width="1"/>
    </g>
    <g id="KPI_02" filter="url(#${uid}sh)">
      <rect x="498" y="88" width="242" height="116" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="698" y="102" width="28" height="28" rx="${Math.max(4, rp - 1)}" fill="${pal.brand}" fill-opacity="${isDark ? 0.16 : 0.09}"/>
      ${renderIconAt(kpis[1].icon, 712, 116, 14, pal.brandText, 1.6)}
      <line x1="516" y1="176" x2="722" y2="176" stroke="${divLine}" stroke-width="1"/>
    </g>
    <g id="KPI_03" filter="url(#${uid}sh)">
      <rect x="756" y="88" width="242" height="116" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="956" y="102" width="28" height="28" rx="${Math.max(4, rp - 1)}" fill="${isDark ? '#1B2435' : '#F1F5F9'}"/>
      ${renderIconAt(kpis[2].icon, 970, 116, 14, isDark ? '#94A3B8' : '#334155', 1.55)}
      <line x1="774" y1="176" x2="980" y2="176" stroke="${divLine}" stroke-width="1"/>
    </g>
    <g id="KPI_04" filter="url(#${uid}sh)">
      <rect x="1014" y="88" width="242" height="116" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="1214" y="102" width="28" height="28" rx="${Math.max(4, rp - 1)}" fill="${pal.brand2}" fill-opacity="${isDark ? 0.18 : 0.10}"/>
      ${renderIconAt(kpis[3].icon, 1228, 116, 14, pal.brand2Text, 1.6)}
      <line x1="1032" y1="176" x2="1238" y2="176" stroke="${divLine}" stroke-width="1"/>
    </g>
  </g>

  <g id="05_Analytical_Cards">
    <g id="Card_Primary_Trend" filter="url(#${uid}sh)">
      <rect x="240" y="220" width="644" height="246" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="260" y="236" width="18" height="2.5" rx="1.25" fill="${pal.brand}"/>
      <line x1="260" y1="278" x2="864" y2="278" stroke="${divLine}" stroke-width="1"/>
    </g>
    <g id="Card_Segment_Mix" filter="url(#${uid}sh)">
      <rect x="900" y="220" width="356" height="246" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="920" y="236" width="18" height="2.5" rx="1.25" fill="${pal.brand2}"/>
      <line x1="920" y1="278" x2="1236" y2="278" stroke="${divLine}" stroke-width="1"/>
    </g>
    <g id="Card_Detail_Matrix" filter="url(#${uid}sh)">
      <rect x="240" y="482" width="1016" height="214" rx="${rc}" fill="${cardFill}" stroke="${cardStroke}" stroke-width="1"/>
      <rect x="260" y="498" width="18" height="2.5" rx="1.25" fill="${isDark ? '#64748B' : '#334155'}"/>
      <line x1="260" y1="540" x2="1236" y2="540" stroke="${divLine}" stroke-width="1"/>
    </g>
  </g>`;

      const labels = `    <text x="62" y="39" font-size="13.5" font-weight="700" fill="#F8FAFC">${escXml(copy.brand.slice(0, 14))}</text>
    <text x="62" y="53" font-size="8.5"  font-weight="600" fill="#94A3B8" letter-spacing="0.6">ANALYTICS SUITE</text>
    <text x="18" y="96" font-size="8.5"  font-weight="700" fill="#64748B" letter-spacing="0.9">REPORT PAGES</text>
${navTexts}
    <text x="28" y="434" font-size="9" font-weight="700" fill="#94A3B8" letter-spacing="0.8">SLICERS &amp; FILTERS</text>
    <text x="43" y="657" font-size="9.5" font-weight="700" fill="#E2E8F0">Semantic Model Live</text>
    <text x="28" y="676" font-size="9" fill="#94A3B8">Refreshed: Today, 08:00 UTC</text>

    <text x="240" y="41" font-size="16" font-weight="700" fill="${ink}">${escXml(copy.title)}</text>
    <text x="240" y="57" font-size="10" font-weight="500" fill="${sub}">${escXml(copy.brand)}  •  ${escXml(copy.period)}</text>
    <text x="988" y="47" font-size="11" font-weight="600" fill="${isDark ? '#CBD5E1' : '#334155'}">${escXml(copy.period.slice(0, 20))}</text>
    <text x="1158" y="47" font-size="11" font-weight="600" fill="${ink}">Reset All</text>

    <text x="258" y="116" font-size="10" font-weight="700" fill="${pal.inkOnBrand}" fill-opacity="0.90" letter-spacing="0.5">${escXml(kpis[0].title)}</text>
    <text x="258" y="193" font-size="9"  font-weight="500" fill="${pal.inkOnBrand}" fill-opacity="0.78">${escXml(kpis[0].sub)}</text>
    <text x="516" y="116" font-size="10" font-weight="700" fill="${pal.brandText}" letter-spacing="0.5">${escXml(kpis[1].title)}</text>
    <text x="516" y="193" font-size="9"  fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="774" y="116" font-size="10" font-weight="700" fill="${isDark ? '#CBD5E1' : '#334155'}" letter-spacing="0.5">${escXml(kpis[2].title)}</text>
    <text x="774" y="193" font-size="9"  fill="${sub}">${escXml(kpis[2].sub)}</text>
    <text x="1032" y="116" font-size="10" font-weight="700" fill="${pal.brand2Text}" letter-spacing="0.5">${escXml(kpis[3].title)}</text>
    <text x="1032" y="193" font-size="9"  fill="${sub}">${escXml(kpis[3].sub)}</text>

    <text x="260" y="254" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="260" y="268" font-size="9.5"  fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="920" y="254" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="920" y="268" font-size="9.5"  fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="260" y="516" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="260" y="530" font-size="9.5"  fill="${sub}">${escXml(ch[2].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 8. SWISS MINIMAL (TUFTE) */
  {
    id: 'swiss',
    name: 'Swiss Minimal (Tufte)',
    badge: 'Pure',
    desc: 'Minimal hairlines + 4-KPI bar',
    defaultTitle: 'Quarterly Executive Financial Brief',
    defaultSubtitle: 'BOARD EDITION · FY 2026',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#101216"/><line x1="4" y1="7" x2="72" y2="7" stroke="#FFF" stroke-opacity="0.20" stroke-width="0.8"/><rect x="4" y="6.2" width="12" height="1.2" fill="${c}"/><rect x="4" y="9.5" width="68" height="7.5" rx="1" fill="#FFF" fill-opacity="0.08" stroke="#FFF" stroke-opacity="0.22" stroke-width="0.6"/><line x1="21" y1="9.5" x2="21" y2="17" stroke="#FFF" stroke-opacity="0.18" stroke-width="0.6"/><line x1="38" y1="9.5" x2="38" y2="17" stroke="#FFF" stroke-opacity="0.18" stroke-width="0.6"/><line x1="55" y1="9.5" x2="55" y2="17" stroke="#FFF" stroke-opacity="0.18" stroke-width="0.6"/><rect x="4" y="9.5" width="17" height="1.2" fill="${c}"/><rect x="4" y="19" width="43" height="12.5" rx="1" fill="#FFF" fill-opacity="0.08" stroke="#FFF" stroke-opacity="0.20" stroke-width="0.6"/><rect x="49" y="19" width="23" height="12.5" rx="1" fill="#FFF" fill-opacity="0.08" stroke="#FFF" stroke-opacity="0.20" stroke-width="0.6"/><rect x="4" y="33.5" width="21.3" height="6.5" rx="1" fill="#FFF" fill-opacity="0.08" stroke="#FFF" stroke-opacity="0.18" stroke-width="0.6"/><rect x="27.3" y="33.5" width="21.3" height="6.5" rx="1" fill="#FFF" fill-opacity="0.08" stroke="#FFF" stroke-opacity="0.18" stroke-width="0.6"/><rect x="50.6" y="33.5" width="21.4" height="6.5" rx="1" fill="#FFF" fill-opacity="0.08" stroke="#FFF" stroke-opacity="0.18" stroke-width="0.6"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Performance Trajectory', 'Monthly actuals against prior-year baseline', 38, 54),
        chartCopy(charts, 1, 'Segment Composition', 'Share of total across primary groups', 26, 42),
        chartCopy(charts, 2, 'Top Contributors', 'Ranked by contribution', 26, 40),
        chartCopy(charts, 3, 'Variance Ledger', 'Actual vs plan delta', 26, 40),
        chartCopy(charts, 4, 'Executive Commentary', 'Key risks & actions', 26, 40)
      ];
      const rc = rad(6, radius, 10);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0B0C0F' : '#F4F3EF', surf = isDark ? '#12141A' : '#FFFFFF';
      const rule = isDark ? '#232732' : '#DCDAD3', softRule = isDark ? '#1B1F29' : '#ECEAE4';
      const ink = isDark ? '#F4F5F7' : '#141518', sub = isDark ? '#8B92A4' : '#5E636E';

      const zones = [
        { x: 32,  y: 82,  w: 304, h: 106, kind: 'kpi',      label: 'METRIC 01' },
        { x: 336, y: 82,  w: 304, h: 106, kind: 'kpi',      label: 'METRIC 02' },
        { x: 640, y: 82,  w: 304, h: 106, kind: 'kpi',      label: 'METRIC 03' },
        { x: 944, y: 82,  w: 304, h: 106, kind: 'kpi',      label: 'METRIC 04' },
        { x: 32,  y: 204, w: 778, h: 278, kind: 'trend',    label: 'PRIMARY SERIES', headH: 64 },
        { x: 826, y: 204, w: 422, h: 278, kind: 'donut',    label: 'COMPOSITION', headH: 64 },
        { x: 32,  y: 498, w: 394, h: 172, kind: 'bars',     label: 'RANKING', headH: 58 },
        { x: 442, y: 498, w: 394, h: 172, kind: 'table',    label: 'VARIANCE', headH: 58 },
        { x: 852, y: 498, w: 396, h: 172, kind: 'insights', label: 'NOTES', headH: 58 }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}wash" cx="98%" cy="0%" r="42%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.14 : 0.08, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
    <clipPath id="${uid}ribbon"><rect x="32" y="82" width="1216" height="106" rx="${rc}"/></clipPath>
  </defs>`;

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect id="BG_Base" x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect id="BG_Subtle_Tint" x="0" y="0" width="1280" height="720" fill="url(#${uid}wash)"/>
  </g>

  <g id="02_Header_Bar">
    <g id="Header_Logo">
      <rect x="32" y="24" width="28" height="28" rx="${Math.max(2, rc - 2)}" fill="${pal.brand}"/>
      <line x1="40" y1="45" x2="52" y2="31" stroke="${pal.inkOnBrand}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="41" cy="33" r="2" fill="${pal.inkOnBrand}"/>
      <circle cx="51" cy="43" r="2" fill="${pal.inkOnBrand}"/>
    </g>
    <rect x="1142" y="24" width="106" height="30" rx="${Math.max(3, rc - 1)}" fill="${surf}" stroke="${rule}" stroke-width="1"/>
    ${renderIconAt('sliders', 1230, 39, 14, pal.brandText, 1.45)}
    <line x1="32" y1="66" x2="1248" y2="66" stroke="${rule}" stroke-width="1"/>
    <rect x="32" y="65" width="76" height="2.5" fill="${pal.brand}"/>
  </g>

  <g id="03_KPI_Ribbon">
    <rect id="Ribbon_Surface" x="32" y="82" width="1216" height="106" rx="${rc}" fill="${surf}" stroke="${rule}" stroke-width="1"/>
    <g clip-path="url(#${uid}ribbon)">
      <rect x="32" y="82" width="304" height="2.5" fill="${pal.brand}"/>
    </g>
    <line x1="336" y1="96" x2="336" y2="174" stroke="${rule}" stroke-width="1"/>
    <line x1="640" y1="96" x2="640" y2="174" stroke="${rule}" stroke-width="1"/>
    <line x1="944" y1="96" x2="944" y2="174" stroke="${rule}" stroke-width="1"/>
    ${renderIconAt(kpis[0].icon, 312, 102, 14, pal.brandText, 1.5)}
    ${renderIconAt(kpis[1].icon, 616, 102, 14, sub, 1.5)}
    ${renderIconAt(kpis[2].icon, 920, 102, 14, sub, 1.5)}
    ${renderIconAt(kpis[3].icon, 1224, 102, 14, pal.brand2Text, 1.5)}
  </g>

  <g id="04_Primary_Split">
    <g id="Panel_Hero_Series">
      <rect x="32" y="204" width="778" height="278" rx="${rc}" fill="${surf}" stroke="${rule}" stroke-width="1"/>
      <line x1="52" y1="256" x2="790" y2="256" stroke="${softRule}" stroke-width="1"/>
      <rect x="720" y="220" width="70" height="22" rx="4" fill="none" stroke="${rule}" stroke-width="1"/>
    </g>
    <g id="Panel_Composition">
      <rect x="826" y="204" width="422" height="278" rx="${rc}" fill="${surf}" stroke="${rule}" stroke-width="1"/>
      <line x1="846" y1="256" x2="1228" y2="256" stroke="${softRule}" stroke-width="1"/>
    </g>
  </g>

  <g id="05_Bottom_Strip">
    <g id="Panel_Bottom_Left">
      <rect x="32" y="498" width="394" height="172" rx="${rc}" fill="${surf}" stroke="${rule}" stroke-width="1"/>
      <line x1="52" y1="546" x2="406" y2="546" stroke="${softRule}" stroke-width="1"/>
    </g>
    <g id="Panel_Bottom_Center">
      <rect x="442" y="498" width="394" height="172" rx="${rc}" fill="${surf}" stroke="${rule}" stroke-width="1"/>
      <line x1="462" y1="546" x2="816" y2="546" stroke="${softRule}" stroke-width="1"/>
    </g>
    <g id="Panel_Bottom_Right">
      <rect x="852" y="498" width="396" height="172" rx="${rc}" fill="${surf}" stroke="${rule}" stroke-width="1"/>
      <line x1="872" y1="546" x2="1228" y2="546" stroke="${softRule}" stroke-width="1"/>
    </g>
    <line x1="32" y1="684" x2="1248" y2="684" stroke="${rule}" stroke-width="1"/>
  </g>`;

      const labels = `    <text x="72" y="39" font-size="15.5" font-weight="700" fill="${ink}" letter-spacing="-0.2">${escXml(copy.title)}</text>
    <text x="72" y="54" font-size="9.5"  font-weight="600" fill="${sub}" letter-spacing="0.8">${escXml(copy.brand.toUpperCase())}  /  ${escXml(copy.period.toUpperCase())}</text>
    <text x="900"  y="43" text-anchor="middle" font-size="11.5" font-weight="700" fill="${pal.brandText}">01 Overview</text>
    <text x="996"  y="43" text-anchor="middle" font-size="11.5" font-weight="500" fill="${sub}">02 Analytics</text>
    <text x="1088" y="43" text-anchor="middle" font-size="11.5" font-weight="500" fill="${sub}">03 Ledger</text>
    <text x="1158" y="43" font-size="11" font-weight="600" fill="${ink}">Filters</text>

    <text x="52"  y="105" font-size="10" font-weight="700" fill="${pal.brandText}" letter-spacing="0.7">01 · ${escXml(kpis[0].title)}</text>
    <text x="52"  y="174" font-size="9.5" fill="${sub}">${escXml(kpis[0].sub)}</text>
    <text x="356" y="105" font-size="10" font-weight="700" fill="${sub}" letter-spacing="0.7">02 · ${escXml(kpis[1].title)}</text>
    <text x="356" y="174" font-size="9.5" fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="660" y="105" font-size="10" font-weight="700" fill="${sub}" letter-spacing="0.7">03 · ${escXml(kpis[2].title)}</text>
    <text x="660" y="174" font-size="9.5" fill="${sub}">${escXml(kpis[2].sub)}</text>
    <text x="964" y="105" font-size="10" font-weight="700" fill="${sub}" letter-spacing="0.7">04 · ${escXml(kpis[3].title)}</text>
    <text x="964" y="174" font-size="9.5" fill="${sub}">${escXml(kpis[3].sub)}</text>

    <text x="52"  y="232" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="52"  y="246" font-size="9.5"  fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="755" y="234.5" text-anchor="middle" font-family="Consolas, monospace" font-size="9" font-weight="600" fill="${sub}">LIVE KPI</text>
    <text x="846" y="232" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="846" y="246" font-size="9.5"  fill="${sub}">${escXml(ch[1].sub)}</text>

    <text x="52"  y="520" font-size="12.5" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="52"  y="533" font-size="9"    fill="${sub}">${escXml(ch[2].sub)}</text>
    <text x="462" y="520" font-size="12.5" font-weight="700" fill="${ink}">${escXml(ch[3].title)}</text>
    <text x="462" y="533" font-size="9"    fill="${sub}">${escXml(ch[3].sub)}</text>
    <text x="872" y="520" font-size="12.5" font-weight="700" fill="${ink}">${escXml(ch[4].title)}</text>
    <text x="872" y="533" font-size="9"    fill="${sub}">${escXml(ch[4].sub)}</text>

    <text x="32"   y="702" font-size="9" font-weight="500" fill="${sub}">SOURCE: ENTERPRISE DATA WAREHOUSE (GOLD LAYER)  •  ${escXml(copy.brand.toUpperCase())} CONFIDENTIAL</text>
    <text x="1248" y="702" text-anchor="end" font-family="Consolas, monospace" font-size="9" fill="${sub}">LAST REFRESH: 2026-12-09 08:00 UTC</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },
  {
    id: 'terminal',
    name: 'Operations Command',
    badge: 'Ops',
    desc: 'Icon dock + 5 live telemetry KPIs',
    defaultTitle: 'Live Operations & Telemetry Center',
    defaultSubtitle: 'REAL-TIME NOC · GOLD FEED',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#070A10"/><rect x="0" y="0" width="7" height="44" fill="#101624"/><rect x="1.5" y="10" width="4" height="4" rx="1" fill="${c}"/><rect x="10" y="9" width="11.5" height="8" rx="1" fill="#121A2A" stroke="${c}" stroke-width="0.6"/><rect x="23" y="9" width="11.5" height="8" rx="1" fill="#121A2A" stroke="#FFF" stroke-opacity="0.16" stroke-width="0.5"/><rect x="36" y="9" width="11.5" height="8" rx="1" fill="#121A2A" stroke="#FFF" stroke-opacity="0.16" stroke-width="0.5"/><rect x="49" y="9" width="11.5" height="8" rx="1" fill="#121A2A" stroke="#FFF" stroke-opacity="0.16" stroke-width="0.5"/><rect x="62" y="9" width="11" height="8" rx="1" fill="#121A2A" stroke="#FFF" stroke-opacity="0.16" stroke-width="0.5"/><rect x="10" y="19" width="63" height="12" rx="1" fill="#121A2A" stroke="#FFF" stroke-opacity="0.16" stroke-width="0.5"/><rect x="10" y="33" width="20" height="8" rx="1" fill="#121A2A" stroke="#FFF" stroke-opacity="0.16" stroke-width="0.5"/><rect x="31.5" y="33" width="20" height="8" rx="1" fill="#121A2A" stroke="#FFF" stroke-opacity="0.16" stroke-width="0.5"/><rect x="53" y="33" width="20" height="8" rx="1" fill="#121A2A" stroke="#FFF" stroke-opacity="0.16" stroke-width="0.5"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Primary Operations Throughput & Forecast', 'Rolling actuals vs target threshold band', 46, 66),
        chartCopy(charts, 2, 'Top Active Units', 'Volume ranked descending', 26, 40),
        chartCopy(charts, 3, 'SLA & Variance Log', 'Actual vs target tolerance', 26, 40),
        chartCopy(charts, 4, 'Automated Ops Alerts', 'Anomalies & priority escalations', 26, 40)
      ];
      const rc = rad(4, radius, 8);
      const wm = pal.washMul;
      const bgBase = isDark ? '#070A10' : '#EEF2F7';
      const dockBg = isDark ? '#0D1320' : '#0F172A';
      const surf = isDark ? '#101725' : '#FFFFFF';
      const border = isDark ? '#1F2C44' : '#D5DFEC';
      const ink = isDark ? '#F1F5F9' : '#0F172A';
      const sub = isDark ? '#8FA3C2' : '#64748B';

      const zones = [
        { x: 84,   y: 78,  w: 224, h: 104, kind: 'kpi',      label: 'KPI 01' },
        { x: 321,  y: 78,  w: 224, h: 104, kind: 'kpi',      label: 'KPI 02' },
        { x: 558,  y: 78,  w: 224, h: 104, kind: 'kpi',      label: 'KPI 03' },
        { x: 795,  y: 78,  w: 224, h: 104, kind: 'kpi',      label: 'KPI 04' },
        { x: 1032, y: 78,  w: 224, h: 104, kind: 'kpi',      label: 'KPI 05' },
        { x: 84,   y: 196, w: 1172, h: 266, kind: 'trend',   label: 'TELEMETRY STREAM', headH: 60 },
        { x: 84,   y: 476, w: 382, h: 218, kind: 'bars',     label: 'TOP NODES', headH: 56 },
        { x: 479,  y: 476, w: 382, h: 218, kind: 'table',    label: 'SLA LEDGER', headH: 56 },
        { x: 874,  y: 476, w: 382, h: 218, kind: 'insights', label: 'OPS ALERTS', headH: 56 }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}glow" cx="50%" cy="0%" r="60%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.2 : 0.1, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
  </defs>`;

      const dockIcons = ['home', 'activity', 'bar-metric', 'region-globe', 'sliders'];
      const dockMarkup = dockIcons.map((ic, idx) => {
        const iy = 96 + idx * 54;
        return idx === 0
          ? `<rect x="12" y="${iy - 18}" width="40" height="36" rx="${rc}" fill="${pal.brand}"/>\n    ${renderIconAt(ic, 32, iy, 16, pal.inkOnBrand, 1.6)}`
          : `<rect x="12" y="${iy - 18}" width="40" height="36" rx="${rc}" fill="#FFFFFF" fill-opacity="0.04"/>\n    ${renderIconAt(ic, 32, iy, 16, '#94A3B8', 1.45)}`;
      }).join('\n    ');

      const kpiXs = [84, 321, 558, 795, 1032];
      const kpiCards = kpiXs.map((kx, idx) => {
        const accentTop = idx === 0 ? pal.brand : (idx === 4 ? pal.brand2 : border);
        const icCol = idx === 0 ? pal.brandText : (idx === 4 ? pal.brand2Text : sub);
        return `    <rect x="${kx}" y="78" width="224" height="104" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="${kx}" y="78" width="224" height="2.5" fill="${accentTop}"/>
    ${renderIconAt(kpis[idx].icon, kx + 202, 100, 14, icCol, 1.5)}`;
      }).join('\n');

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect x="64" y="0" width="1216" height="320" fill="url(#${uid}glow)"/>
  </g>

  <g id="02_Icon_Dock">
    <rect x="0" y="0" width="64" height="720" fill="${dockBg}"/>
    <line x1="63.5" y1="0" x2="63.5" y2="720" stroke="${pal.brand}" stroke-opacity="0.35" stroke-width="1"/>
    <g id="Header_Logo">
      <rect x="14" y="18" width="36" height="36" rx="${rc}" fill="${pal.brand}"/>
      <circle cx="32" cy="36" r="7" stroke="${pal.inkOnBrand}" stroke-width="2" fill="none"/>
      <circle cx="32" cy="36" r="2.5" fill="${pal.inkOnBrand}"/>
    </g>
    ${dockMarkup}
    <circle cx="32" cy="686" r="5" fill="#10B981"/>
  </g>

  <g id="03_Top_Telemetry_Bar">
    <rect x="84" y="18" width="1172" height="46" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="976" y="27" width="144" height="28" rx="${rc}" fill="${pal.brand}" fill-opacity="${isDark ? 0.16 : 0.1}" stroke="${pal.brand}" stroke-opacity="0.4" stroke-width="1"/>
    <circle cx="992" cy="41" r="3.5" fill="#10B981"/>
    <rect x="1132" y="27" width="112" height="28" rx="${rc}" fill="none" stroke="${border}" stroke-width="1"/>
    ${renderIconAt('sliders', 1226, 41, 13, pal.brandText, 1.45)}
  </g>

  <g id="04_Five_KPI_Row">
${kpiCards}
  </g>

  <g id="05_Telemetry_Panels">
    <rect x="84"  y="196" width="1172" height="266" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="84"  y="196" width="140" height="2.5" fill="${pal.brand}"/>
    <line x1="102" y1="246" x2="1238" y2="246" stroke="${border}" stroke-width="1" stroke-opacity="0.6"/>
    <rect x="84"  y="476" width="382" height="218" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <line x1="102" y1="524" x2="448" y2="524" stroke="${border}" stroke-width="1" stroke-opacity="0.6"/>
    <rect x="479" y="476" width="382" height="218" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <line x1="497" y1="524" x2="843" y2="524" stroke="${border}" stroke-width="1" stroke-opacity="0.6"/>
    <rect x="874" y="476" width="382" height="218" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <line x1="892" y1="524" x2="1238" y2="524" stroke="${border}" stroke-width="1" stroke-opacity="0.6"/>
  </g>`;

      const kpiLabels = kpiXs.map((kx, idx) =>
        `    <text x="${kx + 14}" y="102" font-family="Consolas, monospace" font-size="9" font-weight="700" fill="${idx === 0 ? pal.brandText : sub}" letter-spacing="0.5">${escXml(clipTxt(kpis[idx].title, 17))}</text>
    <text x="${kx + 14}" y="168" font-size="9" fill="${sub}">${escXml(kpis[idx].sub)}</text>`
      ).join('\n');

      const labels = `    <text x="102" y="40" font-size="14.5" font-weight="700" fill="${ink}">${escXml(copy.title)}</text>
    <text x="102" y="54" font-family="Consolas, monospace" font-size="9" fill="${sub}">${escXml(copy.brand.toUpperCase())}  //  ${escXml(copy.period.toUpperCase())}</text>
    <text x="1004" y="44.5" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="${pal.brandText}">LIVE · GOLD FEED</text>
    <text x="1148" y="44.5" font-size="10.5" font-weight="600" fill="${ink}">Filters</text>
${kpiLabels}
    <text x="102" y="224" font-size="13" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="102" y="238" font-size="9.5" fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="102" y="502" font-size="12" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="102" y="515" font-size="9" fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="497" y="502" font-size="12" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="497" y="515" font-size="9" fill="${sub}">${escXml(ch[2].sub)}</text>
    <text x="892" y="502" font-size="12" font-weight="700" fill="${ink}">${escXml(ch[3].title)}</text>
    <text x="892" y="515" font-size="9" fill="${sub}">${escXml(ch[3].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },
  {
    id: 'banner',
    name: 'Top Hero Banner Split',
    badge: 'Board',
    desc: 'Gradient masthead + overlapping KPIs',
    defaultTitle: 'Boardroom Revenue & Growth Deck',
    defaultSubtitle: 'QUARTERLY BOARD REVIEW · FY 2026',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#11151E"/><rect width="76" height="13" fill="${c}"/><rect x="4" y="9" width="16" height="8" rx="1.5" fill="#FFF" fill-opacity="0.92"/><rect x="21.5" y="9" width="16" height="8" rx="1.5" fill="#FFF" fill-opacity="0.92"/><rect x="39" y="9" width="16" height="8" rx="1.5" fill="#FFF" fill-opacity="0.92"/><rect x="56.5" y="9" width="15.5" height="8" rx="1.5" fill="#FFF" fill-opacity="0.92"/><rect x="4" y="19.5" width="42" height="12" rx="1.5" fill="#1B2332"/><rect x="48" y="19.5" width="24" height="12" rx="1.5" fill="#1B2332"/><rect x="4" y="33.5" width="33" height="7.5" rx="1.5" fill="#1B2332"/><rect x="39" y="33.5" width="33" height="7.5" rx="1.5" fill="#1B2332"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Performance Trajectory & Forecast', 'Actual performance vs board plan', 38, 52),
        chartCopy(charts, 1, 'Portfolio Mix', 'Share across core segments', 26, 42),
        chartCopy(charts, 2, 'Top Markets & Channels', 'Ranked by net contribution', 34, 48),
        chartCopy(charts, 3, 'Plan Variance Summary', 'Actual vs budget across business units', 34, 48)
      ];
      const rc = rad(10, radius, 16);
      const rp = rad(6, radius, 10);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0B0F17' : '#F3F6FA';
      const surf = isDark ? '#141B29' : '#FFFFFF';
      const border = isDark ? '#233047' : '#DCE4F0';
      const ink = isDark ? '#F8FAFC' : '#0F172A';
      const sub = isDark ? '#94A3B8' : '#64748B';

      const zones = [
        { x: 32,  y: 96,  w: 292, h: 110, kind: 'kpi',   label: 'KPI 01' },
        { x: 340, y: 96,  w: 292, h: 110, kind: 'kpi',   label: 'KPI 02' },
        { x: 648, y: 96,  w: 292, h: 110, kind: 'kpi',   label: 'KPI 03' },
        { x: 956, y: 96,  w: 292, h: 110, kind: 'kpi',   label: 'KPI 04' },
        { x: 32,  y: 222, w: 744, h: 246, kind: 'trend', label: 'GROWTH TREND', headH: 60 },
        { x: 792, y: 222, w: 456, h: 246, kind: 'donut', label: 'SEGMENT MIX', headH: 60 },
        { x: 32,  y: 484, w: 600, h: 204, kind: 'bars',  label: 'REGIONAL RANK', headH: 56 },
        { x: 648, y: 484, w: 600, h: 204, kind: 'table', label: 'PLAN VARIANCE', headH: 56 }
      ];

      const defs = `  <defs>
    <linearGradient id="${uid}banner" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.brandDeep}"/>
      <stop offset="55%" stop-color="${pal.brand}"/>
      <stop offset="100%" stop-color="${pal.brand2}"/>
    </linearGradient>
    <filter id="${uid}sh" x="-4%" y="-8%" width="108%" height="124%">
      <feDropShadow dx="0" dy="${isDark ? 8 : 5}" stdDeviation="${isDark ? 10 : 8}" flood-color="#090D16" flood-opacity="${isDark ? 0.45 : 0.08}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
    <clipPath id="${uid}bclip"><rect x="0" y="0" width="1280" height="172"/></clipPath>
  </defs>`;

      const kpiXs = [32, 340, 648, 956];
      const kpiCards = kpiXs.map((kx, idx) => `    <g filter="url(#${uid}sh)">
      <rect x="${kx}" y="96" width="292" height="110" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <rect x="${kx + 18}" y="96" width="44" height="3" fill="${idx === 0 ? pal.brand : (idx === 3 ? pal.brand2 : border)}"/>
      <rect x="${kx + 242}" y="110" width="34" height="34" rx="${rp}" fill="${pal.brand}" fill-opacity="${isDark ? 0.18 : 0.1}"/>
      ${renderIconAt(kpis[idx].icon, kx + 259, 127, 16, pal.brandText, 1.5)}
    </g>`).join('\n');

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <g clip-path="url(#${uid}bclip)">
      <rect x="0" y="0" width="1280" height="172" fill="url(#${uid}banner)"/>
      <polygon points="860,0 1280,0 1280,172 740,172" fill="#FFFFFF" fill-opacity="${op(0.08, wm)}"/>
      <polygon points="1040,0 1280,0 1280,172 950,172" fill="#FFFFFF" fill-opacity="${op(0.06, wm)}"/>
    </g>
  </g>

  <g id="02_Banner_Masthead">
    <g id="Header_Logo">
      <rect x="32" y="24" width="38" height="38" rx="${rp}" fill="${pal.inkOnBrand}" fill-opacity="0.16" stroke="${pal.inkOnBrand}" stroke-opacity="0.35" stroke-width="1"/>
      <path d="M43 49V39M51 49V33M59 49V42" stroke="${pal.inkOnBrand}" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <rect x="920" y="27" width="96" height="30" rx="${rp}" fill="${pal.inkOnBrand}" fill-opacity="0.22"/>
    <rect x="1024" y="27" width="96" height="30" rx="${rp}" fill="${pal.inkOnBrand}" fill-opacity="0.08"/>
    <rect x="1136" y="27" width="112" height="30" rx="${rp}" fill="${pal.inkOnBrand}" fill-opacity="0.15" stroke="${pal.inkOnBrand}" stroke-opacity="0.3" stroke-width="1"/>
    ${renderIconAt('sliders', 1230, 42, 14, pal.inkOnBrand, 1.45)}
  </g>

  <g id="03_Floating_KPI_Cards">
${kpiCards}
  </g>

  <g id="04_Analytics_Grid">
    <rect x="32"  y="222" width="744" height="246" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="792" y="222" width="456" height="246" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="32"  y="484" width="600" height="204" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="648" y="484" width="600" height="204" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
  </g>`;

      const kpiLabels = kpiXs.map((kx, idx) =>
        `    <text x="${kx + 18}" y="122" font-size="10" font-weight="700" fill="${idx === 0 ? pal.brandText : sub}" letter-spacing="0.6">${escXml(kpis[idx].title)}</text>
    <text x="${kx + 18}" y="191" font-size="9.5" fill="${sub}">${escXml(kpis[idx].sub)}</text>`
      ).join('\n');

      const labels = `    <text x="84" y="42" font-size="17" font-weight="800" fill="${pal.inkOnBrand}">${escXml(copy.title)}</text>
    <text x="84" y="58" font-size="9.5" font-weight="600" fill="${pal.inkOnBrand}" fill-opacity="0.8" letter-spacing="1">${escXml(copy.brand.toUpperCase())}  ·  ${escXml(copy.period.toUpperCase())}</text>
    <text x="968"  y="46" text-anchor="middle" font-size="11" font-weight="700" fill="${pal.inkOnBrand}">Summary</text>
    <text x="1072" y="46" text-anchor="middle" font-size="11" font-weight="500" fill="${pal.inkOnBrand}" fill-opacity="0.82">Deep Dive</text>
    <text x="1152" y="46" font-size="11" font-weight="600" fill="${pal.inkOnBrand}">Filters</text>
${kpiLabels}
    <text x="52"  y="250" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="52"  y="265" font-size="9.5" fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="812" y="250" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="812" y="265" font-size="9.5" fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="52"  y="512" font-size="13" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="52"  y="526" font-size="9.5" fill="${sub}">${escXml(ch[2].sub)}</text>
    <text x="668" y="512" font-size="13" font-weight="700" fill="${ink}">${escXml(ch[3].title)}</text>
    <text x="668" y="526" font-size="9.5" fill="${sub}">${escXml(ch[3].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },
  {
    id: 'slicer',
    name: 'Slicer Rail + Analytics',
    badge: 'BI Pro',
    desc: 'Left Power BI filter panel + 3-KPI stage',
    defaultTitle: 'Self-Service Analytics Explorer',
    defaultSubtitle: 'INTERACTIVE SLICER EDITION · FY 2026',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#0F141D"/><rect width="17" height="44" fill="#171F2E"/><rect x="2.5" y="4" width="12" height="4" rx="1" fill="${c}"/><rect x="2.5" y="12" width="12" height="5" rx="1" fill="#FFF" fill-opacity="0.12"/><rect x="2.5" y="19" width="12" height="5" rx="1" fill="#FFF" fill-opacity="0.12"/><rect x="2.5" y="26" width="12" height="5" rx="1" fill="#FFF" fill-opacity="0.12"/><rect x="20" y="9" width="16.5" height="8" rx="1.2" fill="#1C2638" stroke="${c}" stroke-width="0.6"/><rect x="38.5" y="9" width="16.5" height="8" rx="1.2" fill="#1C2638"/><rect x="57" y="9" width="16" height="8" rx="1.2" fill="#1C2638"/><rect x="20" y="19" width="53" height="12" rx="1.2" fill="#1C2638"/><rect x="20" y="33" width="22" height="8" rx="1.2" fill="#1C2638"/><rect x="44" y="33" width="29" height="8" rx="1.2" fill="#1C2638"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Filtered Performance Trend', 'Dynamically responds to left slicer selections', 42, 58),
        chartCopy(charts, 1, 'Segment Composition', 'Share of filtered total', 26, 40),
        chartCopy(charts, 2, 'Top Performers Breakdown', 'Ranked by selected metric', 32, 48)
      ];
      const rc = rad(10, radius, 14);
      const rp = rad(6, radius, 9);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0B0F17' : '#F2F5FA';
      const railBg = isDark ? '#111827' : '#FFFFFF';
      const surf = isDark ? '#141D2E' : '#FFFFFF';
      const border = isDark ? '#23314A' : '#DCE4F0';
      const slotBg = isDark ? '#0D1422' : '#F6F8FB';
      const ink = isDark ? '#F8FAFC' : '#0F172A';
      const sub = isDark ? '#94A3B8' : '#64748B';

      const zones = [
        { x: 252, y: 82,  w: 324, h: 114, kind: 'kpi',   label: 'KPI 01' },
        { x: 592, y: 82,  w: 324, h: 114, kind: 'kpi',   label: 'KPI 02' },
        { x: 932, y: 82,  w: 324, h: 114, kind: 'kpi',   label: 'KPI 03' },
        { x: 252, y: 212, w: 1004, h: 248, kind: 'trend', label: 'MAIN TREND', headH: 60 },
        { x: 252, y: 476, w: 410, h: 218, kind: 'donut', label: 'CATEGORY MIX', headH: 56 },
        { x: 678, y: 476, w: 578, h: 218, kind: 'bars',  label: 'TOP BREAKDOWN', headH: 56 }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}wash" cx="95%" cy="5%" r="48%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.16 : 0.08, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
  </defs>`;

      const slicers = [
        { y: 122, lbl: 'DATE PERIOD',      val: 'FY 2026 (YTD)' },
        { y: 210, lbl: 'REGION / MARKET',  val: 'All Regions' },
        { y: 298, lbl: 'PRODUCT CATEGORY', val: 'All Categories' },
        { y: 386, lbl: 'CUSTOMER SEGMENT', val: 'Enterprise, Mid-Market' }
      ];
      const slicerShapes = slicers.map(sl => `    <rect x="20" y="${sl.y + 18}" width="192" height="44" rx="${rp}" fill="${slotBg}" stroke="${border}" stroke-width="1"/>
    <path d="M196 ${sl.y + 38}L200 ${sl.y + 42}L204 ${sl.y + 38}" stroke="${sub}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('\n');
      const slicerLabels = slicers.map(sl => `    <text x="20" y="${sl.y + 11}" font-size="9.5" font-weight="700" fill="${sub}" letter-spacing="0.8">${sl.lbl}</text>
    <text x="32" y="${sl.y + 44}" font-size="11" font-weight="600" fill="${ink}">${sl.val}</text>`).join('\n');

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect x="232" y="0" width="1048" height="720" fill="url(#${uid}wash)"/>
  </g>

  <g id="02_Left_Slicer_Rail">
    <rect x="0" y="0" width="232" height="720" fill="${railBg}"/>
    <line x1="231.5" y1="0" x2="231.5" y2="720" stroke="${border}" stroke-width="1"/>
    <g id="Header_Logo">
      <rect x="20" y="20" width="192" height="48" rx="${rp}" fill="${pal.brand}"/>
    </g>
    <line x1="20" y1="88" x2="212" y2="88" stroke="${border}" stroke-width="1"/>
${slicerShapes}
    <rect x="20" y="652" width="192" height="38" rx="${rp}" fill="none" stroke="${border}" stroke-width="1.2"/>
  </g>

  <g id="03_Main_Header">
    <rect x="1064" y="24" width="90" height="30" rx="${rp}" fill="${pal.brand}"/>
    <rect x="1162" y="24" width="94" height="30" rx="${rp}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <line x1="252" y1="68" x2="1256" y2="68" stroke="${border}" stroke-width="1"/>
  </g>

  <g id="04_Three_KPI_Cards">
    <rect x="252" y="82" width="324" height="114" rx="${rc}" fill="${surf}" stroke="${pal.brand}" stroke-opacity="0.55" stroke-width="1.2"/>
    <rect x="252" y="96" width="3.5" height="86" rx="2" fill="${pal.brand}"/>
    <rect x="592" y="82" width="324" height="114" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="932" y="82" width="324" height="114" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    ${renderIconAt(kpis[0].icon, 550, 108, 16, pal.brandText, 1.5)}
    ${renderIconAt(kpis[1].icon, 890, 108, 16, sub, 1.5)}
    ${renderIconAt(kpis[2].icon, 1230, 108, 16, pal.brand2Text, 1.5)}
  </g>

  <g id="05_Analytics_Panels">
    <rect x="252" y="212" width="1004" height="248" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="252" y="476" width="410"  height="218" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="678" y="476" width="578"  height="218" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
  </g>`;

      const labels = `    <text x="36" y="43" font-size="13" font-weight="800" fill="${pal.inkOnBrand}">${escXml(copy.brand.toUpperCase().slice(0, 16))}</text>
    <text x="36" y="57" font-size="8.5" font-weight="600" fill="${pal.inkOnBrand}" fill-opacity="0.82" letter-spacing="0.8">INTERACTIVE SLICERS</text>
    <text x="20" y="109" font-family="Consolas, monospace" font-size="9" font-weight="700" fill="${pal.brandText}" letter-spacing="0.8">DROP SLICERS HERE</text>
${slicerLabels}
    <text x="116" y="675" text-anchor="middle" font-size="10.5" font-weight="700" fill="${sub}">Reset All Filters</text>

    <text x="252" y="40" font-size="16" font-weight="700" fill="${ink}">${escXml(copy.title)}</text>
    <text x="252" y="56" font-size="9.5" font-weight="600" fill="${sub}" letter-spacing="0.8">${escXml(copy.period.toUpperCase())}</text>
    <text x="1109" y="43" text-anchor="middle" font-size="11" font-weight="700" fill="${pal.inkOnBrand}">Overview</text>
    <text x="1209" y="43" text-anchor="middle" font-size="11" font-weight="600" fill="${sub}">Details</text>

    <text x="272" y="108" font-size="10.5" font-weight="700" fill="${pal.brandText}" letter-spacing="0.6">${escXml(kpis[0].title)}</text>
    <text x="272" y="180" font-size="9.5" fill="${sub}">${escXml(kpis[0].sub)}</text>
    <text x="612" y="108" font-size="10.5" font-weight="700" fill="${sub}" letter-spacing="0.6">${escXml(kpis[1].title)}</text>
    <text x="612" y="180" font-size="9.5" fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="952" y="108" font-size="10.5" font-weight="700" fill="${sub}" letter-spacing="0.6">${escXml(kpis[2].title)}</text>
    <text x="952" y="180" font-size="9.5" fill="${sub}">${escXml(kpis[2].sub)}</text>

    <text x="272" y="240" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="272" y="255" font-size="9.5" fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="272" y="504" font-size="13" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="272" y="518" font-size="9.5" fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="698" y="504" font-size="13" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="698" y="518" font-size="9.5" fill="${sub}">${escXml(ch[2].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 13. CRM MASTER TABLE (FIGMA CRM CUSTOMERS DESIGN LANGUAGE) */
  {
    id: 'crm_table',
    name: 'Detail Master Table',
    badge: 'Figma',
    desc: 'Unified 3-KPI strip + full-width table',
    defaultTitle: 'Customer & Account Directory',
    defaultSubtitle: 'ACTIVE ACCOUNTS · MASTER TABLE EDITION',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#F6F7FB"/><rect width="15" height="44" fill="#FFFFFF"/><rect x="2.5" y="10" width="10" height="4" rx="1.5" fill="${c}"/><rect x="2.5" y="16" width="10" height="3" rx="1" fill="#E2E8F0"/><rect x="2.5" y="21" width="10" height="3" rx="1" fill="#E2E8F0"/><rect x="18" y="8" width="55" height="9" rx="2.5" fill="#FFFFFF"/><circle cx="24" cy="12.5" r="2.2" fill="${c}" fill-opacity="0.22"/><line x1="36.3" y1="9.5" x2="36.3" y2="15.5" stroke="#E2E8F0" stroke-width="0.7"/><line x1="54.6" y1="9.5" x2="54.6" y2="15.5" stroke="#E2E8F0" stroke-width="0.7"/><rect x="18" y="19.5" width="55" height="21.5" rx="2.5" fill="#FFFFFF"/><line x1="20" y1="25" x2="71" y2="25" stroke="#E2E8F0" stroke-width="0.7"/><line x1="20" y1="30" x2="71" y2="30" stroke="#F1F5F9" stroke-width="0.7"/><line x1="20" y1="35" x2="71" y2="35" stroke="#F1F5F9" stroke-width="0.7"/><rect x="61" y="26.5" width="8" height="2.2" rx="1" fill="#10B981" fill-opacity="0.35"/><rect x="61" y="31.5" width="8" height="2.2" rx="1" fill="#EF4444" fill-opacity="0.32"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [chartCopy(charts, 3, 'All Active Records', 'Live status & tier breakdown', 42, 60)];
      const rc = rad(16, radius, 22);
      const rp = rad(8, radius, 12);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0B0E17' : '#FAFBFF';
      const surf = isDark ? '#131826' : '#FFFFFF';
      const railBg = isDark ? '#101522' : '#FFFFFF';
      const border = isDark ? '#212A3E' : '#EDF0F7';
      const pillBg = isDark ? '#182032' : '#F4F6FC';
      const ink = isDark ? '#F8FAFC' : '#0F172A';
      const sub = isDark ? '#94A3B8' : '#717B8E';

      const zones = [
        { x: 224, y: 84,  w: 342, h: 112, kind: 'kpi',   label: 'KPI 01', padX: 88 },
        { x: 566, y: 84,  w: 342, h: 112, kind: 'kpi',   label: 'KPI 02', padX: 88 },
        { x: 908, y: 84,  w: 344, h: 112, kind: 'kpi',   label: 'KPI 03', padX: 88 },
        { x: 224, y: 214, w: 1028, h: 480, kind: 'table', label: 'MASTER DIRECTORY TABLE', headH: 68 }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}wash" cx="92%" cy="8%" r="48%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.14 : 0.06, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <filter id="${uid}sh" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="${isDark ? 8 : 6}" stdDeviation="${isDark ? 12 : 12}" flood-color="#0F172A" flood-opacity="${isDark ? 0.42 : 0.05}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
  </defs>`;

      const navItems = ['Dashboard', 'Segments', 'Accounts', 'Performance', 'Reports', 'Help'];
      const navShapes = navItems.map((n, i) => i === 1
        ? `    <rect x="18" y="${96 + i * 44}" width="160" height="36" rx="${rp}" fill="${pal.brand}"/>`
        : `    <rect x="18" y="${96 + i * 44}" width="160" height="36" rx="${rp}" fill="transparent"/>`
      ).join('\n');
      const navTexts = navItems.map((n, i) =>
        `    <text x="36" y="${118 + i * 44}" font-size="11.5" font-weight="${i === 1 ? 700 : 500}" fill="${i === 1 ? pal.inkOnBrand : sub}">${n}</text>`
      ).join('\n');

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect x="196" y="0" width="1084" height="720" fill="url(#${uid}wash)"/>
  </g>

  <g id="02_Left_CRM_Sidebar">
    <rect x="0" y="0" width="196" height="720" fill="${railBg}"/>
    <line x1="195.5" y1="0" x2="195.5" y2="720" stroke="${border}" stroke-width="1"/>
    <g id="Header_Logo">
      <rect x="20" y="20" width="34" height="34" rx="${rp}" fill="${pal.brand}"/>
      <circle cx="37" cy="37" r="7" stroke="${pal.inkOnBrand}" stroke-width="2.2" fill="none"/>
      <circle cx="37" cy="37" r="2.2" fill="${pal.inkOnBrand}"/>
    </g>
${navShapes}
    <rect x="18" y="592" width="160" height="102" rx="${rc}" fill="${pal.brand}" fill-opacity="${isDark ? 0.16 : 0.08}" stroke="${pal.brand}" stroke-opacity="0.22" stroke-width="1"/>
    <rect x="34" y="652" width="128" height="28" rx="14" fill="${pal.brand}"/>
  </g>

  <g id="03_CRM_Header">
    <rect x="1032" y="22" width="220" height="36" rx="18" fill="${surf}" stroke="${border}" stroke-width="1" filter="url(#${uid}sh)"/>
    ${renderIconAt('target', 1052, 40, 14, sub, 1.5)}
  </g>

  <g id="04_CRM_KPI_Banner">
    <g filter="url(#${uid}sh)">
      <rect x="224" y="84" width="1028" height="112" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <line x1="566" y1="104" x2="566" y2="176" stroke="${border}" stroke-width="1"/>
      <line x1="908" y1="104" x2="908" y2="176" stroke="${border}" stroke-width="1"/>
      <circle cx="272" cy="140" r="26" fill="#10B981" fill-opacity="${isDark ? 0.18 : 0.14}"/>
      ${renderIconAt(kpis[0].icon, 272, 140, 20, '#10B981', 1.6)}
      <circle cx="614" cy="140" r="26" fill="${pal.brand}" fill-opacity="${isDark ? 0.18 : 0.12}"/>
      ${renderIconAt(kpis[1].icon, 614, 140, 20, pal.brandText, 1.6)}
      <circle cx="956" cy="140" r="26" fill="${pal.brand2}" fill-opacity="${isDark ? 0.18 : 0.12}"/>
      ${renderIconAt(kpis[2].icon, 956, 140, 20, pal.brand2Text, 1.6)}
    </g>
    <g filter="url(#${uid}sh)">
      <rect x="224" y="214" width="1028" height="480" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <rect x="854" y="232" width="196" height="32" rx="${rp}" fill="${pillBg}" stroke="${border}" stroke-width="1"/>
      <rect x="1062" y="232" width="166" height="32" rx="${rp}" fill="${pillBg}" stroke="${border}" stroke-width="1"/>
      <line x1="248" y1="282" x2="1228" y2="282" stroke="${border}" stroke-width="1"/>
    </g>
  </g>`;

      const labels = `    <text x="64" y="36" font-size="13.5" font-weight="800" fill="${ink}">${escXml(clipTxt(copy.brand, 12))}</text>
    <text x="64" y="50" font-size="8.5" font-weight="600" fill="${sub}" letter-spacing="0.6">DETAIL SUITE</text>
${navTexts}
    <text x="98" y="622" text-anchor="middle" font-size="10.5" font-weight="700" fill="${ink}">Sync Semantic Model</text>
    <text x="98" y="638" text-anchor="middle" font-size="8.5" fill="${sub}">Live DirectQuery Ready</text>
    <text x="98" y="670" text-anchor="middle" font-size="9.5" font-weight="700" fill="${pal.inkOnBrand}">Refresh Data</text>

    <text x="224" y="42" font-size="17" font-weight="800" fill="${ink}">${escXml(copy.title)}</text>
    <text x="224" y="58" font-size="9.5" font-weight="600" fill="${sub}" letter-spacing="0.7">${escXml(copy.period.toUpperCase())}</text>
    <text x="1070" y="44" font-size="11" fill="${sub}">Search records...</text>

    <text x="312" y="114" font-size="10" font-weight="700" fill="${sub}" letter-spacing="0.5">${escXml(kpis[0].title)}</text>
    <text x="312" y="176" font-size="9.5" fill="${sub}">${escXml(kpis[0].sub)}</text>
    <text x="654" y="114" font-size="10" font-weight="700" fill="${sub}" letter-spacing="0.5">${escXml(kpis[1].title)}</text>
    <text x="654" y="176" font-size="9.5" fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="996" y="114" font-size="10" font-weight="700" fill="${sub}" letter-spacing="0.5">${escXml(kpis[2].title)}</text>
    <text x="996" y="176" font-size="9.5" fill="${sub}">${escXml(kpis[2].sub)}</text>

    <text x="248" y="246" font-size="15" font-weight="800" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="248" y="264" font-size="10" font-weight="600" fill="#10B981">${escXml(ch[0].sub)}</text>
    <text x="870" y="252" font-size="10.5" fill="${sub}">Filter table...</text>
    <text x="1078" y="252" font-size="10.5" fill="${sub}">Sort by: Newest</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 14. DUAL-SURFACE INSPECTOR (FIGMA HEALTHCARE LIGHT + DARK RIGHT RAIL) */
  {
    id: 'dual_rail',
    name: 'Dual-Surface Scorecard',
    badge: 'Figma',
    desc: 'Light canvas + dark right scorecard rail',
    defaultTitle: 'Operations Health Overview',
    defaultSubtitle: 'DUAL-SURFACE SCORECARD EDITION',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#FFFDF9"/><rect width="8" height="44" fill="#FFFFFF"/><rect x="1.8" y="11" width="4.4" height="4.4" rx="1" fill="#1E202B"/><rect x="53" y="0" width="23" height="44" fill="#1E202B"/><rect x="56" y="7" width="17" height="15" rx="2" fill="#2A2D3D"/><circle cx="64.5" cy="14.5" r="4" stroke="${c}" stroke-width="1.5" fill="none"/><rect x="56" y="24" width="17" height="16" rx="2" fill="#2A2D3D"/><rect x="11" y="9" width="12.5" height="10" rx="1.8" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="0.6"/><rect x="25" y="9" width="12.5" height="10" rx="1.8" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="0.6"/><rect x="39" y="9" width="12.5" height="10" rx="1.8" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="0.6"/><rect x="11" y="21" width="40.5" height="12.5" rx="1.8" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="0.6"/><rect x="11" y="35.5" width="40.5" height="5.5" rx="1.5" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="0.6"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 2, 'Performance & Activity Growth', 'Multi-series comparison across active cohorts', 40, 56),
        chartCopy(charts, 0, 'Trend Trajectory & Milestones', 'Rolling baseline and SLA checkpoints', 40, 56),
        chartCopy(charts, 5, 'Composite Index', 'Target band & threshold gauge', 22, 34),
        chartCopy(charts, 4, 'Key Diagnostics', 'Automated variance commentary', 22, 34)
      ];
      const rc = rad(14, radius, 18);
      const rp = rad(7, radius, 10);
      const wm = pal.washMul;
      const bgBase = isDark ? '#0E111A' : '#FFFDF9';
      const railL = isDark ? '#131722' : '#FFFFFF';
      const surf = isDark ? '#161B28' : '#FFFFFF';
      const border = isDark ? '#242C40' : '#ECEAE4';
      const ink = isDark ? '#F8FAFC' : '#18181B';
      const sub = isDark ? '#94A3B8' : '#71717A';
      // Signature intentionally dark right scorecard rail
      const railR = isDark ? '#090C14' : '#1E202B';
      const railRCard = isDark ? '#121726' : '#282B3A';
      const railRStroke = isDark ? '#1F283D' : '#373B4F';

      const zones = [
        { x: 86,  y: 82,  w: 258, h: 122, kind: 'kpi',      label: 'KPI 01' },
        { x: 358, y: 82,  w: 258, h: 122, kind: 'kpi',      label: 'KPI 02' },
        { x: 630, y: 82,  w: 258, h: 122, kind: 'kpi',      label: 'KPI 03' },
        { x: 86,  y: 220, w: 802, h: 274, kind: 'bars',     label: 'ACTIVITY GROWTH', headH: 58 },
        { x: 86,  y: 510, w: 802, h: 184, kind: 'trend',    label: 'TREND & EVENTS', headH: 54 },
        { x: 932, y: 82,  w: 326, h: 252, kind: 'gauge',    label: 'SCORE GAUGE', headH: 52, forceDarkSample: true },
        { x: 932, y: 350, w: 326, h: 344, kind: 'insights', label: 'LIVE SUMMARY', headH: 52, forceDarkSample: true }
      ];

      const defs = `  <defs>
    <radialGradient id="${uid}wash" cx="10%" cy="6%" r="42%">
      <stop offset="0%" stop-color="${pal.brand}" stop-opacity="${op(isDark ? 0.14 : 0.06, wm)}"/>
      <stop offset="100%" stop-color="${pal.brand}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}spec" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="48%" stop-color="#10B981"/>
      <stop offset="78%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#EF4444"/>
    </linearGradient>
    <filter id="${uid}sh" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="${isDark ? 6 : 4}" stdDeviation="${isDark ? 10 : 8}" flood-color="#0F172A" flood-opacity="${isDark ? 0.36 : 0.05}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
  </defs>`;

      const iconRail = ['revenue', 'calendar', 'customers', 'target', 'sliders'];
      const railIcons = iconRail.map((sl, i) => `    <rect x="14" y="${96 + i * 54}" width="36" height="36" rx="${rp}" fill="${i === 0 ? (isDark ? pal.brand : '#1E202B') : 'transparent'}"/>
    ${renderIconAt(sl, 32, 114 + i * 54, 16, i === 0 ? '#FFFFFF' : sub, 1.55)}`).join('\n');

      const kpiTints = [
        isDark ? 'rgba(245,158,11,0.16)' : '#FEF3C7',
        isDark ? 'rgba(244,63,94,0.16)'  : '#FFE4E6',
        isDark ? 'rgba(14,165,233,0.16)' : '#E0F2FE'
      ];
      const kpiTintInk = ['#D97706', '#E11D48', '#0284C7'];
      const kpiCards = [86, 358, 630].map((kx, i) => `    <g filter="url(#${uid}sh)">
      <rect x="${kx}" y="82" width="258" height="122" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <rect x="${kx + 16}" y="96" width="32" height="32" rx="${rp}" fill="${kpiTints[i]}"/>
      ${renderIconAt(kpis[i].icon, kx + 32, 112, 15, kpiTintInk[i], 1.6)}
      <rect x="${kx + 186}" y="102" width="56" height="18" rx="9" fill="${kpiTints[i]}"/>
    </g>`).join('\n');

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
    <rect x="64" y="0" width="846" height="720" fill="url(#${uid}wash)"/>
  </g>

  <g id="02_Icon_Rail_And_Dark_Drawer">
    <rect x="0" y="0" width="64" height="720" fill="${railL}"/>
    <line x1="63.5" y1="0" x2="63.5" y2="720" stroke="${border}" stroke-width="1"/>
    <g id="Header_Logo">
      <rect x="14" y="18" width="36" height="36" rx="${rp}" fill="${pal.brand}"/>
      <path d="M24 36H30L32.5 29L35.5 43L38 36H42" stroke="${pal.inkOnBrand}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
${railIcons}
    <rect x="910" y="0" width="370" height="720" fill="${railR}"/>
    <line x1="910.5" y1="0" x2="910.5" y2="720" stroke="${railRStroke}" stroke-width="1"/>
    <rect x="932" y="82" width="326" height="252" rx="${rc}" fill="${railRCard}" stroke="${railRStroke}" stroke-width="1"/>
    <rect x="952" y="302" width="286" height="8" rx="4" fill="url(#${uid}spec)"/>
    <circle cx="1116" cy="306" r="6" fill="#FFFFFF" stroke="${railR}" stroke-width="2"/>
    <rect x="932" y="350" width="326" height="344" rx="${rc}" fill="${railRCard}" stroke="${railRStroke}" stroke-width="1"/>
  </g>

  <g id="03_Center_Header">
    <rect x="756" y="24" width="132" height="32" rx="${rp}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    <rect x="1152" y="24" width="106" height="30" rx="${rp}" fill="${railRCard}" stroke="${railRStroke}" stroke-width="1"/>
  </g>

  <g id="04_Center_KPI_Row">
${kpiCards}
    <g filter="url(#${uid}sh)">
      <rect x="86" y="220" width="802" height="274" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <line x1="106" y1="274" x2="868" y2="274" stroke="${border}" stroke-width="1"/>
    </g>
    <g filter="url(#${uid}sh)">
      <rect x="86" y="510" width="802" height="184" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <line x1="106" y1="560" x2="868" y2="560" stroke="${border}" stroke-width="1"/>
    </g>
  </g>`;

      const labels = `    <text x="86" y="39" font-size="17" font-weight="800" fill="${ink}">${escXml(copy.title)}</text>
    <text x="86" y="56" font-size="9.5" font-weight="600" fill="${sub}" letter-spacing="0.6">${escXml(copy.brand.toUpperCase())}  ·  ${escXml(copy.period.toUpperCase())}</text>
    <text x="822" y="44" text-anchor="middle" font-size="10.5" font-weight="600" fill="${ink}">Filter Range</text>
    <text x="932" y="42" font-size="15" font-weight="700" fill="#F8FAFC">Health Scorecard</text>
    <text x="1205" y="43" text-anchor="middle" font-size="10" font-weight="600" fill="#CBD5E1">Live Sync</text>

    <text x="142" y="114" font-size="9.5" font-weight="700" fill="${sub}" letter-spacing="0.4">${escXml(clipTxt(kpis[0].title, 13))}</text>
    <text x="300" y="114" text-anchor="middle" font-size="8" font-weight="700" fill="${kpiTintInk[0]}">On Track</text>
    <text x="102" y="191" font-size="9" fill="${sub}">${escXml(kpis[0].sub)}</text>
    <text x="414" y="114" font-size="9.5" font-weight="700" fill="${sub}" letter-spacing="0.4">${escXml(clipTxt(kpis[1].title, 13))}</text>
    <text x="572" y="114" text-anchor="middle" font-size="8" font-weight="700" fill="${kpiTintInk[1]}">Alert</text>
    <text x="374" y="191" font-size="9" fill="${sub}">${escXml(kpis[1].sub)}</text>
    <text x="686" y="114" font-size="9.5" font-weight="700" fill="${sub}" letter-spacing="0.4">${escXml(clipTxt(kpis[2].title, 13))}</text>
    <text x="844" y="114" text-anchor="middle" font-size="8" font-weight="700" fill="${kpiTintInk[2]}">Optimal</text>
    <text x="646" y="191" font-size="9" fill="${sub}">${escXml(kpis[2].sub)}</text>

    <text x="106" y="248" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[0].title)}</text>
    <text x="106" y="263" font-size="9.5" fill="${sub}">${escXml(ch[0].sub)}</text>
    <text x="106" y="536" font-size="13" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="106" y="550" font-size="9.5" fill="${sub}">${escXml(ch[1].sub)}</text>

    <text x="952" y="108" font-size="12.5" font-weight="700" fill="#F8FAFC">${escXml(ch[2].title)}</text>
    <text x="952" y="122" font-size="9" fill="#94A3B8">${escXml(ch[2].sub)}</text>
    <text x="952" y="376" font-size="12.5" font-weight="700" fill="#F8FAFC">${escXml(ch[3].title)}</text>
    <text x="952" y="390" font-size="9" fill="#94A3B8">${escXml(ch[3].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 15. TRI-TONAL OPS COCKPIT (FIGMA CAR RENTAL / EXPENSES 3-PANE SPLIT) */
  {
    id: 'horizon_6',
    name: 'Horizon Capsule Bento',
    badge: '6-KPI',
    desc: '6-KPI strip + dark contrast chart island',
    defaultTitle: 'Main Executive Dashboard',
    defaultSubtitle: 'HORIZON CAPSULE · 6-METRIC STRIP',
    thumb: (c) => `<svg viewBox="0 0 76 44" fill="none"><rect width="76" height="44" fill="#F4F7FE"/><rect width="14" height="44" fill="#FFFFFF"/><rect x="12.5" y="10" width="1.5" height="6" rx="0.7" fill="${c}"/><rect x="52" y="3" width="21" height="4" rx="2" fill="#FFFFFF"/><rect x="17" y="9" width="8.5" height="6.5" rx="1.8" fill="#FFFFFF"/><rect x="26.5" y="9" width="8.5" height="6.5" rx="1.8" fill="#FFFFFF"/><rect x="36" y="9" width="8.5" height="6.5" rx="1.8" fill="#FFFFFF"/><rect x="45.5" y="9" width="8.5" height="6.5" rx="1.8" fill="#FFFFFF"/><rect x="55" y="9" width="8.5" height="6.5" rx="1.8" fill="#FFFFFF"/><rect x="64.5" y="9" width="8.5" height="6.5" rx="1.8" fill="#FFFFFF"/><rect x="17" y="17.5" width="27" height="12.5" rx="2" fill="#111C44"/><rect x="46" y="17.5" width="27" height="12.5" rx="2" fill="#FFFFFF"/><rect x="17" y="32" width="34" height="9.5" rx="2" fill="#FFFFFF"/><rect x="53" y="32" width="20" height="9.5" rx="2" fill="#FFFFFF"/></svg>`,
    build(opts) {
      const { pal, isDark, uid, radius, showLabels, copy, kpis, charts } = opts;
      const ch = [
        chartCopy(charts, 0, 'Active Velocity & Trend', 'High-contrast focus chart', 30, 44),
        chartCopy(charts, 2, 'Period Volume & Comparison', 'Comparison across active channels', 30, 44),
        chartCopy(charts, 3, 'Executive Check Table', 'Status, owners, and completion rates', 36, 52),
        chartCopy(charts, 1, 'Segment Mix', 'Proportional contribution', 24, 34)
      ];
      const rc = rad(18, radius, 22);
      const rp = rad(10, radius, 14);
      const bgBase = isDark ? '#0B1124' : '#F4F7FE';
      const surf = isDark ? '#111C44' : '#FFFFFF';
      const railBg = isDark ? '#0F1733' : '#FFFFFF';
      const border = isDark ? '#1E2C5E' : '#E9EEF8';
      const wellBg = isDark ? '#1B254B' : '#F4F7FE';
      const ink = isDark ? '#FFFFFF' : '#1B2559';
      const sub = isDark ? '#A3AED0' : '#707EAE';
      // Signature Purity/Horizon dark contrast chart island
      const islandFill = isDark ? '#0E1738' : '#111C44';

      const kpiW = 162, kpiGap = 12;
      const kpiZones = Array.from({ length: 6 }, (_, i) => ({
        x: 216 + i * (kpiW + kpiGap), y: 86, w: kpiW, h: 86, kind: 'kpi', label: `KPI 0${i + 1}`, padX: 12
      }));
      const zones = [
        ...kpiZones,
        { x: 216, y: 188, w: 508, h: 254, kind: 'trend', label: 'CONTRAST SERIES', headH: 56, forceDarkSample: true },
        { x: 740, y: 188, w: 508, h: 254, kind: 'bars',  label: 'WEEKLY REVENUE', headH: 56 },
        { x: 216, y: 458, w: 632, h: 236, kind: 'table', label: 'CHECK TABLE', headH: 54 },
        { x: 864, y: 458, w: 384, h: 236, kind: 'donut', label: 'PORTFOLIO PIE', headH: 54 }
      ];

      const defs = `  <defs>
    <linearGradient id="${uid}island" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${islandFill}"/>
      <stop offset="100%" stop-color="${pal.brandDeep}"/>
    </linearGradient>
    <filter id="${uid}sh" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="${isDark ? 8 : 6}" stdDeviation="${isDark ? 12 : 11}" flood-color="#1B2559" flood-opacity="${isDark ? 0.42 : 0.06}"/>
    </filter>
    <clipPath id="${uid}clip"><rect x="0" y="0" width="1280" height="720"/></clipPath>
  </defs>`;

      const navItems = ['Main Dashboard', 'Analytics', 'Data Tables', 'Forecasts', 'Settings'];
      const navShapes = navItems.map((n, i) => i === 0
        ? `    <rect x="188" y="${102 + i * 42}" width="4" height="28" rx="2" fill="${pal.brand}"/>`
        : ''
      ).join('\n');
      const navTexts = navItems.map((n, i) =>
        `    <text x="28" y="${120 + i * 42}" font-size="11.5" font-weight="${i === 0 ? 700 : 500}" fill="${i === 0 ? ink : sub}">${n}</text>`
      ).join('\n');

      const kpiCards = kpiZones.map((kz, i) => `    <g filter="url(#${uid}sh)">
      <rect x="${kz.x}" y="${kz.y}" width="${kz.w}" height="${kz.h}" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <circle cx="${kz.x + kz.w - 22}" cy="${kz.y + 24}" r="14" fill="${i === 0 ? pal.brand : wellBg}"/>
      ${renderIconAt(kpis[i].icon, kz.x + kz.w - 22, kz.y + 24, 13, i === 0 ? pal.inkOnBrand : pal.brandText, 1.6)}
    </g>`).join('\n');

      const kpiLabels = kpiZones.map((kz, i) =>
        `    <text x="${kz.x + 12}" y="${kz.y + 22}" font-size="8.5" font-weight="700" fill="${sub}" letter-spacing="0.3">${escXml(clipTxt(kpis[i].title, 13))}</text>
    <text x="${kz.x + 12}" y="${kz.y + 76}" font-size="8" fill="${sub}">${escXml(clipTxt(kpis[i].sub, 20))}</text>`
      ).join('\n');

      const body = `  <g id="01_Background_Layer" clip-path="url(#${uid}clip)">
    <rect x="0" y="0" width="1280" height="720" fill="${bgBase}"/>
  </g>

  <g id="02_Horizon_Sidebar">
    <rect x="0" y="0" width="192" height="720" fill="${railBg}"/>
    <line x1="191.5" y1="0" x2="191.5" y2="720" stroke="${border}" stroke-width="1"/>
    <g id="Header_Logo">
      <rect x="20" y="20" width="34" height="34" rx="${rp}" fill="${pal.brand}"/>
      <rect x="28" y="29" width="7" height="16" rx="2" fill="${pal.inkOnBrand}"/>
      <rect x="38" y="34" width="7" height="11" rx="2" fill="${pal.inkOnBrand}" fill-opacity="0.7"/>
    </g>
    <line x1="20" y1="74" x2="172" y2="74" stroke="${border}" stroke-width="1"/>
${navShapes}
  </g>

  <g id="03_Floating_Utility_Capsule">
    <rect x="912" y="22" width="336" height="44" rx="22" fill="${surf}" stroke="${border}" stroke-width="1" filter="url(#${uid}sh)"/>
    <rect x="922" y="29" width="196" height="30" rx="15" fill="${wellBg}"/>
    <circle cx="1142" cy="44" r="12" fill="${wellBg}"/>
    <circle cx="1174" cy="44" r="12" fill="${wellBg}"/>
    <circle cx="1220" cy="44" r="15" fill="${pal.brand}"/>
  </g>

  <g id="04_Horizon_KPIs">
${kpiCards}
    <g filter="url(#${uid}sh)">
      <rect x="216" y="188" width="508" height="254" rx="${rc}" fill="url(#${uid}island)" stroke="${pal.brand}" stroke-opacity="0.28" stroke-width="1"/>
      <rect x="740" y="188" width="508" height="254" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <rect x="216" y="458" width="632" height="236" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
      <rect x="864" y="458" width="384" height="236" rx="${rc}" fill="${surf}" stroke="${border}" stroke-width="1"/>
    </g>
  </g>`;

      const labels = `    <text x="62" y="36" font-size="13" font-weight="800" fill="${ink}">${escXml(clipTxt(copy.brand, 11))}</text>
    <text x="62" y="50" font-size="8" font-weight="600" fill="${sub}" letter-spacing="0.8">HORIZON BI</text>
${navTexts}
    <text x="216" y="32" font-size="9.5" font-weight="600" fill="${sub}">Pages / ${escXml(copy.brand)}</text>
    <text x="216" y="56" font-size="18" font-weight="800" fill="${ink}">${escXml(copy.title)}</text>
    <text x="940" y="48" font-size="10.5" fill="${sub}">Search metrics...</text>
    <text x="1220" y="48" text-anchor="middle" font-size="10" font-weight="700" fill="${pal.inkOnBrand}">BI</text>
${kpiLabels}
    <text x="236" y="216" font-size="13.5" font-weight="700" fill="#FFFFFF">${escXml(ch[0].title)}</text>
    <text x="236" y="231" font-size="9.5" fill="#A3AED0">${escXml(ch[0].sub)}</text>
    <text x="760" y="216" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[1].title)}</text>
    <text x="760" y="231" font-size="9.5" fill="${sub}">${escXml(ch[1].sub)}</text>
    <text x="236" y="484" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[2].title)}</text>
    <text x="236" y="499" font-size="9.5" fill="${sub}">${escXml(ch[2].sub)}</text>
    <text x="884" y="484" font-size="13.5" font-weight="700" fill="${ink}">${escXml(ch[3].title)}</text>
    <text x="884" y="499" font-size="9.5" fill="${sub}">${escXml(ch[3].sub)}</text>`;

      return { defs, body, labels: wrapLabelsGroup(showLabels, labels), zones };
    }
  },

  /* 17. PASTEL SALES BENTO (FIGMA DABANG / SALES DASHBOARD DESIGN) */
];

