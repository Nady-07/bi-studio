/* ============================================================================
   8D. MEDALLION SQL HANDBOOK ENGINE (BRONZE -> SILVER -> GOLD · 3 DIALECTS)
   ============================================================================ */
const SQL_STORAGE_KEY = 'pbi_studio_sql_handbook_v1';

const DEFAULT_SQL_PARAMS = () => ({
  schema: '',
  table: '',
  pk: '',
  dateCol: '',
  metricCol: '',
  catCol: '',
  dimTable: '',
  fkCol: ''
});

const EXAMPLE_SQL_PARAMS = () => ({
  schema: 'bronze',
  table: 'crm_sales_details',
  pk: 'sale_id',
  dateCol: 'order_date',
  metricCol: 'unit_price',
  catCol: 'marital_status',
  dimTable: 'crm_cust_info',
  fkCol: 'customer_id'
});

const SQL_PLACEHOLDERS = {
  schema: '<schema>',
  table: '<table>',
  pk: '<pk_column>',
  dateCol: '<date_col>',
  metricCol: '<numeric_col>',
  catCol: '<categorical_col>',
  dimTable: '<parent_table>',
  fkCol: '<fk_column>'
};

const SILVER_PLACEHOLDER_LEGEND = [
  ['<schema>', 'Database schema name', 'bronze, staging'],
  ['<table>', 'Table name', 'crm_sales_details'],
  ['<pk_column>', 'Primary key column', 'sale_id'],
  ['<pk_col_1>, <pk_col_2>', 'Composite PK columns', 'order_id, line_id'],
  ['<fk_column>', 'Foreign key column', 'customer_id'],
  ['<string_col>', 'Any VARCHAR/NVARCHAR column', 'customer_name'],
  ['<numeric_col>', 'Any INT/DECIMAL column', 'unit_price'],
  ['<date_col>', 'Any DATE/DATETIME column', 'order_date'],
  ['<raw_date_int_col>', 'Date stored as INT (YYYYMMDD)', 'sls_due_dt'],
  ['<start_date_col>', 'Period start date column', 'prd_start_dt'],
  ['<end_date_col>', 'Period end date column', 'prd_end_dt'],
  ['<order_date_col>', 'Transaction/order date', 'sls_order_dt'],
  ['<ship_date_col>', 'Shipping date column', 'sls_ship_dt'],
  ['<due_date_col>', 'Due date column', 'sls_due_dt'],
  ['<categorical_col>', 'Lookup / code column', 'marital_status'],
  ['<total_col>', 'Calculated total column', 'sls_sales'],
  ['<quantity_col>', 'Quantity column', 'sls_quantity'],
  ['<unit_price_col>', 'Unit price column', 'sls_price'],
  ['<ratio_col>', 'Percentage / ratio column', 'discount_pct'],
  ['<partition_col>', 'Column to group volumes by', 'load_date'],
  ['<max_reasonable_value>', 'Domain-specific upper bound', '1000000'],
  ['<min_valid_date>', 'Earliest sensible date value', '1900-01-01'],
  ['<allowed_value_1...>', 'Approved values for a domain', "'M', 'F', 'N/A'"],
  ['<child_schema>.<child_table>', 'Table containing the FK', 'bronze.crm_sales_details'],
  ['<parent_schema>.<parent_table>', 'Table containing the PK', 'bronze.crm_cust_info']
];

const SILVER_DIMENSION_OPTIONS = [
  '0 - Pre-Flight',
  '1 - PK Integrity',
  '2 - String Cleanliness',
  '3 - Numeric Validity',
  '4 - Date Validity',
  '5 - Referential Integrity',
  '6 - Standardization',
  '7 - Business Rules',
  '8 - Volumetric & Freshness'
];

const SQL_LAYER_META = {
  bronze: {
    id: 'bronze',
    badge: 'BRONZE · RAW',
    title: 'Bronze — Land Raw & Profile',
    short: 'Raw landing + profile',
    desc: 'Load source files untouched as text, then measure issues first.',
    rule: 'Rule: Never edit raw values in Bronze.',
    nextLayer: 'silver',
    nextLabel: 'Next: Silver Checks →',
    prevLayer: null
  },
  silver: {
    id: 'silver',
    badge: 'SILVER · DQ CHECKS',
    title: 'Silver — Data Quality Checks',
    short: '9 checks · clean yourself',
    desc: 'Check raw data first (Check 0 → 8), log findings, then clean yourself.',
    rule: 'Rule: Rows returned = issue to investigate.',
    nextLayer: 'gold',
    nextLabel: 'Next: Gold Star Schema →',
    prevLayer: 'bronze',
    prevLabel: '← Bronze'
  },
  gold: {
    id: 'gold',
    badge: 'GOLD · STAR SCHEMA',
    title: 'Gold — Star Schema & KPI QA',
    short: 'Dims, Facts & KPI views',
    desc: 'Build Dimensions, dim_date, lean Facts, and SQL QA views for Power BI.',
    rule: 'Rule: Import ONLY Gold views into Power BI (1:*).',
    nextLayer: null,
    prevLayer: 'silver',
    prevLabel: '← Silver'
  }
};

function sanitizeSqlIdent(v, fallback) {
  const clean = String(v || '').trim().replace(/[^a-zA-Z0-9_]/g, '_');
  return clean || fallback;
}

function resolveSqlToken(v, placeholder) {
  const trimmed = String(v || '').trim();
  if (!trimmed) return placeholder;
  return trimmed.replace(/[^a-zA-Z0-9_]/g, '_') || placeholder;
}

function getResolvedSqlParams(rawP) {
  const src = rawP || {};
  const sch = resolveSqlToken(src.schema, SQL_PLACEHOLDERS.schema);
  const t = resolveSqlToken(src.table, SQL_PLACEHOLDERS.table);
  const dim = resolveSqlToken(src.dimTable, SQL_PLACEHOLDERS.dimTable);
  const hasChild = Boolean(String(src.schema || '').trim() || String(src.table || '').trim());
  const hasParent = Boolean(String(src.schema || '').trim() || String(src.dimTable || '').trim());
  return {
    sch,
    t,
    fq: `${sch}.${t}`,
    childFq: hasChild ? `${sch}.${t}` : '<child_schema>.<child_table>',
    parentFq: hasParent ? `${sch}.${dim}` : '<parent_schema>.<parent_table>',
    pk: resolveSqlToken(src.pk, SQL_PLACEHOLDERS.pk),
    dt: resolveSqlToken(src.dateCol, SQL_PLACEHOLDERS.dateCol),
    met: resolveSqlToken(src.metricCol, SQL_PLACEHOLDERS.metricCol),
    cat: resolveSqlToken(src.catCol, SQL_PLACEHOLDERS.catCol),
    strCol: resolveSqlToken(src.catCol, '<string_col>'),
    partCol: resolveSqlToken(src.catCol, '<partition_col>'),
    dim,
    fk: resolveSqlToken(src.fkCol, SQL_PLACEHOLDERS.fkCol)
  };
}

function getSqlLayerSteps(layer, dialect, rawP) {
  const p = getResolvedSqlParams(rawP);
  const d = dialect || 'tsql';

  if (layer === 'bronze') {
    return [
      {
        id: 'b1', codeTag: 'B1',
        title: 'Create Medallion Schemas',
        why: 'Keep raw, clean, and BI layers cleanly separated.',
        output: '3 empty schemas: bronze, silver, gold.',
        pitfall: 'Mixing raw & final tables in dbo/public.',
        sql: d === 'tsql' ?
`-- Step B1: Create Medallion Schemas (SQL Server)
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'bronze') EXEC('CREATE SCHEMA bronze');
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'silver') EXEC('CREATE SCHEMA silver');
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'gold')   EXEC('CREATE SCHEMA gold');`
          : d === 'postgres' ?
`-- Step B1: Create Medallion Schemas (PostgreSQL)
CREATE SCHEMA IF NOT EXISTS bronze;
CREATE SCHEMA IF NOT EXISTS silver;
CREATE SCHEMA IF NOT EXISTS gold;`
          :
`-- Step B1: Create Medallion Datasets / Schemas (BigQuery)
CREATE SCHEMA IF NOT EXISTS \`bronze\` OPTIONS (description = 'Raw untouched landing layer');
CREATE SCHEMA IF NOT EXISTS \`silver\` OPTIONS (description = 'Cleaned, deduplicated, typed layer');
CREATE SCHEMA IF NOT EXISTS \`gold\`   OPTIONS (description = 'Star schema views for Power BI');`
      },
      {
        id: 'b2', codeTag: 'B2',
        title: `Create Raw Landing Table (bronze.raw_${p.t})`,
        why: 'Store all raw columns as text so dirty data never crashes load.',
        output: `Text table bronze.raw_${p.t} + audit timestamps.`,
        pitfall: 'Strict DATE/DECIMAL types break CSV loads.',
        sql: d === 'tsql' ?
`-- Step B2: Raw Landing Table — All-Text Business Columns + Audit Metadata (SQL Server)
DROP TABLE IF EXISTS bronze.raw_${p.t};
CREATE TABLE bronze.raw_${p.t} (
    ${p.pk}           NVARCHAR(100),
    ${p.fk}           NVARCHAR(100),
    ${p.dt}           NVARCHAR(100),
    ${p.met}          NVARCHAR(100),
    ${p.cat}          NVARCHAR(150),
    status            NVARCHAR(50),
    -- Ingestion audit columns (never modified)
    _source_file      NVARCHAR(255) DEFAULT '${p.t}.csv',
    _ingested_at      DATETIME2     DEFAULT SYSDATETIME()
);`
          : d === 'postgres' ?
`-- Step B2: Raw Landing Table — All-Text Business Columns + Audit Metadata (PostgreSQL)
DROP TABLE IF EXISTS bronze.raw_${p.t};
CREATE TABLE bronze.raw_${p.t} (
    ${p.pk}           TEXT,
    ${p.fk}           TEXT,
    ${p.dt}           TEXT,
    ${p.met}          TEXT,
    ${p.cat}          TEXT,
    status            TEXT,
    -- Ingestion audit columns (never modified)
    _source_file      TEXT        DEFAULT '${p.t}.csv',
    _ingested_at      TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);`
          :
`-- Step B2: Raw Landing Table — All-STRING Columns + Audit Metadata (BigQuery)
CREATE OR REPLACE TABLE bronze.raw_${p.t} (
    ${p.pk}           STRING,
    ${p.fk}           STRING,
    ${p.dt}           STRING,
    ${p.met}          STRING,
    ${p.cat}          STRING,
    status            STRING,
    _source_file      STRING    DEFAULT '${p.t}.csv',
    _ingested_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP()
);`
      },
      {
        id: 'b3', codeTag: 'B3',
        title: `Load Raw File Untouched`,
        why: 'Truncate + reload prevents duplicate loads on re-run.',
        output: `Raw rows loaded into bronze.raw_${p.t}.`,
        pitfall: 'Loading twice without TRUNCATE doubles totals.',
        sql: d === 'tsql' ?
`-- Step B3: Idempotent Truncate + Bulk Load (SQL Server)
TRUNCATE TABLE bronze.raw_${p.t};

BULK INSERT bronze.raw_${p.t}
FROM 'C:\\data\\raw\\${p.t}.csv'
WITH (
    FIRSTROW        = 2,
    FIELDTERMINATOR = ',',
    ROWTERMINATOR   = '0x0a',
    TABLOCK,
    CODEPAGE        = '65001'
);`
          : d === 'postgres' ?
`-- Step B3: Idempotent Truncate + COPY Load (PostgreSQL)
TRUNCATE TABLE bronze.raw_${p.t};

COPY bronze.raw_${p.t} (${p.pk}, ${p.fk}, ${p.dt}, ${p.met}, ${p.cat}, status)
FROM '/data/raw/${p.t}.csv'
WITH (FORMAT csv, HEADER true, NULL '', ENCODING 'UTF8');`
          :
`-- Step B3: Idempotent Overwrite Load from Cloud Storage (BigQuery)
LOAD DATA OVERWRITE bronze.raw_${p.t} (
    ${p.pk} STRING, ${p.fk} STRING, ${p.dt} STRING,
    ${p.met} STRING, ${p.cat} STRING, status STRING
)
FROM FILES (
    format = 'CSV',
    skip_leading_rows = 1,
    uris = ['gs://your-bucket/raw/${p.t}.csv']
);`
      },
      {
        id: 'b4', codeTag: 'B4',
        title: 'Check Row Count & First 10 Rows',
        why: 'Confirm every CSV row loaded and spot formatting quirks.',
        output: 'Row count matches CSV + 10 sample rows.',
        pitfall: 'Skipping COUNT(*) verification after load.',
        sql: d === 'tsql' ?
`-- Step B4: Row Count Verification & First 10 Rows (SQL Server)
SELECT
    COUNT(*)              AS total_raw_rows,
    COUNT(DISTINCT ${p.pk}) AS distinct_pk_count,
    MIN(_ingested_at)     AS load_timestamp
FROM bronze.raw_${p.t};

SELECT TOP 10 *
FROM bronze.raw_${p.t};`
          : d === 'postgres' ?
`-- Step B4: Row Count Verification & First 10 Rows (PostgreSQL)
SELECT
    COUNT(*)              AS total_raw_rows,
    COUNT(DISTINCT ${p.pk}) AS distinct_pk_count,
    MIN(_ingested_at)     AS load_timestamp
FROM bronze.raw_${p.t};

SELECT *
FROM bronze.raw_${p.t}
LIMIT 10;`
          :
`-- Step B4: Row Count Verification & First 10 Rows (BigQuery)
SELECT
    COUNT(*)              AS total_raw_rows,
    COUNT(DISTINCT ${p.pk}) AS distinct_pk_count,
    MIN(_ingested_at)     AS load_timestamp
FROM bronze.raw_${p.t};

SELECT *
FROM bronze.raw_${p.t}
LIMIT 10;`
      },
      {
        id: 'b5', codeTag: 'B5',
        title: 'Profile NULL & Blank %',
        why: 'Measure missing values before deciding how to handle them.',
        output: 'NULL & blank counts per key column.',
        pitfall: 'Checking IS NULL alone misses empty strings "".',
        sql: d === 'tsql' ?
`-- Step B5: Completeness & Blank-String Profiling (SQL Server)
SELECT
    COUNT(*) AS total_rows,
    SUM(CASE WHEN NULLIF(LTRIM(RTRIM(${p.pk})), '')  IS NULL THEN 1 ELSE 0 END) AS null_pk,
    SUM(CASE WHEN NULLIF(LTRIM(RTRIM(${p.fk})), '')  IS NULL THEN 1 ELSE 0 END) AS null_fk,
    SUM(CASE WHEN NULLIF(LTRIM(RTRIM(${p.dt})), '')  IS NULL THEN 1 ELSE 0 END) AS null_date,
    SUM(CASE WHEN NULLIF(LTRIM(RTRIM(${p.met})), '') IS NULL THEN 1 ELSE 0 END) AS null_metric,
    CAST(100.0 * SUM(CASE WHEN NULLIF(LTRIM(RTRIM(${p.cat})), '') IS NULL THEN 1 ELSE 0 END)
         / NULLIF(COUNT(*), 0) AS DECIMAL(5,2)) AS pct_null_${p.cat}
FROM bronze.raw_${p.t};`
          :
`-- Step B5: Completeness & Blank-String Profiling (${d === 'postgres' ? 'PostgreSQL' : 'BigQuery'})
SELECT
    COUNT(*) AS total_rows,
    COUNTIF_OR_SUM_PK,
    ROUND(100.0 * SUM(CASE WHEN NULLIF(TRIM(${p.cat}), '') IS NULL THEN 1 ELSE 0 END)
          / NULLIF(COUNT(*), 0), 2) AS pct_null_${p.cat}
FROM bronze.raw_${p.t};`.replace(
  'COUNTIF_OR_SUM_PK',
  `SUM(CASE WHEN NULLIF(TRIM(${p.pk}), '') IS NULL THEN 1 ELSE 0 END) AS null_pk,
    SUM(CASE WHEN NULLIF(TRIM(${p.fk}), '') IS NULL THEN 1 ELSE 0 END) AS null_fk,
    SUM(CASE WHEN NULLIF(TRIM(${p.dt}), '') IS NULL THEN 1 ELSE 0 END) AS null_date,
    SUM(CASE WHEN NULLIF(TRIM(${p.met}), '') IS NULL THEN 1 ELSE 0 END) AS null_metric`
)
      },
      {
        id: 'b6', codeTag: 'B6',
        title: `Profile Duplicates, Outliers & Categories`,
        why: 'Spot duplicate PKs, bad numbers, and messy category labels.',
        output: '3 quick audits: duplicates, numbers, categories.',
        pitfall: 'Extra spaces split bars ("West" vs "west ").',
        sql: d === 'tsql' ?
`-- Step B6: Duplicates, Invalid Values & Category Hygiene Audit (SQL Server)
-- 1) Duplicate Primary Keys
SELECT ${p.pk}, COUNT(*) AS dup_count
FROM bronze.raw_${p.t}
GROUP BY ${p.pk}
HAVING COUNT(*) > 1
ORDER BY dup_count DESC;

-- 2) Unparseable or Negative Metric Values
SELECT
    SUM(CASE WHEN TRY_CAST(${p.met} AS DECIMAL(18,2)) IS NULL THEN 1 ELSE 0 END) AS non_numeric_rows,
    SUM(CASE WHEN TRY_CAST(${p.met} AS DECIMAL(18,2)) < 0     THEN 1 ELSE 0 END) AS negative_rows,
    MIN(TRY_CAST(${p.met} AS DECIMAL(18,2))) AS min_val,
    MAX(TRY_CAST(${p.met} AS DECIMAL(18,2))) AS max_val
FROM bronze.raw_${p.t};

-- 3) Distinct Category Values (spots extra spaces & mixed casing)
SELECT CONCAT('[', ${p.cat}, ']') AS raw_value, COUNT(*) AS row_cnt
FROM bronze.raw_${p.t}
GROUP BY ${p.cat}
ORDER BY row_cnt DESC;`
          : d === 'postgres' ?
`-- Step B6: Duplicates, Invalid Values & Category Hygiene Audit (PostgreSQL)
-- 1) Duplicate Primary Keys
SELECT ${p.pk}, COUNT(*) AS dup_count
FROM bronze.raw_${p.t}
GROUP BY ${p.pk}
HAVING COUNT(*) > 1
ORDER BY dup_count DESC;

-- 2) Unparseable or Negative Metric Values
SELECT
    SUM(CASE WHEN TRIM(${p.met}) !~ '^-?[0-9]+(\\.[0-9]+)?$' THEN 1 ELSE 0 END) AS non_numeric_rows,
    SUM(CASE WHEN TRIM(${p.met}) ~ '^-[0-9]+(\\.[0-9]+)?$'   THEN 1 ELSE 0 END) AS negative_rows
FROM bronze.raw_${p.t};

-- 3) Distinct Category Values (spots extra spaces & mixed casing)
SELECT '[' || COALESCE(${p.cat}, 'NULL') || ']' AS raw_value, COUNT(*) AS row_cnt
FROM bronze.raw_${p.t}
GROUP BY ${p.cat}
ORDER BY row_cnt DESC;`
          :
`-- Step B6: Duplicates, Invalid Values & Category Hygiene Audit (BigQuery)
-- 1) Duplicate Primary Keys
SELECT ${p.pk}, COUNT(*) AS dup_count
FROM bronze.raw_${p.t}
GROUP BY ${p.pk}
HAVING COUNT(*) > 1
ORDER BY dup_count DESC;

-- 2) Unparseable or Negative Metric Values
SELECT
    COUNTIF(SAFE_CAST(${p.met} AS NUMERIC) IS NULL AND ${p.met} IS NOT NULL) AS non_numeric_rows,
    COUNTIF(SAFE_CAST(${p.met} AS NUMERIC) < 0) AS negative_rows,
    MIN(SAFE_CAST(${p.met} AS NUMERIC)) AS min_val,
    MAX(SAFE_CAST(${p.met} AS NUMERIC)) AS max_val
FROM bronze.raw_${p.t};

-- 3) Distinct Category Values (spots extra spaces & mixed casing)
SELECT CONCAT('[', COALESCE(${p.cat}, 'NULL'), ']') AS raw_value, COUNT(*) AS row_cnt
FROM bronze.raw_${p.t}
GROUP BY ${p.cat}
ORDER BY row_cnt DESC;`
      }
    ];
  }

  if (layer === 'silver') {
    const todayFn = d === 'tsql' ? 'GETDATE()' : d === 'postgres' ? 'CURRENT_DATE' : 'CURRENT_DATE()';
    const lenExpr = d === 'tsql'
      ? 'LEN(CAST(<raw_date_int_col> AS VARCHAR))'
      : d === 'postgres'
        ? 'LENGTH(CAST(<raw_date_int_col> AS TEXT))'
        : 'LENGTH(CAST(<raw_date_int_col> AS STRING))';
    const tsqlTrimNote = d === 'tsql'
      ? '\n-- T-SQL tip: To also catch trailing spaces, compare DATALENGTH(col) != DATALENGTH(TRIM(col))'
      : '';

    const dims = [
      {
        id: 's0', num: 0, codeTag: 'Check 0',
        dimension: '0 - Pre-Flight', shortName: 'Pre-flight',
        catches: 'Table missing or empty',
        priority: 'critical', expect: 'COUNT > 0',
        title: 'Pre-Flight: Table Exists & Is Populated',
        why: 'Confirm table exists and has rows before other checks.',
        checks: [
          {
            code: '0A', title: 'Total row count',
            sql: `-- Expectation: COUNT > 0\nSELECT COUNT(*) AS total_rows\nFROM ${p.fq};`
          },
          {
            code: '0B', title: 'Preview sample rows',
            sql: d === 'tsql'
              ? `-- Expectation: Review — understand the shape of the data\nSELECT TOP 10 *\nFROM ${p.fq};`
              : `-- Expectation: Review — understand the shape of the data\nSELECT *\nFROM ${p.fq}\nLIMIT 10;`
          }
        ]
      },
      {
        id: 's1', num: 1, codeTag: 'Check 1',
        dimension: '1 - PK Integrity', shortName: 'Primary Key Integrity',
        catches: 'NULLs & duplicates',
        priority: 'critical', expect: 'No Results',
        title: 'Primary Key Integrity',
        why: 'PK must be unique and never NULL.',
        checks: [
          {
            code: '1A', title: 'NULL or duplicate — single-column PK',
            sql: `-- Expectation: No Results\nSELECT\n    ${p.pk},\n    COUNT(*) AS occurrence_count\nFROM ${p.fq}\nGROUP BY ${p.pk}\nHAVING COUNT(*) > 1\n    OR ${p.pk} IS NULL;`
          },
          {
            code: '1B', title: 'NULL or duplicate — composite PK (multi-column)',
            sql: `-- Expectation: No Results\nSELECT\n    <pk_col_1>,\n    <pk_col_2>,\n    COUNT(*) AS occurrence_count\nFROM ${p.fq}\nGROUP BY <pk_col_1>, <pk_col_2>\nHAVING COUNT(*) > 1\n    OR <pk_col_1> IS NULL\n    OR <pk_col_2> IS NULL;`
          }
        ]
      },
      {
        id: 's2', num: 2, codeTag: 'Check 2',
        dimension: '2 - String Cleanliness', shortName: 'String Cleanliness',
        catches: 'Leading/trailing spaces & blank mandatory strings',
        priority: 'high', expect: 'No Results',
        title: 'String Field Cleanliness',
        why: 'Catch leading/trailing spaces and blank required text.',
        checks: [
          {
            code: '2A', title: 'Unwanted spaces — single column',
            sql: `-- Expectation: No Results${tsqlTrimNote}\nSELECT ${p.strCol}\nFROM ${p.fq}\nWHERE ${p.strCol} != TRIM(${p.strCol});`
          },
          {
            code: '2B', title: 'Unwanted spaces — multiple columns (batch)',
            sql: `-- Expectation: No Results${tsqlTrimNote}\nSELECT *\nFROM ${p.fq}\nWHERE <string_col_1> != TRIM(<string_col_1>)\n   OR <string_col_2> != TRIM(<string_col_2>)\n   OR <string_col_3> != TRIM(<string_col_3>);`
          },
          {
            code: '2C', title: 'NULL or empty strings in mandatory text fields',
            sql: `-- Expectation: No Results\nSELECT *\nFROM ${p.fq}\nWHERE ${p.strCol} IS NULL\n   OR TRIM(${p.strCol}) = '';`
          }
        ]
      },
      {
        id: 's3', num: 3, codeTag: 'Check 3',
        dimension: '3 - Numeric Validity', shortName: 'Numeric Validity',
        catches: 'NULLs, negatives, zeros & extreme outliers',
        priority: 'high', expect: 'No Results',
        title: 'Numeric Field Validity',
        why: 'Catch NULLs, negatives, zeros, and extreme outliers.',
        checks: [
          {
            code: '3A', title: 'NULL or negative values (cost / price / amount)',
            sql: `-- Expectation: No Results\nSELECT ${p.met}\nFROM ${p.fq}\nWHERE ${p.met} < 0\n   OR ${p.met} IS NULL;`
          },
          {
            code: '3B', title: 'Zero values (invalid for certain business metrics)',
            sql: `-- Expectation: No Results (or review against business rules)\nSELECT ${p.met}\nFROM ${p.fq}\nWHERE ${p.met} = 0;`
          },
          {
            code: '3C', title: 'Unreasonably large outliers',
            sql: `-- Expectation: Review — adjust <max_reasonable_value> to domain\nSELECT ${p.met}\nFROM ${p.fq}\nWHERE ${p.met} > <max_reasonable_value>;`
          }
        ]
      },
      {
        id: 's4', num: 4, codeTag: 'Check 4',
        dimension: '4 - Date Validity', shortName: 'Date Validity',
        catches: 'Bad format, wrong range, illogical order',
        priority: 'high', expect: 'No Results',
        title: 'Date Field Validity',
        why: 'Check date formats, ranges, NULLs, and start/end order.',
        checks: [
          {
            code: '4A', title: 'Raw integer date format (YYYYMMDD stored as INT)',
            sql: `-- Expectation: No Results\nSELECT NULLIF(<raw_date_int_col>, 0) AS raw_date\nFROM ${p.fq}\nWHERE <raw_date_int_col> <= 0\n   OR ${lenExpr} != 8\n   OR <raw_date_int_col> > 20500101\n   OR <raw_date_int_col> < 19000101;`
          },
          {
            code: '4B', title: 'Out-of-range dates (e.g. birthdates / future dates)',
            sql: `-- Expectation: No Results\nSELECT ${p.dt}\nFROM ${p.fq}\nWHERE ${p.dt} < '<min_valid_date>'   -- e.g. '1900-01-01'\n   OR ${p.dt} > ${todayFn};`
          },
          {
            code: '4C', title: 'Logical order — start date must be before end date',
            sql: `-- Expectation: No Results\nSELECT *\nFROM ${p.fq}\nWHERE <end_date_col> < <start_date_col>;`
          },
          {
            code: '4D', title: 'Logical order — order date must precede ship / due dates',
            sql: `-- Expectation: No Results\nSELECT *\nFROM ${p.fq}\nWHERE <order_date_col> > <ship_date_col>\n   OR <order_date_col> > <due_date_col>;`
          },
          {
            code: '4E', title: 'NULL dates in mandatory date fields',
            sql: `-- Expectation: No Results\nSELECT *\nFROM ${p.fq}\nWHERE <mandatory_date_col> IS NULL;`
          }
        ]
      },
      {
        id: 's5', num: 5, codeTag: 'Check 5',
        dimension: '5 - Referential Integrity', shortName: 'Referential Integrity',
        catches: 'Orphaned foreign keys & NULL mandatory FKs',
        priority: 'high', expect: 'No Results',
        title: 'Referential Integrity',
        why: 'Find child rows missing a matching parent key.',
        checks: [
          {
            code: '5A', title: 'Orphaned foreign keys (child has no parent)',
            sql: `-- Expectation: No Results\nSELECT child.${p.fk}\nFROM ${p.childFq} AS child\nLEFT JOIN ${p.parentFq} AS parent\n    ON child.${p.fk} = parent.${p.pk}\nWHERE parent.${p.pk} IS NULL\n  AND child.${p.fk} IS NOT NULL;`
          },
          {
            code: '5B', title: 'Mandatory FK is NULL',
            sql: `-- Expectation: No Results\nSELECT *\nFROM ${p.childFq}\nWHERE ${p.fk} IS NULL;`
          }
        ]
      },
      {
        id: 's6', num: 6, codeTag: 'Check 6',
        dimension: '6 - Standardization', shortName: 'Standardization Audit',
        catches: 'Mixed case, misspellings & unapproved values',
        priority: 'medium', expect: 'Review',
        title: 'Data Standardization Audit',
        why: 'Spot typos, mixed case, and unapproved category values.',
        checks: [
          {
            code: '6A', title: 'Distinct values in a categorical / code column',
            sql: `-- Expectation: Review — compare to approved domain list\nSELECT DISTINCT ${p.cat}\nFROM ${p.fq}\nORDER BY ${p.cat};`
          },
          {
            code: '6B', title: "Case inconsistency audit (e.g. 'Male' vs 'male' vs 'MALE')",
            sql: `-- Expectation: Review — mixed case values should not coexist\nSELECT DISTINCT\n    ${p.cat},\n    UPPER(${p.cat}) AS normalized\nFROM ${p.fq}\nORDER BY normalized;`
          },
          {
            code: '6C', title: 'Values not in the approved lookup list',
            sql: `-- Expectation: No Results\nSELECT DISTINCT ${p.cat}\nFROM ${p.fq}\nWHERE ${p.cat} NOT IN (\n    '<allowed_value_1>',\n    '<allowed_value_2>',\n    '<allowed_value_3>'\n    -- add all valid values here\n);`
          }
        ]
      },
      {
        id: 's7', num: 7, codeTag: 'Check 7',
        dimension: '7 - Business Rules', shortName: 'Business Rule Consistency',
        catches: 'Derived field mismatches & invalid ratios',
        priority: 'medium', expect: 'No Results',
        title: 'Business Rule Consistency',
        why: 'Check derived totals, date order, and 0–100 ratios.',
        checks: [
          {
            code: '7A', title: 'Derived total must equal quantity × unit price',
            sql: `-- Expectation: No Results\nSELECT\n    <total_col>,\n    <quantity_col>,\n    <unit_price_col>\nFROM ${p.fq}\nWHERE <total_col> != <quantity_col> * <unit_price_col>\n   OR <total_col>      IS NULL OR <total_col>      <= 0\n   OR <quantity_col>   IS NULL OR <quantity_col>   <= 0\n   OR <unit_price_col> IS NULL OR <unit_price_col> <= 0\nORDER BY <total_col>, <quantity_col>, <unit_price_col>;`
          },
          {
            code: '7B', title: 'End date must be NULL or greater than start date',
            sql: `-- Expectation: No Results\nSELECT *\nFROM ${p.fq}\nWHERE <end_date_col> IS NOT NULL\n  AND <end_date_col> <= <start_date_col>;`
          },
          {
            code: '7C', title: 'Percentage / ratio must be between 0 and 100',
            sql: `-- Expectation: No Results\nSELECT <ratio_col>\nFROM ${p.fq}\nWHERE <ratio_col> < 0\n   OR <ratio_col> > 100;  -- change to 1 if stored as decimal`
          }
        ]
      },
      {
        id: 's8', num: 8, codeTag: 'Check 8',
        dimension: '8 - Volumetric & Freshness', shortName: 'Volumetric & Freshness',
        catches: 'Incomplete loads, stale data & date gaps',
        priority: 'medium', expect: 'Review',
        title: 'Volumetric & Freshness',
        why: 'Verify load volume, freshness, and time-series gaps.',
        checks: [
          {
            code: '8A', title: 'Total row count vs. expected threshold',
            sql: `-- Expectation: Review — compare to previous load count or source system\nSELECT COUNT(*) AS total_rows\nFROM ${p.fq};`
          },
          {
            code: '8B', title: 'Row count by key partition (date, region, category)',
            sql: `-- Expectation: Review — detect unexpected spikes or gaps\nSELECT\n    ${p.partCol},\n    COUNT(*) AS row_count\nFROM ${p.fq}\nGROUP BY ${p.partCol}\nORDER BY ${p.partCol};`
          },
          {
            code: '8C', title: 'Most recent record date — confirms data freshness',
            sql: `-- Expectation: Review — should be within the expected load window\nSELECT MAX(${p.dt}) AS most_recent_record\nFROM ${p.fq};`
          },
          {
            code: '8D', title: 'Date gaps in a time series (missing days / months)',
            sql: `-- Expectation: Review — no unexpected gaps\nSELECT\n    CAST(${p.dt} AS DATE) AS record_date,\n    COUNT(*)              AS row_count\nFROM ${p.fq}\nGROUP BY CAST(${p.dt} AS DATE)\nORDER BY record_date;`
          }
        ]
      }
    ];

    return dims.map(dim => ({
      ...dim,
      output: dim.expect,
      pitfall: dim.why,
      sql: dim.checks.map(c => `-- ${c.code}. ${c.title}\n${c.sql}`).join('\n\n')
    }));
  }

  // GOLD LAYER
  return [
    {
      id: 'g1', codeTag: 'G1',
      title: `Build Dimension View (gold.dim_${p.dim})`,
      why: 'Integer surrogate key + Unknown (-1) row prevents dropped joins.',
      output: `1 unique row per ${p.fk} for 1:* BI join.`,
      pitfall: 'Joining on messy text keys bloats Power BI.',
      sql: d === 'tsql' ?
`-- Step G1: Conformed Dimension View with Surrogate Key + Unknown (-1) Row (SQL Server)
CREATE OR ALTER VIEW gold.dim_${p.dim} AS
SELECT
    -1        AS ${p.dim}_key,
    'UNKNOWN' AS ${p.fk},
    'Unknown' AS ${p.cat}
UNION ALL
SELECT
    CAST(ROW_NUMBER() OVER (ORDER BY ${p.fk}) AS INT) AS ${p.dim}_key,
    ${p.fk},
    MAX(${p.cat}) AS ${p.cat}
FROM silver.clean_${p.t}
WHERE ${p.fk} IS NOT NULL
GROUP BY ${p.fk};`
        :
`-- Step G1: Conformed Dimension View with Surrogate Key + Unknown (-1) Row (${d === 'postgres' ? 'PostgreSQL' : 'BigQuery'})
CREATE OR REPLACE VIEW gold.dim_${p.dim} AS
SELECT
    -1        AS ${p.dim}_key,
    'UNKNOWN' AS ${p.fk},
    'Unknown' AS ${p.cat}
UNION ALL
SELECT
    CAST(ROW_NUMBER() OVER (ORDER BY ${p.fk}) AS INT64_OR_INT) AS ${p.dim}_key,
    ${p.fk},
    MAX(${p.cat}) AS ${p.cat}
FROM silver.clean_${p.t}
WHERE ${p.fk} IS NOT NULL
GROUP BY ${p.fk};`.replace('INT64_OR_INT', d === 'bigquery' ? 'INT64' : 'INT')
    },
    {
      id: 'g2', codeTag: 'G2',
      title: 'Build Date Dimension (gold.dim_date)',
      why: 'Contiguous calendar table required for Time Intelligence DAX.',
      output: 'gold.dim_date (2022–2030) with sort keys.',
      pitfall: 'Disable Auto Date/Time in Power BI options.',
      sql: d === 'tsql' ?
`-- Step G2: Contiguous Date Dimension Table (SQL Server Recursive CTE)
DROP TABLE IF EXISTS gold.dim_date;

WITH dates AS (
    SELECT CAST('2022-01-01' AS DATE) AS dt
    UNION ALL
    SELECT DATEADD(DAY, 1, dt) FROM dates WHERE dt < '2030-12-31'
)
SELECT
    CAST(FORMAT(dt, 'yyyyMMdd') AS INT) AS date_key,
    dt                                  AS full_date,
    YEAR(dt)                            AS year_num,
    DATEPART(QUARTER, dt)               AS quarter_num,
    CONCAT('Q', DATEPART(QUARTER, dt), ' ', YEAR(dt)) AS quarter_label,
    MONTH(dt)                           AS month_num,
    DATENAME(MONTH, dt)                 AS month_name,
    YEAR(dt) * 100 + MONTH(dt)          AS year_month_sort,
    CASE WHEN DATEPART(WEEKDAY, dt) IN (1, 7) THEN 1 ELSE 0 END AS is_weekend
INTO gold.dim_date
FROM dates
OPTION (MAXRECURSION 0);`
        : d === 'postgres' ?
`-- Step G2: Contiguous Date Dimension Table (PostgreSQL GENERATE_SERIES)
DROP TABLE IF EXISTS gold.dim_date;

CREATE TABLE gold.dim_date AS
SELECT
    CAST(TO_CHAR(dt, 'YYYYMMDD') AS INT) AS date_key,
    dt::DATE                             AS full_date,
    EXTRACT(YEAR FROM dt)::INT           AS year_num,
    EXTRACT(QUARTER FROM dt)::INT        AS quarter_num,
    'Q' || EXTRACT(QUARTER FROM dt)::INT || ' ' || EXTRACT(YEAR FROM dt)::INT AS quarter_label,
    EXTRACT(MONTH FROM dt)::INT          AS month_num,
    TRIM(TO_CHAR(dt, 'Month'))           AS month_name,
    (EXTRACT(YEAR FROM dt)::INT * 100 + EXTRACT(MONTH FROM dt)::INT) AS year_month_sort,
    CASE WHEN EXTRACT(ISODOW FROM dt) >= 6 THEN TRUE ELSE FALSE END AS is_weekend
FROM GENERATE_SERIES('2022-01-01'::DATE, '2030-12-31'::DATE, INTERVAL '1 day') AS dt;`
        :
`-- Step G2: Contiguous Date Dimension Table (BigQuery GENERATE_DATE_ARRAY)
CREATE OR REPLACE TABLE gold.dim_date AS
SELECT
    CAST(FORMAT_DATE('%Y%m%d', dt) AS INT64) AS date_key,
    dt                                       AS full_date,
    EXTRACT(YEAR FROM dt)                    AS year_num,
    EXTRACT(QUARTER FROM dt)                 AS quarter_num,
    CONCAT('Q', CAST(EXTRACT(QUARTER FROM dt) AS STRING), ' ', CAST(EXTRACT(YEAR FROM dt) AS STRING)) AS quarter_label,
    EXTRACT(MONTH FROM dt)                   AS month_num,
    FORMAT_DATE('%B', dt)                    AS month_name,
    EXTRACT(YEAR FROM dt) * 100 + EXTRACT(MONTH FROM dt) AS year_month_sort,
    EXTRACT(DAYOFWEEK FROM dt) IN (1, 7)     AS is_weekend
FROM UNNEST(GENERATE_DATE_ARRAY('2022-01-01', '2030-12-31')) AS dt;`
    },
    {
      id: 'g3', codeTag: 'G3',
      title: `Build Lean Fact View (gold.fct_${p.t})`,
      why: 'Keep only surrogate keys + additive numeric columns.',
      output: `Fast Fact view gold.fct_${p.t} for VertiPaq.`,
      pitfall: 'Long text columns in Fact slow down Power BI.',
      sql: d === 'tsql' ?
`-- Step G3: Lean Star Schema Fact View (SQL Server)
CREATE OR ALTER VIEW gold.fct_${p.t} AS
SELECT
    f.${p.pk},
    COALESCE(d.${p.dim}_key, -1)             AS ${p.dim}_key,
    CAST(FORMAT(f.${p.dt}, 'yyyyMMdd') AS INT) AS date_key,
    f.${p.dt},
    f.${p.met},
    1                                        AS record_count
FROM silver.clean_${p.t} AS f
LEFT JOIN gold.dim_${p.dim} AS d
    ON f.${p.fk} = d.${p.fk};`
        : d === 'postgres' ?
`-- Step G3: Lean Star Schema Fact View (PostgreSQL)
CREATE OR REPLACE VIEW gold.fct_${p.t} AS
SELECT
    f.${p.pk},
    COALESCE(d.${p.dim}_key, -1)             AS ${p.dim}_key,
    CAST(TO_CHAR(f.${p.dt}, 'YYYYMMDD') AS INT) AS date_key,
    f.${p.dt},
    f.${p.met},
    1                                        AS record_count
FROM silver.clean_${p.t} AS f
LEFT JOIN gold.dim_${p.dim} AS d
    ON f.${p.fk} = d.${p.fk};`
        :
`-- Step G3: Lean Star Schema Fact View (BigQuery)
CREATE OR REPLACE VIEW gold.fct_${p.t} AS
SELECT
    f.${p.pk},
    COALESCE(d.${p.dim}_key, -1)                  AS ${p.dim}_key,
    CAST(FORMAT_DATE('%Y%m%d', f.${p.dt}) AS INT64) AS date_key,
    f.${p.dt},
    f.${p.met},
    1                                             AS record_count
FROM silver.clean_${p.t} AS f
LEFT JOIN gold.dim_${p.dim} AS d
    ON f.${p.fk} = d.${p.fk};`
    },
    {
      id: 'g4', codeTag: 'G4',
      title: 'Check Join Fan-Out & Orphans',
      why: 'Prove Gold row count & metric sum equal Silver exactly.',
      output: '0 fan-out variance, 0 orphan keys.',
      pitfall: 'Duplicate Dim keys silently double Fact totals.',
      sql:
`-- Step G4: Zero Fan-Out & Orphan Foreign-Key Audit (${d === 'tsql' ? 'SQL Server' : d === 'postgres' ? 'PostgreSQL' : 'BigQuery'})
SELECT
    (SELECT COUNT(*)          FROM silver.clean_${p.t}) AS silver_rows,
    (SELECT COUNT(*)          FROM gold.fct_${p.t})     AS gold_rows,
    (SELECT SUM(${p.met})     FROM silver.clean_${p.t}) AS silver_metric_sum,
    (SELECT SUM(${p.met})     FROM gold.fct_${p.t})     AS gold_metric_sum,
    (SELECT COUNT(*)          FROM gold.fct_${p.t} WHERE ${p.dim}_key = -1) AS orphan_dim_rows,
    (SELECT COUNT(*)          FROM gold.fct_${p.t} AS f
     LEFT JOIN gold.dim_date AS dt ON f.date_key = dt.date_key
     WHERE dt.date_key IS NULL) AS orphan_date_rows;`
    },
    {
      id: 'g5', codeTag: 'G5',
      title: `Build KPI Reconciliation View (gold.vw_kpi_summary)`,
      why: 'Cross-check Power BI DAX totals against SQL monthly KPIs.',
      output: 'Monthly totals + MoM % ready for Phase 6 QA.',
      pitfall: 'Never publish KPIs before matching SQL.',
      sql: d === 'tsql' ?
`-- Step G5: Monthly KPI & MoM % Reconciliation View (SQL Server)
CREATE OR ALTER VIEW gold.vw_kpi_summary AS
WITH monthly AS (
    SELECT
        dt.year_num,
        dt.month_num,
        dt.year_month_sort,
        dm.${p.cat},
        COUNT(DISTINCT f.${p.pk}) AS total_entities,
        SUM(f.${p.met})           AS total_${p.met},
        AVG(f.${p.met})           AS avg_${p.met}
    FROM gold.fct_${p.t}      AS f
    JOIN gold.dim_date        AS dt ON f.date_key = dt.date_key
    JOIN gold.dim_${p.dim}    AS dm ON f.${p.dim}_key = dm.${p.dim}_key
    GROUP BY dt.year_num, dt.month_num, dt.year_month_sort, dm.${p.cat}
)
SELECT
    *,
    LAG(total_${p.met}) OVER (PARTITION BY ${p.cat} ORDER BY year_month_sort) AS prev_month_${p.met},
    ROUND(
        100.0 * (total_${p.met} - LAG(total_${p.met}) OVER (PARTITION BY ${p.cat} ORDER BY year_month_sort))
        / NULLIF(LAG(total_${p.met}) OVER (PARTITION BY ${p.cat} ORDER BY year_month_sort), 0),
        2
    ) AS mom_growth_pct
FROM monthly;`
        :
`-- Step G5: Monthly KPI & MoM % Reconciliation View (${d === 'postgres' ? 'PostgreSQL' : 'BigQuery'})
CREATE OR REPLACE VIEW gold.vw_kpi_summary AS
WITH monthly AS (
    SELECT
        dt.year_num,
        dt.month_num,
        dt.year_month_sort,
        dm.${p.cat},
        COUNT(DISTINCT f.${p.pk}) AS total_entities,
        SUM(f.${p.met})           AS total_${p.met},
        AVG(f.${p.met})           AS avg_${p.met}
    FROM gold.fct_${p.t}      AS f
    JOIN gold.dim_date        AS dt ON f.date_key = dt.date_key
    JOIN gold.dim_${p.dim}    AS dm ON f.${p.dim}_key = dm.${p.dim}_key
    GROUP BY dt.year_num, dt.month_num, dt.year_month_sort, dm.${p.cat}
)
SELECT
    *,
    LAG(total_${p.met}) OVER (PARTITION BY ${p.cat} ORDER BY year_month_sort) AS prev_month_${p.met},
    ROUND(
        100.0 * (total_${p.met} - LAG(total_${p.met}) OVER (PARTITION BY ${p.cat} ORDER BY year_month_sort))
        / NULLIF(LAG(total_${p.met}) OVER (PARTITION BY ${p.cat} ORDER BY year_month_sort), 0),
        2
    ) AS mom_growth_pct
FROM monthly;`
    },
    {
      id: 'g6', codeTag: 'G6',
      title: 'Power BI Import Query & 5-ID Spot Check',
      why: 'Select explicit columns + pick 5 IDs to verify in Power BI.',
      output: 'Clean import SQL + 5 test IDs.',
      pitfall: 'SELECT * breaks refreshes when columns change.',
      sql: d === 'tsql' ?
`-- Step G6: Explicit Power BI Import Contract & 5-ID End-to-End Spot Check (SQL Server)
-- 1) Explicit Power BI Import Query (disable Auto Date/Time; link gold.dim_date & gold.dim_${p.dim})
SELECT
    ${p.pk},
    ${p.dim}_key,
    date_key,
    ${p.dt},
    ${p.met}
FROM gold.fct_${p.t};

-- 2) 5-ID End-to-End Spot Check (trace inside Power BI slicer!)
SELECT TOP 5
    f.${p.pk},
    f.${p.dt},
    dm.${p.cat},
    f.${p.met}
FROM gold.fct_${p.t}   AS f
JOIN gold.dim_${p.dim} AS dm ON f.${p.dim}_key = dm.${p.dim}_key
ORDER BY f.${p.met} DESC;`
        :
`-- Step G6: Explicit Power BI Import Contract & 5-ID End-to-End Spot Check (${d === 'postgres' ? 'PostgreSQL' : 'BigQuery'})
-- 1) Explicit Power BI Import Query (disable Auto Date/Time; link gold.dim_date & gold.dim_${p.dim})
SELECT
    ${p.pk},
    ${p.dim}_key,
    date_key,
    ${p.dt},
    ${p.met}
FROM gold.fct_${p.t};

-- 2) 5-ID End-to-End Spot Check (trace inside Power BI slicer!)
SELECT
    f.${p.pk},
    f.${p.dt},
    dm.${p.cat},
    f.${p.met}
FROM gold.fct_${p.t}   AS f
JOIN gold.dim_${p.dim} AS dm ON f.${p.dim}_key = dm.${p.dim}_key
ORDER BY f.${p.met} DESC
LIMIT 5;`
    }
  ];
}

function highlightSql(raw) {
  let s = escXml(raw);
  const store = [];
  const hold = (cls, txt) => {
    const k = `@@STOK${store.length}@@`;
    store.push(`<span class="${cls}">${txt}</span>`);
    return k;
  };
  s = s.replace(/(--[^\n]*)/g, m => hold('dax-cm', m));
  s = s.replace(/(&#39;[^&#]*?&#39;|'[^'\n]*?')/g, m => hold('dax-str', m));
  s = s.replace(/(&lt;[a-z][a-z0-9_]*&gt;)/g, m => hold('sql-ph', m));
  s = s.replace(/\b(CREATE|OR|ALTER|REPLACE|DROP|TABLE|VIEW|SCHEMA|IF|NOT|EXISTS|TRUNCATE|BULK|INSERT|COPY|LOAD|DATA|OVERWRITE|FROM|FILES|INTO|WITH|SELECT|DISTINCT|TOP|LIMIT|AS|WHERE|AND|JOIN|LEFT|INNER|OUTER|CROSS|APPLY|ON|GROUP|BY|HAVING|ORDER|ASC|DESC|UNION|ALL|CASE|WHEN|THEN|ELSE|END|OVER|PARTITION|QUALIFY|FILTER|IS|NULL|DEFAULT|EXEC|OPTION|MAXRECURSION|CONSTRAINT|PRIMARY|FOREIGN|CLUSTERED|NONCLUSTERED|INDEX|CHECK|FOR|XML|NVARCHAR|VARCHAR|VARBINARY|CHAR|TEXT|STRING|BIT|INT|BIGINT|SMALLINT|TINYINT|INT64|DECIMAL|NUMERIC|FLOAT|REAL|MONEY|UNIQUEIDENTIFIER|DATE|DATETIME2|TIMESTAMP|TIMESTAMPTZ|TRUE|FALSE|LIKE|IN|INTERVAL)\b/gi, '<span class="dax-kw">$1</span>');
  s = s.replace(/\b(COUNT|COUNTIF|SUM|AVG|MIN|MAX|ROW_NUMBER|RANK|LAG|LEAD|COALESCE|NULLIF|TRIM|LTRIM|RTRIM|UPPER|LOWER|LEFT|SUBSTRING|INITCAP|CONCAT|REPLACE|REGEXP_REPLACE|CAST|TRY_CAST|TRY_CONVERT|SAFE_CAST|PARSE_DATE|TO_DATE|TO_CHAR|FORMAT|FORMAT_DATE|DATEADD|DATEPART|DATENAME|YEAR|MONTH|EXTRACT|ROUND|DATALENGTH|LEN|LENGTH|GETDATE|CURRENT_DATE|SYSDATETIME|CURRENT_TIMESTAMP|GENERATE_SERIES|GENERATE_DATE_ARRAY|UNNEST)\b/gi, '<span class="dax-fn">$1</span>');
  store.forEach((v, idx) => { s = s.replace(`@@STOK${idx}@@`, () => v); });
  return s;
}

function saveSqlHandbookToStorage() {
  try {
    localStorage.setItem(SQL_STORAGE_KEY, JSON.stringify({
      v: 4,
      sqlSub: state.sqlSub,
      sqlExtractIsSample: state.sqlExtractIsSample,
      sqlPasteCols: state.sqlExtractIsSample ? '' : state.sqlPasteCols,
      sqlPasteRels: state.sqlExtractIsSample ? '' : state.sqlPasteRels,
      sqlPasteMeta: state.sqlExtractIsSample ? '' : state.sqlPasteMeta,
      sqlAiGoal: state.sqlAiGoal,
      sqlAiTask: state.sqlAiTaskCustom ? state.sqlAiTask : '',
      sqlAiTaskCustom: state.sqlAiTaskCustom,
      sqlAiGuardrails: state.sqlAiGuardrails,
      sqlErdLayout: state.sqlErdLayout,
      sqlErdDetail: state.sqlErdDetail,
      sqlErdZoom: state.sqlErdZoom,
      sqlErdPositions: state.sqlErdPositions,
      sqlErdRoles: state.sqlErdRoles,
      sqlLayer: state.sqlLayer,
      sqlDialect: state.sqlDialect,
      sqlParams: state.sqlParams,
      sqlChecks: state.sqlChecks,
      sqlDqStatus: state.sqlDqStatus,
      sqlDqOpen: state.sqlDqOpen,
      sqlDqLog: state.sqlDqLog
    }));
  } catch (e) { /* offline safe */ }
}

function loadSqlHandbookFromStorage() {
  try {
    const raw = localStorage.getItem(SQL_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (['extract', 'prompt', 'erd', 'medallion'].includes(parsed.sqlSub)) state.sqlSub = parsed.sqlSub;
    if (parsed.sqlLayer && SQL_LAYER_META[parsed.sqlLayer]) state.sqlLayer = parsed.sqlLayer;
    if (['tsql', 'postgres', 'bigquery'].includes(parsed.sqlDialect)) state.sqlDialect = parsed.sqlDialect;
    if (typeof parsed.sqlExtractIsSample === 'boolean' && !parsed.sqlExtractIsSample) {
      state.sqlExtractIsSample = false;
      state.sqlPasteCols = typeof parsed.sqlPasteCols === 'string' ? parsed.sqlPasteCols : '';
      state.sqlPasteRels = typeof parsed.sqlPasteRels === 'string' ? parsed.sqlPasteRels : '';
      state.sqlPasteMeta = typeof parsed.sqlPasteMeta === 'string' ? parsed.sqlPasteMeta : '';
    }
    if (['silver_dq', 'gold_star', 'kpi_sql', 'audit_opt'].includes(parsed.sqlAiGoal)) state.sqlAiGoal = parsed.sqlAiGoal;
    if (typeof parsed.sqlAiTaskCustom === 'boolean') state.sqlAiTaskCustom = parsed.sqlAiTaskCustom;
    if (parsed.sqlAiTaskCustom && typeof parsed.sqlAiTask === 'string') state.sqlAiTask = parsed.sqlAiTask;
    if (parsed.sqlAiGuardrails && typeof parsed.sqlAiGuardrails === 'object') Object.assign(state.sqlAiGuardrails, parsed.sqlAiGuardrails);
    if (['star', 'layers', 'grid'].includes(parsed.sqlErdLayout)) state.sqlErdLayout = parsed.sqlErdLayout;
    if (['keys', 'compact', 'all'].includes(parsed.sqlErdDetail)) state.sqlErdDetail = parsed.sqlErdDetail;
    if (['75', 'fit', '100', '125'].includes(parsed.sqlErdZoom)) state.sqlErdZoom = parsed.sqlErdZoom;
    if (parsed.sqlErdPositions && typeof parsed.sqlErdPositions === 'object') state.sqlErdPositions = parsed.sqlErdPositions;
    if (parsed.sqlErdRoles && typeof parsed.sqlErdRoles === 'object') state.sqlErdRoles = parsed.sqlErdRoles;
    if (parsed.sqlParams && typeof parsed.sqlParams === 'object') {
      const legacyOrders = { table: 'orders', pk: 'order_id', dateCol: 'order_date', metricCol: 'net_amount', catCol: 'region', dimTable: 'customers', fkCol: 'customer_id' };
      const isLegacyDefault = (!parsed.v || parsed.v < 2) &&
        Object.keys(legacyOrders).every(k => parsed.sqlParams[k] === legacyOrders[k]);
      state.sqlParams = isLegacyDefault
        ? DEFAULT_SQL_PARAMS()
        : Object.assign(DEFAULT_SQL_PARAMS(), parsed.sqlParams);
    }
    if (parsed.sqlChecks && typeof parsed.sqlChecks === 'object') state.sqlChecks = parsed.sqlChecks;
    if (parsed.sqlDqStatus && typeof parsed.sqlDqStatus === 'object') state.sqlDqStatus = parsed.sqlDqStatus;
    if (parsed.sqlDqOpen && typeof parsed.sqlDqOpen === 'object') state.sqlDqOpen = parsed.sqlDqOpen;
    if (Array.isArray(parsed.sqlDqLog)) state.sqlDqLog = parsed.sqlDqLog;
  } catch (e) { /* fallback to defaults */ }
}

function getSqlProgressStats() {
  const byLayer = { bronze: 0, silver: 0, gold: 0 };
  const totals = { bronze: 0, silver: 0, gold: 0 };
  let done = 0;
  let total = 0;
  ['bronze', 'silver', 'gold'].forEach(l => {
    const steps = getSqlLayerSteps(l, state.sqlDialect, state.sqlParams);
    const layerDone = steps.filter(s => Boolean(state.sqlChecks[s.id]) || (l === 'silver' && state.sqlDqStatus[s.id] === 'pass')).length;
    byLayer[l] = layerDone;
    totals[l] = steps.length;
    done += layerDone;
    total += steps.length;
  });
  return { done, total, byLayer, totals };
}

function getSilverSubCheckMap(steps) {
  const map = {};
  (steps || []).forEach(dim => {
    (dim.checks || []).forEach(sub => {
      map[sub.code] = { dim, sub };
    });
  });
  return map;
}

function renderSilverRunLogTableHtml() {
  const rows = state.sqlDqLog || [];
  if (!rows.length) {
    return `<div style="padding:18px 16px;font-size:12px;color:var(--text-muted);text-align:center;">No checks logged yet &mdash; click <strong>+ Log</strong> on any check toggle above or <strong>+ Add Row</strong> to record Pass / Fail / Review outcomes.</div>`;
  }
  return `
    <div class="dq-table-wrap">
      <table class="dq-table dq-runlog-table">
        <thead>
          <tr>
            <th style="width:18%;min-width:120px;">Check</th>
            <th style="width:15%;min-width:104px;">Dimension</th>
            <th style="width:13%;min-width:90px;">Table</th>
            <th style="width:10%;min-width:76px;">Status</th>
            <th style="width:7%;min-width:52px;">Rows</th>
            <th style="width:13%;min-width:104px;">Date</th>
            <th style="width:42px;text-align:center;">Done</th>
            <th style="width:16%;min-width:112px;">Notes</th>
            <th style="width:32px;"></th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r, i) => `
          <tr>
            <td><input class="dq-log-input" type="text" value="${escXml(r.checkName || '')}" placeholder="e.g. 1A. NULL or duplicate PK" oninput="updateSilverLogField(${i}, 'checkName', this.value)" /></td>
            <td>
              <select class="dq-log-select" onchange="updateSilverLogField(${i}, 'dimension', this.value)">
                ${SILVER_DIMENSION_OPTIONS.map(opt => `<option value="${escXml(opt)}" ${r.dimension === opt ? 'selected' : ''}>${escXml(opt)}</option>`).join('')}
              </select>
            </td>
            <td><input class="dq-log-input pb-cell-mono" type="text" value="${escXml(r.table || '')}" placeholder="schema.table" oninput="updateSilverLogField(${i}, 'table', this.value)" /></td>
            <td>
              <select class="dq-log-select" onchange="updateSilverLogField(${i}, 'status', this.value)">
                <option value="pending" ${r.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="pass" ${r.status === 'pass' ? 'selected' : ''}>Pass</option>
                <option value="fail" ${r.status === 'fail' ? 'selected' : ''}>Fail</option>
                <option value="review" ${r.status === 'review' ? 'selected' : ''}>Review</option>
              </select>
            </td>
            <td><input class="dq-log-input pb-cell-mono" type="number" min="0" value="${escXml(r.rowsReturned ?? '')}" placeholder="0" oninput="updateSilverLogField(${i}, 'rowsReturned', this.value)" /></td>
            <td><input class="dq-log-input pb-cell-mono" type="date" value="${escXml(r.runDate || '')}" oninput="updateSilverLogField(${i}, 'runDate', this.value)" /></td>
            <td style="text-align:center;padding-left:10px;padding-right:10px;"><input type="checkbox" class="sql-step-check" style="margin-top:0;" ${r.resolved ? 'checked' : ''} onchange="updateSilverLogField(${i}, 'resolved', this.checked)" aria-label="Mark resolved" /></td>
            <td><input class="dq-log-input" type="text" value="${escXml(r.notes || '')}" placeholder="Notes / fix..." oninput="updateSilverLogField(${i}, 'notes', this.value)" /></td>
            <td><button type="button" class="task-mini-btn" onclick="deleteSilverLogRow(${i})" title="Delete row" aria-label="Delete log row">&times;</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderSilverTemplateBody(steps, meta, dialectLbl) {
  window.__activeSilverSubMap = getSilverSubCheckMap(steps);
  const totalSubChecks = steps.reduce((acc, s) => acc + (s.checks ? s.checks.length : 0), 0);
  const statusOf = (id) => state.sqlDqStatus[id] || (state.sqlChecks[id] ? 'pass' : 'pending');
  const statusLabel = { pass: 'Pass', fail: 'Fail', review: 'Review', pending: 'Pending' };
  const prioLabel = { critical: 'Critical', high: 'High', medium: 'Medium' };
  const shortChip = ['Pre-Flight', 'PK', 'String', 'Numeric', 'Date', 'FK', 'Standard', 'Rules', 'Volume'];

  const passedDims = steps.filter(s => statusOf(s.id) === 'pass').length;
  const failedDims = steps.filter(s => statusOf(s.id) === 'fail').length;
  const reviewDims = steps.filter(s => statusOf(s.id) === 'review').length;

  const viewMode = state.sqlDqViewMode || 'one';
  const activeIdx = clamp(Number(state.sqlDqActiveDim) || 0, 0, steps.length - 1);
  const prioFilter = state.sqlDqPrioFilter || 'all';
  const visibleDims = viewMode === 'one'
    ? [steps[activeIdx]]
    : (prioFilter === 'all' ? steps : steps.filter(s => s.priority === prioFilter));

  const logRows = state.sqlDqLog || [];
  const logPass = logRows.filter(r => r.status === 'pass').length;
  const logFail = logRows.filter(r => r.status === 'fail').length;
  const logRev = logRows.filter(r => r.status === 'review').length;

  return `
    <div class="sql-layer-banner">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
          <span class="medallion-pill pill-silver">${meta.badge}</span>
          <span class="sec-meta">${dialectLbl} &middot; ${passedDims}/${steps.length} passed${failedDims ? ` &middot; ${failedDims} failed` : ''}${reviewDims ? ` &middot; ${reviewDims} review` : ''}</span>
        </div>
        <div class="sql-layer-title">${escXml(meta.title)}</div>
        <div class="sql-layer-desc">${escXml(meta.desc)}</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <button type="button" class="btn btn-sm btn-accent-soft" onclick="copySqlAiHelperPrompt()">AI Review Prompt</button>
        <button type="button" class="btn btn-sm" onclick="copySqlLayerScript()">Copy All ${totalSubChecks} Checks</button>
        <button type="button" class="btn btn-sm btn-primary" onclick="downloadSqlLayerScript()">Download .sql</button>
      </div>
    </div>

    <!-- 1-LINE RULE STRIP + VIEW MODE SWITCHER -->
    <div class="dq-rule-strip">
      <span><strong>Rows returned = issue.</strong> Run top to bottom &middot; Mark Pass / Fail / Review &middot; Clean yourself.</span>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <div class="dq-status-group" role="group" aria-label="Silver check focus mode">
          <button type="button" class="dq-st-btn ${viewMode === 'one' ? 'active st-pending' : ''}" onclick="setSilverViewMode('one')">1 at a Time</button>
          <button type="button" class="dq-st-btn ${viewMode === 'all' ? 'active st-pending' : ''}" onclick="setSilverViewMode('all')">All 9</button>
        </div>
        ${viewMode === 'all' ? `
          <div class="dq-status-group" role="group" aria-label="Filter by priority">
            <button type="button" class="dq-st-btn ${prioFilter === 'all' ? 'active st-pending' : ''}" onclick="setSilverPrioFilter('all')">All</button>
            <button type="button" class="dq-st-btn ${prioFilter === 'critical' ? 'active st-fail' : ''}" onclick="setSilverPrioFilter('critical')">Critical</button>
            <button type="button" class="dq-st-btn ${prioFilter === 'high' ? 'active st-review' : ''}" onclick="setSilverPrioFilter('high')">High</button>
            <button type="button" class="dq-st-btn ${prioFilter === 'medium' ? 'active st-pass' : ''}" onclick="setSilverPrioFilter('medium')">Medium</button>
          </div>
          <button type="button" class="task-mini-btn" onclick="setAllSilverToggles(true)">Expand</button>
          <button type="button" class="task-mini-btn" onclick="setAllSilverToggles(false)">Collapse</button>
        ` : ''}
      </div>
    </div>

    ${viewMode === 'one' ? `
    <!-- 9-STEP ADHD DIMENSION STEPPER -->
    <div class="dq-dim-stepper" role="tablist" aria-label="Silver quality dimensions">
      ${steps.map((dim, idx) => {
        const st = statusOf(dim.id);
        return `<button type="button" role="tab" aria-selected="${idx === activeIdx ? 'true' : 'false'}" aria-controls="sqlLayerContent" class="dq-step-pill ${idx === activeIdx ? 'active' : ''}" onclick="setSilverActiveDim(${idx})">
          <span class="dq-dot st-${st}"></span>
          <span>${dim.num}. ${shortChip[idx] || escXml(dim.shortName)}</span>
        </button>`;
      }).join('')}
    </div>` : ''}

    <!-- ACTIVE DIMENSION CARD(S) -->
    <div class="sql-step-list">
      ${visibleDims.map(dim => {
        const st = statusOf(dim.id);
        const dimIdx = steps.findIndex(x => x.id === dim.id);
        const cardCls = st === 'pass' ? 'done' : st === 'fail' ? 'st-fail-border' : st === 'review' ? 'st-review-border' : '';
        return `
        <article id="dq-dim-${dim.id}" class="sql-step-card dq-dim-card ${cardCls}" style="${viewMode === 'one' ? 'border-color:var(--border-strong);' : ''}">
          <div class="sql-step-head" style="${viewMode === 'one' && st === 'pass' ? 'opacity:1;border-bottom:1px solid var(--border);padding:13px 16px;' : ''}">
            <div class="sql-step-left">
              <input type="checkbox" class="sql-step-check" ${st === 'pass' ? 'checked' : ''} onchange="setSilverDimStatus('${dim.id}', this.checked ? 'pass' : 'pending')" aria-label="Mark ${escXml(dim.codeTag)} passed" />
              <div>
                <div class="sql-step-title">
                  <span class="medallion-pill pill-silver">${dim.codeTag}</span>
                  <span class="dq-prio prio-${dim.priority}"><span class="dq-dot"></span>${prioLabel[dim.priority]}</span>
                  <span class="dq-expect-pill">${escXml(dim.expect)}</span>
                  <span class="sql-step-title-txt" style="${viewMode === 'one' ? 'text-decoration:none;color:var(--text);' : ''}">${escXml(dim.title)}</span>
                </div>
                <div class="sql-step-why" style="${viewMode === 'one' ? 'display:block;' : ''}">${escXml(dim.why)}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="dq-status-group" role="group" aria-label="Status for ${escXml(dim.codeTag)}">
                ${['pending', 'pass', 'fail', 'review'].map(k => `
                  <button type="button" class="dq-st-btn ${st === k ? `active st-${k}` : ''}" onclick="setSilverDimStatus('${dim.id}', '${k}')">${statusLabel[k]}</button>
                `).join('')}
              </div>
              <button type="button" class="btn btn-sm" onclick="copySingleSqlStep(${dimIdx})">Copy (${dim.checks.length})</button>
            </div>
          </div>
          <div class="dq-toggle-list">
            ${dim.checks.map(sub => {
              const isOpen = viewMode === 'one'
                ? (state.sqlDqOpen[sub.code] !== false)
                : Boolean(state.sqlDqOpen && state.sqlDqOpen[sub.code]);
              return `
              <div class="dq-toggle-item ${isOpen ? 'open' : ''}">
                <div class="dq-toggle-bar">
                  <div class="dq-toggle-left" role="button" tabindex="0" onclick="toggleSilverSubCheck('${sub.code}')" onkeydown="if(event.key==='Enter'||event.key===' '){toggleSilverSubCheck('${sub.code}');}">
                    <svg class="dq-chev" viewBox="0 0 16 16" fill="none"><path d="M6 4L10.5 8L6 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    <span class="dq-sub-code">${escXml(sub.code)}</span>
                    <span class="dq-sub-title">${escXml(sub.title)}</span>
                  </div>
                  <div class="dq-toggle-actions">
                    <button type="button" class="task-mini-btn" onclick="logSilverSubCheck('${dim.id}', '${sub.code}')" title="Add to Run Log">+ Log</button>
                    <button type="button" class="task-mini-btn" onclick="copySilverSubCheck('${sub.code}')">Copy</button>
                  </div>
                </div>
                <div class="dq-toggle-body" style="${viewMode === 'one' && isOpen ? 'display:block;' : ''}">
                  <pre class="code-pre" style="${viewMode === 'one' ? 'display:block;' : ''}">${highlightSql(sub.sql)}</pre>
                </div>
              </div>`;
            }).join('')}
          </div>
          ${viewMode === 'one' ? `
          <div class="dq-one-nav">
            <button type="button" class="btn btn-sm" ${activeIdx === 0 ? 'disabled' : ''} onclick="setSilverActiveDim(${activeIdx - 1})">&larr; Prev Check</button>
            <span class="sec-meta">Check ${activeIdx} of ${steps.length - 1}</span>
            ${activeIdx < steps.length - 1
              ? `<button type="button" class="btn btn-sm btn-primary" onclick="passAndNextSilverDim('${dim.id}', ${activeIdx})">Pass &amp; Next &rarr;</button>`
              : `<button type="button" class="btn btn-sm btn-primary" onclick="setSilverDimStatus('${dim.id}', 'pass')">Mark Check 8 Passed</button>`}
          </div>` : ''}
        </article>`;
      }).join('')}
    </div>

    <!-- QUALITY CHECK RUN LOG -->
    <section id="dqRunLogSection" class="dq-section-card">
      <div class="dq-section-head">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="dq-section-title">Quality Check Run Log</span>
          <span class="sec-meta">${logRows.length} logged${logPass ? ` &middot; ${logPass} pass` : ''}${logFail ? ` &middot; ${logFail} fail` : ''}${logRev ? ` &middot; ${logRev} review` : ''}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="task-mini-btn" onclick="addSilverLogRow()">+ Add Row</button>
          <button type="button" class="task-mini-btn" onclick="copySilverRunLogMarkdown()">Notion .md</button>
          <button type="button" class="task-mini-btn" onclick="exportSilverRunLogCsv()">CSV</button>
          ${logRows.length ? `<button type="button" class="task-mini-btn" onclick="clearSilverLog()">Clear</button>` : ''}
        </div>
      </div>
      <div id="dqRunLogTableWrap">${renderSilverRunLogTableHtml()}</div>
    </section>

    <!-- COLLAPSIBLE DIMENSIONS AT A GLANCE -->
    <details class="dq-section-card dq-legend-details" ${state.sqlDqGlanceOpen ? 'open' : ''} ontoggle="toggleSilverPanel('glance', this)">
      <summary class="dq-section-head">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="dq-section-title">Quality Dimensions at a Glance (9)</span>
          <span class="sec-meta">Click to view summary table</span>
        </div>
        <span class="pb-chip">${passedDims}/${steps.length} Passed</span>
      </summary>
      <div class="dq-table-wrap">
        <table class="dq-table">
          <thead>
            <tr>
              <th style="width:40px;">#</th>
              <th>Dimension</th>
              <th>What It Catches</th>
              <th>Priority</th>
              <th>Expectation</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${steps.map((dim, idx) => {
              const st = statusOf(dim.id);
              return `
              <tr class="dq-glance-row" onclick="scrollToSilverDim('${dim.id}')">
                <td class="pb-cell-mono" style="font-weight:700;color:var(--text);">${dim.num}</td>
                <td style="font-weight:600;color:var(--text);">${escXml(dim.shortName)}</td>
                <td>${escXml(dim.catches)}</td>
                <td><span class="dq-prio prio-${dim.priority}"><span class="dq-dot"></span>${prioLabel[dim.priority]}</span></td>
                <td><span class="dq-expect-pill">${escXml(dim.expect)}</span></td>
                <td><span class="dq-status-pill st-${st}">${statusLabel[st]}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </details>

    <!-- COLLAPSIBLE PLACEHOLDER LEGEND -->
    <details class="dq-section-card dq-legend-details" ${state.sqlDqLegendOpen ? 'open' : ''} ontoggle="toggleSilverPanel('legend', this)">
      <summary class="dq-section-head">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="dq-section-title">Placeholder Legend (${SILVER_PLACEHOLDER_LEGEND.length} Replaceable Tokens)</span>
          <span class="sec-meta">Click to expand</span>
        </div>
        <span class="pb-chip">Reference</span>
      </summary>
      <div class="dq-table-wrap">
        <table class="dq-table">
          <thead>
            <tr>
              <th>Placeholder</th>
              <th>Replace With</th>
              <th>Example</th>
            </tr>
          </thead>
          <tbody>
            ${SILVER_PLACEHOLDER_LEGEND.map(([ph, desc, ex]) => `
            <tr>
              <td><span class="dq-legend-code">${escXml(ph)}</span></td>
              <td>${escXml(desc)}</td>
              <td class="pb-cell-mono" style="color:var(--text-muted);">${escXml(ex)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </details>

    <div class="sql-layer-nav">
      <div>
        <button type="button" class="btn btn-sm" onclick="setSqlLayer('bronze')">${escXml(meta.prevLabel)}</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm" onclick="setView('guide'); setGuideSub('checklist');">Workflow Guide &rarr;</button>
        <button type="button" class="btn btn-sm btn-primary" onclick="setSqlLayer('gold')">${escXml(meta.nextLabel)}</button>
      </div>
    </div>
  `;
}

function renderSqlLayerBody() {
  const meta = SQL_LAYER_META[state.sqlLayer] || SQL_LAYER_META.bronze;
  const steps = getSqlLayerSteps(state.sqlLayer, state.sqlDialect, state.sqlParams);
  const dialectLbl = state.sqlDialect === 'tsql' ? 'SQL Server (T-SQL)' : state.sqlDialect === 'postgres' ? 'PostgreSQL' : 'BigQuery';
  window.__activeSqlSteps = steps;

  const activeDom = typeof getActiveBusinessDomain === 'function' && state.businessDomain !== 'general' ? getActiveBusinessDomain() : null;
  const domStrip = activeDom ? `
    <div class="dom-banner-strip" style="margin-bottom:10px;">
      <span><strong>Active Domain: ${escXml(activeDom.name)}</strong> &mdash; SQL queries &amp; mapper pre-configured for <code>${escXml(activeDom.sqlParams.schema)}.${escXml(activeDom.sqlParams.table)}</code>.</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" class="task-mini-btn" onclick="copyAllDomainSql()">Copy Domain SQL</button>
      </div>
    </div>` : '';

  if (state.sqlLayer === 'silver') {
    document.getElementById('sqlLayerContent').innerHTML = domStrip + renderSilverTemplateBody(steps, meta, dialectLbl);
    return;
  }

  const pillCls = state.sqlLayer === 'bronze' ? 'pill-bronze' : 'pill-gold';
  const doneInLayer = steps.filter(s => state.sqlChecks[s.id]).length;
  const firstOpenId = (steps.find(s => !state.sqlChecks[s.id]) || {}).id || '';
  const domBonusSql = activeDom ? (activeDom.sqlPack || []).filter(q => q.layer === state.sqlLayer) : [];

  document.getElementById('sqlLayerContent').innerHTML = `${domStrip}
    <div class="sql-layer-banner">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
          <span class="medallion-pill ${pillCls}">${meta.badge}</span>
          <span class="sec-meta">${dialectLbl} · ${doneInLayer}/${steps.length} done</span>
        </div>
        <div class="sql-layer-title">${escXml(meta.title)}</div>
        <div class="sql-layer-desc">${escXml(meta.desc)} <span style="color:var(--accent-ui);font-weight:600;">${escXml(meta.rule)}</span></div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <button type="button" class="btn btn-sm btn-accent-soft" onclick="copySqlAiHelperPrompt()">AI Prompt</button>
        <button type="button" class="btn btn-sm" onclick="copySqlLayerScript()">Copy All ${steps.length}</button>
        <button type="button" class="btn btn-sm btn-primary" onclick="downloadSqlLayerScript()">Download .sql</button>
      </div>
    </div>

    <div class="sql-step-list">
      ${steps.map((st, idx) => {
        const isDone = Boolean(state.sqlChecks[st.id]);
        const isNext = !isDone && st.id === firstOpenId;
        return `
        <article class="sql-step-card ${isDone ? 'done' : ''} ${isNext ? 'next-up' : ''}">
          <div class="sql-step-head">
            <div class="sql-step-left">
              <input type="checkbox" class="sql-step-check" ${isDone ? 'checked' : ''} onchange="toggleSqlStepCheck('${st.id}', this.checked)" aria-label="Mark ${escXml(st.codeTag)} complete" />
              <div>
                <div class="sql-step-title">
                  <span class="medallion-pill ${pillCls}">${st.codeTag}</span>
                  ${isNext ? '<span class="next-up-pill">UP NEXT</span>' : ''}
                  <span class="sql-step-title-txt">${escXml(st.title)}</span>
                </div>
                <div class="sql-step-why">${escXml(st.why)}</div>
              </div>
            </div>
            <button type="button" class="btn btn-sm" onclick="copySingleSqlStep(${idx})">${isDone ? 'Copy' : 'Copy SQL'}</button>
          </div>
          <pre class="code-pre">${highlightSql(st.sql)}</pre>
          <div class="sql-step-foot">
            <span><strong>Goal:</strong> ${escXml(st.output)}</span>
            <span class="sql-tip"><strong>Tip:</strong> ${escXml(st.pitfall)}</span>
          </div>
        </article>`;
      }).join('')}
    </div>

    ${domBonusSql.length ? `
    <div style="margin-top:12px;display:flex;flex-direction:column;gap:10px;">
      <div class="sec-head" style="margin:0;">
        <span class="sec-label">${escXml(activeDom.badge)} Domain-Specific ${state.sqlLayer.toUpperCase()} SQL</span>
        <span class="sec-meta">Tailored to ${escXml(activeDom.name)}</span>
      </div>
      ${domBonusSql.map(q => {
        const qIdx = (activeDom.sqlPack || []).indexOf(q);
        return `
        <article class="sql-step-card">
          <div class="sql-step-head">
            <div class="sql-step-left">
              <div>
                <div class="sql-step-title">
                  <span class="medallion-pill ${pillCls}">${escXml(activeDom.badge)}</span>
                  <span class="sql-step-title-txt">${escXml(q.title)}</span>
                </div>
                <div class="sql-step-why">${escXml(q.why)}</div>
              </div>
            </div>
            <button type="button" class="btn btn-sm" onclick="copyDomainSql(${qIdx})">Copy SQL</button>
          </div>
          <pre class="code-pre">${highlightSql(q.sql)}</pre>
        </article>`;
      }).join('')}
    </div>` : ''}

    <div class="sql-layer-nav">
      <div>
        ${meta.prevLayer ? `<button type="button" class="btn btn-sm" onclick="setSqlLayer('${meta.prevLayer}')">${escXml(meta.prevLabel)}</button>` : `<button type="button" class="btn btn-sm" onclick="setView('guide'); setGuideSub('checklist');">&larr; Workflow Guide</button>`}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${state.sqlLayer === 'gold'
          ? `<button type="button" class="btn btn-sm btn-primary" onclick="jumpFromSqlToPowerQuery()">Next: Power Query (M) &rarr;</button>
             <button type="button" class="btn btn-sm btn-accent-soft" onclick="setView('dax'); setDaxSub('extract');">DAX &amp; Model &rarr;</button>`
          : `<button type="button" class="btn btn-sm btn-primary" onclick="setSqlLayer('${meta.nextLayer}')">${escXml(meta.nextLabel)}</button>`}
      </div>
    </div>
  `;
}

function setSilverViewMode(mode) {
  state.sqlDqViewMode = mode === 'all' ? 'all' : 'one';
  renderSqlLayerBody();
}

function setSilverActiveDim(idx) {
  state.sqlDqActiveDim = clamp(Number(idx) || 0, 0, 8);
  renderSqlLayerBody();
}

function passAndNextSilverDim(dimId, idx) {
  state.sqlDqStatus = state.sqlDqStatus || {};
  state.sqlDqStatus[dimId] = 'pass';
  state.sqlChecks[dimId] = true;
  state.sqlDqActiveDim = clamp((Number(idx) || 0) + 1, 0, 8);
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function setSilverPrioFilter(prio) {
  state.sqlDqPrioFilter = prio || 'all';
  if (state.sqlDqPrioFilter !== 'all') state.sqlDqViewMode = 'all';
  renderSqlLayerBody();
}

function toggleSilverSubCheck(code) {
  state.sqlDqOpen = state.sqlDqOpen || {};
  const currentOpen = state.sqlDqViewMode === 'one'
    ? (state.sqlDqOpen[code] !== false)
    : Boolean(state.sqlDqOpen[code]);
  state.sqlDqOpen[code] = !currentOpen;
  saveSqlHandbookToStorage();
  renderSqlLayerBody();
}

function setAllSilverToggles(openBool) {
  const steps = getSqlLayerSteps('silver', state.sqlDialect, state.sqlParams);
  state.sqlDqOpen = {};
  steps.forEach(dim => (dim.checks || []).forEach(sub => { state.sqlDqOpen[sub.code] = Boolean(openBool); }));
  saveSqlHandbookToStorage();
  renderSqlLayerBody();
}

function setSilverDimStatus(dimId, status) {
  state.sqlDqStatus = state.sqlDqStatus || {};
  state.sqlDqStatus[dimId] = status;
  state.sqlChecks[dimId] = (status === 'pass');
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function scrollToSilverDim(dimId) {
  const num = parseInt(String(dimId).replace(/\D/g, ''), 10);
  if (state.sqlDqViewMode === 'one' && !isNaN(num)) {
    state.sqlDqActiveDim = clamp(num, 0, 8);
    renderSqlLayerBody();
  } else if (state.sqlDqPrioFilter && state.sqlDqPrioFilter !== 'all') {
    state.sqlDqPrioFilter = 'all';
    renderSqlLayerBody();
  }
  const el = document.getElementById(`dq-dim-${dimId}`);
  if (el && typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function copySilverSubCheck(code) {
  const entry = (window.__activeSilverSubMap || {})[code];
  if (entry) copyText(entry.sub.sql, `Copied ${entry.sub.code}: ${entry.sub.title}`);
}

function todayIsoDate() {
  try { return new Date().toISOString().slice(0, 10); } catch (e) { return ''; }
}

function logSilverSubCheck(dimId, code) {
  const entry = (window.__activeSilverSubMap || {})[code];
  if (!entry) return;
  const p = getResolvedSqlParams(state.sqlParams);
  const tbl = (state.sqlParams.schema || state.sqlParams.table) ? p.fq : '';
  state.sqlDqLog = state.sqlDqLog || [];
  state.sqlDqLog.push({
    checkName: `${entry.sub.code}. ${entry.sub.title}`,
    dimension: entry.dim.dimension,
    table: tbl,
    status: state.sqlDqStatus[dimId] || 'review',
    rowsReturned: '',
    runDate: todayIsoDate(),
    resolved: false,
    notes: ''
  });
  saveSqlHandbookToStorage();
  renderSqlLayerBody();
  const sec = document.getElementById('dqRunLogSection');
  if (sec && typeof sec.scrollIntoView === 'function') sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  showToast(`Added "${entry.sub.code}" to Quality Check Run Log`);
}

function addSilverLogRow() {
  const p = getResolvedSqlParams(state.sqlParams);
  const tbl = (state.sqlParams.schema || state.sqlParams.table) ? p.fq : '';
  state.sqlDqLog = state.sqlDqLog || [];
  state.sqlDqLog.push({
    checkName: '',
    dimension: SILVER_DIMENSION_OPTIONS[0],
    table: tbl,
    status: 'pending',
    rowsReturned: '',
    runDate: todayIsoDate(),
    resolved: false,
    notes: ''
  });
  saveSqlHandbookToStorage();
  renderSqlLayerBody();
}

function updateSilverLogField(idx, field, val) {
  if (!state.sqlDqLog || !state.sqlDqLog[idx]) return;
  state.sqlDqLog[idx][field] = val;
  saveSqlHandbookToStorage();
  if (field === 'status' || field === 'resolved') renderSqlLayerBody();
}

function deleteSilverLogRow(idx) {
  if (!state.sqlDqLog) return;
  state.sqlDqLog.splice(idx, 1);
  saveSqlHandbookToStorage();
  renderSqlLayerBody();
}

function clearSilverLog() {
  state.sqlDqLog = [];
  saveSqlHandbookToStorage();
  renderSqlLayerBody();
  showToast('Cleared Quality Check Run Log');
}

function buildSilverRunLogMarkdown() {
  const rows = state.sqlDqLog || [];
  const labelMap = { pass: 'Pass', fail: 'Fail', review: 'Review', pending: 'Pending' };
  const escPipe = v => String(v ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const header = `| Check Name | Dimension | Table | Status | Rows Returned | Run Date | Resolved | Notes |\n| --- | --- | --- | --- | --- | --- | --- | --- |`;
  if (!rows.length) return header + '\n| (No checks logged yet) | — | — | Pending | 0 | — | No | — |';
  return header + '\n' + rows.map(r =>
    `| ${escPipe(r.checkName)} | ${escPipe(r.dimension)} | ${escPipe(r.table)} | ${labelMap[r.status] || 'Pending'} | ${escPipe(r.rowsReturned)} | ${escPipe(r.runDate)} | ${r.resolved ? 'Yes' : 'No'} | ${escPipe(r.notes)} |`
  ).join('\n');
}

function copySilverRunLogMarkdown() {
  copyText(buildSilverRunLogMarkdown(), 'Copied Quality Check Run Log as Notion Markdown!');
}

function exportSilverRunLogCsv() {
  const rows = state.sqlDqLog || [];
  const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    ['Check Name', 'Dimension', 'Table', 'Status', 'Rows Returned', 'Run Date', 'Resolved', 'Notes'].map(csvEsc).join(','),
    ...rows.map(r => [r.checkName, r.dimension, r.table, r.status, r.rowsReturned, r.runDate, r.resolved ? 'TRUE' : 'FALSE', r.notes].map(csvEsc).join(','))
  ];
  const slug = sanitizeSqlIdent(state.sqlParams.table, 'template').toLowerCase();
  const fname = `silver_dq_run_log_${slug}.csv`;
  downloadBlob(fname, new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
  showToast(`Exported ${fname}`);
}

