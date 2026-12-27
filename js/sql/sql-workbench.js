/* ============================================================================
   8C. SQL SERVER (T-SQL) METADATA EXTRACT, AI PROMPT & VISUAL DB ERD ENGINE
   ============================================================================ */
const SQL_SERVER_EXTRACT_QUERIES = [
  {
    id: 'sq_cols',
    badge: 'TAB 1',
    title: 'Tables & Columns',
    desc: 'Schemas, tables, column types, PK/FK flags, nullability & identity.',
    sql: `-- Tab 1: SQL Server Tables & Columns (excludes system tables & sysdiagrams)
-- SSMS Tip: Press Ctrl+Shift+C (Copy with Headers), then paste into Tab 1 box.
SELECT
    s.name AS [Schema Name],
    t.name AS [Table Name],
    c.name AS [Column Name],
    ty.name + CASE
        WHEN ty.name IN ('varchar', 'char', 'varbinary', 'binary')
            THEN '(' + CASE WHEN c.max_length = -1 THEN 'max' ELSE CAST(c.max_length AS VARCHAR(10)) END + ')'
        WHEN ty.name IN ('nvarchar', 'nchar')
            THEN '(' + CASE WHEN c.max_length = -1 THEN 'max' ELSE CAST(c.max_length / 2 AS VARCHAR(10)) END + ')'
        WHEN ty.name IN ('decimal', 'numeric')
            THEN '(' + CAST(c.precision AS VARCHAR(10)) + ',' + CAST(c.scale AS VARCHAR(10)) + ')'
        ELSE ''
    END AS [Data Type],
    CASE WHEN pk.column_id IS NOT NULL THEN 'TRUE' ELSE 'FALSE' END AS [Is PK],
    CASE WHEN EXISTS (
        SELECT 1
        FROM sys.foreign_key_columns fkc
        WHERE fkc.parent_object_id = c.object_id
          AND fkc.parent_column_id = c.column_id
    ) THEN 'TRUE' ELSE 'FALSE' END AS [Is FK],
    CASE WHEN c.is_nullable = 1 THEN 'TRUE' ELSE 'FALSE' END AS [Is Nullable],
    CASE WHEN c.is_identity = 1 THEN 'TRUE' ELSE 'FALSE' END AS [Is Identity]
FROM sys.tables t
INNER JOIN sys.schemas s
    ON t.schema_id = s.schema_id
INNER JOIN sys.columns c
    ON t.object_id = c.object_id
INNER JOIN sys.types ty
    ON c.user_type_id = ty.user_type_id
LEFT JOIN (
    SELECT ic.object_id, ic.column_id
    FROM sys.indexes i
    INNER JOIN sys.index_columns ic
        ON i.object_id = ic.object_id
       AND i.index_id = ic.index_id
    WHERE i.is_primary_key = 1
) pk
    ON c.object_id = pk.object_id
   AND c.column_id = pk.column_id
WHERE t.is_ms_shipped = 0
  AND t.name <> 'sysdiagrams'
ORDER BY
    s.name ASC,
    t.name ASC,
    c.column_id ASC;`
  },
  {
    id: 'sq_rels',
    badge: 'TAB 2',
    title: 'Foreign Keys & Relationships',
    desc: 'Child -> parent FK links, delete actions, disabled & untrusted checks.',
    sql: `-- Tab 2: SQL Server Foreign Keys & Relationships
SELECT
    fk.name AS [FK Name],
    sp.name AS [From Schema],
    tp.name AS [From Table],
    cp.name AS [From Column],
    sr.name AS [To Schema],
    tr.name AS [To Table],
    cr.name AS [To Column],
    fk.delete_referential_action_desc AS [Delete Action],
    CASE WHEN fk.is_disabled = 1 THEN 'TRUE' ELSE 'FALSE' END AS [Is Disabled],
    CASE WHEN fk.is_not_trusted = 1 THEN 'TRUE' ELSE 'FALSE' END AS [Is Not Trusted]
FROM sys.foreign_keys fk
INNER JOIN sys.foreign_key_columns fkc
    ON fk.object_id = fkc.constraint_object_id
INNER JOIN sys.tables tp
    ON fkc.parent_object_id = tp.object_id
INNER JOIN sys.schemas sp
    ON tp.schema_id = sp.schema_id
INNER JOIN sys.columns cp
    ON fkc.parent_object_id = cp.object_id
   AND fkc.parent_column_id = cp.column_id
INNER JOIN sys.tables tr
    ON fkc.referenced_object_id = tr.object_id
INNER JOIN sys.schemas sr
    ON tr.schema_id = sr.schema_id
INNER JOIN sys.columns cr
    ON fkc.referenced_object_id = cr.object_id
   AND fkc.referenced_column_id = cr.column_id
WHERE tp.is_ms_shipped = 0
ORDER BY
    sp.name ASC,
    tp.name ASC,
    fk.name ASC;`
  },
  {
    id: 'sq_meta',
    badge: 'TAB 3',
    title: 'Row Counts & Views (Optional)',
    desc: 'Live table row counts, clustered-index check (heaps) & existing views.',
    sql: `-- Tab 3: Table Row Counts, Heap Detection & Existing Views (Optional)
SELECT
    s.name AS [Schema Name],
    t.name AS [Object Name],
    'TABLE' AS [Object Type],
    SUM(CASE WHEN p.index_id IN (0, 1) THEN p.rows ELSE 0 END) AS [Row Count],
    CASE WHEN MAX(CASE WHEN p.index_id = 1 THEN 1 ELSE 0 END) = 1 THEN 'TRUE' ELSE 'FALSE' END AS [Has Clustered Index]
FROM sys.tables t
INNER JOIN sys.schemas s
    ON t.schema_id = s.schema_id
INNER JOIN sys.partitions p
    ON t.object_id = p.object_id
WHERE t.is_ms_shipped = 0
  AND t.name <> 'sysdiagrams'
GROUP BY s.name, t.name
UNION ALL
SELECT
    s.name AS [Schema Name],
    v.name AS [Object Name],
    'VIEW' AS [Object Type],
    NULL AS [Row Count],
    NULL AS [Has Clustered Index]
FROM sys.views v
INNER JOIN sys.schemas s
    ON v.schema_id = s.schema_id
WHERE v.is_ms_shipped = 0
ORDER BY [Object Type] ASC, [Schema Name] ASC, [Object Name] ASC;`
  },
  {
    id: 'sq_idx',
    badge: 'BONUS',
    title: 'Indexes & Heaps Check',
    desc: 'Primary keys, unique indexes & key columns (SQL Server 2012+ safe).',
    sql: `-- Bonus Tab 4: Indexes, PKs & Key Columns (works on SQL Server 2012 - 2022)
SELECT
    s.name AS [Schema Name],
    t.name AS [Table Name],
    COALESCE(i.name, '(HEAP)') AS [Index Name],
    i.type_desc AS [Index Type],
    CASE WHEN i.is_primary_key = 1 THEN 'TRUE' ELSE 'FALSE' END AS [Is Primary Key],
    CASE WHEN i.is_unique = 1 THEN 'TRUE' ELSE 'FALSE' END AS [Is Unique],
    STUFF((
        SELECT ', ' + c.name
        FROM sys.index_columns ic
        INNER JOIN sys.columns c
            ON ic.object_id = c.object_id
           AND ic.column_id = c.column_id
        WHERE ic.object_id = i.object_id
          AND ic.index_id = i.index_id
          AND ic.is_included_column = 0
        ORDER BY ic.key_ordinal
        FOR XML PATH(''), TYPE
    ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') AS [Key Columns]
FROM sys.indexes i
INNER JOIN sys.tables t
    ON i.object_id = t.object_id
INNER JOIN sys.schemas s
    ON t.schema_id = s.schema_id
WHERE t.is_ms_shipped = 0
  AND t.name <> 'sysdiagrams'
ORDER BY s.name ASC, t.name ASC, i.index_id ASC;`
  }
];

function getSqlExtractSampleForDomain(domainId) {
  const id = domainId || state.businessDomain || 'general';
  if (id === 'bpo') {
    return {
      cols: [
        'Schema Name\tTable Name\tColumn Name\tData Type\tIs PK\tIs FK\tIs Nullable\tIs Identity',
        'gold\tfact_Interactions\tinteraction_key\tbigint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tfact_Interactions\tinteraction_id\tvarchar(40)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Interactions\tdate_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
        'gold\tfact_Interactions\tlob_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
        'gold\tfact_Interactions\tagent_key\tint\tFALSE\tTRUE\tTRUE\tFALSE',
        'gold\tfact_Interactions\thandle_seconds\tint\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Interactions\tis_within_sla\tbit\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Interactions\tcsat_score\tdecimal(4,2)\tFALSE\tFALSE\tTRUE\tFALSE',
        'gold\tfact_Interactions\tchannel\tvarchar(24)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Date\tdate_key\tint\tTRUE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Date\tfull_date\tdate\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Date\tyear_month\tchar(7)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_LOB\tlob_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tdim_LOB\tclient_name\tnvarchar(120)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_LOB\tsla_target_pct\tdecimal(5,2)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Agent\tagent_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tdim_Agent\tsite_country\tvarchar(40)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Agent\tlanguage_skill\tnvarchar(40)\tFALSE\tFALSE\tFALSE\tFALSE',
        'bronze\tstg_acd_calls\tcall_ref\tvarchar(60)\tFALSE\tFALSE\tTRUE\tFALSE',
        'bronze\tstg_acd_calls\tcall_ts\tdatetime2\tFALSE\tFALSE\tTRUE\tFALSE',
        'bronze\tstg_acd_calls\tqueue_name\tnvarchar(max)\tFALSE\tFALSE\tTRUE\tFALSE'
      ].join('\n'),
      rels: [
        'FK Name\tFrom Schema\tFrom Table\tFrom Column\tTo Schema\tTo Table\tTo Column\tDelete Action\tIs Disabled\tIs Not Trusted',
        'FK_Interactions_Date\tgold\tfact_Interactions\tdate_key\tgold\tdim_Date\tdate_key\tNO_ACTION\tFALSE\tFALSE',
        'FK_Interactions_LOB\tgold\tfact_Interactions\tlob_key\tgold\tdim_LOB\tlob_key\tNO_ACTION\tFALSE\tFALSE',
        'FK_Interactions_Agent\tgold\tfact_Interactions\tagent_key\tgold\tdim_Agent\tagent_key\tNO_ACTION\tFALSE\tTRUE'
      ].join('\n'),
      meta: [
        'Schema Name\tObject Name\tObject Type\tRow Count\tHas Clustered Index',
        'gold\tfact_Interactions\tTABLE\t2485320\tTRUE',
        'gold\tdim_Date\tTABLE\t3287\tTRUE',
        'gold\tdim_LOB\tTABLE\t28\tTRUE',
        'gold\tdim_Agent\tTABLE\t1640\tTRUE',
        'bronze\tstg_acd_calls\tTABLE\t112400\tFALSE',
        'gold\tvw_ExecutiveSLA\tVIEW\tNULL\tNULL'
      ].join('\n')
    };
  }
  if (id === 'ecom') {
    return {
      cols: [
        'Schema Name\tTable Name\tColumn Name\tData Type\tIs PK\tIs FK\tIs Nullable\tIs Identity',
        'gold\tfact_Orders\torder_line_key\tbigint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tfact_Orders\torder_id\tvarchar(40)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Orders\torder_date_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
        'gold\tfact_Orders\tcustomer_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
        'gold\tfact_Orders\tproduct_key\tint\tFALSE\tTRUE\tTRUE\tFALSE',
        'gold\tfact_Orders\tnet_revenue\tdecimal(18,2)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Orders\tdiscount_amount\tdecimal(18,2)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Orders\tchannel\tvarchar(30)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Date\tdate_key\tint\tTRUE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Date\tfull_date\tdate\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Customer\tcustomer_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tdim_Customer\tcohort_month\tchar(7)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Customer\tcountry\tvarchar(40)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Product\tproduct_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tdim_Product\tcategory\tnvarchar(80)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Product\tunit_cost\tdecimal(18,2)\tFALSE\tFALSE\tFALSE\tFALSE',
        'bronze\traw_shopify_orders\tpayload_id\tvarchar(64)\tFALSE\tFALSE\tTRUE\tFALSE',
        'bronze\traw_shopify_orders\torder_ts\tdatetime2\tFALSE\tFALSE\tTRUE\tFALSE',
        'bronze\traw_shopify_orders\tline_json\tnvarchar(max)\tFALSE\tFALSE\tTRUE\tFALSE'
      ].join('\n'),
      rels: [
        'FK Name\tFrom Schema\tFrom Table\tFrom Column\tTo Schema\tTo Table\tTo Column\tDelete Action\tIs Disabled\tIs Not Trusted',
        'FK_Orders_Date\tgold\tfact_Orders\torder_date_key\tgold\tdim_Date\tdate_key\tNO_ACTION\tFALSE\tFALSE',
        'FK_Orders_Customer\tgold\tfact_Orders\tcustomer_key\tgold\tdim_Customer\tcustomer_key\tNO_ACTION\tFALSE\tFALSE',
        'FK_Orders_Product\tgold\tfact_Orders\tproduct_key\tgold\tdim_Product\tproduct_key\tNO_ACTION\tFALSE\tTRUE'
      ].join('\n'),
      meta: [
        'Schema Name\tObject Name\tObject Type\tRow Count\tHas Clustered Index',
        'gold\tfact_Orders\tTABLE\t892410\tTRUE',
        'gold\tdim_Date\tTABLE\t3287\tTRUE',
        'gold\tdim_Customer\tTABLE\t148200\tTRUE',
        'gold\tdim_Product\tTABLE\t4210\tTRUE',
        'bronze\traw_shopify_orders\tTABLE\t95400\tFALSE',
        'gold\tvw_CohortRevenue\tVIEW\tNULL\tNULL'
      ].join('\n')
    };
  }
  if (id === 'hr') {
    return {
      cols: [
        'Schema Name\tTable Name\tColumn Name\tData Type\tIs PK\tIs FK\tIs Nullable\tIs Identity',
        'gold\tfact_Attrition\temployee_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tfact_Attrition\temployee_number\tvarchar(20)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Attrition\tjob_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
        'gold\tfact_Attrition\tdemographics_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
        'gold\tfact_Attrition\twork_cond_key\tint\tFALSE\tTRUE\tTRUE\tFALSE',
        'gold\tfact_Attrition\thire_date\tdate\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Attrition\tmonthly_income\tdecimal(12,2)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tfact_Attrition\tis_attrition\tbit\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Job\tjob_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tdim_Job\tdepartment\tnvarchar(80)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Job\tjob_role\tnvarchar(100)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Demographics\tdemographics_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tdim_Demographics\tage_band\tvarchar(20)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_Demographics\tgender\tvarchar(16)\tFALSE\tFALSE\tFALSE\tFALSE',
        'gold\tdim_WorkCondition\twork_cond_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
        'gold\tdim_WorkCondition\tovertime\tvarchar(10)\tFALSE\tFALSE\tFALSE\tFALSE',
        'bronze\tstg_hris_roster\temp_code\tvarchar(24)\tFALSE\tFALSE\tTRUE\tFALSE',
        'bronze\tstg_hris_roster\tnotes_raw\tnvarchar(max)\tFALSE\tFALSE\tTRUE\tFALSE'
      ].join('\n'),
      rels: [
        'FK Name\tFrom Schema\tFrom Table\tFrom Column\tTo Schema\tTo Table\tTo Column\tDelete Action\tIs Disabled\tIs Not Trusted',
        'FK_Attr_Job\tgold\tfact_Attrition\tjob_key\tgold\tdim_Job\tjob_key\tNO_ACTION\tFALSE\tFALSE',
        'FK_Attr_Demo\tgold\tfact_Attrition\tdemographics_key\tgold\tdim_Demographics\tdemographics_key\tNO_ACTION\tFALSE\tFALSE',
        'FK_Attr_WorkCond\tgold\tfact_Attrition\twork_cond_key\tgold\tdim_WorkCondition\twork_cond_key\tNO_ACTION\tTRUE\tTRUE'
      ].join('\n'),
      meta: [
        'Schema Name\tObject Name\tObject Type\tRow Count\tHas Clustered Index',
        'gold\tfact_Attrition\tTABLE\t14700\tTRUE',
        'gold\tdim_Job\tTABLE\t42\tTRUE',
        'gold\tdim_Demographics\tTABLE\t64\tTRUE',
        'gold\tdim_WorkCondition\tTABLE\t24\tTRUE',
        'bronze\tstg_hris_roster\tTABLE\t15210\tFALSE',
        'gold\tvw_AttritionSummary\tVIEW\tNULL\tNULL'
      ].join('\n')
    };
  }
  return {
    cols: [
      'Schema Name\tTable Name\tColumn Name\tData Type\tIs PK\tIs FK\tIs Nullable\tIs Identity',
      'gold\tfact_Sales\tsales_key\tbigint\tTRUE\tFALSE\tFALSE\tTRUE',
      'gold\tfact_Sales\torder_id\tvarchar(30)\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tfact_Sales\torder_date_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
      'gold\tfact_Sales\tcustomer_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
      'gold\tfact_Sales\tproduct_key\tint\tFALSE\tTRUE\tTRUE\tFALSE',
      'gold\tfact_Sales\tregion_key\tint\tFALSE\tTRUE\tFALSE\tFALSE',
      'gold\tfact_Sales\tsales_amount\tdecimal(18,2)\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tfact_Sales\tcost_amount\tdecimal(18,2)\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tfact_Sales\tquantity\tint\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Date\tdate_key\tint\tTRUE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Date\tfull_date\tdate\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Date\tyear_num\tint\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Date\tmonth_name\tvarchar(15)\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Customer\tcustomer_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
      'gold\tdim_Customer\tcustomer_name\tnvarchar(120)\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Customer\tsegment\tvarchar(40)\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Product\tproduct_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
      'gold\tdim_Product\tproduct_name\tnvarchar(120)\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Product\tcategory\tnvarchar(60)\tFALSE\tFALSE\tFALSE\tFALSE',
      'gold\tdim_Region\tregion_key\tint\tTRUE\tFALSE\tFALSE\tTRUE',
      'gold\tdim_Region\tcountry\tnvarchar(60)\tFALSE\tFALSE\tFALSE\tFALSE',
      'bronze\tcrm_sales_details\tsls_ord_num\tvarchar(50)\tFALSE\tFALSE\tTRUE\tFALSE',
      'bronze\tcrm_sales_details\tsls_order_dt\tint\tFALSE\tFALSE\tTRUE\tFALSE',
      'bronze\tcrm_sales_details\tsls_sales\tdecimal(18,2)\tFALSE\tFALSE\tTRUE\tFALSE',
      'bronze\tcrm_sales_details\tsls_notes\tnvarchar(max)\tFALSE\tFALSE\tTRUE\tFALSE'
    ].join('\n'),
    rels: [
      'FK Name\tFrom Schema\tFrom Table\tFrom Column\tTo Schema\tTo Table\tTo Column\tDelete Action\tIs Disabled\tIs Not Trusted',
      'FK_Sales_Date\tgold\tfact_Sales\torder_date_key\tgold\tdim_Date\tdate_key\tNO_ACTION\tFALSE\tFALSE',
      'FK_Sales_Customer\tgold\tfact_Sales\tcustomer_key\tgold\tdim_Customer\tcustomer_key\tNO_ACTION\tFALSE\tFALSE',
      'FK_Sales_Product\tgold\tfact_Sales\tproduct_key\tgold\tdim_Product\tproduct_key\tNO_ACTION\tFALSE\tTRUE',
      'FK_Sales_Region\tgold\tfact_Sales\tregion_key\tgold\tdim_Region\tregion_key\tNO_ACTION\tFALSE\tFALSE'
    ].join('\n'),
    meta: [
      'Schema Name\tObject Name\tObject Type\tRow Count\tHas Clustered Index',
      'gold\tfact_Sales\tTABLE\t1248500\tTRUE',
      'gold\tdim_Date\tTABLE\t3287\tTRUE',
      'gold\tdim_Customer\tTABLE\t18420\tTRUE',
      'gold\tdim_Product\tTABLE\t1290\tTRUE',
      'gold\tdim_Region\tTABLE\t14\tTRUE',
      'bronze\tcrm_sales_details\tTABLE\t64230\tFALSE',
      'gold\tvw_ExecutiveSales\tVIEW\tNULL\tNULL'
    ].join('\n')
  };
}

function cleanSsmsVal(v) {
  const s = String(v === undefined || v === null ? '' : v).trim();
  if (!s || /^null$/i.test(s)) return '';
  return s.replace(/^\[/, '').replace(/\]$/, '').trim();
}

function fmtCompactRows(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '';
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
  return String(Math.round(n));
}

function parseSqlServerModel() {
  const colRows = parseTabularPaste(state.sqlPasteCols);
  const relRows = parseTabularPaste(state.sqlPasteRels);
  const metaRows = parseTabularPaste(state.sqlPasteMeta);

  const tablesMap = new Map();
  const ensureTable = (schemaRaw, nameRaw) => {
    const schema = cleanSsmsVal(schemaRaw) || 'dbo';
    const name = cleanSsmsVal(nameRaw);
    if (!name) return null;
    const fullName = `${schema}.${name}`;
    if (!tablesMap.has(fullName)) {
      tablesMap.set(fullName, {
        fullName,
        schema,
        name,
        columns: [],
        rowCount: null,
        objectType: 'TABLE',
        hasClustered: null,
        role: 'table'
      });
    }
    return tablesMap.get(fullName);
  };

  const columns = [];
  for (const r of colRows) {
    const schema = cleanSsmsVal(r.schemaname || r.schema || r.tableschema || '') || 'dbo';
    const table = cleanSsmsVal(r.tablename || r.table || r.objectname || '');
    const col = cleanSsmsVal(r.columnname || r.column || r.name || '');
    if (!table || !col) continue;
    const fullTable = `${schema}.${table}`;
    const item = {
      schema,
      table,
      fullTable,
      name: col,
      dataType: cleanSsmsVal(r.datatype || r.type || 'sql_variant') || 'sql_variant',
      isPk: toBool(r.ispk || r.isprimarykey || r.pk),
      isFk: toBool(r.isfk || r.isforeignkey || r.fk),
      isNullable: r.isnullable === '' || r.isnullable === undefined ? false : toBool(r.isnullable),
      isIdentity: toBool(r.isidentity)
    };
    columns.push(item);
    ensureTable(schema, table).columns.push(item);
  }

  const relationships = [];
  const fkColKeys = new Set();
  for (const r of relRows) {
    const fromSchema = cleanSsmsVal(r.fromschema || r.parentschema || '') || 'dbo';
    const fromTable = cleanSsmsVal(r.fromtable || r.parenttable || '');
    const fromColumn = cleanSsmsVal(r.fromcolumn || r.parentcolumn || '');
    const toSchema = cleanSsmsVal(r.toschema || r.referencedschema || '') || 'dbo';
    const toTable = cleanSsmsVal(r.totable || r.referencedtable || '');
    const toColumn = cleanSsmsVal(r.tocolumn || r.referencedcolumn || '');
    if (!fromTable || !toTable) continue;
    const fromFull = `${fromSchema}.${fromTable}`;
    const toFull = `${toSchema}.${toTable}`;
    const rel = {
      fkName: cleanSsmsVal(r.fkname || r.constraintname || r.relationship || '') || `FK_${fromTable}_${toTable}`,
      fromSchema,
      fromTable,
      fromFull,
      fromColumn,
      toSchema,
      toTable,
      toFull,
      toColumn,
      deleteAction: cleanSsmsVal(r.deleteaction || r.deletereferentialactiondesc || 'NO_ACTION') || 'NO_ACTION',
      isDisabled: toBool(r.isdisabled || r.disabled),
      isNotTrusted: toBool(r.isnottrusted || r.untrusted)
    };
    relationships.push(rel);
    ensureTable(fromSchema, fromTable);
    ensureTable(toSchema, toTable);
    if (fromColumn) fkColKeys.add(`${fromFull}.${fromColumn}`);
  }
  for (const c of columns) {
    if (fkColKeys.has(`${c.fullTable}.${c.name}`)) c.isFk = true;
  }

  for (const r of metaRows) {
    const schema = cleanSsmsVal(r.schemaname || r.schema || '') || 'dbo';
    const name = cleanSsmsVal(r.objectname || r.tablename || r.table || r.name || '');
    if (!name) continue;
    const tObj = ensureTable(schema, name);
    if (!tObj) continue;
    const objType = (cleanSsmsVal(r.objecttype || r.type || 'TABLE') || 'TABLE').toUpperCase();
    if (objType.includes('VIEW')) tObj.objectType = 'VIEW';
    const rcRaw = cleanSsmsVal(r.rowcount || r.rows || '');
    if (rcRaw !== '' && !Number.isNaN(Number(rcRaw.replace(/,/g, '')))) {
      tObj.rowCount = Number(rcRaw.replace(/,/g, ''));
    }
    const hcRaw = cleanSsmsVal(r.hasclusteredindex || r.clustered || '');
    if (hcRaw !== '') tObj.hasClustered = toBool(hcRaw);
  }

  const outCount = new Map();
  const inCount = new Map();
  for (const rel of relationships) {
    outCount.set(rel.fromFull, (outCount.get(rel.fromFull) || 0) + 1);
    inCount.set(rel.toFull, (inCount.get(rel.toFull) || 0) + 1);
  }

  const tables = Array.from(tablesMap.values());
  for (const t of tables) {
    const lowN = t.name.toLowerCase();
    const lowS = t.schema.toLowerCase();
    const override = state.sqlErdRoles && state.sqlErdRoles[t.fullName];
    if (override) {
      t.role = override;
    } else if (t.objectType === 'VIEW' || /^(vw_|v_)/i.test(lowN)) {
      t.role = 'view';
    } else if (/^(bridge_|brg_)/i.test(lowN) || /^bridge$/i.test(lowS)) {
      t.role = 'bridge';
    } else if (/^(fact|facts|fct)$/i.test(lowS) || /^(fact_|fct_|f_)/i.test(lowN)) {
      t.role = 'fact';
    } else if (lowN === 'date' || lowN === 'calendar' || /^(dim_)?(date|calendar)/i.test(lowN)) {
      t.role = 'date';
    } else if (/^(dim|dims|dimension|dimensions|ref|reference|lkp|lookup)$/i.test(lowS) || /^(dim_|d_|ref_|lkp_)/i.test(lowN)) {
      t.role = 'dim';
    } else if (/bronze|raw|stg|staging/.test(lowS)) {
      t.role = 'bronze';
    } else if (/silver|clean|int/.test(lowS)) {
      t.role = 'silver';
    } else if ((outCount.get(t.fullName) || 0) >= 2 && (inCount.get(t.fullName) || 0) === 0) {
      t.role = 'fact';
    } else if ((inCount.get(t.fullName) || 0) >= 1) {
      t.role = 'dim';
    } else if (/gold|mart|dw|dwh/.test(lowS)) {
      t.role = 'gold';
    } else {
      t.role = 'table';
    }
  }

  return {
    tables,
    columns,
    relationships,
    views: tables.filter(t => t.role === 'view'),
    schemas: [...new Set(tables.map(t => t.schema))]
  };
}

function auditSqlServerModel(model) {
  const findings = [];
  let score = 100;

  if (!model.tables.length) {
    return {
      score: 0,
      findings: [{
        sev: 'info',
        title: 'No SQL Server Schema Pasted Yet',
        desc: 'Run the sys.* queries in SSMS / Azure Data Studio and paste Tabs 1–3, or click Sample.'
      }]
    };
  }

  const tableNodes = model.tables.filter(t => t.objectType !== 'VIEW' && t.columns.length > 0);
  const noPk = tableNodes.filter(t => !t.columns.some(c => c.isPk));
  if (noPk.length) {
    score -= Math.min(20, noPk.length * 8);
    findings.push({
      sev: 'crit',
      actionType: 'ai_audit',
      title: `${noPk.length} Table(s) Missing a Primary Key`,
      desc: `No PK detected on: ${noPk.map(t => `[${t.schema}].[${t.name}]`).join(', ')}. Add a surrogate/natural PK in Silver/Gold to guarantee row grain and prevent fan-out joins.`
    });
  } else if (tableNodes.length) {
    findings.push({ sev: 'pass', title: 'Primary Keys Present', desc: `All ${tableNodes.length} tables with column metadata define a Primary Key.` });
  }

  const disabledFks = model.relationships.filter(r => r.isDisabled);
  const untrustedFks = model.relationships.filter(r => !r.isDisabled && r.isNotTrusted);
  if (disabledFks.length) {
    score -= Math.min(20, disabledFks.length * 10);
    findings.push({
      sev: 'crit',
      actionType: 'ai_audit',
      title: `${disabledFks.length} Disabled Foreign Key(s)`,
      desc: `Found: ${disabledFks.map(r => r.fkName).join(', ')}. Re-enable with ALTER TABLE ... WITH CHECK CHECK CONSTRAINT after cleaning orphans.`
    });
  }
  if (untrustedFks.length) {
    score -= Math.min(12, untrustedFks.length * 6);
    findings.push({
      sev: 'warn',
      actionType: 'ai_audit',
      title: `${untrustedFks.length} Untrusted Foreign Key(s)`,
      desc: `Optimizer cannot trust: ${untrustedFks.map(r => r.fkName).join(', ')}. Run WITH CHECK CHECK CONSTRAINT to verify data & restore join elimination.`
    });
  }
  if (model.relationships.length && !disabledFks.length && !untrustedFks.length) {
    findings.push({ sev: 'pass', title: 'Active Trusted Foreign Keys', desc: `All ${model.relationships.length} foreign keys are enabled and trusted.` });
  }

  const heaps = model.tables.filter(t => t.objectType !== 'VIEW' && t.hasClustered === false && (t.rowCount === null || t.rowCount > 0));
  if (heaps.length) {
    score -= Math.min(15, heaps.length * 6);
    findings.push({
      sev: 'warn',
      actionType: 'ai_audit',
      title: `${heaps.length} Heap Table(s) (No Clustered Index)`,
      desc: `Heaps found: ${heaps.map(t => `[${t.schema}].[${t.name}]${t.rowCount !== null ? ` (${fmtCompactRows(t.rowCount)} rows)` : ''}`).join(', ')}. Acceptable in Bronze staging; add a clustered index or CCI for Silver/Gold.`
    });
  }

  const nullableFks = model.columns.filter(c => c.isFk && c.isNullable);
  if (nullableFks.length) {
    score -= Math.min(12, nullableFks.length * 4);
    findings.push({
      sev: 'warn',
      actionType: 'ai_silver',
      title: `${nullableFks.length} Nullable Foreign Key Column(s)`,
      desc: `Risk of dropped rows on INNER JOIN: ${nullableFks.map(c => `${c.fullTable}.${c.name}`).slice(0, 5).join(', ')}. Map NULLs to an Unknown (-1) dimension member or use LEFT JOIN checks.`
    });
  }

  const maxCols = model.columns.filter(c => /\(max\)/i.test(c.dataType));
  if (maxCols.length) {
    score -= Math.min(8, maxCols.length * 3);
    findings.push({
      sev: 'info',
      actionType: 'ai_audit',
      title: `${maxCols.length} Unbounded (max) Column(s)`,
      desc: `Check actual length before Gold/Power BI import: ${maxCols.map(c => `${c.fullTable}.${c.name}`).slice(0, 4).join(', ')}.`
    });
  }

  const connected = new Set();
  model.relationships.forEach(r => { connected.add(r.fromFull); connected.add(r.toFull); });
  const isolated = model.tables.filter(t => t.objectType !== 'VIEW' && t.role !== 'bronze' && !connected.has(t.fullName));
  if (isolated.length) {
    findings.push({
      sev: 'info',
      actionType: 'ai_gold',
      title: `${isolated.length} Isolated Non-Bronze Table(s)`,
      desc: `No FKs linked to: ${isolated.map(t => t.fullName).slice(0, 5).join(', ')}. Confirm join keys for Gold Star Schema views.`
    });
  }

  const hasDateTbl = model.tables.some(t => t.role === 'date');
  const hasDateCol = model.columns.some(c => /date|time/i.test(c.dataType));
  if (!hasDateTbl && hasDateCol) {
    score -= 6;
    findings.push({
      sev: 'info',
      actionType: 'ai_gold',
      title: 'No dim_Date Table Detected',
      desc: 'Date columns exist without a dedicated dim_Date dimension table. Generate one in Gold for clean Power BI Time Intelligence.'
    });
  }

  return { score: clamp(score, 0, 100), findings };
}

function buildSqlErdSVG(model, pal, isDark, uidPrefix = 'sqlerd_', opts = {}) {
  return buildUnifiedErdSVG('sql', model, pal, isDark, uidPrefix, opts);
}

function summarizeSqlModel(model) {
  const facts = model.tables.filter(t => t.role === 'fact');
  const bronze = model.tables.filter(t => t.role === 'bronze');
  const primaryFact = facts[0] || model.tables.find(t => t.objectType !== 'VIEW' && t.columns.length > 0) || null;
  const primaryBronze = bronze[0] || null;
  const hasDate = model.tables.some(t => t.role === 'date');
  const issues = model.relationships.filter(r => r.isDisabled || r.isNotTrusted);
  return { facts, bronze, primaryFact, primaryBronze, hasDate, issues };
}

function getEffectiveSqlAiTask(model) {
  if (state.sqlAiTaskCustom) return state.sqlAiTask;
  const s = summarizeSqlModel(model);
  if (!model.tables.length) return 'Write SQL Server (T-SQL) queries tailored strictly to the tables and foreign keys I paste in Tab 1–3.';
  const targetTbl = s.primaryFact ? `[${s.primaryFact.schema}].[${s.primaryFact.name}]` : model.tables[0].fullName;
  const bronzeTbl = s.primaryBronze ? `[${s.primaryBronze.schema}].[${s.primaryBronze.name}]` : targetTbl;
  if (state.sqlAiGoal === 'silver_dq') {
    return `Write Silver-layer SQL Server data quality CHECK queries (SELECT only, zero DDL/DML) for ${bronzeTbl} covering NULL/duplicate keys, string trimming/casing, numeric range anomalies, date validity, and orphaned foreign keys.`;
  }
  if (state.sqlAiGoal === 'gold_star') {
    return `Design idempotent Gold Star Schema views (CREATE OR ALTER VIEW) anchored on ${targetTbl} with explicit column lists, surrogate/foreign keys, Unknown (-1) handling for nullable FKs, and a Power BI-ready grain check.`;
  }
  if (state.sqlAiGoal === 'kpi_sql') {
    return `Write executive analytical T-SQL queries (using CTEs and NULLIF safe division) against ${targetTbl} for totals, segment shares, rolling trends, top 10 breakdown, and YoY/benchmark variance.`;
  }
  return `Audit all pasted SQL Server tables, primary keys, foreign keys (${s.issues.length} disabled/untrusted detected), heaps, nullable FKs, and (max) columns — return a prioritized remediation script.`;
}

function buildSqlQuickPrompts(model) {
  const s = summarizeSqlModel(model);
  const t = s.primaryFact ? `[${s.primaryFact.schema}].[${s.primaryFact.name}]` : '[dbo].[your_table]';
  return [
    { label: 'Orphan FK Check', text: `Write orphan-key LEFT JOIN checks for every foreign key referencing or leaving ${t}.` },
    { label: 'Dedup CTE (ROW_NUMBER)', text: `Show a safe ROW_NUMBER() deduplication query previewing duplicates in ${t} before deleting or quarantining.` },
    { label: 'Re-trust Disabled FKs', text: 'Generate ALTER TABLE ... WITH CHECK CHECK CONSTRAINT commands and orphan-finder queries for every disabled/untrusted FK.' },
    { label: 'Gold dim_Date View', text: 'Create a pure T-SQL Gold dim_Date view (no recursive overflow) compatible with Power BI Mark as Date Table.' },
    { label: 'Indexing Recommendations', text: `Recommend clustered and covering non-clustered indexes for ${t} based on PKs, FKs, and date/filter columns.` }
  ];
}

function buildSqlAiPrompt(model) {
  const g = state.sqlAiGuardrails;
  const audit = auditSqlServerModel(model);
  const effectiveTask = getEffectiveSqlAiTask(model).trim();

  const schemaLines = model.tables.filter(t => t.columns.length > 0).map(t => {
    const rowMeta = t.rowCount !== null ? `, ${t.rowCount.toLocaleString()} rows` : '';
    const heapMeta = t.hasClustered === false ? ', HEAP' : '';
    const cols = t.columns.map(c => {
      const tags = [];
      if (c.isPk) tags.push('PK');
      if (c.isFk) tags.push('FK');
      if (c.isIdentity) tags.push('IDENTITY');
      tags.push(c.isNullable ? 'NULL' : 'NOT NULL');
      return `${c.name} (${c.dataType}, ${tags.join('/')})`;
    }).join(', ');
    return `- **[${t.schema}].[${t.name}]** [${t.role.toUpperCase()}${rowMeta}${heapMeta}]: ${cols}`;
  }).join('\n') || '- (No columns pasted yet — paste Tab 1 sys.tables/sys.columns output first)';

  const relLines = model.relationships.map(r => {
    const flags = [
      r.isDisabled ? 'DISABLED' : 'ENABLED',
      r.isNotTrusted ? 'UNTRUSTED' : 'TRUSTED',
      r.deleteAction !== 'NO_ACTION' ? `ON DELETE ${r.deleteAction}` : ''
    ].filter(Boolean).join(', ');
    return `- [${r.fromSchema}].[${r.fromTable}].[${r.fromColumn}] (*) -> [${r.toSchema}].[${r.toTable}].[${r.toColumn}] (1) | FK: ${r.fkName} | ${flags}`;
  }).join('\n') || '- (No foreign keys pasted yet)';

  const objLines = model.tables.filter(t => t.objectType === 'VIEW' || t.rowCount !== null).map(t => {
    const rc = t.rowCount !== null ? `${t.rowCount.toLocaleString()} rows` : 'VIEW';
    const idxNote = t.objectType === 'VIEW' ? '' : (t.hasClustered === false ? ' | HEAP (no clustered index)' : t.hasClustered === true ? ' | Clustered' : '');
    return `- [${t.schema}].[${t.name}] (${t.objectType} · ${rc}${idxNote})`;
  }).join('\n') || '- (Optional Tab 3 not provided)';

  const rules = [];
  if (g.strictSchema) rules.push('Use ONLY the exact [schema].[table] and column names listed below — never invent or guess columns.');
  if (g.safeDivide) rules.push('Guard every division with NULLIF(denominator, 0) and explicit CAST/DECIMAL conversion to avoid integer truncation.');
  if (g.ctes) rules.push('Structure complex queries with readable CTEs (WITH cte AS (...)) instead of deeply nested subqueries.');
  if (g.sargable) rules.push('Keep date/filter predicates SARGable (use >= start AND < next_day instead of wrapping columns in YEAR()/CAST()/FORMAT()).');
  if (g.explicitCols) rules.push('Never use SELECT * in Gold views or production queries; use explicit column lists and CREATE OR ALTER VIEW.');
  if (g.noDestructive) rules.push('Do NOT emit destructive DROP/TRUNCATE/DELETE/UPDATE statements on live tables without a SELECT preview or staging step.');

  const goalHeaders = {
    silver_dq: 'Write Silver-Layer Data Quality Check Queries (Read-Only SELECT)',
    gold_star: 'Design Gold Star Schema Views (Power BI Ready)',
    kpi_sql: 'Write Analytical & KPI T-SQL Queries',
    audit_opt: `Audit Schema Integrity, Foreign Keys & Indexing (Pre-Audit Score: ${audit.score}/100)`
  };
  const warnBlock = state.sqlAiGoal === 'audit_opt'
    ? '\nAutomated Pre-Audit Findings:\n' + (audit.findings.filter(f => f.sev === 'crit' || f.sev === 'warn').map(f => `- [${f.sev.toUpperCase()}] ${f.title}: ${f.desc}`).join('\n') || '- No critical/warning issues detected.')
    : '';

  const domCtx = (state.businessDomain !== 'general' && typeof getActiveBusinessDomain === 'function') ? getActiveBusinessDomain() : null;
  const domainNote = domCtx ? `\n### Business Domain Context (${domCtx.name})\n${domCtx.aiDomainNote}\n` : '';

  return `You are a Senior SQL Server (T-SQL) Data Engineer & BI Warehouse Architect.
${domainNote}
### Goal: ${goalHeaders[state.sqlAiGoal] || goalHeaders.silver_dq}
${effectiveTask}${warnBlock}

### Enterprise SQL Server (T-SQL) Standards
${rules.map((r, i) => `${i + 1}. ${r}`).join('\n') || '1. Return clean, commented T-SQL compatible with SQL Server 2016+.'}

### 1. SQL Server — Tables & Columns
${schemaLines}

### 2. SQL Server — Foreign Keys & Relationships
${relLines}

### 3. Existing Views & Object Sizes (Tab 3)
${objLines}

### Output Format Required
- Runnable, cleanly formatted T-SQL blocks with short comments explaining purpose and table grain
- Edge-case warnings (NULLs, duplicates, fan-out risk, or implicit conversion)
- A quick post-run verification SELECT query proving row counts match expected grain.`;
}

function renderSqlErdInspector(model) {
  const el = document.getElementById('sqlErdTableInspector');
  if (!el) return;
  if (!model.tables.length || state.sqlErdSelectedTable === '__NONE__') {
    el.style.display = 'none';
    return;
  }
  if (!state.sqlErdSelectedTable || !model.tables.some(t => t.fullName === state.sqlErdSelectedTable)) {
    const defTbl = model.tables.find(t => t.role === 'fact') || model.tables.find(t => t.columns.length > 0) || model.tables[0];
    state.sqlErdSelectedTable = defTbl ? defTbl.fullName : '';
  }
  const tbl = model.tables.find(t => t.fullName === state.sqlErdSelectedTable);
  if (!tbl) { el.style.display = 'none'; return; }

  const rels = model.relationships.filter(r => r.fromFull === tbl.fullName || r.toFull === tbl.fullName);
  const q = (state.sqlErdColFilter || '').trim().toLowerCase();
  const cols = tbl.columns.filter(c => !q || c.name.toLowerCase().includes(q) || c.dataType.toLowerCase().includes(q));
  const safeJs = tbl.fullName.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const rowBadge = tbl.rowCount !== null ? ` · ${tbl.rowCount.toLocaleString()} rows` : '';
  const idxBadge = tbl.hasClustered === false ? ' · HEAP' : tbl.hasClustered === true ? ' · Clustered' : '';

  el.style.display = 'flex';
  el.innerHTML = `
    <div class="erd-insp-head">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="role-tag role-${tbl.role}">${tbl.role.toUpperCase()}</span>
        <strong style="font-size:13px;">[${escXml(tbl.schema)}].[${escXml(tbl.name)}]</strong>
        <span class="sec-meta">${tbl.columns.length} cols · ${rels.length} FKs${rowBadge}${idxBadge}</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <input id="sqlErdColFilterInput" class="text-input" style="width:150px;padding:4px 8px;font-size:11px;" type="search" value="${escXml(state.sqlErdColFilter)}" placeholder="Filter columns..." oninput="setSqlErdColFilter(this.value)" />
        <button type="button" class="btn btn-sm btn-accent-soft" onclick="askSqlAiAboutTable('${escXml(safeJs)}')">Ask AI &rarr;</button>
        <button type="button" class="btn btn-sm" onclick="syncSqlFromExtract('${escXml(safeJs)}', 'silver')">Silver DQ &rarr;</button>
        <button type="button" class="btn btn-sm" onclick="syncSqlFromExtract('${escXml(safeJs)}', 'bronze')">Bronze</button>
        <button type="button" class="btn btn-sm" onclick="syncSqlFromExtract('${escXml(safeJs)}', 'gold')">Gold</button>
        <button type="button" class="btn btn-sm erd-btn-danger" onclick="deleteErdTable('sql','${escXml(safeJs)}')">Delete</button>
        <button type="button" class="task-mini-btn" onclick="selectSqlErdTable('__NONE__')">Hide</button>
      </div>
    </div>
    <div class="erd-edit-bar">
      <span class="erd-toolbar-lbl">Rename</span>
      <input id="sqlRenameSchema" class="text-input pb-cell-mono" type="text" value="${escXml(tbl.schema)}" style="width:76px;" aria-label="Rename schema" />
      <input id="sqlRenameTbl" class="text-input pb-cell-mono" type="text" value="${escXml(tbl.name)}" style="width:140px;" aria-label="Rename table" />
      <button type="button" class="btn btn-sm" onclick="renameErdTable('sql','${escXml(safeJs)}')">Save</button>
      <span class="erd-toolbar-lbl">Role</span>
      <select class="select-input" aria-label="Override table role" onchange="setErdTableRole('sql','${escXml(safeJs)}',this.value)">
        ${['fact', 'dim', 'date', 'bridge', 'bronze', 'silver', 'gold', 'view', 'table'].map(r => `<option value="${r}"${tbl.role === r ? ' selected' : ''}>${r.toUpperCase()}</option>`).join('')}
      </select>
      <span class="subtab-sep" aria-hidden="true"></span>
      <span class="erd-toolbar-lbl">+ Column</span>
      <input id="sqlAddColName" class="text-input pb-cell-mono" type="text" placeholder="column_name" style="width:124px;" />
      <select id="sqlAddColType" class="select-input">
        <option value="int">int</option><option value="bigint">bigint</option><option value="varchar(50)">varchar(50)</option><option value="nvarchar(120)">nvarchar(120)</option><option value="decimal(18,2)">decimal(18,2)</option><option value="date">date</option><option value="datetime2">datetime2</option><option value="bit">bit</option>
      </select>
      <label class="sec-meta" style="display:inline-flex;align-items:center;gap:3px;cursor:pointer;"><input type="checkbox" id="sqlAddColPk" />PK</label>
      <label class="sec-meta" style="display:inline-flex;align-items:center;gap:3px;cursor:pointer;"><input type="checkbox" id="sqlAddColFlag" />FK</label>
      <button type="button" class="btn btn-sm btn-primary" onclick="addErdColumn('sql','${escXml(safeJs)}')">+ Add</button>
    </div>
    ${rels.length ? `<div class="erd-insp-rels">${rels.map(r => {
      const rIdx = model.relationships.indexOf(r);
      return `<span class="erd-rel-chip-wrap">
        <span>${escXml(r.fromFull)}.${escXml(r.fromColumn)} (*) &rarr; ${escXml(r.toFull)}.${escXml(r.toColumn)} (1)</span>
        <button type="button" class="erd-flag-btn ${r.isDisabled ? 'on-warn' : 'on'}" onclick="toggleErdRelFlag('sql', ${rIdx}, 'disabled')" title="Enable/Disable FK">${r.isDisabled ? 'OFF' : 'ON'}</button>
        <button type="button" class="erd-flag-btn ${r.isNotTrusted ? 'on-warn' : ''}" onclick="toggleErdRelFlag('sql', ${rIdx}, 'trusted')" title="Toggle Trusted/Untrusted">${r.isNotTrusted ? 'UNTR' : 'TRST'}</button>
        <button type="button" class="erd-flag-btn del" onclick="deleteErdRel('sql', ${rIdx})" title="Delete FK">&times;</button>
      </span>`;
    }).join('')}</div>` : ''}
    ${cols.length ? `<div class="erd-insp-cols">${cols.map(c => {
      const safeCol = c.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      return `<div class="erd-col-chip" title="${escXml(c.name)} (${escXml(c.dataType)})">
        <span class="col-name">${escXml(c.name)}</span>
        <div class="erd-col-edit">
          <span class="col-meta" style="font-size:10.5px;">${escXml(c.dataType)}</span>
          <button type="button" class="erd-flag-btn ${c.isPk ? 'on' : ''}" onclick="toggleErdColFlag('sql','${escXml(safeJs)}','${escXml(safeCol)}','pk')" title="Toggle PK">PK</button>
          <button type="button" class="erd-flag-btn ${c.isFk ? 'on-warn' : ''}" onclick="toggleErdColFlag('sql','${escXml(safeJs)}','${escXml(safeCol)}','fk')" title="Toggle FK">FK</button>
          <button type="button" class="erd-flag-btn ${c.isNullable ? 'on-warn' : ''}" onclick="toggleErdColFlag('sql','${escXml(safeJs)}','${escXml(safeCol)}','null')" title="Toggle NULL">NULL</button>
          <button type="button" class="erd-flag-btn del" onclick="deleteErdColumn('sql','${escXml(safeJs)}','${escXml(safeCol)}')" title="Delete column">&times;</button>
        </div>
      </div>`;
    }).join('')}</div>` : `<div style="font-size:11px;color:var(--text-muted);">${tbl.columns.length ? 'No columns match filter.' : 'Paste Tab 1 columns or add a column above.'}</div>`}
  `;
}

function renderSqlWorkbench(pal) {
  const model = parseSqlServerModel();
  const audit = auditSqlServerModel(model);
  window.__lastSqlAuditFindings = audit.findings;

  const isLightUi = state.uiTheme === 'light';
  const scoreCol = audit.score >= 85
    ? (isLightUi ? '#000000' : '#ffffff')
    : audit.score >= 65
      ? (isLightUi ? '#52525b' : '#99b3ad')
      : (isLightUi ? '#71717a' : '#9797a2');

  const statsEl = document.getElementById('sqlStatsStrip');
  if (statsEl) {
    statsEl.innerHTML = `
      <button type="button" class="stat-chip stat-chip-btn" onclick="setSqlSub('erd')" title="Inspect tables in Visual ERD"><strong>${model.tables.length}</strong><span>Tables</span></button>
      <button type="button" class="stat-chip stat-chip-btn" onclick="setSqlSub('erd')" title="Inspect columns in Visual ERD"><strong>${model.columns.length}</strong><span>Cols</span></button>
      <button type="button" class="stat-chip stat-chip-btn" onclick="setSqlSub('erd')" title="Inspect foreign keys in Visual ERD"><strong>${model.relationships.length}</strong><span>FKs</span></button>
      <button type="button" class="stat-chip stat-chip-btn" onclick="setSqlSub('erd')" title="Views detected from Tab 3"><strong>${model.views.length}</strong><span>Views</span></button>
      <button type="button" class="stat-chip stat-chip-btn" onclick="setSqlSub('erd')" title="SQL Server schema health audit"><strong style="color:${scoreCol}">${audit.score}</strong><span>Health</span></button>
    `;
  }
  const stLine = document.getElementById('sqlExtractStatusLine');
  if (stLine) {
    const domShort = state.businessDomain !== 'general' && typeof getActiveBusinessDomain === 'function' ? getActiveBusinessDomain().short : 'Retail DWH';
    stLine.textContent = state.sqlExtractIsSample
      ? `Sample ${domShort} SQL Server schema loaded — run sys.* queries in SSMS and paste your real output anytime.`
      : (model.tables.length
        ? `Live SQL Server schema: ${model.tables.length} tables/views · ${model.columns.length} cols · ${model.relationships.length} FKs · ${model.schemas.join(', ')}`
        : 'Paste Tab 1–3 SSMS outputs below (Ctrl+Shift+C), or click Sample.');
  }

  if (state.sqlSub === 'extract') {
    const qList = document.getElementById('sqlExtractQueriesList');
    if (qList && !qList.dataset.rendered) {
      qList.innerHTML = SQL_SERVER_EXTRACT_QUERIES.map(q => `
        <div class="code-card">
          <div class="code-card-head">
            <div>
              <div class="code-card-title"><span class="slot-tag">${q.badge}</span> ${q.title}</div>
              <div class="code-card-sub">${q.desc}</div>
            </div>
            <button type="button" class="btn btn-sm" onclick="copySqlExtractQuery('${q.id}')">Copy SQL</button>
          </div>
          <pre class="code-pre">${highlightSql(q.sql)}</pre>
        </div>
      `).join('');
      qList.dataset.rendered = '1';
    }

    const syncTa = (id, val) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = val; };
    syncTa('sqlPasteCols', state.sqlPasteCols);
    syncTa('sqlPasteRels', state.sqlPasteRels);
    syncTa('sqlPasteMeta', state.sqlPasteMeta);
    const cCnt = document.getElementById('sqlPasteColsCount');
    const rCnt = document.getElementById('sqlPasteRelsCount');
    const mCnt = document.getElementById('sqlPasteMetaCount');
    if (cCnt) cCnt.textContent = `${model.columns.length} cols`;
    if (rCnt) rCnt.textContent = `${model.relationships.length} FKs`;
    if (mCnt) mCnt.textContent = `${model.tables.filter(t => t.rowCount !== null || t.objectType === 'VIEW').length} objects`;

    const badge = document.getElementById('sqlParseModeBadge');
    if (badge) {
      const sampleSrc = state.sqlPasteCols || state.sqlPasteRels || state.sqlPasteMeta;
      const fmt = sampleSrc ? (sampleSrc.includes('\t') ? 'TSV' : 'CSV') : '';
      badge.textContent = state.sqlExtractIsSample
        ? 'Sample Mode'
        : (model.tables.length ? `Live ${fmt} · ${model.tables.length} Objects` : 'Empty — Paste SSMS Output');
    }

    const preview = document.getElementById('sqlParsedSchemaPreview');
    if (preview) {
      if (!model.tables.length) {
        preview.innerHTML = '<span style="font-size:11px;color:var(--text-muted);">Detected [schema].[table] pills appear here once you paste SSMS outputs.</span>';
      } else {
        preview.innerHTML = model.tables.map(t => {
          const safeJs = t.fullName.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
          const metaTxt = t.rowCount !== null ? fmtCompactRows(t.rowCount) : (t.objectType === 'VIEW' ? 'view' : `${t.columns.length}c`);
          return `<button type="button" class="schema-table-pill" onclick="inspectSqlTableFromExtract('${escXml(safeJs)}')" title="Inspect [${escXml(t.schema)}].[${escXml(t.name)}] in Visual ERD">
            <span class="role-tag role-${t.role}">${t.role.toUpperCase()}</span>
            <span>${escXml(t.fullName)}</span>
            <span style="font-family:var(--font-mono);font-size:9.5px;color:var(--text-muted);">${metaTxt}</span>
          </button>`;
        }).join('');
      }
    }
  } else if (state.sqlSub === 'prompt') {
    document.querySelectorAll('#sqlAiGoalGroup .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.val === state.sqlAiGoal));
    const goalMeta = document.getElementById('sqlAiGoalMeta');
    if (goalMeta) goalMeta.textContent = model.tables.length ? `${model.tables.length} objects · T-SQL` : 'T-SQL · Schema-aware';

    const effective = getEffectiveSqlAiTask(model);
    if (!state.sqlAiTaskCustom) state.sqlAiTask = effective;
    const ta = document.getElementById('sqlAiTaskInput');
    if (ta && document.activeElement !== ta) ta.value = effective;
    const badge = document.getElementById('sqlAiTaskBadge');
    if (badge) badge.textContent = state.sqlAiTaskCustom ? 'Custom prompt' : (state.sqlExtractIsSample ? 'Sample default' : 'Auto-matched');

    const qp = buildSqlQuickPrompts(model);
    window.__sqlQuickPrompts = qp;
    const chipEl = document.getElementById('sqlAiQuickChips');
    if (chipEl) chipEl.innerHTML = qp.map((p, idx) => `<button type="button" class="goal-chip" onclick="applySqlQuickPrompt(${idx})">+ ${escXml(p.label)}</button>`).join('');

    const guardDefs = [
      { key: 'strictSchema', label: 'Exact [schema].[table] names only' },
      { key: 'safeDivide',   label: 'Use NULLIF(den, 0) safe division' },
      { key: 'ctes',         label: 'CTEs over nested subqueries' },
      { key: 'sargable',     label: 'SARGable date range predicates' },
      { key: 'explicitCols', label: 'Explicit columns / CREATE OR ALTER' },
      { key: 'noDestructive',label: 'No destructive DROP/DELETE directly' }
    ];
    const gg = document.getElementById('sqlAiGuardrailsGrid');
    if (gg) {
      gg.innerHTML = guardDefs.map(g => `
        <label class="check-pill">
          <input type="checkbox" ${state.sqlAiGuardrails[g.key] ? 'checked' : ''} onchange="toggleSqlAiGuardrail('${g.key}', this.checked)" />
          <span>${g.label}</span>
        </label>
      `).join('');
    }

    const promptText = buildSqlAiPrompt(model);
    const out = document.getElementById('sqlAssembledPrompt');
    if (out) out.value = promptText;
    const meta = document.getElementById('sqlPromptTokenMeta');
    if (meta) meta.textContent = `${promptText.length.toLocaleString()} chars · ~${Math.round(promptText.length / 4).toLocaleString()} tokens`;
  } else if (state.sqlSub === 'erd') {
    updateErdToolbarUI('sql');
    renderErdComposer('sql', model);
    const frame = document.getElementById('sqlErdPreview');
    if (frame) {
      frame.style.background = state.mode === 'dark' ? '#0a0a0a' : '#fbfbf5';
      frame.innerHTML = buildSqlErdSVG(model, pal, state.mode === 'dark', `sqlerdview_${state.mode}_`, { interactive: true });
    }
    attachErdDragHandlers('sql');
    renderSqlErdInspector(model);

    const r = 42, circ = 2 * Math.PI * r, fill = (circ * audit.score) / 100;
    const verdict = audit.score >= 85 ? 'Healthy Schema' : audit.score >= 65 ? 'Needs Cleanup' : 'Action Required';
    const box = document.getElementById('sqlAuditScoreBox');
    if (box) {
      box.innerHTML = `
        <div class="sec-label">DB Health Score</div>
        <div class="score-ring">
          <svg width="104" height="104" viewBox="0 0 104 104" style="position:absolute;inset:0;">
            <circle cx="52" cy="52" r="${r}" stroke="${isLightUi ? '#e4e4e7' : '#1e2c31'}" stroke-width="8" fill="none"/>
            <circle cx="52" cy="52" r="${r}" stroke="${scoreCol}" stroke-width="8" stroke-dasharray="${fill.toFixed(1)} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 52 52)" fill="none"/>
          </svg>
          <span class="score-num" style="color:${scoreCol}">${audit.score}</span>
        </div>
        <div style="font-size:12.5px;font-weight:700;">${verdict}</div>
        <div style="font-size:10.5px;color:var(--text-muted);line-height:1.4;">PK, FK, Heap &amp; Grain checks.</div>
        <button type="button" class="btn btn-sm btn-accent-soft" style="width:100%;margin-top:4px;" onclick="sendSqlWarningsToAi()">Send Warnings to AI</button>
      `;
    }
    const list = document.getElementById('sqlAuditFindingsList');
    if (list) {
      list.innerHTML = audit.findings.map((f, idx) => `
        <div class="audit-item">
          <span class="sev-dot sev-${f.sev}"></span>
          <div class="audit-body">
            <div class="audit-title">${escXml(f.title)}</div>
            <div class="audit-desc">${escXml(f.desc)}</div>
            ${f.actionType ? `<div class="audit-actions"><button type="button" class="task-mini-btn" onclick="sendSqlFindingToAi(${idx})">Fix with AI &rarr;</button></div>` : ''}
          </div>
        </div>
      `).join('');
    }
  }
}

// SQL Server Workbench actions & Medallion Bridge
function setSqlSub(sub) {
  if (!['extract', 'prompt', 'erd', 'medallion'].includes(sub)) return;
  state.sqlSub = sub;
  const sc = document.querySelector('#viewSql .stage-scroll');
  if (sc) sc.scrollTop = 0;
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function getCombinedSqlExtractQueries() {
  return SQL_SERVER_EXTRACT_QUERIES.slice(0, 3).map(q => q.sql).join('\n\n\n');
}

function copySqlExtractQuery(id) {
  const q = SQL_SERVER_EXTRACT_QUERIES.find(x => x.id === id);
  if (q) copyText(q.sql, `Copied ${q.badge}: ${q.title}`);
}

function copyAllSqlExtractQueries() {
  copyText(getCombinedSqlExtractQueries(), 'Copied all 3 SQL Server metadata queries — run in SSMS / Azure Data Studio');
}

function downloadAllSqlExtractQueries() {
  downloadBlob('sql-server-metadata-extractors.sql', new Blob([getCombinedSqlExtractQueries()], { type: 'text/sql;charset=utf-8' }));
  showToast('Downloaded sql-server-metadata-extractors.sql');
}

function loadSqlExtractSample() {
  const src = getSqlExtractSampleForDomain(state.businessDomain);
  state.sqlPasteCols = src.cols;
  state.sqlPasteRels = src.rels;
  state.sqlPasteMeta = src.meta;
  state.sqlExtractIsSample = true;
  state.sqlAiTaskCustom = false;
  state.sqlErdSelectedTable = '';
  state.sqlErdColFilter = '';
  state.sqlErdPositions = {};
  state.sqlErdRoles = {};
  state.sqlErdSelectedRel = -1;
  state.sqlErdComposer = '';
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast('Loaded sample SQL Server schema');
}

function clearSqlExtractPaste() {
  state.sqlPasteCols = '';
  state.sqlPasteRels = '';
  state.sqlPasteMeta = '';
  state.sqlExtractIsSample = false;
  state.sqlErdSelectedTable = '';
  state.sqlErdColFilter = '';
  state.sqlErdPositions = {};
  state.sqlErdRoles = {};
  state.sqlErdSelectedRel = -1;
  state.sqlErdComposer = '';
  if (!state.sqlAiTaskCustom) state.sqlAiTask = '';
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast('Cleared SQL Server paste boxes — paste your SSMS output');
}

function clearSqlPasteBox(which) {
  const key = which === 'cols' ? 'sqlPasteCols' : which === 'rels' ? 'sqlPasteRels' : 'sqlPasteMeta';
  state[key] = '';
  state.sqlExtractIsSample = false;
  if (which === 'cols') state.sqlErdSelectedTable = '';
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast(`Cleared Tab ${which === 'cols' ? '1 (Columns)' : which === 'rels' ? '2 (Foreign Keys)' : '3 (Row Counts & Views)'}`);
}

function inspectSqlTableFromExtract(fullName) {
  state.sqlErdSelectedTable = fullName;
  state.sqlErdColFilter = '';
  state.sqlSub = 'erd';
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function selectSqlErdTable(fullName) {
  state.sqlErdSelectedTable = fullName;
  state.sqlErdColFilter = '';
  render({ skipSlotEditor: true });
}

function setSqlErdColFilter(val) {
  state.sqlErdColFilter = val;
  renderSqlErdInspector(parseSqlServerModel());
  const inp = document.getElementById('sqlErdColFilterInput');
  if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
}

function setSqlAiGoal(goal) {
  if (!['silver_dq', 'gold_star', 'kpi_sql', 'audit_opt'].includes(goal)) return;
  state.sqlAiGoal = goal;
  if (!state.sqlAiTaskCustom) state.sqlAiTask = '';
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function toggleSqlAiGuardrail(key, val) {
  state.sqlAiGuardrails[key] = Boolean(val);
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function autoFillSqlAiTask() {
  state.sqlAiTaskCustom = false;
  state.sqlAiTask = getEffectiveSqlAiTask(parseSqlServerModel());
  const ta = document.getElementById('sqlAiTaskInput');
  if (ta) ta.value = state.sqlAiTask;
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast('Updated task to match your pasted SQL Server schema');
}

function clearSqlAiTask() {
  state.sqlAiTask = '';
  state.sqlAiTaskCustom = true;
  const ta = document.getElementById('sqlAiTaskInput');
  if (ta) { ta.value = ''; ta.focus(); }
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function applySqlQuickPrompt(idx) {
  const item = (window.__sqlQuickPrompts || [])[idx];
  if (!item) return;
  state.sqlAiTask = item.text;
  state.sqlAiTaskCustom = true;
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function askSqlAiAboutTable(fullName) {
  const model = parseSqlServerModel();
  const tbl = model.tables.find(t => t.fullName === fullName);
  state.sqlAiGoal = tbl && tbl.role === 'bronze' ? 'silver_dq' : (tbl && tbl.role === 'fact' ? 'kpi_sql' : 'audit_opt');
  state.sqlAiTask = `Focus specifically on [${tbl ? tbl.schema : 'dbo'}].[${tbl ? tbl.name : fullName}] (${tbl ? tbl.columns.length : 0} columns) — check grain, PK/FK integrity, nullable risks, and write runnable T-SQL queries.`;
  state.sqlAiTaskCustom = true;
  state.sqlSub = 'prompt';
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast(`SQL AI Prompt focused on ${fullName}`);
}

function sendSqlWarningsToAi() {
  state.sqlAiGoal = 'audit_opt';
  state.sqlAiTaskCustom = false;
  state.sqlSub = 'prompt';
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast('Loaded SQL Server audit warnings into AI SQL Prompt');
}

function sendSqlFindingToAi(idx) {
  const f = (window.__lastSqlAuditFindings || [])[idx];
  if (!f) return;
  state.sqlAiGoal = f.actionType === 'ai_silver' ? 'silver_dq' : (f.actionType === 'ai_gold' ? 'gold_star' : 'audit_opt');
  state.sqlAiTask = `Fix this SQL Server schema finding safely: "${f.title}" — ${f.desc}`;
  state.sqlAiTaskCustom = true;
  state.sqlSub = 'prompt';
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function copySqlAiPrompt() {
  copyText(buildSqlAiPrompt(parseSqlServerModel()), 'Copied SQL Server AI Prompt!');
}

function downloadSqlModelSpecMd() {
  const model = parseSqlServerModel();
  const txt = buildSqlAiPrompt(model);
  const slug = (model.schemas[0] || 'sqlserver').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadBlob(`${slug}-tsql-ai-prompt.md`, new Blob([txt], { type: 'text/markdown;charset=utf-8' }));
  showToast(`Downloaded ${slug}-tsql-ai-prompt.md`);
}

function copySqlErdSVG() {
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  copyText(buildSqlErdSVG(parseSqlServerModel(), pal, state.mode === 'dark', `sqlerd_${state.mode}_`), 'Copied SQL Server ERD SVG');
}

function downloadSqlErdSVG() {
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const svg = buildSqlErdSVG(parseSqlServerModel(), pal, state.mode === 'dark', `sqlerd_${state.mode}_`);
  const fname = `sqlserver-erd-${state.mode}-${state.color.slice(1)}.svg`;
  downloadBlob(fname, new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}

function downloadSqlErdPNG() {
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const svg = buildSqlErdSVG(parseSqlServerModel(), pal, state.mode === 'dark', `sqlerd_${state.mode}_`);
  const wm = svg.match(/width="(\d+)"/);
  const hm = svg.match(/height="(\d+)"/);
  const w = wm ? parseInt(wm[1], 10) : 1160;
  const h = hm ? parseInt(hm[1], 10) : 520;
  rasterizeSvgToPng(svg, w * 2, h * 2, `sqlserver-erd-${state.mode}-${state.color.slice(1)}-2x.png`);
}

function syncSqlFromExtract(fullTableName = '', targetLayer = '', e = null) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (e && e.preventDefault) e.preventDefault();
  const model = parseSqlServerModel();
  if (!model.tables.length) {
    showToast('Paste your SQL Server SSMS output in 1. Extract first');
    return;
  }
  const chosen = (fullTableName && model.tables.find(t => t.fullName === fullTableName))
    || model.tables.find(t => t.role === 'fact' && t.columns.length > 0)
    || model.tables.find(t => t.role === 'bronze' && t.columns.length > 0)
    || model.tables.find(t => t.columns.length > 0)
    || model.tables[0];
  const cols = chosen.columns || [];
  const pkCol = (cols.find(c => c.isPk) || cols.find(c => /(key|id)$/i.test(c.name)) || cols[0] || {}).name || '';
  const dateCol = (cols.find(c => /date|time/i.test(c.dataType) || /date|_dt$/i.test(c.name)) || {}).name || '';
  const metricCol = (cols.find(c => !c.isPk && !c.isFk && /int|bigint|decimal|numeric|money|float|real/i.test(c.dataType)) || {}).name || '';
  const catCol = (cols.find(c => !c.isPk && !c.isFk && /varchar|nvarchar|char|text/i.test(c.dataType)) || {}).name || '';
  const rel = model.relationships.find(r => r.fromFull === chosen.fullName) || model.relationships[0] || null;

  state.sqlParams = {
    schema: chosen.schema || '',
    table: chosen.name || '',
    pk: pkCol,
    dateCol,
    metricCol,
    catCol,
    dimTable: rel ? rel.toTable : '',
    fkCol: rel ? rel.fromColumn : ''
  };
  if (targetLayer && SQL_LAYER_META[targetLayer]) {
    state.sqlSub = 'medallion';
    state.sqlLayer = targetLayer;
  }
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast(`Mapped ${chosen.fullName}${targetLayer ? ` into ${targetLayer.toUpperCase()} checks` : ' into SQL Schema Mapper'}!`);
}

function renderSqlHandbook(pal) {
  const isMed = state.sqlSub === 'medallion';

  // Sync SQL Server Workbench vs Medallion wrapper & panes
  const wbWrap = document.getElementById('sqlWorkbenchWrap');
  const medWrap = document.getElementById('sqlMedallionWrap');
  if (wbWrap) wbWrap.style.display = isMed ? 'none' : 'block';
  if (medWrap) medWrap.style.display = isMed ? 'block' : 'none';

  ['extract', 'prompt', 'erd'].forEach(s => {
    const cap = s.charAt(0).toUpperCase() + s.slice(1);
    const btn = document.getElementById(`sqlSub${cap}Btn`);
    const pane = document.getElementById(`sqlPane${cap}`);
    if (btn) btn.classList.toggle('active', state.sqlSub === s);
    if (pane) pane.style.display = state.sqlSub === s ? 'block' : 'none';
  });

  // Dialect switcher only appears on Bronze / Silver / Gold (Extract / Prompt / ERD are T-SQL)
  const dSep = document.getElementById('sqlDialectSep');
  const dGrp = document.getElementById('sqlDialectGroup');
  if (dSep) dSep.style.display = isMed ? 'inline-block' : 'none';
  if (dGrp) dGrp.style.display = isMed ? 'inline-flex' : 'none';

  // Sync Medallion header pills & live progress counts unconditionally
  const stats = getSqlProgressStats();
  ['bronze', 'silver', 'gold'].forEach(l => {
    const cap = l.charAt(0).toUpperCase() + l.slice(1);
    const btn = document.getElementById(`sqlLayer${cap}Btn`);
    if (btn) {
      btn.classList.toggle('active', isMed && state.sqlLayer === l);
      btn.textContent = `${cap} ${stats.byLayer[l]}/${stats.totals[l]}`;
    }
  });
  ['tsql', 'postgres', 'bigquery'].forEach(d => {
    const cap = d.charAt(0).toUpperCase() + d.slice(1);
    const btn = document.getElementById(`sqlDialect${cap}Btn`);
    if (btn) btn.classList.toggle('active', state.sqlDialect === d);
  });

  if (!isMed) {
    renderSqlWorkbench(pal);
    return;
  }

  // Sync mapper inputs + summary pill without breaking cursor focus
  const syncIn = (id, val) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = val || ''; };
  syncIn('sqlSchemaIn', state.sqlParams.schema);
  syncIn('sqlTableIn', state.sqlParams.table);
  syncIn('sqlPkIn', state.sqlParams.pk);
  syncIn('sqlDateIn', state.sqlParams.dateCol);
  syncIn('sqlMetricIn', state.sqlParams.metricCol);
  syncIn('sqlCatIn', state.sqlParams.catCol);
  syncIn('sqlDimIn', state.sqlParams.dimTable);
  syncIn('sqlFkIn', state.sqlParams.fkCol);
  const rp = getResolvedSqlParams(state.sqlParams);
  const pillEl = document.getElementById('sqlMapperTargetPill');
  const hintEl = document.getElementById('sqlMapperHint');
  const filledCnt = Object.values(state.sqlParams).filter(v => String(v || '').trim()).length;
  if (pillEl) pillEl.textContent = rp.fq;
  if (hintEl) hintEl.textContent = filledCnt ? `${filledCnt}/8 set · Click to edit` : 'Click to set table & columns';

  renderSqlLayerBody();
}

function setSqlLayer(layer) {
  if (!SQL_LAYER_META[layer]) return;
  state.sqlSub = 'medallion';
  state.sqlLayer = layer;
  const sc = document.querySelector('#viewSql .stage-scroll');
  if (sc) sc.scrollTop = 0;
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function setSqlDialect(dialect) {
  if (!['tsql', 'postgres', 'bigquery'].includes(dialect)) return;
  state.sqlDialect = dialect;
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function updateSqlParam(key, val) {
  state.sqlParams[key] = val;
  saveSqlHandbookToStorage();
  const rp = getResolvedSqlParams(state.sqlParams);
  const pillEl = document.getElementById('sqlMapperTargetPill');
  const hintEl = document.getElementById('sqlMapperHint');
  const filledCnt = Object.values(state.sqlParams).filter(v => String(v || '').trim()).length;
  if (pillEl) pillEl.textContent = rp.fq;
  if (hintEl) hintEl.textContent = filledCnt ? `${filledCnt}/8 set · Click to edit` : 'Click to set table & columns';
  renderSqlLayerBody();
}

function toggleSqlStepCheck(stepId, checked) {
  state.sqlChecks[stepId] = Boolean(checked);
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
}

function resetSqlParams(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (e && e.preventDefault) e.preventDefault();
  state.sqlParams = DEFAULT_SQL_PARAMS();
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast('Cleared SQL fields — showing replaceable <placeholder> tokens');
}

function loadSqlExampleParams(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (e && e.preventDefault) e.preventDefault();
  const dom = typeof getActiveBusinessDomain === 'function' && state.businessDomain !== 'general' ? getActiveBusinessDomain() : null;
  state.sqlParams = dom && dom.sqlParams && dom.sqlParams.table ? Object.assign({}, dom.sqlParams) : EXAMPLE_SQL_PARAMS();
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast(dom ? `Loaded ${dom.badge} SQL table (${state.sqlParams.schema}.${state.sqlParams.table})` : 'Loaded sample bronze.crm_sales_details example');
}

function resetSqlHandbook() {
  state.sqlParams = DEFAULT_SQL_PARAMS();
  state.sqlChecks = {};
  state.sqlDqStatus = {};
  state.sqlDqLog = [];
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast('Reset SQL Handbook progress, Run Log, and table names');
}

function syncSqlFromDaxModel(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (e && e.preventDefault) e.preventDefault();
  const model = parseSemanticModel();
  if (!model.tables.length) {
    showToast('Paste your Power BI INFO.VIEW.* outputs in DAX & Model first');
    return;
  }
  const map = getResolvedDaxMapping(model);
  const rel = model.relationships.find(r => r.fromTable === map.factTable && r.toTable === map.dimTable)
    || model.relationships.find(r => r.fromTable === map.factTable)
    || null;
  const dateColOnly = map.hasRealDate && map.dateRef.includes('[')
    ? map.dateRef.split('[')[1].replace(']', '')
    : '';

  state.sqlParams = {
    schema: state.sqlParams.schema || '',
    table: map.factTable,
    pk: map.keyCol,
    dateCol: dateColOnly,
    metricCol: map.amountCol,
    catCol: map.dimCol,
    dimTable: map.dimTable,
    fkCol: rel ? rel.fromColumn : ''
  };
  saveSqlHandbookToStorage();
  render({ skipSlotEditor: true });
  showToast(`Synced SQL queries to ${map.factTable} & ${map.dimTable}!`);
}

function copySingleSqlStep(idx) {
  const st = (window.__activeSqlSteps || [])[idx];
  if (st) copyText(st.sql, `Copied ${st.codeTag}: ${st.title}`);
}

function buildSqlLayerScriptText(layer) {
  const meta = SQL_LAYER_META[layer] || SQL_LAYER_META.bronze;
  const steps = getSqlLayerSteps(layer, state.sqlDialect, state.sqlParams);
  const p = getResolvedSqlParams(state.sqlParams);
  const dialectLbl = state.sqlDialect === 'tsql' ? 'SQL Server (T-SQL)' : state.sqlDialect === 'postgres' ? 'PostgreSQL' : 'BigQuery';
  const targetInfo = layer === 'silver'
    ? `Target: ${p.fq} | Parent: ${p.parentFq}`
    : `Table: ${p.t} | Dim: ${p.dim}`;
  const header = [
    `-- ============================================================================`,
    `-- ${meta.title.toUpperCase()}`,
    `-- Dialect: ${dialectLbl} | ${targetInfo}`,
    `-- ${meta.rule}`,
    `-- ============================================================================\n`
  ].join('\n');
  return header + steps.map(s => `-- [${s.codeTag}] ${s.title}\n-- Why: ${s.why}\n${s.sql}`).join('\n\n\n');
}

function copySqlLayerScript() {
  const steps = getSqlLayerSteps(state.sqlLayer, state.sqlDialect, state.sqlParams);
  const txt = buildSqlLayerScriptText(state.sqlLayer);
  if (state.sqlLayer === 'silver') {
    const subCnt = steps.reduce((acc, s) => acc + (s.checks ? s.checks.length : 0), 0);
    copyText(txt, `Copied all ${subCnt} Silver data quality checks (${steps.length} dimensions)!`);
  } else {
    copyText(txt, `Copied complete ${state.sqlLayer.toUpperCase()} layer SQL script (${steps.length} steps)!`);
  }
}

function downloadSqlLayerScript() {
  const txt = buildSqlLayerScriptText(state.sqlLayer);
  const slug = sanitizeSqlIdent(state.sqlParams.table, 'template').toLowerCase();
  const prefix = state.sqlLayer === 'silver' ? 'silver_checks' : state.sqlLayer;
  const fname = `${prefix}_${slug}_${state.sqlDialect}.sql`;
  downloadBlob(fname, new Blob([txt], { type: 'text/sql;charset=utf-8' }));
  showToast(`Downloaded ${fname}`);
}

function downloadFullMedallionSql() {
  const combined = ['bronze', 'silver', 'gold'].map(l => buildSqlLayerScriptText(l)).join('\n\n\n');
  const slug = sanitizeSqlIdent(state.sqlParams.table, 'template').toLowerCase();
  const fname = `medallion_pipeline_${slug}_${state.sqlDialect}.sql`;
  downloadBlob(fname, new Blob([combined], { type: 'text/sql;charset=utf-8' }));
  showToast(`Exported complete Bronze + Silver Checks + Gold pipeline (${fname})`);
}

function copySqlAiHelperPrompt() {
  const meta = SQL_LAYER_META[state.sqlLayer];
  const dialectLbl = state.sqlDialect === 'tsql' ? 'SQL Server (T-SQL)' : state.sqlDialect === 'postgres' ? 'PostgreSQL' : 'BigQuery';
  const p = getResolvedSqlParams(state.sqlParams);
  const hasLogged = state.sqlLayer === 'silver' && (state.sqlDqLog || []).length > 0;
  const silverFindingsBlock = hasLogged
    ? `MY LOGGED QUALITY CHECK RUN LOG:\n${buildSilverRunLogMarkdown()}`
    : `MY CHECK FINDINGS (paste what Checks 0–8 returned below):
- Check 0 (Pre-Flight row count / shape): [paste result]
- Check 1 (PK NULLs / Duplicates): [paste result]
- Check 2 (String spaces / blanks): [paste result]
- Check 3 (Numeric NULLs / negatives / zeros / outliers): [paste result]
- Check 4 (Date formats / range / logical order): [paste result]
- Check 5 (Orphaned foreign keys / NULL FKs): [paste result]
- Check 6 (Standardization / case variants): [paste result]
- Check 7 (Business rule mismatches): [paste result]
- Check 8 (Volumetric & freshness gaps): [paste result]`;
  const prompt = state.sqlLayer === 'silver'
    ? `Act as a senior Analytics Engineer & Data Quality Reviewer.

CONTEXT
- Target Stage: ${meta.title}
- SQL Dialect: ${dialectLbl}
- Target Table: ${p.fq} | PK: ${p.pk} | Date: ${p.dt} | Numeric: ${p.met} | Category: ${p.cat}
- Parent Table: ${p.parentFq} | Foreign Key: ${p.fk}

${silverFindingsBlock}

TASK
Do NOT dump a giant auto-cleaning script yet. Instead:
1. Rank the real data issues I found by business impact (Critical -> High -> Medium).
2. For each issue, explain the trade-off (fix vs keep vs quarantine vs report upstream) so I can write my own Silver cleaning SQL intentionally.
3. Suggest any extra domain-specific check query I should run before cleaning.

HOW TO ANSWER (ADHD-friendly)
- Short numbered list, max 5 bullets per section.
- End with ONE next check or cleaning decision I can finish in under 2 minutes.`
    : `Act as a senior Analytics Engineer & SQL Data Architect.

CONTEXT
- Target Medallion Layer: ${meta.title}
- SQL Dialect: ${dialectLbl}
- Primary Table: ${p.t} | PK: ${p.pk} | Date: ${p.dt} | Metric: ${p.met} | Category: ${p.cat}
- Dimension Table: ${p.dim} | Join Key (FK): ${p.fk}

TASK
Help me adapt and validate my ${state.sqlLayer.toUpperCase()} layer SQL scripts for Power BI Star Schema reporting:
1. Review edge cases for ${p.t} (NULLs, duplicate ${p.pk}, dirty ${p.cat} casing, invalid ${p.dt} values).
2. Output clean, idempotent, commented ${dialectLbl} queries following Medallion best practices (${meta.rule}).
3. Include a post-run QA reconciliation query proving zero fan-out and exact row accountability.

HOW TO ANSWER (ADHD-friendly)
- Short numbered steps, max 5 bullets per list, clean modular SQL blocks.
- End with ONE next action I can run in under 2 minutes.`;
  copyText(prompt, `Copied AI ${state.sqlLayer === 'silver' ? 'Check Review' : 'SQL Helper'} Prompt for ${state.sqlLayer.toUpperCase()} (${dialectLbl})!`);
}

// Power BI Theme JSON Export
function downloadPBITheme() {
  const tpl = TEMPLATES[state.tplIndex];
  const isDark = state.mode === 'dark';
  const pal = buildPalette(state.color, state.mode, state.harmony, state.wash, state.customBrand2);
  const copy = getCopyForTemplate(tpl);
  const cardBg = state.chartBgType !== 'auto' ? state.chartBgColor1 : (isDark ? '#131924' : '#FFFFFF');
  const pageBg = state.bgType !== 'auto' ? state.bgColor1 : (isDark ? '#0B0F17' : '#F6F8FA');
  const navBg = state.navBgType !== 'auto' ? state.navBgColor1 : cardBg;
  const navIsDark = state.navBgType !== 'auto' ? getEffectiveNavSurfaceIsDark(isDark) : isDark;
  const cardIsDark = state.chartBgType !== 'auto' ? getEffectiveChartSurfaceIsDark(isDark) : isDark;
  const fg = cardIsDark ? '#F8FAFC' : '#0F172A';
  const muted = cardIsDark ? '#94A3B8' : '#64748B';

  const logoBrandHexes = ((state.companyLogo && state.companyLogo.colors) || [])
    .filter(c => !c.isNeutral)
    .map(c => c.hex);
  const mergedDataColors = [];
  [pal.brand, pal.brand2, ...logoBrandHexes, ...pal.dataColors].forEach(h => {
    const up = String(h || '').toUpperCase();
    if (up && !mergedDataColors.includes(up)) mergedDataColors.push(up);
  });

  const theme = {
    name: `${copy.brand} — ${tpl.name} (${isDark ? 'Dark' : 'Light'} · ${pal.brand})`,
    dataColors: mergedDataColors.slice(0, 10),
    background: pageBg,
    foreground: fg,
    foregroundNeutralSecondary: muted,
    backgroundLight: cardBg,
    backgroundNeutral: isDark ? '#1E293B' : '#E2E8F0',
    tableAccent: pal.brand,
    good: '#10B981',
    neutral: '#F59E0B',
    bad: '#EF4444',
    maximum: pal.brand,
    center: pal.brand2,
    minimum: isDark ? '#334155' : '#CBD5E1',
    null: isDark ? '#475569' : '#94A3B8',
    textClasses: {
      label:   { color: muted, fontSize: 11, fontFace: state.canvasFont || 'Segoe UI' },
      callout: { color: fg, fontSize: 28, fontFace: state.canvasFont === 'Segoe UI' ? 'Segoe UI Bold' : state.canvasFont },
      title:   { color: fg, fontSize: 13, fontFace: state.canvasFont === 'Segoe UI' ? 'Segoe UI Semibold' : state.canvasFont },
      header:  { color: pal.brandText, fontSize: 11, fontFace: state.canvasFont === 'Segoe UI' ? 'Segoe UI Semibold' : state.canvasFont }
    },
    visualStyles: {
      '*': {
        '*': {
          background: [state.chartBgType !== 'auto'
            ? { show: true, color: { solid: { color: cardBg } }, transparency: state.chartBgType === 'glass' ? (100 - state.chartBgOpacity) : 0 }
            : { show: false, transparency: 100 }],
          border: [{ show: false }],
          dropShadow: [{ show: false }],
          visualHeader: [{
            background: { solid: { color: cardBg } },
            border: { solid: { color: isDark ? '#243044' : '#E2E8F0' } },
            foreground: { solid: { color: fg } }
          }],
          title: [{
            fontColor: { solid: { color: fg } },
            fontFamily: 'Segoe UI Semibold',
            fontSize: 13
          }]
        }
      },
      page: {
        '*': {
          background: [{ color: { solid: { color: pageBg } }, transparency: 0 }],
          outspace: [{ color: { solid: { color: isDark ? '#070A10' : '#E9EEF5' } } }],
          outspacePane: [{
            backgroundColor: { solid: { color: navBg } },
            foregroundColor: { solid: { color: navIsDark ? '#F8FAFC' : '#0F172A' } },
            transparency: state.navBgType === 'glass' ? (100 - state.navBgOpacity) : 0
          }],
          filterCard: [{
            $id: 'Applied',
            backgroundColor: { solid: { color: navBg } },
            foregroundColor: { solid: { color: navIsDark ? '#F8FAFC' : '#0F172A' } }
          }]
        }
      }
    }
  };

  const fname = `powerbi-theme-${tpl.id}-${state.mode}-${pal.brand.replace('#', '')}.json`;
  downloadBlob(fname, new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' }));
  showToast(`Downloaded ${fname}`);
}

