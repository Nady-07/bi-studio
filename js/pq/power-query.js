/* ============================================================================
   8E. POWER BI STAGE 1 — POWER QUERY (M) ENVIRONMENT ENGINE
   Aligned with enterprise powerbi-developer M & Query Folding standards
   ============================================================================ */
const PQ_STORAGE_KEY = 'pbi_studio_pq_v1';

const DEFAULT_PQ_PARAMS = () => ({
  server: '',
  database: '',
  schema: '',
  sourceView: '',
  targetQuery: '',
  keyCol: '',
  dateCol: '',
  textCol: '',
  amountCol: '',
  startYear: '',
  endYear: ''
});

const PQ_SILVER_STAGES = [
  {
    id: 'slv_1',
    num: '01',
    title: 'Data Ingestion',
    hint: 'Right-click your `01_Bronze` query -> **Reference** (never Duplicate!), move it into `02_Silver`, promote headers if flat file, and delete any auto-inserted early `#"Changed Type"` step.'
  },
  {
    id: 'slv_2',
    num: '02',
    title: 'Data Standardization',
    hint: 'Rename columns to clean PascalCase, unify date/currency formats, and normalize inconsistent category labels (e.g. `"US"` / `"USA"` -> `"United States"`) and text casing.'
  },
  {
    id: 'slv_3',
    num: '03',
    title: 'Data Cleansing',
    hint: 'Trim spaces (`Text.Trim`), strip hidden characters (`Text.Clean`), replace blanks/nulls intentionally (`"Unknown"` or `0`), and protect refresh with `Table.ReplaceErrorValues`.'
  },
  {
    id: 'slv_4',
    num: '04',
    title: 'Deduplication',
    hint: 'Remove exact duplicate rows (`Table.Distinct`) or dedupe on the natural Business Key — always compare row count before & after so you never drop valid line items.'
  },
  {
    id: 'slv_5',
    num: '05',
    title: 'Data Validation',
    hint: 'Enable **View -> Column Quality & Column Profile**; verify 0% Errors, zero unexpected blank keys, no negative prices/quantities, and dates inside a realistic range.'
  },
  {
    id: 'slv_6',
    num: '06',
    title: 'Data Enrichment',
    hint: 'Add row-level derived columns (`FullName`, `YearMonth`, age/tenure bands, `GrossMargin`, `Is_Active` flags) before referencing Silver into `03_Gold / Facts` & `Dims`.'
  }
];

const PQ_REVIEW_CHECKLIST = [
  { id: 'pqc_1',  text: 'Source parameter created first (`pSourcePath` or `param_ServerName` & `param_DatabaseName`) inside `00_Support` — zero hardcoded paths.' },
  { id: 'pqc_2',  text: 'All 4 folders exist in Queries pane: `00_Support`, `01_Bronze`, `02_Silver`, and `03_Gold` (with `Facts` and `Dims` subfolders).' },
  { id: 'pqc_3',  text: 'Raw data loads via the Step 1 parameter into `01_Bronze` untouched with **Enable Load = OFF**.' },
  { id: 'pqc_4',  text: '`02_Silver` queries **Reference** `01_Bronze` (never Duplicate), complete all 6 cleaning stages, and have **Enable Load = OFF**.' },
  { id: 'pqc_5',  text: '`03_Gold / Dims` & `03_Gold / Facts` **Reference** `02_Silver` and are the ONLY queries with **Enable Load = ON**.' },
  { id: 'pqc_6',  text: 'Every Applied Step has a descriptive name (zero default names like `#"Changed Type1"` or `#"Filtered Rows1"`).' },
  { id: 'pqc_7',  text: 'Explicit data types (`ChangeDataTypes`) are applied once as the **final step** on `03_Gold` queries.' },
  { id: 'pqc_8',  text: 'Null & error handling (`Table.SelectRows` + `Table.ReplaceErrorValues`) protects keys, dates, and numeric columns.' },
  { id: 'pqc_9',  text: 'Unused columns are removed before load so `03_Gold / Facts` stays narrow for VertiPaq compression.' },
  { id: 'pqc_10', text: 'Query Folding verified on SQL sources (right-click last folding step -> **View Native Query** is active).' },
  { id: 'pqc_11', text: 'Auto Date/Time disabled in Power BI Options and `dim_Date` inside `03_Gold / Dims` is ready to Mark as Date Table.' }
];

const PQ_M_TYPES = [
  ['Whole Number', 'Int64.Type'],
  ['Decimal', 'type number'],
  ['Currency', 'Currency.Type'],
  ['Text', 'type text'],
  ['Date', 'type date'],
  ['DateTime', 'type datetime'],
  ['Boolean', 'type logical'],
  ['Duration', 'type duration']
];

function getResolvedPqParams(p) {
  const clean = (v, ph) => {
    const s = String(v || '').trim();
    return s ? s.replace(/"/g, '""') : ph;
  };
  const srv = clean(p?.server, '<server_name>');
  const db = clean(p?.database, '<database_name>');
  const schema = clean(p?.schema, '<gold_schema>');
  const sourceView = clean(p?.sourceView, '<vw_source>');
  const targetQuery = clean(p?.targetQuery, '<fact_Table>');
  const keyCol = clean(p?.keyCol, '<KeyCol>');
  const dateCol = clean(p?.dateCol, '<DateCol>');
  const textCol = clean(p?.textCol, '<TextCol>');
  const amountCol = clean(p?.amountCol, '<AmountCol>');
  const startYear = clean(p?.startYear, '<StartYear>');
  const endYear = clean(p?.endYear, '<EndYear>');
  const isRealYear = y => /^\d{4}$/.test(y);
  return {
    server: srv,
    database: db,
    schema,
    sourceView,
    targetQuery,
    keyCol,
    dateCol,
    textCol,
    amountCol,
    startYear,
    endYear,
    startYearExpr: isRealYear(startYear) ? startYear : '<StartYear>',
    endYearExpr: isRealYear(endYear) ? endYear : '<EndYear>',
    fq: `${schema}.${sourceView}`
  };
}

function highlightM(code) {
  const tokens = [];
  const stash = (html) => {
    const id = `\u0001M${tokens.length}\u0002`;
    tokens.push(html);
    return id;
  };
  let s = escXml(code);
  // Highlight <placeholder> tokens first
  s = s.replace(/&lt;([a-zA-Z0-9_.\s-]+)&gt;/g, (_, inner) =>
    stash(`<span class="sql-ph">&lt;${inner}&gt;</span>`)
  );
  // Comments
  s = s.replace(/(\/\/[^\n]*)/g, m => stash(`<span class="dax-cm">${m}</span>`));
  // Strings
  s = s.replace(/(&quot;[^&\n]*(?:&(?!quot;)[^&\n]*)*&quot;)/g, m => stash(`<span class="dax-str">${m}</span>`));
  // Column / field brackets [ColName]
  s = s.replace(/(\[[A-Za-z0-9_.\s-]+\])/g, m => stash(`<span class="dax-col">${m}</span>`));
  // M library functions (Table.SelectRows, Text.Trim, Date.Year, Sql.Database, etc.)
  s = s.replace(/\b((?:Table|Text|Date|DateTime|List|Record|Number|Sql|Excel|Csv|Binary|Value|Replacer|JoinKind|Order|MissingField|Int64|Currency)\.[A-Za-z0-9_]+)\b/g,
    m => stash(`<span class="dax-fn">${m}</span>`)
  );
  // M keywords
  s = s.replace(/\b(let|in|each|if|then|else|try|otherwise|as|type|nullable|and|or|not|true|false|null|meta|section|shared|error)\b/g,
    m => stash(`<span class="dax-kw">${m}</span>`)
  );
  for (let idx = tokens.length - 1; idx >= 0; idx--) {
    s = s.replace(`\u0001M${idx}\u0002`, () => tokens[idx]);
  }
  return s;
}

function getPqGuidedSteps(rawParams) {
  const p = getResolvedPqParams(rawParams);
  const rawBase = p.targetQuery.startsWith('<') ? '<Table>' : p.targetQuery.replace(/^(fact|dim|slv|brz|stg|src)_/i, '');
  const brzName = `brz_${rawBase}`;
  const slvName = `slv_${rawBase}`;
  const factName = p.targetQuery.startsWith('<') ? 'fact_<Table>' : (p.targetQuery.toLowerCase().startsWith('fact_') ? p.targetQuery : `fact_${rawBase}`);
  const dimName = `dim_${rawBase === '<Table>' ? '<Entity>' : rawBase}`;
  const pathVal = p.server === '<server_name>' ? '<source_path_or_server>' : p.server;

  return [
    {
      id: 'pq_s1',
      num: 1,
      short: 'Source Parameter',
      codeTag: 'STEP 1 · 00_SUPPORT',
      title: 'Open Power Query & Create the Source Parameter First',
      why: 'Before loading a single file or table, open Home -> Manage Parameters -> New Parameter and store the source path, folder, or server name.',
      rule: 'Never hardcode file paths or servers — swap one parameter to move Dev -> Prod',
      goal: 'Create your source parameter (`pSourcePath` or `param_ServerName` / `param_DatabaseName`) first.',
      tip: 'Use Type = Text and store all parameters (plus helper functions) inside your 00_Support folder.',
      code: `// Home -> Manage Parameters -> New Parameter (place inside folder: 00_Support)

// Option A — File / Folder Source (CSV, Excel, SharePoint)
// Parameter: pSourcePath (Type: Text)
"${pathVal}" meta [IsParameterQuery = true, Type = "Text", IsParameterQueryRequired = true]

// Option B — SQL Server / Warehouse Source
// Parameter: param_ServerName   (Type: Text) = "${p.server}"
// Parameter: param_DatabaseName (Type: Text) = "${p.database}"
// Parameter: param_Environment  (Type: Text) = "Development"`
    },
    {
      id: 'pq_s2',
      num: 2,
      short: '4 Folders + Gold',
      codeTag: 'STEP 2 · FOLDERS',
      title: 'Create 4 Folders: 00_Support, 01_Bronze, 02_Silver, 03_Gold (Facts & Dims)',
      why: 'Right-click the Queries pane -> New Group to set up your clean Medallion structure, then nest Facts and Dims folders inside 03_Gold.',
      rule: 'Only 03_Gold (Facts & Dims) loads into Power BI — Support, Bronze & Silver stay Load OFF',
      goal: 'Keep every query cleanly separated by stage so debugging takes seconds.',
      tip: 'Right-click 03_Gold -> New Group twice to create the Facts and Dims subfolders.',
      showFolderTree: true,
      code: `// Power Query Queries Pane Structure
// ----------------------------------------------------------------------------
// 00_Support   (Enable Load = OFF) -> pSourcePath / param_ServerName, fn_TrimClean, fn_ParseDate
// 01_Bronze    (Enable Load = OFF) -> ${brzName}   (raw source linked to parameter)
// 02_Silver    (Enable Load = OFF) -> ${slvName}   (Reference from ${brzName} + 6 cleaning stages)
// 03_Gold
//   ├─ Facts   (Enable Load = ON)  -> ${factName}  (Reference from ${slvName} — keys & metrics only)
//   └─ Dims    (Enable Load = ON)  -> ${dimName}, dim_Date (Reference from ${slvName} — unique attributes)`
    },
    {
      id: 'pq_s3',
      num: 3,
      short: '01_Bronze Load',
      codeTag: 'STEP 3 · 01_BRONZE',
      title: 'Load Raw Data via Parameter into 01_Bronze',
      why: 'Connect to your source (CSV, Excel, Folder, or SQL), point it to your Step 1 parameter, move the query into 01_Bronze, and uncheck Enable Load.',
      rule: 'Keep 01_Bronze raw & untouched — do zero cleaning here',
      goal: 'Land raw data in 01_Bronze connected to your parameter with Enable Load = OFF.',
      tip: 'Right-click the query in 01_Bronze -> uncheck Enable Load (italic name = staging only).',
      code: `// Folder: 01_Bronze | Query: ${brzName} | Enable Load = OFF
// Purpose: Raw source ingestion bound to your Step 1 parameter

// --- Pattern A: CSV / Excel File using pSourcePath ---
let
    Source = Csv.Document(
        File.Contents( pSourcePath ),
        [ Delimiter = ",", Encoding = 65001, QuoteStyle = QuoteStyle.Csv ]
    )
in
    Source

// --- Pattern B: SQL Server using param_ServerName & param_DatabaseName ---
// let
//     Source     = Sql.Database( param_ServerName, param_DatabaseName ),
//     TargetObj  = Source{[Schema = "${p.schema}", Item = "${p.sourceView}"]}[Data]
// in
//     TargetObj`
    },
    {
      id: 'pq_s4',
      num: 4,
      short: '02_Silver Clean',
      codeTag: 'STEP 4 · 02_SILVER',
      title: 'Reference Bronze into 02_Silver & Complete 6-Stage Cleaning Checklist',
      why: 'Right-click your 01_Bronze query -> Reference (never Duplicate!), move it into 02_Silver (Enable Load = OFF), and work through the 6 cleaning stages below.',
      rule: 'Always Reference 01_Bronze — never Duplicate (so source changes propagate automatically)',
      goal: 'Run all 6 Silver stages in order: Ingestion -> Standardization -> Cleansing -> Deduplication -> Validation -> Enrichment.',
      tip: 'Tick off each of the 6 stages below as you build Applied Steps — your progress saves automatically.',
      showSilverChecklist: true,
      code: `// Folder: 02_Silver | Query: ${slvName} | Enable Load = OFF
// Purpose: Clean, validated, enriched staging table referenced from 01_Bronze
let
    // 1. Data Ingestion — Reference 01_Bronze & promote headers (delete early Changed Type!)
    Source           = ${brzName},
    PromoteHeaders   = Table.PromoteHeaders( Source, [ PromoteAllScalars = true ] ),

    // 2. Data Standardization — Clean PascalCase column names & uniform labels
    StandardizeCols  = Table.RenameColumns(
        PromoteHeaders,
        { { "${p.keyCol}", "${p.keyCol}" }, { "${p.dateCol}", "${p.dateCol}" }, { "${p.textCol}", "${p.textCol}" }, { "${p.amountCol}", "${p.amountCol}" } },
        MissingField.Ignore
    ),

    // 3. Data Cleansing — Trim text, fill nulls safely & guard errors
    CleanText        = Table.TransformColumns( StandardizeCols, { { "${p.textCol}", each if _ = null then "Unknown" else Text.Trim( Text.Clean( _ ) ), type text } } ),
    ReplaceErrors    = Table.ReplaceErrorValues( CleanText, { { "${p.amountCol}", 0 }, { "${p.dateCol}", null } } ),

    // 4. Deduplication — Remove duplicates on business key (verify row count before/after)
    RemoveDuplicates = Table.Distinct( ReplaceErrors, { "${p.keyCol}" } ),

    // 5. Data Validation — Drop blank/invalid keys (check View -> Column Quality = 0% Errors)
    ValidateRows     = Table.SelectRows( RemoveDuplicates, each [${p.keyCol}] <> null and [${p.keyCol}] <> "" ),

    // 6. Data Enrichment — Add clean row-level helper columns before Gold split
    AddYearMonth     = Table.AddColumn( ValidateRows, "YearMonth", each try Text.From( Date.Year( Date.From([${p.dateCol}]) ) ) & "-" & Text.PadStart( Text.From( Date.Month( Date.From([${p.dateCol}]) ) ), 2, "0" ) otherwise null, type text )
in
    AddYearMonth`
    },
    {
      id: 'pq_s5',
      num: 5,
      short: '03_Gold Facts & Dims',
      codeTag: 'STEP 5 · 03_GOLD',
      title: 'Reference Silver into 03_Gold / Dims & 03_Gold / Facts (Types LAST)',
      why: 'Right-click 02_Silver -> Reference to build clean Dimension tables (03_Gold / Dims) and narrow Fact tables (03_Gold / Facts). Set Enable Load = ON here and apply explicit data types LAST.',
      rule: 'Dims = unique attributes + integer Surrogate Key · Facts = FKs + dates + numeric measures only',
      goal: 'Produce clean Star Schema tables with explicit final ChangeDataTypes ready to load.',
      tip: 'Use Int64.Type for surrogate keys, type date (not datetime) for date joins, and add dim_Date inside 03_Gold / Dims.',
      showTypeGrid: true,
      code: `// ============================================================================
// Folder: 03_Gold / Dims | Query: ${dimName} | Enable Load = ON
// ============================================================================
let
    Source        = ${slvName},
    SelectDimCols = Table.SelectColumns( Source, { "${p.textCol}" } ),
    DistinctDims  = Table.Distinct( SelectDimCols ),
    SortDim       = Table.Sort( DistinctDims, { { "${p.textCol}", Order.Ascending } } ),
    AddDimKey     = Table.AddIndexColumn( SortDim, "${p.keyCol}", 1, 1, Int64.Type ),
    ChangeDataTypes = Table.TransformColumnTypes( AddDimKey, { { "${p.keyCol}", Int64.Type }, { "${p.textCol}", type text } } )
in
    ChangeDataTypes

// ============================================================================
// Folder: 03_Gold / Facts | Query: ${factName} | Enable Load = ON
// ============================================================================
let
    Source          = ${slvName},
    SelectFactCols  = Table.SelectColumns( Source, { "${p.keyCol}", "${p.dateCol}", "${p.amountCol}" } ),
    ChangeDataTypes = Table.TransformColumnTypes(
        SelectFactCols,
        {
            { "${p.keyCol}",    Int64.Type  },
            { "${p.dateCol}",   type date   },
            { "${p.amountCol}", type number }
        }
    )
in
    ChangeDataTypes`
    },
    {
      id: 'pq_s6',
      num: 6,
      short: 'Verify & Apply',
      codeTag: 'STEP 6 · APPLY',
      title: 'Verify Load Flags, Query Folding & Close & Apply to BI Studio',
      why: 'Confirm Enable Load = OFF on 00_Support, 01_Bronze & 02_Silver, Enable Load = ON only on 03_Gold (Facts & Dims), check View Native Query on SQL sources, then click Close & Apply.',
      rule: 'Only 03_Gold tables enter the Semantic Model · Auto Date/Time OFF',
      goal: 'Load a clean, fast Star Schema into Environment 2 (Modeling & Dashboard).',
      tip: 'After Close & Apply, jump straight to DAX & Model -> Visual ERD to verify 1:* single-direction relationships.',
      showFoldingMatrix: true,
      code: `// Pre-Apply Final Check (Power BI Desktop -> Home -> Close & Apply)
// 1. 00_Support : Parameters & fn_*           -> Enable Load = OFF
// 2. 01_Bronze  : ${brzName}                  -> Enable Load = OFF
// 3. 02_Silver  : ${slvName} (6 stages done)  -> Enable Load = OFF
// 4. 03_Gold / Dims  : ${dimName}, dim_Date   -> Enable Load = ON
// 5. 03_Gold / Facts : ${factName}            -> Enable Load = ON
// 6. File -> Options -> Data Load -> Auto Date/Time = OFF
// 7. Right-click last folding step -> View Native Query (for SQL sources)`
    }
  ];
}

function getPqPatternLibrary(rawParams) {
  const p = getResolvedPqParams(rawParams);
  return [
    {
      id: 'pq_pat_gold',
      cat: 'Connect & Params',
      title: 'Gold SQL Native Connection (Folding-Safe)',
      desc: 'Parameterized Sql.Database navigation to a Gold layer view without breaking folding.',
      code: `// Query: src_${p.targetQuery.startsWith('<') ? '<Entity>' : p.targetQuery.replace(/^(fact|dim)_/i, '')}
// Purpose: Parameterized connection to Gold view ${p.fq}
let
    Source     = Sql.Database( param_ServerName, param_DatabaseName ),
    GoldSchema = Source{[Schema = "${p.schema}"]}[Data],
    GoldView   = GoldSchema{[Item = "${p.sourceView}"]}[Data]
in
    GoldView`
    },
    {
      id: 'pq_pat_dimdate',
      cat: 'Star Schema & Date',
      title: 'Full dim_Date Calendar Table (Power Query M)',
      desc: 'Dynamic calendar with Year, Quarter, MonthName, YearMonth, Sort keys & IsWeekend — ready to Mark as Date Table.',
      code: `// Query: dim_Date
// Purpose: Dedicated Star Schema calendar dimension (Mark as Date Table on [Date])
// Source: Generated dynamically in M (${p.startYearExpr}..${p.endYearExpr})
let
    StartDate     = #date( ${p.startYearExpr}, 1, 1 ),
    EndDate       = #date( ${p.endYearExpr}, 12, 31 ),
    DayCount      = Duration.Days( EndDate - StartDate ) + 1,
    DateList      = List.Dates( StartDate, DayCount, #duration( 1, 0, 0, 0 ) ),
    BaseTable     = Table.FromList( DateList, Splitter.SplitByNothing(), { "Date" } ),
    AddDateKey    = Table.AddColumn( BaseTable,     "DateKey",       each Date.Year([Date]) * 10000 + Date.Month([Date]) * 100 + Date.Day([Date]), Int64.Type ),
    AddYear       = Table.AddColumn( AddDateKey,    "Year",          each Date.Year([Date]), Int64.Type ),
    AddQuarter    = Table.AddColumn( AddYear,       "Quarter",       each "Q" & Text.From( Date.QuarterOfYear([Date]) ), type text ),
    AddMonthNum   = Table.AddColumn( AddQuarter,    "MonthNum",      each Date.Month([Date]), Int64.Type ),
    AddMonthName  = Table.AddColumn( AddMonthNum,   "MonthName",     each Date.MonthName([Date]), type text ),
    AddMonthShort = Table.AddColumn( AddMonthName,  "MonthShort",    each Text.Start( Date.MonthName([Date]), 3 ), type text ),
    AddYearMonth  = Table.AddColumn( AddMonthShort, "YearMonth",     each Text.From( Date.Year([Date]) ) & "-" & Text.PadStart( Text.From( Date.Month([Date]) ), 2, "0" ), type text ),
    AddYMSort     = Table.AddColumn( AddYearMonth,  "YearMonthSort", each Date.Year([Date]) * 100 + Date.Month([Date]), Int64.Type ),
    AddDayName    = Table.AddColumn( AddYMSort,     "DayName",       each Date.DayOfWeekName([Date]), type text ),
    AddIsWeekend  = Table.AddColumn( AddDayName,    "Is_Weekend",    each Date.DayOfWeek([Date], Day.Monday) >= 5, type logical ),
    ChangeTypes   = Table.TransformColumnTypes( AddIsWeekend, { { "Date", type date } } )
in
    ChangeTypes`
    },
    {
      id: 'pq_pat_splitdim',
      cat: 'Star Schema & Date',
      title: 'Split Flat Table into dim_ + Surrogate Key',
      desc: 'Reference a staging query (Enable Load = OFF), deduplicate attributes, sort, and add an integer surrogate key.',
      code: `// Query: dim_<Entity>
// Purpose: Build clean 1-side Dimension table from staging query
// Source: stg_${p.targetQuery} (Enable Load = OFF)
let
    Source        = stg_${p.targetQuery},
    SelectDimCols = Table.SelectColumns( Source, { "${p.textCol}" } ),
    TrimClean     = Table.TransformColumns( SelectDimCols, { { "${p.textCol}", each Text.Trim( Text.Clean( _ ?? "Unknown" ) ), type text } } ),
    RemoveDups    = Table.Distinct( TrimClean ),
    SortAlpha     = Table.Sort( RemoveDups, { { "${p.textCol}", Order.Ascending } } ),
    AddSurrogate  = Table.AddIndexColumn( SortAlpha, "${p.keyCol}", 1, 1, Int64.Type ),
    ReorderKey    = Table.ReorderColumns( AddSurrogate, { "${p.keyCol}", "${p.textCol}" } )
in
    ReorderKey`
    },
    {
      id: 'pq_pat_orphan',
      cat: 'Star Schema & Date',
      title: 'Left Anti-Join Orphan Key QA Check',
      desc: 'Detect Fact rows whose foreign key is missing in the Dimension table (prevents Blank rows in slicers).',
      code: `// Query: qa_OrphanKeys (Enable Load = OFF)
// Purpose: Find Fact rows missing a matching key in Dimension
let
    FactSource = ${p.targetQuery},
    DimSource  = dim_<Entity>,
    AntiJoin   = Table.NestedJoin(
        FactSource,
        { "${p.keyCol}" },
        DimSource,
        { "${p.keyCol}" },
        "DimMatch",
        JoinKind.LeftAnti
    ),
    OrphanKeys = Table.Distinct( Table.SelectColumns( AntiJoin, { "${p.keyCol}" } ) )
in
    OrphanKeys`
    },
    {
      id: 'pq_pat_trimfn',
      cat: 'Cleaning & Errors',
      title: 'Reusable Function: fn_TrimClean',
      desc: 'Standardized text cleaning function — handles nulls safely, trims whitespace, and normalizes case.',
      code: `// Query: fn_TrimClean
// Purpose: Reusable function — trim, clean non-printables, and uppercase text safely
// Usage: Table.TransformColumns(tbl, { { "${p.textCol}", fn_TrimClean, type text } })
let
    fn_TrimClean = (inputText as nullable text) as nullable text =>
        if inputText = null
        then null
        else Text.Upper( Text.Trim( Text.Clean( inputText ) ) )
in
    fn_TrimClean`
    },
    {
      id: 'pq_pat_datefn',
      cat: 'Cleaning & Errors',
      title: 'Reusable Function: fn_ParseDate (Locale-Safe)',
      desc: 'Parses text dates with explicit format and returns null instead of crashing refresh on bad values.',
      code: `// Query: fn_ParseDate
// Purpose: Locale-safe text date parser with null fallback on invalid input
// Usage: Table.AddColumn(tbl, "ParsedDate", each fn_ParseDate([${p.dateCol}], "yyyy-MM-dd"), type date)
let
    fn_ParseDate = (dateText as nullable text, fmt as text) as nullable date =>
        if dateText = null or Text.Trim( dateText ) = ""
        then null
        else try Date.FromText( Text.Trim( dateText ), [ Format = fmt, Culture = "en-US" ] )
             otherwise null
in
    fn_ParseDate`
    },
    {
      id: 'pq_pat_err',
      cat: 'Cleaning & Errors',
      title: 'Safe Error & Null Recovery (try / otherwise)',
      desc: 'Prevent single corrupt rows from breaking scheduled Power BI Service refreshes.',
      code: `// Step: Safe Error Handling & Fallback Values
let
    Source = PreviousStep,

    // Replace column-level errors before loading
    ReplaceErrors = Table.ReplaceErrorValues(
        Source,
        {
            { "${p.amountCol}", 0    },
            { "${p.dateCol}",   null }
        }
    ),

    // Safe custom calculation with try ... otherwise fallback
    AddSafeNet = Table.AddColumn(
        ReplaceErrors,
        "SafeNetAmount",
        each try Number.From( [${p.amountCol}] ) otherwise 0,
        type number
    )
in
    AddSafeNet`
    },
    {
      id: 'pq_pat_incref',
      cat: 'Folding & Refresh',
      title: 'Incremental Refresh Filter (RangeStart / RangeEnd)',
      desc: 'Folding-safe date partition filter for large Fact tables in Power BI Service / Fabric.',
      code: `// Parameters required (exact case-sensitive names, Type = Date/Time):
//   RangeStart = #datetime(2024, 1, 1, 0, 0, 0)
//   RangeEnd   = #datetime(2025, 1, 1, 0, 0, 0)

let
    Source = ${p.targetQuery},

    // IMPORTANT: Keep >= RangeStart and < RangeEnd (avoids duplicate boundary rows)
    // Verify folding via Right-Click -> View Native Query
    FilterIncrementalRange = Table.SelectRows(
        Source,
        each DateTime.From( [${p.dateCol}] ) >= RangeStart
         and DateTime.From( [${p.dateCol}] ) < RangeEnd
    )
in
    FilterIncrementalRange`
    }
  ];
}

function getPqProgressStats() {
  const stepsDone = ['pq_s1', 'pq_s2', 'pq_s3', 'pq_s4', 'pq_s5', 'pq_s6'].filter(id => state.pqStepChecks && state.pqStepChecks[id]).length;
  const silverDone = PQ_SILVER_STAGES.filter(s => state.pqSilverChecklist && state.pqSilverChecklist[s.id]).length;
  const checksDone = PQ_REVIEW_CHECKLIST.filter(c => state.pqChecklist && state.pqChecklist[c.id]).length;
  return { stepsDone, stepsTotal: 6, silverDone, silverTotal: PQ_SILVER_STAGES.length, checksDone, checksTotal: PQ_REVIEW_CHECKLIST.length };
}

function savePqToStorage() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(PQ_STORAGE_KEY, JSON.stringify({
      pqSub: state.pqSub,
      pqViewMode: state.pqViewMode,
      pqActiveStep: state.pqActiveStep,
      pqParams: state.pqParams,
      pqStepChecks: state.pqStepChecks,
      pqSilverChecklist: state.pqSilverChecklist,
      pqChecklist: state.pqChecklist,
      pqAiGoal: state.pqAiGoal,
      pqAiTask: state.pqAiTask,
      pqAiTaskCustom: state.pqAiTaskCustom,
      pqAiGuardrails: state.pqAiGuardrails
    }));
  } catch (e) {}
}

function loadPqFromStorage() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(PQ_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;
    if (['steps', 'library', 'prompt', 'checklist'].includes(saved.pqSub)) state.pqSub = saved.pqSub;
    if (['one', 'all'].includes(saved.pqViewMode)) state.pqViewMode = saved.pqViewMode;
    if (typeof saved.pqActiveStep === 'number') state.pqActiveStep = clamp(saved.pqActiveStep, 0, 5);
    if (saved.pqParams && typeof saved.pqParams === 'object') state.pqParams = Object.assign(DEFAULT_PQ_PARAMS(), saved.pqParams);
    if (saved.pqStepChecks && typeof saved.pqStepChecks === 'object') state.pqStepChecks = saved.pqStepChecks;
    if (saved.pqSilverChecklist && typeof saved.pqSilverChecklist === 'object') state.pqSilverChecklist = saved.pqSilverChecklist;
    if (saved.pqChecklist && typeof saved.pqChecklist === 'object') state.pqChecklist = saved.pqChecklist;
    if (typeof saved.pqAiGoal === 'string') state.pqAiGoal = saved.pqAiGoal;
    if (typeof saved.pqAiTask === 'string') state.pqAiTask = saved.pqAiTask;
    if (typeof saved.pqAiTaskCustom === 'boolean') state.pqAiTaskCustom = saved.pqAiTaskCustom;
    if (saved.pqAiGuardrails && typeof saved.pqAiGuardrails === 'object') Object.assign(state.pqAiGuardrails, saved.pqAiGuardrails);
  } catch (e) {}
}

function syncPqMapperInputs() {
  const p = state.pqParams || DEFAULT_PQ_PARAMS();
  const map = {
    pqServerIn: p.server, pqDbIn: p.database, pqSchemaIn: p.schema, pqSourceViewIn: p.sourceView,
    pqTargetQueryIn: p.targetQuery, pqKeyColIn: p.keyCol, pqDateColIn: p.dateCol,
    pqTextColIn: p.textCol, pqAmountColIn: p.amountCol, pqStartYearIn: p.startYear, pqEndYearIn: p.endYear
  };
  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) el.value = val || '';
  });
  const rp = getResolvedPqParams(p);
  const pill = document.getElementById('pqMapperTargetPill');
  const hint = document.getElementById('pqMapperHint');
  const filled = Object.values(p).filter(v => String(v || '').trim()).length;
  if (pill) pill.textContent = rp.fq;
  if (hint) hint.textContent = filled ? `${filled}/11 set · Click to edit` : 'Click to set parameters & columns';
}

function buildPqAiDefaultTask(goal, p) {
  const map = {
    transform: `Write a production Power Query M query for ${p.targetQuery} connecting to ${p.fq} (key: ${p.keyCol}, date: ${p.dateCol}, text: ${p.textCol}, metric: ${p.amountCol}). Clean nulls/errors, preserve Query Folding, and enforce explicit types last.`,
    star_split: `Split the flat staging query stg_${p.targetQuery} into clean Star Schema queries (dim_* tables with Table.Distinct + integer surrogate keys, plus ${p.targetQuery} keeping only foreign keys and numeric facts). Disable Enable Load on staging.`,
    folding: `Audit and refactor my Power Query M steps for ${p.targetQuery} (${p.fq}) so every filter, column selection, and rename folds cleanly to SQL Server (View Native Query active). Identify any folding-breaking steps to move to Gold SQL.`,
    custom_fn: `Create reusable Power Query M helper functions (fn_TrimClean, fn_ParseDate, and safe numeric parser) with full null/error handling and show how to invoke them on ${p.targetQuery}.`,
    inc_refresh: `Configure folding-safe Incremental Refresh on ${p.targetQuery} using RangeStart and RangeEnd DateTime parameters on [${p.dateCol}] with >= RangeStart and < RangeEnd boundaries.`
  };
  return map[goal] || map.transform;
}

function buildPqAiPrompt() {
  const p = getResolvedPqParams(state.pqParams);
  const g = state.pqAiGuardrails || {};
  const task = (state.pqAiTaskCustom && state.pqAiTask.trim()) ? state.pqAiTask.trim() : buildPqAiDefaultTask(state.pqAiGoal, p);
  const rules = [];
  if (g.params) rules.push('1. Parameterize connections using `param_ServerName` and `param_DatabaseName` — never hardcode server names or file paths.');
  if (g.folding) rules.push('2. Preserve Query Folding (filter, select, and rename BEFORE non-folding transforms; call out any step that breaks View Native Query).');
  if (g.typesLast) rules.push('3. Apply explicit `Table.TransformColumnTypes` ONCE as the final step (`ChangeDataTypes`). Never rely on auto-inferred types.');
  if (g.stepNames) rules.push('4. Give every Applied Step a clear descriptive PascalCase name (zero default `#"Changed Type1"` names).');
  if (g.headers) rules.push('5. Include a standard header comment block (`// Query`, `// Purpose`, `// Source`) at the top of every M script.');
  if (g.naming) rules.push('6. Follow the 4-folder Power Query architecture: `00_Support` (parameters & `fn_*`), `01_Bronze` (raw `brz_*`, Load OFF), `02_Silver` (referenced `slv_*` following 1. Ingestion -> 2. Standardization -> 3. Cleansing -> 4. Deduplication -> 5. Validation -> 6. Enrichment, Load OFF), and `03_Gold` (`Facts/fact_*` & `Dims/dim_*`, Load ON).');

  const lines = [
    'You are a Senior Power BI Developer & Power Query (M) Architect.',
    '',
    '### Goal',
    task,
    '',
    '### Enterprise Power Query (M) Standards',
    ...(rules.length ? rules : ['Follow clean, documented Power Query M best practices.']),
    '',
    '### Connection & Target Metadata',
    `- Server Parameter: \`param_ServerName\` = \`${p.server}\``,
    `- Database Parameter: \`param_DatabaseName\` = \`${p.database}\``,
    `- Gold Source Object: \`${p.fq}\``,
    `- Target Power BI Query: \`${p.targetQuery}\``,
    `- Key / Date / Text / Metric Columns: \`${p.keyCol}\`, \`${p.dateCol}\`, \`${p.textCol}\`, \`${p.amountCol}\``
  ];

  // Auto-inject live semantic model tables if pasted in DAX & Model
  if (typeof parseSemanticModel === 'function' && !state.daxIsSample) {
    const model = parseSemanticModel();
    if (model && model.tables && model.tables.length) {
      lines.push('', '### Existing Semantic Model Schema (from DAX & Model)');
      model.tables.filter(t => t.role !== 'measures').slice(0, 10).forEach(t => {
        lines.push(`- **${t.name}** [${t.role.toUpperCase()}]: ${t.columns.slice(0, 12).map(c => `${c.name} (${c.dataType})`).join(', ')}`);
      });
    }
  }

  lines.push(
    '',
    '### Output Format Required',
    '- Complete, paste-ready Advanced Editor M code (`let ... in ...`)',
    '- Note which steps fold to SQL vs run locally in the Mashup Engine',
    '- Indicate which queries should have `Enable Load = OFF`.'
  );
  return lines.join('\n');
}

function buildPqFullPipelineScript() {
  const steps = getPqGuidedSteps(state.pqParams);
  const p = getResolvedPqParams(state.pqParams);
  return [
    `// ============================================================================`,
    `// POWER QUERY (M) END-TO-END PIPELINE — ${p.targetQuery}`,
    `// Source: ${p.fq} · Generated in Mohamed Al Nady BI Studio`,
    `// ============================================================================\n`,
    ...steps.map(st => `// -------------------- ${st.codeTag}: ${st.title} --------------------\n${st.code}\n`)
  ].join('\n');
}

function renderPowerQueryWorkbench(pal) {
  syncPqMapperInputs();
  ['steps', 'library', 'prompt', 'checklist'].forEach(s => {
    const cap = s === 'library' ? 'Lib' : s === 'checklist' ? 'Check' : s.charAt(0).toUpperCase() + s.slice(1);
    const btn = document.getElementById(`pqSub${cap}Btn`);
    if (btn) btn.classList.toggle('active', state.pqSub === s);
  });

  const host = document.getElementById('pqWorkspaceContent');
  if (!host) return;
  const stats = getPqProgressStats();
  const p = getResolvedPqParams(state.pqParams);

  const activeDom = typeof getActiveBusinessDomain === 'function' && state.businessDomain !== 'general' ? getActiveBusinessDomain() : null;
  const pqDomStrip = activeDom ? `
    <div class="dom-banner-strip" style="margin-bottom:10px;">
      <span><strong>Active Domain: ${escXml(activeDom.name)}</strong> &mdash; Power Query parameters mapped to <code>${escXml(activeDom.pqParams.schema)}.${escXml(activeDom.pqParams.sourceView)}</code>.</span>
      <button type="button" class="task-mini-btn" onclick="setView('guide'); setGuideSub('kpis');">Domain KPIs &rarr;</button>
    </div>` : '';

  if (state.pqSub === 'steps') {
    const steps = getPqGuidedSteps(state.pqParams);
    window.__activePqSteps = steps;
    const viewMode = state.pqViewMode || 'one';
    const activeIdx = clamp(Number(state.pqActiveStep) || 0, 0, steps.length - 1);
    const visibleSteps = viewMode === 'one' ? [steps[activeIdx]] : steps;

    host.innerHTML = `${pqDomStrip}
      <div class="sql-layer-banner">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
            <span class="medallion-pill pill-silver">STAGE 1 · POWER QUERY (M)</span>
            <span class="sec-meta">${stats.stepsDone}/${stats.stepsTotal} steps done · ${stats.checksDone}/${stats.checksTotal} QA checks</span>
          </div>
          <div class="sql-layer-title">POWER QUERY — TRANSFORM &amp; SHAPE</div>
          <div class="sql-layer-desc">Clean, fold, and type data in Power Query first &mdash; then click <strong>Close &amp; Apply</strong> to enter Power BI Studio.</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <div class="segmented" role="group" aria-label="Power Query view mode">
            <button type="button" class="seg-btn ${viewMode === 'one' ? 'active' : ''}" onclick="setPqViewMode('one')">1 at a Time</button>
            <button type="button" class="seg-btn ${viewMode === 'all' ? 'active' : ''}" onclick="setPqViewMode('all')">All 6</button>
          </div>
          <button type="button" class="btn btn-sm" onclick="copyPqFullScript()">Copy All 6</button>
          <button type="button" class="btn btn-sm btn-primary" onclick="closeAndApplyToStudio()">Close &amp; Apply &rarr;</button>
        </div>
      </div>

      <div class="dq-rule-strip">
        <strong>YOUR PQ FLOW:</strong> 00_Support (Source Param) &rarr; 01_Bronze (Raw Load) &rarr; 02_Silver (Reference + 6 Cleaning Steps) &rarr; 03_Gold (Facts &amp; Dims) &rarr; Close &amp; Apply.
      </div>

      ${viewMode === 'one' ? `
      <div class="dq-dim-stepper" role="tablist" aria-label="Power Query 6-step workflow">
        ${steps.map((st, idx) => {
          const isDone = Boolean(state.pqStepChecks[st.id]);
          return `<button type="button" role="tab" aria-selected="${idx === activeIdx ? 'true' : 'false'}" aria-controls="pqWorkspaceContent" class="dq-step-pill ${idx === activeIdx ? 'active' : ''}" onclick="setPqActiveStep(${idx})">
            <span class="dq-dot ${isDone ? 'st-pass' : 'st-pending'}"></span>
            <span>${st.num}. ${escXml(st.short)}</span>
          </button>`;
        }).join('')}
      </div>` : ''}

      <div class="sql-step-list">
        ${visibleSteps.map((st) => {
          const idx = st.num - 1;
          const isDone = Boolean(state.pqStepChecks[st.id]);
          return `
          <article class="sql-step-card ${isDone ? 'done' : 'next-up'}">
            <div class="sql-step-head">
              <div class="sql-step-left">
                <input type="checkbox" class="sql-step-check" ${isDone ? 'checked' : ''} onchange="togglePqStepCheck('${st.id}', this.checked)" aria-label="Mark Step ${st.num} complete" />
                <div>
                  <div class="sql-step-title">
                    <span class="medallion-pill pill-silver">${st.codeTag}</span>
                    ${!isDone && idx === activeIdx ? '<span class="next-up-pill">ACTIVE</span>' : ''}
                    <span class="sql-step-title-txt">${escXml(st.title)}</span>
                  </div>
                  <div class="sql-step-why">${escXml(st.why)}</div>
                </div>
              </div>
              <button type="button" class="btn btn-sm" onclick="copySinglePqStep(${idx})">Copy M</button>
            </div>
            ${st.showFolderTree ? `
            <div class="pq-folder-tree" aria-label="Power Query 4-folder Medallion structure">
              <div class="pq-folder-row">
                <div class="pq-folder-left">
                  <span class="medallion-pill pill-silver">00_Support</span>
                  <span class="pq-folder-name">Parameters &amp; Functions</span>
                </div>
                <span class="pq-folder-desc">Source parameter (<code>pSourcePath</code> / <code>param_ServerName</code>) &amp; reusable <code>fn_*</code> helpers</span>
                <span class="pq-load-pill pq-load-off">Load OFF</span>
              </div>
              <div class="pq-folder-row">
                <div class="pq-folder-left">
                  <span class="medallion-pill pill-bronze">01_Bronze</span>
                  <span class="pq-folder-name">Raw Landing</span>
                </div>
                <span class="pq-folder-desc">Load raw data connected to your Step 1 source parameter — zero cleaning</span>
                <span class="pq-load-pill pq-load-off">Load OFF</span>
              </div>
              <div class="pq-folder-row">
                <div class="pq-folder-left">
                  <span class="medallion-pill pill-silver">02_Silver</span>
                  <span class="pq-folder-name">Referenced &amp; Cleaned</span>
                </div>
                <span class="pq-folder-desc">Reference <code>01_Bronze</code> -&gt; run 6-stage checklist (Ingestion -&gt; Enrichment)</span>
                <span class="pq-load-pill pq-load-off">Load OFF</span>
              </div>
              <div class="pq-folder-row">
                <div class="pq-folder-left">
                  <span class="medallion-pill pill-gold">03_Gold</span>
                  <span class="pq-folder-name">Star Schema Model</span>
                </div>
                <span class="pq-folder-desc">Reference <code>02_Silver</code> into two subfolders below — explicit types LAST</span>
                <span class="pq-load-pill pq-load-on">Model Layer</span>
              </div>
              <div class="pq-folder-row sub">
                <div class="pq-folder-left">
                  <span class="slot-tag">SUBFOLDER</span>
                  <span class="pq-folder-name">03_Gold / Facts</span>
                </div>
                <span class="pq-folder-desc"><code>fact_*</code> tables — foreign keys, dates &amp; numeric metrics only</span>
                <span class="pq-load-pill pq-load-on">Load ON</span>
              </div>
              <div class="pq-folder-row sub">
                <div class="pq-folder-left">
                  <span class="slot-tag">SUBFOLDER</span>
                  <span class="pq-folder-name">03_Gold / Dims</span>
                </div>
                <span class="pq-folder-desc"><code>dim_*</code> tables + <code>dim_Date</code> — deduplicated attributes &amp; surrogate keys</span>
                <span class="pq-load-pill pq-load-on">Load ON</span>
              </div>
            </div>` : ''}
            ${st.showSilverChecklist ? (() => {
              const firstPendingSlv = (PQ_SILVER_STAGES.find(item => !(state.pqSilverChecklist && state.pqSilverChecklist[item.id])) || {}).id || '';
              return `
            <div class="pq-silver-box" id="pqSilverChecklistBox">
              <div class="pq-silver-head">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="sec-label" style="margin:0;">02_Silver Cleaning Checklist (6 Stages)</span>
                  <span class="pb-chip" id="pqSilverCountBadge">${stats.silverDone}/${stats.silverTotal} Done</span>
                </div>
                ${stats.silverDone ? `<button type="button" class="task-mini-btn" onclick="resetPqSilverChecklist()">Reset 6 Checks</button>` : `<span class="sec-meta">Check off in order as you clean</span>`}
              </div>
              <div class="pq-silver-list">
                ${PQ_SILVER_STAGES.map(item => {
                  const sDone = Boolean(state.pqSilverChecklist && state.pqSilverChecklist[item.id]);
                  const isNextSlv = !sDone && item.id === firstPendingSlv;
                  const hintHtml = escXml(item.hint)
                    .replace(/`([^`]+)`/g, '<code>$1</code>')
                    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
                  return `
                  <label class="pq-silver-item ${sDone ? 'done' : ''} ${isNextSlv ? 'next-up' : ''}">
                    <input type="checkbox" class="sql-step-check" style="margin-top:2px;" ${sDone ? 'checked' : ''} onchange="togglePqSilverStage('${item.id}', this.checked)" aria-label="Mark ${escXml(item.title)} complete" />
                    <div class="pq-silver-body">
                      <div class="pq-silver-top">
                        <span class="pq-silver-num">${item.num}</span>
                        <span class="pq-silver-name">${escXml(item.title)}</span>
                        ${isNextSlv ? '<span class="next-up-pill">NEXT</span>' : ''}
                      </div>
                      <div class="pq-silver-hint"><strong>Tip:</strong> ${hintHtml}</div>
                    </div>
                  </label>`;
                }).join('')}
              </div>
            </div>`;
            })() : ''}
            <pre class="code-pre">${highlightM(st.code)}</pre>
            ${st.showTypeGrid ? `
            <div class="pq-type-grid">
              ${PQ_M_TYPES.map(([pbiT, mT]) => `<div class="pq-type-chip"><span>${pbiT}</span><code>${mT}</code></div>`).join('')}
            </div>` : ''}
            ${st.showFoldingMatrix ? `
            <div style="padding:12px 15px;border-top:1px solid var(--border);">
              <div class="pq-fold-grid">
                <div class="pq-fold-card safe">
                  <div class="pq-fold-title" style="color:var(--sem-success);">Preserves Query Folding (Fast SQL Pushdown)</div>
                  <ul class="pq-fold-list">
                    <li><code>Table.SelectColumns</code> &amp; <code>Table.RenameColumns</code></li>
                    <li><code>Table.SelectRows</code> with simple column / <code>RangeStart</code> filters</li>
                    <li><code>Table.Sort</code> &amp; <code>Table.Distinct</code> on native columns</li>
                    <li><code>Sql.Database(param_ServerName, param_DatabaseName)</code> navigation</li>
                  </ul>
                </div>
                <div class="pq-fold-card break">
                  <div class="pq-fold-title" style="color:var(--sem-danger);">Breaks Query Folding (Move to Gold SQL)</div>
                  <ul class="pq-fold-list">
                    <li><code>Table.AddColumn</code> with complex M expressions</li>
                    <li><code>Table.TransformColumns</code> with custom functions / <code>Text.Trim</code></li>
                    <li>Merging queries across two different data sources</li>
                    <li>Index columns added before filtering rows</li>
                  </ul>
                </div>
              </div>
            </div>` : ''}
            <div class="sql-step-foot">
              <span><strong>Goal:</strong> ${escXml(st.goal)}</span>
              <span class="sql-tip"><strong>Tip:</strong> ${escXml(st.tip)}</span>
            </div>
            ${viewMode === 'one' ? `
            <div class="dq-one-nav">
              <button type="button" class="btn btn-sm" ${idx === 0 ? 'disabled style="opacity:0.4;pointer-events:none;"' : ''} onclick="setPqActiveStep(${Math.max(0, idx - 1)})">&larr; Prev Step</button>
              <span class="sec-meta">Step ${st.num} of ${steps.length}</span>
              ${idx < steps.length - 1
                ? `<button type="button" class="btn btn-sm btn-primary" onclick="completePqStepAndNext('${st.id}', ${idx + 1})">Done &amp; Next &rarr;</button>`
                : `<button type="button" class="btn btn-sm btn-primary" onclick="completePqAndEnterStudio('${st.id}')">Close &amp; Apply &rarr; Power BI Studio</button>`}
            </div>` : ''}
          </article>`;
        }).join('')}
      </div>

      <div class="pq-apply-banner">
        <div>
          <div class="pq-apply-title">Finished Power Query? Close &amp; Apply &rarr; Power BI Studio</div>
          <div class="pq-apply-sub">Move to Environment 2 for Star Schema ERD, AI DAX Measures, 16:9 Executive Canvas, KPI Cards &amp; Icons.</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" onclick="setPqSub('checklist')">Review 11-Point Checklist</button>
          <button type="button" class="btn btn-sm btn-primary" onclick="closeAndApplyToStudio()">Close &amp; Apply &rarr; Studio</button>
        </div>
      </div>
    `;
  } else if (state.pqSub === 'library') {
    const allPats = getPqPatternLibrary(state.pqParams);
    window.__activePqPatterns = allPats;
    const cats = ['All', 'Connect & Params', 'Star Schema & Date', 'Cleaning & Errors', 'Folding & Refresh'];
    const q = (state.pqLibSearch || '').trim().toLowerCase();
    const filtered = allPats.filter(it => {
      const mCat = state.pqLibCat === 'All' || it.cat === state.pqLibCat;
      const mQ = !q || it.title.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q) || it.code.toLowerCase().includes(q);
      return mCat && mQ;
    });

    host.innerHTML = `
      <div class="sql-layer-banner">
        <div>
          <div class="sql-layer-title">M PATTERN LIBRARY (${allPats.length})</div>
          <div class="sql-layer-desc">Copy-ready Power Query M snippets dynamically mapped to <code>${escXml(p.fq)}</code> &amp; <code>${escXml(p.targetQuery)}</code>.</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <div class="search-wrap">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.8" stroke="currentColor" stroke-width="1.5"/><path d="M10.8 10.8L13.8 13.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            <input id="pqLibSearchIn" class="search-input" type="text" value="${escXml(state.pqLibSearch || '')}" placeholder="Search M patterns (date, fold, trim)..." oninput="setPqLibSearch(this.value)" />
          </div>
        </div>
      </div>

      <div class="cat-pills">
        ${cats.map(c => `<button type="button" class="cat-pill ${state.pqLibCat === c ? 'active' : ''}" onclick="setPqLibCat('${c}')">${escXml(c)}</button>`).join('')}
      </div>

      <div class="dax-lib-grid">
        ${filtered.length ? filtered.map(it => {
          const origIdx = allPats.findIndex(x => x.id === it.id);
          return `
          <article class="code-card">
            <div class="code-card-head">
              <div>
                <div class="code-card-title"><span class="slot-tag">${escXml(it.cat)}</span> ${escXml(it.title)}</div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${escXml(it.desc)}</div>
              </div>
              <button type="button" class="btn btn-sm" onclick="copyPqPattern(${origIdx})">Copy M</button>
            </div>
            <pre class="code-pre">${highlightM(it.code)}</pre>
          </article>`;
        }).join('') : `<div class="pb-card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">No M patterns match "${escXml(state.pqLibSearch)}".</div>`}
      </div>
    `;
  } else if (state.pqSub === 'prompt') {
    const promptTxt = buildPqAiPrompt();
    const goals = [
      ['transform', 'Clean & Transform'],
      ['star_split', 'Split to Star Schema'],
      ['folding', 'Fix Query Folding'],
      ['custom_fn', 'Custom M Function'],
      ['inc_refresh', 'Incremental Refresh']
    ];
    const guardList = [
      ['params', 'Parameterized Source (No Hardcoding)'],
      ['folding', 'Preserve SQL Query Folding'],
      ['typesLast', 'Explicit Types as Final Step'],
      ['stepNames', 'Descriptive Applied Step Names'],
      ['headers', 'Standard Header Comments'],
      ['naming', '00_Support / Bronze / Silver / Gold Flow']
    ];
    const effectiveTask = (state.pqAiTaskCustom && state.pqAiTask.trim()) ? state.pqAiTask : buildPqAiDefaultTask(state.pqAiGoal, p);

    host.innerHTML = `
      <div class="sql-layer-banner">
        <div>
          <div class="sql-layer-title">AI POWER QUERY (M) PROMPT</div>
          <div class="sql-layer-desc">Generates an enterprise M prompt with your Query Mapper params, folding rules, and pasted schema.</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" onclick="downloadPqPromptMd()">Export .md</button>
          <button type="button" class="btn btn-sm btn-primary" onclick="copyPqAiPrompt()">Copy M Prompt</button>
        </div>
      </div>

      <div class="dax-split-2">
        <div class="pb-card">
          <div class="sec-head" style="margin-bottom:0;">
            <span class="sec-label">1. Power Query Goal</span>
            <span class="sec-meta">${escXml(p.targetQuery)}</span>
          </div>
          <div class="cat-pills">
            ${goals.map(([val, lbl]) => `<button type="button" class="cat-pill ${state.pqAiGoal === val ? 'active' : ''}" onclick="setPqAiGoal('${val}')">${lbl}</button>`).join('')}
          </div>
          <div class="field" style="margin-top:4px;">
            <label for="pqAiTaskIn">2. Specific Transformation Task</label>
            <textarea id="pqAiTaskIn" class="paste-area" style="min-height:92px;font-family:var(--font-ui);font-size:12px;" oninput="updatePqAiTask(this.value)">${escXml(effectiveTask)}</textarea>
          </div>
          <div class="sec-label" style="margin-top:4px;">3. Enterprise M Guardrails</div>
          <div class="check-grid">
            ${guardList.map(([k, lbl]) => `
            <label class="check-pill">
              <input type="checkbox" ${state.pqAiGuardrails[k] ? 'checked' : ''} onchange="togglePqGuardrail('${k}', this.checked)" />
              <span>${lbl}</span>
            </label>`).join('')}
          </div>
        </div>

        <div class="code-card" style="display:flex;flex-direction:column;">
          <div class="code-card-head">
            <span class="code-card-title">Assembled AI M Prompt</span>
            <div style="display:flex;gap:6px;align-items:center;">
              <span class="sec-meta">${promptTxt.length.toLocaleString()} chars</span>
              <button type="button" class="btn btn-sm btn-primary" onclick="copyPqAiPrompt()">Copy</button>
            </div>
          </div>
          <textarea id="pqAssembledPrompt" class="prompt-area" readonly style="flex:1;min-height:360px;">${escXml(promptTxt)}</textarea>
        </div>
      </div>
    `;
  } else if (state.pqSub === 'checklist') {
    const pct = Math.round((stats.checksDone / stats.checksTotal) * 100);
    host.innerHTML = `
      <div class="sql-layer-banner">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
            <span class="medallion-pill pill-silver">PRE-LOAD GATE</span>
            <span class="sec-meta">${stats.checksDone}/${stats.checksTotal} verified (${pct}%)</span>
          </div>
          <div class="sql-layer-title">M CODE REVIEW CHECKLIST</div>
          <div class="sql-layer-desc">Run this 11-point enterprise check before clicking <strong>Close &amp; Apply</strong> in Power BI Desktop.</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" onclick="resetPqChecklist()">Clear Checks</button>
          <button type="button" class="btn btn-sm btn-primary" onclick="closeAndApplyToStudio()">Close &amp; Apply &rarr; Studio</button>
        </div>
      </div>

      <div class="dq-section-card">
        <div class="dq-section-head">
          <span class="dq-section-title">Power Query Pre-Load Quality Gate</span>
          <span class="pb-chip">${stats.checksDone}/${stats.checksTotal} Passed</span>
        </div>
        <div class="pq-check-list">
          ${PQ_REVIEW_CHECKLIST.map(item => {
            const done = Boolean(state.pqChecklist[item.id]);
            const htmlTxt = escXml(item.text)
              .replace(/`([^`]+)`/g, '<code>$1</code>')
              .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
            return `
            <label class="pq-check-row ${done ? 'done' : ''}">
              <input type="checkbox" class="sql-step-check" style="margin-top:2px;" ${done ? 'checked' : ''} onchange="togglePqChecklist('${item.id}', this.checked)" />
              <span>${htmlTxt}</span>
            </label>`;
          }).join('')}
        </div>
      </div>

      <div class="pq-apply-banner">
        <div>
          <div class="pq-apply-title">${stats.checksDone === stats.checksTotal ? 'All 11 Checks Passed — Ready for Power BI Studio!' : 'Ready to Model & Design?'}</div>
          <div class="pq-apply-sub">Continue to Environment 2: Star Schema ERD, AI DAX Measures, 16:9 Canvas &amp; Executive KPIs.</div>
        </div>
        <button type="button" class="btn btn-sm btn-primary" onclick="closeAndApplyToStudio()">Close &amp; Apply &rarr; Power BI Studio</button>
      </div>
    `;
  }
}

function setPqSub(sub) {
  if (!['steps', 'library', 'prompt', 'checklist'].includes(sub)) return;
  state.pqSub = sub;
  savePqToStorage();
  render({ skipSlotEditor: true });
}
function setPqViewMode(m) {
  state.pqViewMode = m === 'all' ? 'all' : 'one';
  savePqToStorage();
  renderPowerQueryWorkbench();
}
function setPqActiveStep(idx) {
  state.pqActiveStep = clamp(Number(idx) || 0, 0, 5);
  savePqToStorage();
  renderPowerQueryWorkbench();
}
function togglePqStepCheck(id, checked) {
  state.pqStepChecks[id] = Boolean(checked);
  savePqToStorage();
  render({ skipSlotEditor: true });
}
function togglePqSilverStage(id, checked) {
  if (!state.pqSilverChecklist) state.pqSilverChecklist = {};
  state.pqSilverChecklist[id] = Boolean(checked);
  const allDone = PQ_SILVER_STAGES.every(s => state.pqSilverChecklist[s.id]);
  if (allDone) state.pqStepChecks.pq_s4 = true;
  savePqToStorage();
  render({ skipSlotEditor: true });
}
function resetPqSilverChecklist() {
  state.pqSilverChecklist = {};
  savePqToStorage();
  render({ skipSlotEditor: true });
  showToast('Reset 02_Silver 6-stage checklist');
}
function completePqStepAndNext(id, nextIdx) {
  state.pqStepChecks[id] = true;
  state.pqActiveStep = clamp(nextIdx, 0, 5);
  savePqToStorage();
  render({ skipSlotEditor: true });
}
function completePqAndEnterStudio(id) {
  state.pqStepChecks[id] = true;
  savePqToStorage();
  closeAndApplyToStudio();
}
function togglePqChecklist(id, checked) {
  state.pqChecklist[id] = Boolean(checked);
  savePqToStorage();
  render({ skipSlotEditor: true });
}
function resetPqChecklist() {
  state.pqChecklist = {};
  savePqToStorage();
  render({ skipSlotEditor: true });
  showToast('Cleared M Code Review Checklist');
}
function updatePqParam(key, val) {
  state.pqParams[key] = val;
  savePqToStorage();
  syncPqMapperInputs();
  renderPowerQueryWorkbench();
}
function loadPqExample(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (e && e.preventDefault) e.preventDefault();
  const dom = typeof getActiveBusinessDomain === 'function' && state.businessDomain !== 'general' ? getActiveBusinessDomain() : null;
  state.pqParams = (dom && dom.pqParams && dom.pqParams.targetQuery) ? Object.assign({}, dom.pqParams) : {
    server: 'localhost',
    database: 'DataWarehouse',
    schema: 'gold',
    sourceView: 'vw_Sales',
    targetQuery: 'fact_Sales',
    keyCol: 'OrderID',
    dateCol: 'OrderDate',
    textCol: 'RegionCode',
    amountCol: 'SalesAmount',
    startYear: '2023',
    endYear: '2026'
  };
  savePqToStorage();
  render({ skipSlotEditor: true });
  showToast(`Loaded ${dom ? dom.badge : 'Gold-layer'} ${state.pqParams.targetQuery} Power Query example`);
}
function resetPqParams(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (e && e.preventDefault) e.preventDefault();
  state.pqParams = DEFAULT_PQ_PARAMS();
  savePqToStorage();
  render({ skipSlotEditor: true });
  showToast('Cleared Query Mapper — showing replaceable <placeholder> tokens');
}
function syncPqFromSqlExtract(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (e && e.preventDefault) e.preventDefault();
  const model = typeof parseSqlServerModel === 'function' ? parseSqlServerModel() : null;
  if (!model || !model.tables || !model.tables.length) {
    showToast('Paste a SQL Server schema in 2. SQL Checks -> 1. Extract first');
    return;
  }
  const fact = model.tables.find(t => t.role === 'fact' && t.columns.length > 0)
    || model.tables.find(t => t.columns.length > 0)
    || model.tables[0];
  const cols = fact.columns || [];
  const pk = (cols.find(c => c.isPk) || cols.find(c => /(id|key)$/i.test(c.name)) || {}).name || '';
  const dt = (cols.find(c => /date|time/i.test(c.dataType) || /date|_dt$/i.test(c.name)) || {}).name || '';
  const txt = (cols.find(c => !c.isPk && !c.isFk && /varchar|nvarchar|char|text/i.test(c.dataType)) || {}).name || '';
  const num = (cols.find(c => !c.isPk && !c.isFk && /int|bigint|dec|num|money|float|real/i.test(c.dataType)) || {}).name || '';
  state.pqParams.schema = fact.schema || state.pqParams.schema || 'gold';
  state.pqParams.sourceView = fact.objectType === 'VIEW' ? fact.name : `vw_${fact.name.replace(/^(fact|dim|vw)_/i, '')}`;
  state.pqParams.targetQuery = fact.name;
  if (pk) state.pqParams.keyCol = pk;
  if (dt) state.pqParams.dateCol = dt;
  if (txt) state.pqParams.textCol = txt;
  if (num) state.pqParams.amountCol = num;
  savePqToStorage();
  render({ skipSlotEditor: true });
  showToast(`Synced Power Query Mapper from [${fact.schema}].[${fact.name}]`);
}

function syncPqFromDaxModel(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (e && e.preventDefault) e.preventDefault();
  const model = typeof parseSemanticModel === 'function' ? parseSemanticModel() : null;
  if (!model || !model.tables || !model.tables.length) {
    showToast('Paste a schema in DAX & Model first (or click Example)');
    return;
  }
  const fact = model.tables.find(t => t.role === 'fact') || model.tables[0];
  const cols = fact.columns || [];
  const pk = cols.find(c => c.isKey || /id$|key$/i.test(c.name))?.name || '';
  const dt = cols.find(c => /date|time/i.test(c.dataType) || /date/i.test(c.name))?.name || '';
  const txt = cols.find(c => /text|string/i.test(c.dataType) && !c.isHidden)?.name || '';
  const num = cols.find(c => /int|dec|num|cur|double/i.test(c.dataType) && !c.isKey && !/key$|id$|sort$/i.test(c.name))?.name || '';
  const cleanTbl = fact.name.replace(/^(fact|dim)_/i, '');
  state.pqParams.schema = state.pqParams.schema || 'gold';
  state.pqParams.sourceView = `vw_${cleanTbl}`;
  state.pqParams.targetQuery = fact.name;
  if (pk) state.pqParams.keyCol = pk;
  if (dt) state.pqParams.dateCol = dt;
  if (txt) state.pqParams.textCol = txt;
  if (num) state.pqParams.amountCol = num;
  savePqToStorage();
  render({ skipSlotEditor: true });
  showToast(`Synced Query Mapper from ${fact.name}`);
}
function jumpFromSqlToPowerQuery() {
  const sp = state.sqlParams || {};
  if (sp.schema) state.pqParams.schema = sp.schema;
  if (sp.table) {
    state.pqParams.sourceView = `vw_${sp.table.replace(/^vw_/i, '')}`;
    state.pqParams.targetQuery = sp.table.startsWith('fact_') || sp.table.startsWith('dim_') ? sp.table : `fact_${sp.table}`;
  }
  if (sp.pk) state.pqParams.keyCol = sp.pk;
  if (sp.dateCol) state.pqParams.dateCol = sp.dateCol;
  if (sp.catCol) state.pqParams.textCol = sp.catCol;
  if (sp.metricCol) state.pqParams.amountCol = sp.metricCol;
  savePqToStorage();
  setView('pq');
  showToast('Opened Power Query (M)');
}
function setPqLibCat(cat) { state.pqLibCat = cat; renderPowerQueryWorkbench(); }
function setPqLibSearch(q) { state.pqLibSearch = q; renderPowerQueryWorkbench(); }
function setPqAiGoal(goal) { state.pqAiGoal = goal; state.pqAiTaskCustom = false; savePqToStorage(); renderPowerQueryWorkbench(); }
function updatePqAiTask(val) { state.pqAiTask = val; state.pqAiTaskCustom = true; savePqToStorage(); const out = document.getElementById('pqAssembledPrompt'); if (out) out.value = buildPqAiPrompt(); }
function togglePqGuardrail(k, checked) { state.pqAiGuardrails[k] = Boolean(checked); savePqToStorage(); renderPowerQueryWorkbench(); }
function copySinglePqStep(idx) {
  const st = (window.__activePqSteps || getPqGuidedSteps(state.pqParams))[idx];
  if (st) copyText(st.code, `Copied Power Query M — ${st.title}`);
}
function copyPqPattern(idx) {
  const it = (window.__activePqPatterns || getPqPatternLibrary(state.pqParams))[idx];
  if (it) copyText(it.code, `Copied M Pattern — ${it.title}`);
}
function copyPqFullScript() { copyText(buildPqFullPipelineScript(), 'Copied full 6-step Power Query (M) pipeline'); }
function copyPqAiPrompt() { copyText(buildPqAiPrompt(), 'Copied AI Power Query (M) Prompt'); }
function downloadPqFullScript() {
  const p = getResolvedPqParams(state.pqParams);
  const slug = p.targetQuery.replace(/[^a-zA-Z0-9_]+/g, '').toLowerCase() || 'power_query_pipeline';
  const fname = `${slug}_power_query.pq`;
  downloadBlob(fname, new Blob([buildPqFullPipelineScript()], { type: 'text/plain;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}
function downloadPqPromptMd() {
  downloadBlob('power-query-m-prompt.md', new Blob([buildPqAiPrompt()], { type: 'text/markdown;charset=utf-8' }));
  showToast('Exported power-query-m-prompt.md');
}
function copyPqPrimary() {
  if (state.pqSub === 'prompt') copyPqAiPrompt();
  else if (state.pqSub === 'steps' && state.pqViewMode === 'one') copySinglePqStep(state.pqActiveStep || 0);
  else copyPqFullScript();
}
function downloadPqPrimary() {
  if (state.pqSub === 'prompt') downloadPqPromptMd();
  else downloadPqFullScript();
}
function resetPqWorkspace() {
  state.pqParams = DEFAULT_PQ_PARAMS();
  state.pqStepChecks = {};
  state.pqSilverChecklist = {};
  state.pqChecklist = {};
  state.pqActiveStep = 0;
  state.pqAiTaskCustom = false;
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(PQ_STORAGE_KEY); } catch (e) {}
  render({ skipSlotEditor: true });
  showToast('Reset Power Query (M) workspace');
}

