/* ============================================================================
   8B. DAX & DATA MODELING AI WORKBENCH ENGINE
   ============================================================================ */
const INFO_VIEW_QUERIES = [
  {
    id: 'q_cols',
    badge: 'TAB 1',
    title: 'Tables & Columns',
    desc: 'Tables, columns, types & keys (skips Auto-Date noise).',
    dax: `// Tab 1: Tables & Columns (excluding auto-date noise)
EVALUATE
SELECTCOLUMNS (
    FILTER (
        INFO.VIEW.COLUMNS (),
        NOT CONTAINSSTRING ( [Table], "LocalDateTable" )
            && NOT CONTAINSSTRING ( [Table], "DateTableTemplate" )
            && [Type] <> "RowNumber"
    ),
    "Table Name", [Table],
    "Column Name", [Name],
    "Data Type", [DataType],
    "Is Unique", [IsUnique],
    "Is Key", [IsKey],
    "Is Hidden", [IsHidden]
)
ORDER BY
    [Table Name] ASC,
    [Column Name] ASC`
  },
  {
    id: 'q_rels',
    badge: 'TAB 2',
    title: 'Relationships',
    desc: 'Cardinality, active flags & filter direction.',
    dax: `// Tab 2: Relationships (critical for accurate DAX)
EVALUATE
SELECTCOLUMNS (
    FILTER (
        INFO.VIEW.RELATIONSHIPS (),
        NOT CONTAINSSTRING ( [ToTable], "LocalDateTable" )
    ),
    "Relationship", [Relationship],
    "From Table", [FromTable],
    "From Column", [FromColumn],
    "From Cardinality", [FromCardinality],
    "To Table", [ToTable],
    "To Column", [ToColumn],
    "To Cardinality", [ToCardinality],
    "Cross Filter", [CrossFilteringBehavior],
    "Is Active", [IsActive]
)
ORDER BY
    [From Table] ASC`
  },
  {
    id: 'q_meas',
    badge: 'TAB 3',
    title: 'Existing Measures (Optional)',
    desc: 'Current DAX formulas so AI reuses them.',
    dax: `// Tab 3: Existing Measures (optional — helps AI avoid duplicates)
EVALUATE
SELECTCOLUMNS (
    INFO.VIEW.MEASURES (),
    "Home Table", [Table],
    "Measure Name", [Name],
    "DAX Formula", [Expression],
    "Format String", [FormatString]
)
ORDER BY
    [Home Table] ASC,
    [Measure Name] ASC`
  },
  {
    id: 'q_tables',
    badge: 'BONUS',
    title: 'Table Metadata & Date Check',
    desc: 'Hidden flags, storage mode & Date Category.',
    dax: `// Bonus Tab 4: Table Inventory & Date Table Check
EVALUATE
SELECTCOLUMNS (
    FILTER (
        INFO.VIEW.TABLES (),
        NOT CONTAINSSTRING ( [Name], "LocalDateTable" )
            && NOT CONTAINSSTRING ( [Name], "DateTableTemplate" )
    ),
    "Table Name", [Name],
    "Data Category", [DataCategory],
    "Is Hidden", [IsHidden],
    "Storage Mode", [StorageMode],
    "Description", [Description]
)
ORDER BY
    [Table Name] ASC`
  }
];

const SAMPLE_MODEL_PASTE = {
  cols: [
    'Table Name\tColumn Name\tData Type\tIs Unique\tIs Key\tIs Hidden',
    'fact_Sales\tSalesKey\tInteger\tTRUE\tTRUE\tTRUE',
    'fact_Sales\tOrderID\tString\tFALSE\tFALSE\tFALSE',
    'fact_Sales\tOrderDate\tDateTime\tFALSE\tFALSE\tTRUE',
    'fact_Sales\tShipDate\tDateTime\tFALSE\tFALSE\tTRUE',
    'fact_Sales\tCustomerKey\tInteger\tFALSE\tFALSE\tFALSE',
    'fact_Sales\tProductKey\tInteger\tFALSE\tFALSE\tTRUE',
    'fact_Sales\tRegionKey\tInteger\tFALSE\tFALSE\tTRUE',
    'fact_Sales\tSalesAmount\tDecimal\tFALSE\tFALSE\tFALSE',
    'fact_Sales\tCostAmount\tDecimal\tFALSE\tFALSE\tFALSE',
    'fact_Sales\tQuantity\tInteger\tFALSE\tFALSE\tFALSE',
    'dim_Date\tDate\tDateTime\tTRUE\tTRUE\tFALSE',
    'dim_Date\tYear\tInteger\tFALSE\tFALSE\tFALSE',
    'dim_Date\tQuarterLabel\tString\tFALSE\tFALSE\tFALSE',
    'dim_Date\tMonthName\tString\tFALSE\tFALSE\tFALSE',
    'dim_Date\tMonthNumber\tInteger\tFALSE\tFALSE\tTRUE',
    'dim_Date\tYearMonth\tInteger\tFALSE\tFALSE\tTRUE',
    'dim_Customer\tCustomerKey\tInteger\tTRUE\tTRUE\tTRUE',
    'dim_Customer\tCustomerID\tString\tTRUE\tFALSE\tFALSE',
    'dim_Customer\tCustomerName\tString\tFALSE\tFALSE\tFALSE',
    'dim_Customer\tSegment\tString\tFALSE\tFALSE\tFALSE',
    'dim_Customer\tIs_Active\tBoolean\tFALSE\tFALSE\tFALSE',
    'dim_Product\tProductKey\tInteger\tTRUE\tTRUE\tTRUE',
    'dim_Product\tProductName\tString\tFALSE\tFALSE\tFALSE',
    'dim_Product\tCategory\tString\tFALSE\tFALSE\tFALSE',
    'dim_Product\tSubCategory\tString\tFALSE\tFALSE\tFALSE',
    'dim_Product\tUnitPrice\tDecimal\tFALSE\tFALSE\tFALSE',
    'dim_Region\tRegionKey\tInteger\tTRUE\tTRUE\tTRUE',
    'dim_Region\tRegionName\tString\tFALSE\tFALSE\tFALSE',
    'dim_Region\tCountry\tString\tFALSE\tFALSE\tFALSE',
    'dim_Region\tContinent\tString\tFALSE\tFALSE\tFALSE'
  ].join('\n'),
  rels: [
    'Relationship\tFrom Table\tFrom Column\tFrom Cardinality\tTo Table\tTo Column\tTo Cardinality\tCross Filter\tIs Active',
    'fact_Sales[OrderDate] -> dim_Date[Date]\tfact_Sales\tOrderDate\tMany\tdim_Date\tDate\tOne\tOneDirection\tTRUE',
    'fact_Sales[ShipDate] -> dim_Date[Date]\tfact_Sales\tShipDate\tMany\tdim_Date\tDate\tOne\tOneDirection\tFALSE',
    'fact_Sales[CustomerKey] -> dim_Customer[CustomerKey]\tfact_Sales\tCustomerKey\tMany\tdim_Customer\tCustomerKey\tOne\tOneDirection\tTRUE',
    'fact_Sales[ProductKey] -> dim_Product[ProductKey]\tfact_Sales\tProductKey\tMany\tdim_Product\tProductKey\tOne\tOneDirection\tTRUE',
    'fact_Sales[RegionKey] -> dim_Region[RegionKey]\tfact_Sales\tRegionKey\tMany\tdim_Region\tRegionKey\tOne\tOneDirection\tTRUE'
  ].join('\n'),
  meas: [
    'Home Table\tMeasure Name\tDAX Formula\tFormat String',
    '_Measures\tTotal Sales\tSUM ( fact_Sales[SalesAmount] )\t$#,0',
    '_Measures\tTotal Cost\tSUM ( fact_Sales[CostAmount] )\t$#,0',
    '_Measures\tGross Margin\t[Total Sales] - [Total Cost]\t$#,0',
    'fact_Sales\tGross Margin %\t[Gross Margin] / [Total Sales]\t0.0%',
    '_Measures\tTotal Orders\tDISTINCTCOUNT ( fact_Sales[OrderID] )\t#,0'
  ].join('\n')
};

const SAMPLE_AI_TASK = 'Create executive KPI measures for Total Revenue, Gross Margin %, Prior Year Revenue, YoY Growth %, Rolling 12M Revenue, and Top 10 Customers by Revenue.';

// Dual-mode parser:
// 1. Standard RFC-4180 quoted CSV / TSV (Excel, DAX Studio, standard CSV exports)
// 2. Power BI Desktop DAX Query View unquoted multiline TSV (raw newlines/tabs inside DAX Formula)
function parseTabularPaste(rawText, knownTables = []) {
  const txt = String(rawText || '').replace(/^[\r\n]+|[\r\n]+$/g, '');
  if (!txt) return [];
  const rawLines = txt.split(/\r?\n/);
  const firstLine = rawLines[0] || '';
  const delim = firstLine.includes('\t') ? '\t' : ',';
  const normKey = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  const parseRfc4180 = (input, d) => {
    const rows = [];
    let row = [], cell = '', inQuotes = false, hadUnclosedQuote = false;
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (inQuotes) {
        if (ch === '"' && input[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') {
          const next = input[i + 1];
          if (next === undefined || next === d || next === '\r' || next === '\n') {
            inQuotes = false;
          } else {
            cell += '"';
          }
        } else { cell += ch; }
      } else {
        if (ch === '"' && cell === '') { inQuotes = true; }
        else if (ch === d) { row.push(cell.trim()); cell = ''; }
        else if (ch === '\r') { /* ignore */ }
        else if (ch === '\n') {
          row.push(cell.trim());
          if (row.some(x => x !== '')) rows.push(row);
          row = []; cell = '';
        } else { cell += ch; }
      }
    }
    if (inQuotes) hadUnclosedQuote = true;
    row.push(cell.trim());
    if (row.some(x => x !== '')) rows.push(row);
    return { rows, hadUnclosedQuote };
  };

  const rfc = parseRfc4180(txt, delim);
  const headerRaw = delim === '\t' ? firstLine.split('\t').map(s => s.trim()) : (rfc.rows[0] || []);
  const H = headerRaw.length;
  if (H === 0) return [];
  const headers = headerRaw.map(normKey);

  const rfcClean = !rfc.hadUnclosedQuote && rfc.rows.length >= 2 && rfc.rows.slice(1).every(r => r.length === H);
  if (delim === ',' || rfcClean) {
    if (rfc.rows.length < 2) return [];
    const rfcHeaders = rfc.rows[0].map(normKey);
    return rfc.rows.slice(1).map(r => {
      const obj = {};
      rfcHeaders.forEach((h, idx) => { obj[h] = r[idx] !== undefined ? r[idx] : ''; });
      return obj;
    });
  }

  // Power BI Desktop DAX Query View unquoted multiline TSV stitcher
  let mlIdx = headers.findIndex(h => /^(daxformula|expression|formula|description)$/.test(h));
  if (mlIdx === -1) mlIdx = Math.max(0, H - 2);
  const tailCols = Math.max(0, H - 1 - mlIdx);
  const dataLines = rawLines.slice(1);

  const knownCol0 = new Set((knownTables || []).filter(Boolean));
  const daxStarterRe = /^(VAR|RETURN|IF|SWITCH|CALCULATE|CALCULATETABLE|DIVIDE|SUM|SUMX|AVERAGE|AVERAGEX|COUNT|COUNTA|COUNTROWS|DISTINCTCOUNT|MIN|MAX|FILTER|ALL|ALLEXCEPT|ALLSELECTED|REMOVEFILTERS|VALUES|SELECTEDVALUE|HASONEVALUE|FORMAT|BLANK|ISBLANK|COALESCE|TRUE|FALSE|AND|OR|NOT|SELECTCOLUMNS|ADDCOLUMNS|SUMMARIZE|TREATAS|USERELATIONSHIP|DATESYTD|DATESMTD|SAMEPERIODLASTYEAR|DATESINPERIOD|RANKX|TOPN|\/\/|\/\*|--|<|"|'|\)|\]|\}|&|\+|-|\*|\/|,)/i;
  const isCleanIdentCol0 = (s) => {
    const t = s.trim();
    if (!t || t.length > 80) return false;
    if (/^\s/.test(s)) return false;
    if (daxStarterRe.test(t)) return false;
    if (/[()=;{}<>,"'`]/.test(t)) return false;
    return true;
  };

  for (const ln of dataLines) {
    const p = ln.split('\t');
    if (p.length === H && isCleanIdentCol0(p[0]) && p[1] && p[1].trim() !== '') {
      knownCol0.add(p[0].trim());
    }
  }

  const looksLikeRecordStart = (ln) => {
    const p = ln.split('\t');
    if (p.length < mlIdx + 1) return false;
    if (!p[0] || /^\s/.test(p[0])) return false;
    const c0 = p[0].trim();
    if (!c0) return false;
    if (mlIdx >= 2 && (!p[1] || !p[1].trim())) return false;
    if (knownCol0.has(c0)) return true;
    return isCleanIdentCol0(p[0]);
  };

  const blocks = [];
  for (const ln of dataLines) {
    if (looksLikeRecordStart(ln)) {
      blocks.push([ln]);
    } else if (blocks.length > 0) {
      blocks[blocks.length - 1].push(ln);
    }
  }

  const unwrapQuotedField = (s, preserveSingleLineLiteral = false) => {
    const t = s.trim();
    if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) {
      if (preserveSingleLineLiteral && !t.includes('\n') && !t.includes('""')) return t;
      const inner = t.slice(1, -1);
      if (inner.replace(/""/g, '').indexOf('"') === -1) {
        return inner.replace(/""/g, '"').trim();
      }
    }
    return t;
  };

  const stitchedRows = [];
  for (const blk of blocks) {
    const full = blk.join('\n');
    const leadCells = [];
    let pos = 0;
    for (let k = 0; k < mlIdx; k++) {
      const tabPos = full.indexOf('\t', pos);
      if (tabPos === -1) break;
      leadCells.push(unwrapQuotedField(full.slice(pos, tabPos), false));
      pos = tabPos + 1;
    }
    let rest = full.slice(pos);

    const tailCells = new Array(tailCols).fill('');
    if (tailCols > 0) {
      const lastNl = rest.lastIndexOf('\n');
      const prefix = lastNl === -1 ? '' : rest.slice(0, lastNl + 1);
      let lastLine = lastNl === -1 ? rest : rest.slice(lastNl + 1);
      let foundAll = true;
      const peeled = [];
      for (let k = 0; k < tailCols; k++) {
        const rTab = lastLine.lastIndexOf('\t');
        if (rTab === -1) { foundAll = false; break; }
        peeled.unshift(unwrapQuotedField(lastLine.slice(rTab + 1), false));
        lastLine = lastLine.slice(0, rTab);
      }
      if (foundAll) {
        for (let k = 0; k < tailCols; k++) tailCells[k] = peeled[k];
        rest = prefix + lastLine;
      }
    }

    const rowArr = [...leadCells, unwrapQuotedField(rest, true), ...tailCells];
    if (rowArr.some(x => x !== '')) stitchedRows.push(rowArr);
  }

  return stitchedRows.map(r => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = r[idx] !== undefined ? r[idx] : ''; });
    return obj;
  });
}

function toBool(v) {
  const s = String(v || '').trim().toLowerCase();
  return s === 'true' || s === '1' || s === 'yes';
}

function parseSemanticModel() {
  const colRows = parseTabularPaste(state.daxPasteCols);
  const relRows = parseTabularPaste(state.daxPasteRels);

  const tablesMap = new Map();
  const ensureTable = (name) => {
    const clean = String(name || '').trim();
    if (!clean) return null;
    if (!tablesMap.has(clean)) tablesMap.set(clean, { name: clean, columns: [], measures: [], role: 'dim' });
    return tablesMap.get(clean);
  };

  const columns = [];
  for (const r of colRows) {
    const tbl = r.tablename || r.table || '';
    const col = r.columnname || r.name || r.column || '';
    if (!tbl || !col) continue;
    const item = {
      table: tbl,
      name: col,
      dataType: r.datatype || r.type || 'Variant',
      isUnique: toBool(r.isunique),
      isKey: toBool(r.iskey),
      isHidden: toBool(r.ishidden)
    };
    columns.push(item);
    ensureTable(tbl).columns.push(item);
  }

  const relationships = [];
  for (const r of relRows) {
    const fromTable = r.fromtable || '';
    const toTable = r.totable || '';
    if (!fromTable || !toTable) continue;
    const rel = {
      name: r.relationship || `${fromTable}[${r.fromcolumn || ''}] -> ${toTable}[${r.tocolumn || ''}]`,
      fromTable,
      fromColumn: r.fromcolumn || '',
      fromCard: r.fromcardinality || 'Many',
      toTable,
      toColumn: r.tocolumn || '',
      toCard: r.tocardinality || 'One',
      crossFilter: r.crossfilteringbehavior || r.crossfilter || 'OneDirection',
      isActive: r.isactive === '' ? true : toBool(r.isactive)
    };
    relationships.push(rel);
    ensureTable(fromTable);
    ensureTable(toTable);
  }

  const measRows = parseTabularPaste(state.daxPasteMeas, Array.from(tablesMap.keys()));

  const measures = [];
  for (const r of measRows) {
    const tbl = r.hometable || r.table || '_Measures';
    const name = r.measurename || r.name || '';
    if (!name) continue;
    const m = {
      table: tbl,
      name,
      formula: r.daxformula || r.expression || r.formula || '',
      format: r.formatstring || r.format || ''
    };
    measures.push(m);
    const tObj = ensureTable(tbl);
    if (tObj) tObj.measures.push(m);
  }

  // Classify Fact vs Dimension vs Measures tables
  const manyCount = new Map();
  const oneCount = new Map();
  for (const rel of relationships) {
    if (rel.fromCard.toLowerCase().includes('many')) manyCount.set(rel.fromTable, (manyCount.get(rel.fromTable) || 0) + 1);
    if (rel.toCard.toLowerCase().includes('one')) oneCount.set(rel.toTable, (oneCount.get(rel.toTable) || 0) + 1);
  }

  const tables = Array.from(tablesMap.values());
  for (const t of tables) {
    const low = t.name.toLowerCase();
    const override = state.daxErdRoles && state.daxErdRoles[t.name];
    if (override) {
      t.role = override;
    } else if ((t.columns.length === 0 && t.measures.length > 0) || /^_?meas/i.test(low) || low === 'measures') {
      t.role = 'measures';
    } else if (/^(bridge_|brg_)/i.test(low)) {
      t.role = 'bridge';
    } else if (/^(fact_|fct_|f_)/i.test(low)) {
      t.role = 'fact';
    } else if (/(^|_)(date|calendar)/i.test(low)) {
      t.role = 'date';
    } else if (/^(dim_|d_|ref_|lkp_)/i.test(low)) {
      t.role = 'dim';
    } else if ((manyCount.get(t.name) || 0) >= 2 && (oneCount.get(t.name) || 0) === 0) {
      t.role = 'fact';
    } else {
      t.role = 'dim';
    }
  }

  return { tables, columns, relationships, measures };
}

function stripDaxStringsAndComments(raw) {
  let s = String(raw || '');
  s = s.replace(/\/\*[\s\S]*?\*\//g, ' ');
  s = s.replace(/\/\/[^\n]*/g, ' ');
  s = s.replace(/"(?:""|[^"])*"/g, '""');
  return s;
}

function auditSemanticModel(model) {
  const findings = [];
  let score = 100;

  if (model.tables.length === 0) {
    return {
      score: 0,
      findings: [{ sev: 'info', title: 'No Schema Pasted Yet', desc: 'Run the INFO.VIEW.* queries in Power BI Desktop and paste the results in Sub-View 1, or click "Load Sample Star Schema".' }]
    };
  }

  // 1. Bidirectional relationships
  const biRels = model.relationships.filter(r => /both|bi/i.test(r.crossFilter));
  if (biRels.length) {
    score -= Math.min(20, biRels.length * 10);
    findings.push({
      sev: 'crit',
      actionType: 'ai_model',
      title: `${biRels.length} Bidirectional Relationship(s) Detected`,
      desc: `Found: ${biRels.map(r => `${r.fromTable} ↔ ${r.toTable}`).join(', ')}. Prefer Single-direction (Dim → Fact) to prevent ambiguous filter paths and VertiPaq slowdowns.`
    });
  } else if (model.relationships.length) {
    findings.push({ sev: 'pass', title: 'Single-Direction Filter Flow', desc: `All ${model.relationships.length} relationships use clean single-direction propagation.` });
  }

  // 2. Many-to-Many relationships
  const m2m = model.relationships.filter(r => /many/i.test(r.fromCard) && /many/i.test(r.toCard));
  if (m2m.length) {
    score -= Math.min(20, m2m.length * 12);
    findings.push({
      sev: 'crit',
      actionType: 'ai_model',
      title: `${m2m.length} Direct Many-to-Many (*:*) Relationship(s)`,
      desc: `Found: ${m2m.map(r => `${r.fromTable} <-> ${r.toTable}`).join(', ')}. Replace with a dedicated bridge table and TREATAS() where possible.`
    });
  }

  // 3. Dedicated Date table
  const dateTables = model.tables.filter(t => t.role === 'date');
  const hasDateCols = model.columns.some(c => /date/i.test(c.dataType));
  if (dateTables.length === 0) {
    score -= hasDateCols ? 15 : 8;
    findings.push({
      sev: hasDateCols ? 'warn' : 'info',
      actionType: 'dim_date',
      title: 'No Dedicated Date Table Detected',
      desc: hasDateCols
        ? 'Date columns exist in your model without a dedicated dim_Date table. Time intelligence (DATESYTD, SAMEPERIODLASTYEAR) requires a contiguous Date table marked as Date Table.'
        : 'No Date dimension detected (normal for point-in-time snapshot datasets). If you add historical trend analysis later, grab the dim_Date table template in Sub-View 4.'
    });
  } else {
    findings.push({ sev: 'pass', title: `Date Dimension Present (${dateTables.map(t => t.name).join(', ')})`, desc: 'Confirm right-click → Mark as Date Table and sort MonthName by MonthNumber.' });
  }

  // 4. Un-hidden FK columns on fact tables
  const fkCols = [];
  for (const rel of model.relationships) {
    const match = model.columns.find(c => c.table === rel.fromTable && c.name === rel.fromColumn);
    if (match && !match.isHidden) fkCols.push(`${match.table}[${match.name}]`);
  }
  if (fkCols.length) {
    score -= Math.min(12, fkCols.length * 4);
    findings.push({
      sev: 'warn',
      actionType: 'ai_model',
      title: `${fkCols.length} Visible Foreign Key Column(s) on Fact Side`,
      desc: `Hide from Report View after setting relationships so users filter via dimensions: ${fkCols.slice(0, 5).join(', ')}${fkCols.length > 5 ? '…' : ''}.`
    });
  } else if (model.relationships.length) {
    findings.push({ sev: 'pass', title: 'Foreign Keys Properly Hidden', desc: 'All relationship foreign key columns on the Many side are hidden from Report View.' });
  }

  // 5. Inactive relationships (Role-playing dimensions)
  const inactive = model.relationships.filter(r => !r.isActive);
  if (inactive.length) {
    findings.push({
      sev: 'info',
      title: `${inactive.length} Inactive Role-Playing Relationship(s)`,
      desc: `Detected: ${inactive.map(r => `${r.fromTable}[${r.fromColumn}] -> ${r.toTable}[${r.toColumn}]`).join(', ')}. Activate explicitly in DAX using CALCULATE(..., USERELATIONSHIP(...)).`
    });
  }

  // 6. Measures stored inside data tables
  const misplaced = model.measures.filter(m => {
    const t = model.tables.find(x => x.name === m.table);
    return t && t.columns.length > 0 && !/^_?meas/i.test(t.name);
  });
  if (misplaced.length) {
    score -= Math.min(10, misplaced.length * 3);
    findings.push({
      sev: 'warn',
      actionType: 'ai_model',
      title: `${misplaced.length} Measure(s) Inside Data Tables`,
      desc: `Move ${misplaced.map(m => `[${m.name}] (in ${m.table})`).slice(0, 4).join(', ')} into a dedicated _Measures display-folder table.`
    });
  } else if (model.measures.length) {
    findings.push({ sev: 'pass', title: 'Dedicated Measures Table Used', desc: `All ${model.measures.length} existing measures live cleanly in a measures table.` });
  }

  // 7. DAX Formula Hygiene Audit (strip strings & comments first to avoid false positives on HTML/URL measures)
  const emptyM = model.measures.filter(m => !String(m.formula || '').trim());
  if (emptyM.length) {
    score -= Math.min(10, emptyM.length * 3);
    findings.push({
      sev: 'warn',
      actionType: 'ai_dax',
      title: `${emptyM.length} Measure(s) Have Empty Formulas`,
      desc: `Check or complete empty DAX expressions in: ${emptyM.map(m => `[${m.name}]`).slice(0, 5).join(', ')}.`
    });
  }

  const unsafeDiv = model.measures.filter(m => {
    const clean = stripDaxStringsAndComments(m.formula);
    return /[^\s/]\s*\/\s*[^\s/]/.test(clean) && !/\bDIVIDE\s*\(/i.test(clean);
  });
  if (unsafeDiv.length) {
    score -= Math.min(12, unsafeDiv.length * 5);
    findings.push({
      sev: 'warn',
      actionType: 'ai_dax',
      title: `Raw "/" Division in ${unsafeDiv.length} Measure(s)`,
      desc: `Replace "/" with DIVIDE(num, den, BLANK()) to guard against Infinity/NaN in: ${unsafeDiv.map(m => `[${m.name}]`).join(', ')}.`
    });
  }

  const volatileM = model.measures.filter(m => /\b(TODAY|NOW)\s*\(/i.test(stripDaxStringsAndComments(m.formula)));
  if (volatileM.length) {
    score -= 6;
    findings.push({
      sev: 'warn',
      actionType: 'ai_dax',
      title: `Volatile TODAY()/NOW() in ${volatileM.length} Measure(s)`,
      desc: `Prefer LASTDATE() or a disconnected reference parameter in: ${volatileM.map(m => `[${m.name}]`).join(', ')}.`
    });
  }

  const legacyAllM = model.measures.filter(m => /\bALL\s*\(/i.test(stripDaxStringsAndComments(m.formula)));
  if (legacyAllM.length) {
    findings.push({
      sev: 'info',
      actionType: 'ai_dax',
      title: `ALL() Used in ${legacyAllM.length} Measure(s)`,
      desc: `Consider modern REMOVEFILTERS() inside CALCULATE() for clearer intent in: ${legacyAllM.map(m => `[${m.name}]`).slice(0, 5).join(', ')}.`
    });
  }

  // 8. LocalDateTable leakage check
  const localDates = model.tables.filter(t => /LocalDateTable|DateTableTemplate/i.test(t.name));
  if (localDates.length) {
    score -= 10;
    findings.push({
      sev: 'warn',
      actionType: 'ai_model',
      title: 'Auto-Date LocalDateTable Detected',
      desc: 'Disable Auto Date/Time in Power BI Options → Current File → Data Load to reduce model memory bloat.'
    });
  }

  return { score: clamp(score, 0, 100), findings };
}

