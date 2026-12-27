/* ============================================================================
   2. UNIFIED 36 EXECUTIVE KPI ICONS LIBRARY (24×24 Precision Vector Grid)
   Shared seamlessly across Dashboard Canvas KPIs, KPI Cards Lab, and Icons Studio
   ============================================================================ */
const KPI_ICONS = [
  // Finance & Sales (10)
  { slug: 'revenue',       label: 'Total Revenue',       category: 'Finance & Sales',       paths: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>' },
  { slug: 'profit',        label: 'Net Profit / Growth', category: 'Finance & Sales',       paths: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>' },
  { slug: 'loss',          label: 'Decline / Loss',      category: 'Finance & Sales',       paths: '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>' },
  { slug: 'margin',        label: 'Gross Margin %',      category: 'Finance & Sales',       paths: '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>' },
  { slug: 'cost-wallet',   label: 'Cost / Spend',        category: 'Finance & Sales',       paths: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>' },
  { slug: 'target',        label: 'Target / Goal',       category: 'Finance & Sales',       paths: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>' },
  { slug: 'invoice',       label: 'Invoices / Billing',  category: 'Finance & Sales',       paths: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8M8 11h8M8 15h5"/>' },
  { slug: 'cashflow',      label: 'Cash Flow',           category: 'Finance & Sales',       paths: '<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>' },
  { slug: 'discount',      label: 'Pricing / Discount',  category: 'Finance & Sales',       paths: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z"/><circle cx="7" cy="7" r="1.5"/>' },
  { slug: 'roi-coins',     label: 'ROI / Capital',       category: 'Finance & Sales',       paths: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/>' },

  // Customers & CRM (8)
  { slug: 'customers',     label: 'Total Customers',     category: 'Customers & CRM',       paths: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
  { slug: 'new-customers', label: 'New Customers',       category: 'Customers & CRM',       paths: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>' },
  { slug: 'churn',         label: 'Customer Churn',      category: 'Customers & CRM',       paths: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="22" y1="11" x2="16" y2="11"/>' },
  { slug: 'retention',     label: 'Retention / Shield',  category: 'Customers & CRM',       paths: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>' },
  { slug: 'engagement',    label: 'Engagement Pulse',    category: 'Customers & CRM',       paths: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>' },
  { slug: 'satisfaction',  label: 'CSAT / Rating',       category: 'Customers & CRM',       paths: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
  { slug: 'nps-heart',     label: 'NPS / Loyalty',       category: 'Customers & CRM',       paths: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>' },
  { slug: 'headcount',     label: 'Headcount / Org',     category: 'Customers & CRM',       paths: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 7v4M5 16v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/>' },

  // Orders & Operations (8)
  { slug: 'orders',        label: 'Total Orders',        category: 'Orders & Operations',   paths: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  { slug: 'cart',          label: 'Cart / AOV',          category: 'Orders & Operations',   paths: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>' },
  { slug: 'units-box',     label: 'Units / Volume',      category: 'Orders & Operations',   paths: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>' },
  { slug: 'delivery',      label: 'On-Time Delivery',    category: 'Orders & Operations',   paths: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>' },
  { slug: 'inventory',     label: 'Inventory / Layers',  category: 'Orders & Operations',   paths: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>' },
  { slug: 'returns',       label: 'Returns / Refunds',   category: 'Orders & Operations',   paths: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>' },
  { slug: 'warehouse',     label: 'Facility / Branch',   category: 'Orders & Operations',   paths: '<path d="M3 21h18M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6M9 11h6"/>' },
  { slug: 'uptime-bolt',   label: 'Velocity / Uptime',   category: 'Orders & Operations',   paths: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },

  // Analytics & Marketing (10)
  { slug: 'conversion',    label: 'Conversion Funnel',   category: 'Analytics & BI',        paths: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>' },
  { slug: 'market-share',  label: 'Market Share / Mix',  category: 'Analytics & BI',        paths: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10Z"/>' },
  { slug: 'efficiency',    label: 'Efficiency Gauge',    category: 'Analytics & BI',        paths: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>' },
  { slug: 'sla-clock',     label: 'SLA / Cycle Time',    category: 'Analytics & BI',        paths: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' },
  { slug: 'region-globe',  label: 'Regional / Global',   category: 'Analytics & BI',        paths: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/>' },
  { slug: 'alert-risk',    label: 'Risk / Anomaly',      category: 'Analytics & BI',        paths: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' },
  { slug: 'bar-metric',    label: 'KPI Volume / Rank',   category: 'Analytics & BI',        paths: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>' },
  { slug: 'calendar',      label: 'Period / Forecast',   category: 'Analytics & BI',        paths: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
  { slug: 'database',      label: 'Data Warehouse',      category: 'Analytics & BI',        paths: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>' },
  { slug: 'refresh-sync',  label: 'Data Refresh / Sync', category: 'Analytics & BI',        paths: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>' }
];

const CHROME_PATHS = {
  sliders: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="11" cy="18" r="2" fill="currentColor"/>',
  home:    '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z"/>'
};

function getIconPaths(slug) {
  const found = KPI_ICONS.find(i => i.slug === slug);
  if (found) return found.paths;
  return CHROME_PATHS[slug] || KPI_ICONS[0].paths;
}

function renderIconAt(slug, cx, cy, size, color, opticalStroke = 1.65) {
  const sc = size / 24;
  const x = cx - size / 2;
  const y = cy - size / 2;
  const sw = Math.round((opticalStroke / sc) * 100) / 100;
  const paths = getIconPaths(slug).replace(/currentColor/g, color);
  return `<g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc.toFixed(4)})" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none">${paths}</g>`;
}

function buildStandaloneIconSVG(ic, styleMode, strokeWeight, pal, isDark, uidPrefix = '') {
  const uid = uidPrefix || `ic_${ic.slug}_`;
  const r = rad(10, state.radius, 14);
  const strokeCol = pal.brandText;
  const sw = strokeWeight || 1.8;

  if (styleMode === 'raw') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${strokeCol}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ic.paths}</svg>`;
  }
  if (styleMode === 'soft-sq') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none"><rect width="44" height="44" rx="${r}" fill="${pal.brand}" fill-opacity="${isDark ? 0.18 : 0.11}"/><g transform="translate(10,10)" stroke="${strokeCol}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none">${ic.paths}</g></svg>`;
  }
  if (styleMode === 'soft-cir') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="22" fill="${pal.brand}" fill-opacity="${isDark ? 0.18 : 0.11}"/><g transform="translate(10,10)" stroke="${strokeCol}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none">${ic.paths}</g></svg>`;
  }
  if (styleMode === 'solid-sq') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none"><defs><linearGradient id="${uid}g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${pal.brand}"/><stop offset="100%" stop-color="${pal.brandDeep}"/></linearGradient></defs><rect width="44" height="44" rx="${r}" fill="url(#${uid}g)"/><g transform="translate(10,10)" stroke="${pal.inkOnBrand}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none">${ic.paths}</g></svg>`;
  }
  if (styleMode === 'glass-sq') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none"><defs><linearGradient id="${uid}gb" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isDark ? 0.34 : 0.95}"/><stop offset="100%" stop-color="${pal.brand}" stop-opacity="0.45"/></linearGradient><radialGradient id="${uid}go" cx="80%" cy="80%" r="75%"><stop offset="0%" stop-color="${pal.brand}" stop-opacity="${isDark ? 0.36 : 0.24}"/><stop offset="100%" stop-color="${pal.brand2}" stop-opacity="0.06"/></radialGradient></defs><rect x="0.75" y="0.75" width="42.5" height="42.5" rx="${r}" fill="url(#${uid}go)" stroke="url(#${uid}gb)" stroke-width="1.4"/><g transform="translate(10,10)" stroke="${strokeCol}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none">${ic.paths}</g></svg>`;
  }
  // outline-sq
  return `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none"><rect x="1" y="1" width="42" height="42" rx="${r}" fill="${isDark ? '#121824' : '#FFFFFF'}" stroke="${pal.brand}" stroke-opacity="${isDark ? 0.45 : 0.35}" stroke-width="1.4"/><g transform="translate(10,10)" stroke="${strokeCol}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none">${ic.paths}</g></svg>`;
}

function toIconDaxMeasure(ic, pal, isDark) {
  const raw = buildStandaloneIconSVG(ic, state.iconBadgeStyle, state.iconStroke, pal, isDark, `dax_${ic.slug}_`)
    .replace(/"/g, "'")
    .replace(/#/g, '%23');
  return `SVG Icon - ${ic.label} =\n// Purpose: Renders branded ${state.iconBadgeStyle} SVG icon (${pal.brand}) in New Card, Table, or Matrix.\n// Setup: Set Measure Data Category -> Image URL.\n"data:image/svg+xml;utf8,${raw}"`;
}

