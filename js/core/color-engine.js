/* ============================================================================
   1. PERCEPTUAL COLOR HARMONY & WCAG 2.1 CONTRAST ENGINE
   ============================================================================ */
function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function hexToRgb(hex) {
  const c = String(hex || '#0284C7').replace('#', '').trim();
  const full = c.length === 3 ? c.split('').map(x => x + x).join('') : c.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHex({ r, g, b }) {
  return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function rgbToHsl({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6; break;
      case gn: h = ((bn - rn) / d + 2) / 6; break;
      case bn: h = ((rn - gn) / d + 4) / 6; break;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }) {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return {
    r: Math.round(hue2rgb(hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(hn) * 255),
    b: Math.round(hue2rgb(hn - 1 / 3) * 255)
  };
}

function hslHex(h, s, l) { return rgbToHex(hslToRgb({ h, s, l })); }

function relLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = [r, g, b].map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relLuminance(hexA), l2 = relLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function ensureContrast(hex, bgHex, minRatio, direction) {
  if (contrastRatio(hex, bgHex) >= minRatio) return hex;
  const hsl = rgbToHsl(hexToRgb(hex));
  for (let step = 1; step <= 44; step++) {
    const nextL = direction === 'lighter'
      ? clamp(hsl.l + step * 1.8, 0, 96)
      : clamp(hsl.l - step * 1.8, 8, 100);
    const nextS = direction === 'lighter'
      ? clamp(hsl.s + (hsl.s < 50 ? step * 0.4 : -step * 0.25), 14, 92)
      : clamp(hsl.s + step * 0.2, 14, 92);
    const cand = hslHex(hsl.h, nextS, nextL);
    if (contrastRatio(cand, bgHex) >= minRatio) return cand;
  }
  return direction === 'lighter' ? '#F1F5F9' : '#0F172A';
}

function buildPalette(brandHex, mode, harmony = 'analogous', wash = 'balanced', brand2Override = '') {
  const brand = brandHex.toUpperCase();
  const hsl = rgbToHsl(hexToRgb(brand));
  const isDark = mode === 'dark';

  let brand2;
  if (brand2Override && /^#[0-9A-Fa-f]{6}$/.test(brand2Override)) {
    brand2 = brand2Override.toUpperCase();
  } else if (harmony === 'monochrome') {
    brand2 = hslHex(hsl.h, clamp(hsl.s * 0.88, 15, 88), clamp(hsl.l + (isDark ? 15 : -13), 18, 78));
  } else if (harmony === 'split') {
    brand2 = hslHex(hsl.h + 152, clamp(hsl.s * 0.72, 24, 72), clamp(isDark ? Math.max(hsl.l, 56) : Math.min(hsl.l, 44), 26, 68));
  } else {
    brand2 = hslHex(hsl.h + 26, clamp(hsl.s * 0.92, 22, 86), clamp(hsl.l + (isDark ? 6 : -4), 24, 70));
  }

  const brandDeep = hslHex(hsl.h + (hsl.h > 180 && hsl.h < 300 ? -10 : 10), clamp(hsl.s + 6, 18, 95), clamp(hsl.l - 15, 12, 52));
  const brandLight = hslHex(hsl.h - 8, clamp(hsl.s * 0.92, 20, 92), clamp(hsl.l + 18, 52, 84));
  const brandSoft = hslHex(hsl.h, clamp(hsl.s * 0.62, 16, 72), isDark ? 24 : 94);
  const brandGlow = hslHex(hsl.h, clamp(Math.max(hsl.s, 62), 45, 92), isDark ? 56 : 50);

  // Evaluate Hero ink against gradient midpoint so vibrant mid-tones (#0284C7) use crisp white while bright yellows (#FACC15) flip to obsidian ink
  const rgbA = hexToRgb(brand), rgbB = hexToRgb(brandDeep);
  const heroMid = rgbToHex({
    r: rgbA.r + (rgbB.r - rgbA.r) * 0.45,
    g: rgbA.g + (rgbB.g - rgbA.g) * 0.45,
    b: rgbA.b + (rgbB.b - rgbA.b) * 0.45
  });
  const cWhiteMid = contrastRatio('#FFFFFF', heroMid);
  const cDarkMid  = contrastRatio('#090C12', heroMid);
  const preferWhite = cWhiteMid >= 4.5 && relLuminance(brand) < 0.34;
  const inkOnBrand = (preferWhite || cWhiteMid >= cDarkMid) ? '#FFFFFF' : '#090C12';
  const heroContrast = inkOnBrand === '#FFFFFF' ? cWhiteMid : cDarkMid;

  const surfaceRef = isDark ? '#141923' : '#FFFFFF';
  const brandText = isDark
    ? ensureContrast(brand, surfaceRef, 5.2, 'lighter')
    : ensureContrast(brand, surfaceRef, 4.7, 'darker');
  const brandTextContrast = contrastRatio(brandText, surfaceRef);

  const brand2Text = isDark
    ? ensureContrast(brand2, surfaceRef, 4.8, 'lighter')
    : ensureContrast(brand2, surfaceRef, 4.5, 'darker');

  const washMul = wash === 'quiet' ? 0.52 : wash === 'rich' ? 1.48 : 1.0;

  const dataColors = [
    brand,
    brand2,
    brandLight,
    brandDeep,
    isDark ? '#94A3B8' : '#475569',
    isDark ? '#CBD5E1' : '#94A3B8',
    hslHex(hsl.h - 32, clamp(hsl.s * 0.72, 28, 76), isDark ? 64 : 42),
    hslHex(hsl.h + 180, clamp(hsl.s * 0.55, 22, 62), isDark ? 66 : 44)
  ];

  return {
    brand, brand2, brandDeep, brandLight, brandSoft, brandGlow,
    inkOnBrand, brandText, brand2Text,
    heroContrast, brandTextContrast,
    washMul, isDark, hsl, dataColors
  };
}

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rScale(profile) {
  return profile === 'sharp' ? 0.45 : profile === 'soft' ? 1.32 : 1.0;
}
function rad(base, profile, maxVal = 24) {
  return Math.round(clamp(base * rScale(profile), 2, maxVal) * 10) / 10;
}
function op(val, mul) {
  return clamp(Math.round(val * mul * 1000) / 1000, 0, 0.95);
}

