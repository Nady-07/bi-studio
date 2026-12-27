/* ============================================================================
   10. GLOBAL BUSINESS DOMAIN HUB & CROSS-WORKBENCH DOMAIN SWITCHER
       Domains: Sales & Finance (general) | BPO & Contact Center GCC (bpo)
                E-Commerce & Retail (ecom) | HR & People Analytics (hr)
   ============================================================================ */
const BUSINESS_DOMAINS = {
  general: {
    id: 'general',
    badge: 'SALES',
    short: 'Sales & Finance',
    name: 'Sales & Finance (Executive Default)',
    tagline: 'Revenue, gross margin, YoY growth, regional performance, and customer cohort retention.',
    tags: ['Revenue', 'Margin %', 'YoY', 'Cohorts'],
    brandColor: '#0284C7',
    aiPersona: 'You are a Senior Power BI Developer & Semantic Model Architect.',
    aiDomainNote: 'Commercial Revenue & Finance analytics: focus on additive Revenue/COGS/Margin measures, clean Time Intelligence via dim_Date, and customer/product Pareto ranking.',
    aiDefaultTask: SAMPLE_AI_TASK,
    copy: { brand: 'ACME CORP', title: 'Executive Commercial Overview', period: 'FY 2026 • GLOBAL OPERATIONS' },
    canvasKpis: DEFAULT_KPI_SLOTS(),
    canvasCharts: DEFAULT_CHART_SLOTS(),
    sqlParams: { schema: '', table: '', pk: '', dateCol: '', metricCol: '', catCol: '', dimTable: '', fkCol: '' },
    pqParams: { server: '', database: '', schema: '', sourceView: '', targetQuery: '', keyCol: '', dateCol: '', textCol: '', amountCol: '', startYear: '', endYear: '' },
    daxSamplePaste: SAMPLE_MODEL_PASTE,
    modelSummary: {
      fact: 'fact_Sales (1 row per order line)',
      dims: ['dim_Date (OrderDate active, ShipDate inactive)', 'dim_Customer', 'dim_Product', 'dim_Region'],
      sources: ['ERP (SAP / NetSuite / Dynamics)', 'CRM (Salesforce / HubSpot)', 'Billing / Stripe', 'Finance Budget Sheet']
    },
    overview: {
      moneyModel: [
        '<strong>Revenue Engine:</strong> Products or subscriptions sold across Direct, Partner, and Digital channels.',
        '<strong>Profitability Lever:</strong> Gross Margin = Net Revenue minus COGS & Discounts; volume growth without margin protection erodes EBITDA.',
        '<strong>Core Risk:</strong> Customer concentration (top 20% accounts), discounting leakage, and regional forecast misses.'
      ],
      flow: [
        { n: '01', name: 'Lead & Pipeline', note: 'CRM opportunities & forecast' },
        { n: '02', name: 'Order Booking', note: 'ERP order lines & pricing' },
        { n: '03', name: 'Fulfillment', note: 'Shipment & delivery dates' },
        { n: '04', name: 'Invoicing', note: 'Recognized net revenue' },
        { n: '05', name: 'Retention', note: 'Repeat orders & renewals' }
      ],
      regionalTitle: 'Executive Governance Essentials',
      regionalPoints: [
        '<strong>Order Date vs Ship Date:</strong> Use Active relationship on OrderDate and Inactive + <code>USERELATIONSHIP()</code> on ShipDate.',
        '<strong>Budget Grain Mismatch:</strong> Monthly budgets join to monthly grain or allocate cleanly — never join Fact-to-Fact directly.',
        '<strong>Currency & Fiscal Calendar:</strong> Keep functional USD/SAR/AED FX rates in a dedicated daily FX rate table.'
      ],
      stakeholders: [
        '<strong>CFO / VP Finance:</strong> Revenue vs Budget, Gross Margin %, EBITDA bridge, FX impact.',
        '<strong>VP Sales:</strong> Quota attainment, territory ranking, pipeline coverage, win rate.',
        '<strong>Category Managers:</strong> Product mix, price/volume variance, discount erosion.'
      ]
    },
    kpis: [
      { pillar: 'Revenue', name: 'Total Net Revenue', target: '>= Plan', desc: 'Net recognized sales after discounts and returns.', formula: 'SUM(SalesAmount)', trap: 'Verify whether taxes and returns are excluded before comparing to Finance P&L.', dax: 'Total Revenue =\n// Format: $#,0\nSUM ( fact_Sales[SalesAmount] )' },
      { pillar: 'Profitability', name: 'Gross Margin %', target: '>= 40%', desc: 'Profit retained per dollar of revenue after COGS.', formula: '(Revenue - Cost) / Revenue', trap: 'Never average row-level Margin %! Always divide Total Margin by Total Revenue.', dax: 'Gross Margin % =\n// Format: 0.0%\nDIVIDE ( [Total Sales] - [Total Cost], [Total Sales], BLANK () )' },
      { pillar: 'Growth', name: 'YoY Revenue Growth %', target: '>= +12%', desc: 'Current period revenue compared to same period last year.', formula: '(Current - PY) / PY', trap: 'Requires contiguous dim_Date marked as Date Table.', dax: 'Revenue YoY % =\n// Format: +0.0%;-0.0%;0.0%\nVAR _PY = CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( dim_Date[Date] ) )\nRETURN\n    DIVIDE ( [Total Sales] - _PY, _PY, BLANK () )' },
      { pillar: 'Volume', name: 'Average Order Value (AOV)', target: 'Trending Up', desc: 'Average revenue generated per distinct order.', formula: 'Total Sales / Distinct Orders', trap: 'Use DISTINCTCOUNT(OrderID), not COUNTROWS(fact_Sales) which counts line items.', dax: 'AOV =\n// Format: $#,0.00\nDIVIDE ( [Total Sales], DISTINCTCOUNT ( fact_Sales[OrderID] ), 0 )' },
      { pillar: 'Customer', name: 'Active Customers (90D)', target: 'Growing', desc: 'Unique buying customers within trailing 90 days.', formula: 'DISTINCTCOUNT(CustomerKey) in last 90d', trap: 'Anchor to LASTDATE(dim_Date[Date]), never volatile TODAY().', dax: 'Active Customers 90D =\n// Format: #,0\nCALCULATE (\n    DISTINCTCOUNT ( fact_Sales[CustomerKey] ),\n    DATESINPERIOD ( dim_Date[Date], LASTDATE ( dim_Date[Date] ), -90, DAY )\n)' },
      { pillar: 'Concentration', name: 'Top 10 Customer Share %', target: '< 35%', desc: 'Percentage of revenue coming from top 10 accounts.', formula: 'Top 10 Sales / Total Sales', trap: 'Watch concentration risk if top 5 accounts exceed 40% of revenue.', dax: 'Top 10 Customer Share % =\n// Format: 0.0%\nVAR _Top10 =\n    CALCULATE (\n        [Total Sales],\n        TOPN ( 10, ALLSELECTED ( dim_Customer[CustomerName] ), [Total Sales], DESC )\n    )\nRETURN\n    DIVIDE ( _Top10, [Total Sales], 0 )' }
    ],
    dailyRole: {
      cadence: [
        { freq: 'Daily', task: 'Monitor MTD revenue pacing vs target and flag region anomalies.' },
        { freq: 'Weekly', task: 'Sales leadership pipeline & territory performance review.' },
        { freq: 'Monthly', task: 'Close-the-books reconciliation with Finance P&L and CFO deck.' }
      ],
      systems: ['ERP (SAP / Dynamics / NetSuite)', 'CRM (Salesforce / HubSpot)', 'SQL Server / Snowflake DW', 'Power BI Service'],
      interviewQA: [
        { q: 'Why must Gross Margin % never be averaged from a calculated column?', a: 'Averaging row percentages gives small $10 orders the same weight as $100K enterprise deals (Simpson\'s Paradox). Always aggregate numerator and denominator first: <strong>DIVIDE(SUM(Margin), SUM(Sales))</strong>.' },
        { q: 'How do you compare Order Date revenue vs Ship Date revenue in one model?', a: 'Keep <strong>OrderDate → dim_Date[Date]</strong> active and <strong>ShipDate → dim_Date[Date]</strong> inactive, then invoke <code>CALCULATE([Total Sales], USERELATIONSHIP(fact_Sales[ShipDate], dim_Date[Date]))</code>.' }
      ]
    },
    sqlPack: [
      { layer: 'gold', title: 'Gold Executive Monthly Revenue & Margin Summary', why: 'Reconciles BI totals against Finance monthly P&L.', sql: `SELECT\n    d.year_month_sort,\n    r.region_name,\n    SUM(f.sales_amount) AS total_revenue,\n    SUM(f.sales_amount - f.cost_amount) AS gross_margin,\n    ROUND(100.0 * SUM(f.sales_amount - f.cost_amount) / NULLIF(SUM(f.sales_amount), 0), 2) AS margin_pct\nFROM gold.fct_sales f\nJOIN gold.dim_date d ON f.date_key = d.date_key\nJOIN gold.dim_region r ON f.region_key = r.region_key\nGROUP BY d.year_month_sort, r.region_name\nORDER BY d.year_month_sort DESC, total_revenue DESC;` }
    ],
    daxPack: [
      { name: 'Total Revenue', desc: 'Base additive revenue on fact_Sales[SalesAmount]. Format: $#,0', code: `Total Revenue =\n// Format: $#,0\nSUM ( fact_Sales[SalesAmount] )` },
      { name: 'Gross Margin %', desc: 'Weighted gross margin percentage via safe DIVIDE(). Format: 0.0%', code: `Gross Margin % =\n// Format: 0.0%\nDIVIDE ( [Total Revenue] - SUM ( fact_Sales[CostAmount] ), [Total Revenue], BLANK () )` }
    ]
  },

  bpo: {
    id: 'bpo',
    badge: 'BPO·GCC',
    short: 'BPO · GCC (TP)',
    name: 'BPO & Contact Center — Teleperformance · GCC',
    tagline: 'High-volume omnichannel CX operations for Saudi Arabia, UAE, Qatar, Kuwait, Bahrain & Oman enterprise clients.',
    tags: ['SLA 80/20', 'AHT', 'FCR', 'CSAT/NPS', 'WFM', 'GCC'],
    brandColor: '#0EA5E9',
    aiPersona: 'You are a Senior BI Analyst, Power BI Architect & BPO / Contact Center Operations Specialist at Teleperformance serving GCC clients (KSA, UAE, Qatar, Kuwait, Bahrain, Oman).',
    aiDomainNote: 'GCC BPO Contact Center rules: ALWAYS compute AHT, ASA, SLA %, FCR %, CSAT %, Occupancy %, and Shrinkage % as weighted ratios (SUM/SUM via DIVIDE), NEVER average pre-calculated agent averages. Respect Short Abandons (<5s) contract exclusion, handle Sun–Thu (KSA/Qatar) vs Mon–Fri (UAE) weekends, and format durations cleanly (mm:ss).',
    aiDefaultTask: 'Build production BPO Contact Center DAX measures for Service Level % (80/20), Weighted AHT (sec & mm:ss), ASA, Abandonment Rate % (excl. short abandons), FCR %, CSAT %, NPS, Schedule Adherence %, Occupancy %, Shrinkage %, QA Score %, and Cost Per Contact (SAR/AED).',
    copy: { brand: 'TELEPERFORMANCE · GCC', title: 'GCC Contact Center Operations Command', period: 'KSA · UAE · QATAR · DAILY PERFORMANCE' },
    canvasKpis: [
      { title: 'SERVICE LEVEL (80/20)', sub: 'Answered <= 20s · Target 80%', icon: 'uptime-bolt',  val: '84.6%', target: '80.0%', pct: 106, delta: '+3.2pp', up: true  },
      { title: 'AVG HANDLE TIME',       sub: 'Talk + Hold + ACW (<= 5:00)',  icon: 'sla-clock',    val: '4:38',  target: '5:00',  pct: 108, delta: '-14s',   up: true  },
      { title: 'FCR RATE %',            sub: 'Resolved 1st Contact (72h)',   icon: 'retention',    val: '78.4%', target: '80.0%', pct: 98,  delta: '+4.1pp', up: true  },
      { title: 'CSAT SCORE %',          sub: 'Top-2 Box Survey (Target 85%)',icon: 'satisfaction', val: '89.2%', target: '85.0%', pct: 105, delta: '+2.6pp', up: true  },
      { title: 'OCCUPANCY RATE',        sub: 'Healthy Band 75%–85%',         icon: 'efficiency',   val: '82.1%', target: '85.0%', pct: 97,  delta: '+1.8pp', up: true  },
      { title: 'SHRINKAGE %',           sub: 'Absent + Leave + Coaching',    icon: 'alert-risk',   val: '27.4%', target: '25.0%', pct: 91,  delta: '-1.5pp', up: true  }
    ],
    canvasCharts: [
      { title: 'Daily & Intraday Volume vs SLA %',     sub: 'Offered calls & 80/20 SLA compliance across GCC shifts', kind: 'trend'    },
      { title: 'Omnichannel Mix (Voice/WhatsApp/Chat)',sub: 'Interaction share across Arabic & English queues',       kind: 'donut'    },
      { title: 'Top GCC Client Queues by Volume',      sub: 'KSA Telecom, UAE Banking, Qatar Retail & Airlines',      kind: 'bars'     },
      { title: 'GCC Client SLA, AHT & CSAT Scorecard', sub: 'Contract target vs actuals & bonus/penalty status',      kind: 'table'    },
      { title: 'Intraday WFM & QA Escalation Alerts',  sub: 'SLA dips, adherence breaches & top repeat drivers',      kind: 'insights' },
      { title: 'Daily SLA Contract Attainment',        sub: 'Live compliance vs 80% contractual threshold',           kind: 'gauge'    }
    ],
    sqlParams: {
      schema: 'bpo_ops',
      table: 'interactions',
      pk: 'interaction_id',
      dateCol: 'contact_timestamp',
      metricCol: 'handle_time_sec',
      catCol: 'queue_name',
      dimTable: 'dim_agent',
      fkCol: 'agent_id'
    },
    pqParams: {
      server: 'sql-tp-gcc-prod',
      database: 'BPO_GCC_DW',
      schema: 'gold',
      sourceView: 'vw_fact_Interactions',
      targetQuery: 'fact_Interactions',
      keyCol: 'InteractionID',
      dateCol: 'ContactDate',
      textCol: 'QueueName',
      amountCol: 'HandleTimeSec',
      startYear: '2024',
      endYear: '2026'
    },
    daxSamplePaste: {
      cols: [
        'Table Name\tColumn Name\tData Type\tIs Unique\tIs Key\tIs Hidden',
        'fact_Interactions\tInteractionKey\tInteger\tTRUE\tTRUE\tTRUE',
        'fact_Interactions\tInteractionID\tString\tTRUE\tFALSE\tFALSE',
        'fact_Interactions\tContactDate\tDateTime\tFALSE\tFALSE\tTRUE',
        'fact_Interactions\tClientKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_Interactions\tQueueKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_Interactions\tAgentKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_Interactions\tChannelKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_Interactions\tIs_Offered\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tIs_Answered\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tIs_Abandoned\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tIs_ShortAbandon\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tIs_WithinSLA\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tWaitSec\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tTalkSec\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tHoldSec\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tACWSec\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tHandleTimeSec\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tIs_FCR\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tIs_Repeat72h\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tCSATScore\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tNPSScore\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tQAScorePct\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tIs_FatalError\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Interactions\tContactCostSAR\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_WFM_AgentDay\tWFMKey\tInteger\tTRUE\tTRUE\tTRUE',
        'fact_WFM_AgentDay\tShiftDate\tDateTime\tFALSE\tFALSE\tTRUE',
        'fact_WFM_AgentDay\tAgentKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_WFM_AgentDay\tClientKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_WFM_AgentDay\tScheduledMin\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_WFM_AgentDay\tInAdherenceMin\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_WFM_AgentDay\tProductiveMin\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_WFM_AgentDay\tAvailableMin\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_WFM_AgentDay\tPaidMin\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_WFM_AgentDay\tShrinkageMin\tDecimal\tFALSE\tFALSE\tFALSE',
        'dim_Date\tDate\tDateTime\tTRUE\tTRUE\tFALSE',
        'dim_Date\tYear\tInteger\tFALSE\tFALSE\tFALSE',
        'dim_Date\tMonthName\tString\tFALSE\tFALSE\tFALSE',
        'dim_Date\tYearMonth\tInteger\tFALSE\tFALSE\tTRUE',
        'dim_Date\tIs_KSA_Weekend\tBoolean\tFALSE\tFALSE\tFALSE',
        'dim_Date\tIs_UAE_Weekend\tBoolean\tFALSE\tFALSE\tFALSE',
        'dim_Date\tIs_Ramadan\tBoolean\tFALSE\tFALSE\tFALSE',
        'dim_Client_GCC\tClientKey\tInteger\tTRUE\tTRUE\tTRUE',
        'dim_Client_GCC\tClientName\tString\tFALSE\tFALSE\tFALSE',
        'dim_Client_GCC\tCountryGCC\tString\tFALSE\tFALSE\tFALSE',
        'dim_Client_GCC\tIndustry\tString\tFALSE\tFALSE\tFALSE',
        'dim_Client_GCC\tBillingModel\tString\tFALSE\tFALSE\tFALSE',
        'dim_Client_GCC\tSLATargetPct\tDecimal\tFALSE\tFALSE\tFALSE',
        'dim_Queue\tQueueKey\tInteger\tTRUE\tTRUE\tTRUE',
        'dim_Queue\tQueueName\tString\tFALSE\tFALSE\tFALSE',
        'dim_Queue\tLanguageSkill\tString\tFALSE\tFALSE\tFALSE',
        'dim_Queue\tTierLevel\tString\tFALSE\tFALSE\tFALSE',
        'dim_Agent\tAgentKey\tInteger\tTRUE\tTRUE\tTRUE',
        'dim_Agent\tAgentName\tString\tFALSE\tFALSE\tFALSE',
        'dim_Agent\tTeamLeader\tString\tFALSE\tFALSE\tFALSE',
        'dim_Agent\tSiteHub\tString\tFALSE\tFALSE\tFALSE',
        'dim_Agent\tTenureBand\tString\tFALSE\tFALSE\tFALSE',
        'dim_Channel\tChannelKey\tInteger\tTRUE\tTRUE\tTRUE',
        'dim_Channel\tChannelName\tString\tFALSE\tFALSE\tFALSE'
      ].join('\n'),
      rels: [
        'Relationship\tFrom Table\tFrom Column\tFrom Cardinality\tTo Table\tTo Column\tTo Cardinality\tCross Filter\tIs Active',
        'fact_Interactions[ContactDate] -> dim_Date[Date]\tfact_Interactions\tContactDate\tMany\tdim_Date\tDate\tOne\tOneDirection\tTRUE',
        'fact_Interactions[ClientKey] -> dim_Client_GCC[ClientKey]\tfact_Interactions\tClientKey\tMany\tdim_Client_GCC\tClientKey\tOne\tOneDirection\tTRUE',
        'fact_Interactions[QueueKey] -> dim_Queue[QueueKey]\tfact_Interactions\tQueueKey\tMany\tdim_Queue\tQueueKey\tOne\tOneDirection\tTRUE',
        'fact_Interactions[AgentKey] -> dim_Agent[AgentKey]\tfact_Interactions\tAgentKey\tMany\tdim_Agent\tAgentKey\tOne\tOneDirection\tTRUE',
        'fact_Interactions[ChannelKey] -> dim_Channel[ChannelKey]\tfact_Interactions\tChannelKey\tMany\tdim_Channel\tChannelKey\tOne\tOneDirection\tTRUE',
        'fact_WFM_AgentDay[ShiftDate] -> dim_Date[Date]\tfact_WFM_AgentDay\tShiftDate\tMany\tdim_Date\tDate\tOne\tOneDirection\tTRUE',
        'fact_WFM_AgentDay[AgentKey] -> dim_Agent[AgentKey]\tfact_WFM_AgentDay\tAgentKey\tMany\tdim_Agent\tAgentKey\tOne\tOneDirection\tTRUE',
        'fact_WFM_AgentDay[ClientKey] -> dim_Client_GCC[ClientKey]\tfact_WFM_AgentDay\tClientKey\tMany\tdim_Client_GCC\tClientKey\tOne\tOneDirection\tTRUE'
      ].join('\n'),
      meas: [
        'Home Table\tMeasure Name\tDAX Formula\tFormat String',
        '_Measures\tContacts Offered\tSUM ( fact_Interactions[Is_Offered] )\t#,0',
        '_Measures\tContacts Handled\tSUM ( fact_Interactions[Is_Answered] )\t#,0',
        '_Measures\tService Level %\tDIVIDE ( SUM ( fact_Interactions[Is_WithinSLA] ), [Contacts Offered] - SUM ( fact_Interactions[Is_ShortAbandon] ), BLANK () )\t0.0%',
        '_Measures\tAHT (Seconds)\tDIVIDE ( SUM ( fact_Interactions[HandleTimeSec] ), [Contacts Handled], BLANK () )\t#,0"s"',
        '_Measures\tFCR %\tDIVIDE ( SUM ( fact_Interactions[Is_FCR] ), [Contacts Handled], BLANK () )\t0.0%',
        '_Measures\tCSAT %\tDIVIDE ( CALCULATE ( COUNTROWS ( fact_Interactions ), fact_Interactions[CSATScore] >= 4 ), CALCULATE ( COUNTROWS ( fact_Interactions ), NOT ISBLANK ( fact_Interactions[CSATScore] ) ), BLANK () )\t0.0%'
      ].join('\n')
    },
    modelSummary: {
      fact: 'fact_Interactions (1 row per call/chat/WhatsApp) + fact_WFM_AgentDay (1 row per agent × day/interval)',
      dims: ['dim_Date (KSA Sun–Thu, UAE Mon–Fri, Ramadan)', 'dim_Client_GCC (Country, Industry, SLA Target, Billing)', 'dim_Queue (Arabic/English Skill, Tier 1/2)', 'dim_Agent (Site, TL, Nesting vs Tenured)', 'dim_Channel (Voice, WhatsApp, Live Chat, Email)'],
      sources: ['ACD Telephony (Genesys Cloud / Avaya / Cisco UCCE)', 'WFM (NICE IEX / Verint / Calabrio)', 'CRM (Salesforce / Zendesk / Freshdesk)', 'QA (EvaluAgent / Playvox)', 'HRIS (Workday)']
    },
    overview: {
      moneyModel: [
        '<strong>What BPO Is:</strong> Enterprise GCC clients (Saudi/UAE/Qatar banks, telcos, airlines, e-commerce, gov portals) outsource Customer Support, Tech Support, Sales & Content Moderation to Teleperformance.',
        '<strong>How Teleperformance Makes Money:</strong> (1) <em>Per Productive Hour / FTE Seat</em>, (2) <em>Per Handled Contact / Ticket</em>, or (3) <em>Outcome & SLA Bonus–Penalty</em> (missing SLA 80/20 triggers fee penalties; beating CSAT/FCR earns bonuses!).',
        '<strong>The Core Tension You Measure:</strong> Balance <strong>Speed (AHT)</strong> vs <strong>Quality (FCR, CSAT, QA)</strong> vs <strong>Staffing Cost (Occupancy, Shrinkage, Adherence)</strong> — pushing AHT too low causes repeat calls and destroys CSAT!'
      ],
      flow: [
        { n: '01', name: 'WFM Forecast', note: 'Predict 30-min volume (Erlang-C)' },
        { n: '02', name: 'Scheduling', note: 'Shifts, breaks & bilingual skills' },
        { n: '03', name: 'ACD Routing', note: 'Voice, WhatsApp & Chat queue' },
        { n: '04', name: 'Agent Handle', note: 'Talk + Hold + ACW wrap-up' },
        { n: '05', name: 'QA & CSAT', note: 'Audits + post-call customer survey' },
        { n: '06', name: 'Client SLA', note: 'Daily flash, QBR & billing invoice' }
      ],
      regionalTitle: 'GCC Client Reality (KSA · UAE · Qatar · Kuwait · Bahrain · Oman)',
      regionalPoints: [
        '<strong>Dual Workweeks:</strong> <strong>Sun–Thu</strong> (Fri–Sat weekend) in KSA, Qatar, Kuwait, Bahrain, Oman vs <strong>Mon–Fri</strong> (Sat–Sun) in UAE — always add <code>Is_KSA_Weekend</code> & <code>Is_UAE_Weekend</code> in <code>dim_Date</code>.',
        '<strong>Ramadan & Regional Spikes:</strong> Shorter daytime shifts + huge <strong>post-Iftar 8 PM–2 AM</strong> surges; plan for Eid, KSA National Day (Sep 23), UAE National Day (Dec 2), and White Friday.',
        '<strong>WhatsApp + Bilingual Queues:</strong> WhatsApp Business is a top-2 GCC channel alongside Voice; track Arabic (Gulf/MSA) vs English queues separately so AHT benchmarks stay fair.',
        '<strong>Compliance & Billing:</strong> Track <strong>Saudization / Emiratization (Nitaqat)</strong> ratios where required, strict PDPL data privacy (mask phone/PII), and multi-currency billing in <strong>SAR / AED / QAR</strong>.'
      ],
      stakeholders: [
        '<strong>Operations Manager / Account Director:</strong> Daily SLA compliance, AHT trends, avoiding client MSA penalties, QBR storytelling.',
        '<strong>Workforce Management (WFM):</strong> 15/30-min interval staffing vs forecast, Adherence %, Shrinkage %, Occupancy %.',
        '<strong>Quality Assurance (QA) & Training:</strong> Fatal error root causes, Nesting (0–30d) vs Tenured agent ramp curves, coaching ROI.',
        '<strong>GCC Client Executives:</strong> Weekly/Monthly Business Reviews (CSAT, NPS, FCR, top contact reasons to deflect/automate).'
      ]
    },
    kpis: [
      { pillar: 'SLA & Queue', name: 'Service Level (SLA — e.g. 80/20)', target: '>= 80%', desc: 'Percentage of contacts answered within the contractual threshold (e.g., 80% answered in <= 20 seconds).', formula: 'Answered <= 20s / (Offered - Short Abandons < 5s)', trap: 'Check each GCC client MSA contract! Some include all abandons in denominator; others exclude short abandons (< 5s).', dax: `Service Level % (80/20) =\n// Format: 0.0%\nVAR _WithinSLA = SUM ( fact_Interactions[Is_WithinSLA] )\nVAR _NetOffered = SUM ( fact_Interactions[Is_Offered] ) - SUM ( fact_Interactions[Is_ShortAbandon] )\nRETURN\n    DIVIDE ( _WithinSLA, _NetOffered, BLANK () )` },
      { pillar: 'Efficiency', name: 'AHT (Average Handle Time)', target: '240–300s (4–5m)', desc: 'Average total duration an agent spends per handled interaction: Talk + Hold + After-Call Work (ACW).', formula: 'SUM(Talk + Hold + ACW) / SUM(Handled)', trap: 'NEVER average agent-level AHT! Always divide total seconds by total handled contacts (weighted average).', dax: `AHT (Seconds) =\n// Format: #,0"s"\nDIVIDE (\n    SUM ( fact_Interactions[TalkSec] ) + SUM ( fact_Interactions[HoldSec] ) + SUM ( fact_Interactions[ACWSec] ),\n    SUM ( fact_Interactions[Is_Answered] ),\n    BLANK ()\n)` },
      { pillar: 'SLA & Queue', name: 'ASA (Average Speed of Answer)', target: '<= 20s', desc: 'Average seconds a caller waits in queue before an agent answers (excludes abandoned calls).', formula: 'SUM(WaitSec of Answered) / SUM(Answered)', trap: 'Exclude abandoned wait time; a single 20-min outlier call can distort mean ASA — track P90 too.', dax: `ASA (Seconds) =\n// Format: #,0.0"s"\nDIVIDE (\n    CALCULATE ( SUM ( fact_Interactions[WaitSec] ), fact_Interactions[Is_Answered] = 1 ),\n    SUM ( fact_Interactions[Is_Answered] ),\n    BLANK ()\n)` },
      { pillar: 'SLA & Queue', name: 'Abandonment Rate (ABN %)', target: '< 5.0%', desc: 'Percentage of offered contacts where the customer hung up before reaching an agent.', formula: '(Abandoned - Short Abandons) / Offered', trap: 'High ABN % with healthy AHT usually signals understaffing or IVR friction, NOT slow agents.', dax: `Abandonment Rate % =\n// Format: 0.0%\nVAR _TrueAbn = SUM ( fact_Interactions[Is_Abandoned] ) - SUM ( fact_Interactions[Is_ShortAbandon] )\nRETURN\n    DIVIDE ( _TrueAbn, SUM ( fact_Interactions[Is_Offered] ), BLANK () )` },
      { pillar: 'CX & Quality', name: 'FCR (First Contact Resolution %)', target: '>= 75%', desc: 'Percentage of customer issues fully resolved on the first interaction with no repeat contact within 72h / 7 days.', formula: 'SUM(Is_FCR) / SUM(Handled)', trap: 'AHT & FCR move inversely: rushing calls cuts AHT artificially but spikes 72h Repeat Calls and kills FCR.', dax: `FCR % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_Interactions[Is_FCR] ), SUM ( fact_Interactions[Is_Answered] ), BLANK () )` },
      { pillar: 'CX & Quality', name: 'CSAT % (Customer Satisfaction)', target: '>= 85%', desc: 'Percentage of post-contact survey respondents rating 4 or 5 (Top-2 Box on a 1–5 scale).', formula: 'Count(CSAT >= 4) / Count(Total Surveys)', trap: 'Check Survey Response Rate! Low sample size (< 30 surveys/queue) creates noisy daily swings.', dax: `CSAT % =\n// Format: 0.0%\nVAR _Pos = CALCULATE ( COUNTROWS ( fact_Interactions ), fact_Interactions[CSATScore] >= 4 )\nVAR _Tot = CALCULATE ( COUNTROWS ( fact_Interactions ), NOT ISBLANK ( fact_Interactions[CSATScore] ) )\nRETURN\n    DIVIDE ( _Pos, _Tot, BLANK () )` },
      { pillar: 'CX & Quality', name: 'NPS (Net Promoter Score)', target: '>= +40', desc: 'Customer loyalty index from -100 to +100: % Promoters (9–10) minus % Detractors (0–6).', formula: '(% Promoters - % Detractors) × 100', trap: 'Format as whole signed number (+0;-0;0), NOT percentage! Passives (7–8) remain in the denominator.', dax: `NPS Score =\n// Format: +0;-0;0\nVAR _Tot  = CALCULATE ( COUNTROWS ( fact_Interactions ), NOT ISBLANK ( fact_Interactions[NPSScore] ) )\nVAR _Prom = CALCULATE ( COUNTROWS ( fact_Interactions ), fact_Interactions[NPSScore] >= 9 )\nVAR _Detr = CALCULATE ( COUNTROWS ( fact_Interactions ), fact_Interactions[NPSScore] <= 6, NOT ISBLANK ( fact_Interactions[NPSScore] ) )\nRETURN\n    DIVIDE ( _Prom - _Detr, _Tot, BLANK () ) * 100` },
      { pillar: 'WFM & Staffing', name: 'Schedule Adherence %', target: '>= 90%', desc: 'How closely agents follow their scheduled shift times, lunches, breaks, and aux codes.', formula: 'In-Adherence Minutes / Scheduled Minutes', trap: 'An agent can log 8 total hours (100% conformance) yet miss peak hours (70% adherence) — track Adherence!', dax: `Schedule Adherence % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_WFM_AgentDay[InAdherenceMin] ), SUM ( fact_WFM_AgentDay[ScheduledMin] ), BLANK () )` },
      { pillar: 'WFM & Staffing', name: 'Occupancy Rate %', target: '75% – 85%', desc: 'Share of logged-in ready time an agent spends actively handling contacts vs waiting available.', formula: 'Productive Min / (Productive + Available Min)', trap: 'Higher is NOT always better! Sustained Occupancy > 88% causes severe agent burnout, errors & attrition.', dax: `Occupancy Rate % =\n// Format: 0.0%\nVAR _Prod  = SUM ( fact_WFM_AgentDay[ProductiveMin] )\nVAR _Avail = SUM ( fact_WFM_AgentDay[AvailableMin] )\nRETURN\n    DIVIDE ( _Prod, _Prod + _Avail, BLANK () )` },
      { pillar: 'WFM & Staffing', name: 'Shrinkage %', target: '25% – 32%', desc: 'Percentage of paid time agents are unavailable to take contacts (absenteeism, PTO, coaching, meetings, IT downtime).', formula: 'Total Shrinkage Min / Total Paid Min', trap: 'Split Internal Shrinkage (training/coaching/IT) vs External Shrinkage (sick/annual leave/no-shows).', dax: `Shrinkage % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_WFM_AgentDay[ShrinkageMin] ), SUM ( fact_WFM_AgentDay[PaidMin] ), BLANK () )` },
      { pillar: 'CX & Quality', name: 'QA Audit Score & Fatal Error %', target: '>= 90% QA', desc: 'Average quality evaluation score plus % of interactions with a zero-tolerance compliance/PDPL fatal error.', formula: 'AVG(QAScore) & SUM(FatalErrors)/Audits', trap: 'In GCC banking/telecom queues, a single security verification miss is an Auto-Fail (0% QA score).', dax: `QA Audit Score % =\n// Format: 0.0%\nAVERAGE ( fact_Interactions[QAScorePct] )` },
      { pillar: 'Finance', name: 'Cost Per Contact (SAR / AED)', target: 'Down YoY', desc: 'Total direct operating cost divided by handled interactions across Voice, Chat, and WhatsApp.', formula: 'SUM(ContactCostSAR) / SUM(Handled)', trap: 'Compare by channel: WhatsApp/Chat concurrency (2–3 chats at once) is typically 40–60% cheaper than Voice.', dax: `Cost Per Contact (SAR) =\n// Format: "SAR "#,0.00\nDIVIDE ( SUM ( fact_Interactions[ContactCostSAR] ), SUM ( fact_Interactions[Is_Answered] ), BLANK () )` }
    ],
    dailyRole: {
      cadence: [
        { freq: '08:00 Daily Flash', task: 'Refresh yesterday\'s SLA, AHT, ABN %, CSAT & Shrinkage across all GCC queues; send 3-bullet root-cause alert to Ops Managers before morning huddle.' },
        { freq: 'Intraday (30-min)', task: 'Track live Genesys/Avaya queue spikes, Adherence drops, and unplanned absenteeism with WFM Real-Time Analysts.' },
        { freq: 'Weekly Ops & QA', task: 'Build Bottom-Quartile Agent Coaching view, Nesting (0–30d) vs Tenured ramp curves, and Top 10 Repeat Contact Drivers Pareto.' },
        { freq: 'Monthly GCC QBR', task: 'Deliver executive Power BI scorecard to GCC client leaders: contractual SLA bonus/penalty status, CSAT/NPS trend, Cost-to-Serve & self-service deflection ideas.' }
      ],
      systems: [
        'ACD / Telephony: Genesys Cloud, Avaya CMS, Cisco UCCE, Five9',
        'WFM (Workforce Mgmt): NICE IEX, Verint, Calabrio, Aspect',
        'CRM / Ticketing: Salesforce Service Cloud, Zendesk, Dynamics 365',
        'QA & Survey: EvaluAgent, Playvox, Medallia, Qualtrics',
        'BI Stack: SQL Server / Azure / BigQuery + Power Query (M) + Power BI'
      ],
      interviewQA: [
        { q: '1. Why is averaging agent-level AHT mathematically wrong in Power BI?', a: 'If Agent A handled <strong>100 calls at 200s</strong> and Agent B handled <strong>10 calls at 500s</strong>, a simple average gives <strong>350s</strong> — completely wrong! The true weighted AHT is <code>(20,000 + 5,000) / 110 = 227s</code>. Always compute <strong>DIVIDE(SUM(Talk+Hold+ACW), SUM(Handled))</strong> in DAX.' },
        { q: '2. SLA on a KSA telecom queue dropped from 86% to 71% yesterday. How do you diagnose it?', a: 'Run a structured 5-step waterfall check in SQL/BI: (1) <strong>Volume vs WFM Forecast</strong> (did a telecom outage or promo spike calls?), (2) <strong>Shrinkage / Absenteeism</strong> (did scheduled staff fail to show up?), (3) <strong>Schedule Adherence</strong> (were agents late from breaks?), (4) <strong>AHT breakdown</strong> (did Hold or ACW jump due to a slow CRM?), (5) <strong>Agent Mix</strong> (did a new Nesting batch hit the floor?).' },
        { q: '3. How do you model 30-min WFM data alongside daily HR & interaction logs in Power BI?', a: 'Never join two Fact tables directly! Build a <strong>Galaxy / Multi-Fact Star Schema</strong> using conformed dimensions: <code>dim_Date</code>, <code>dim_Client_GCC</code>, <code>dim_Queue</code>, and <code>dim_Agent</code> filtering BOTH <code>fact_Interactions</code> and <code>fact_WFM_AgentDay</code> (plus a separate <code>dim_TimeInterval</code> table for 30-minute intraday analysis).' },
        { q: '4. What happens operationally if Occupancy hits 95%?', a: '95% Occupancy means agents get zero recovery seconds between back-to-back calls. Within weeks, <strong>ACW creeps up</strong> (agents hide in wrap-up to breathe), <strong>QA & CSAT drop</strong>, <strong>unplanned Shrinkage spikes</strong>, and <strong>Agent Attrition surges</strong>. Healthy BPO target is <strong>75%–85%</strong>.' },
        { q: '5. How do you handle Sun–Thu (KSA/Qatar) vs Mon–Fri (UAE) calendars and Ramadan in one GCC model?', a: 'Store explicit boolean flags in <code>dim_Date</code>: <code>Is_KSA_Weekend</code> (Fri/Sat), <code>Is_UAE_Weekend</code> (Sat/Sun), and <code>Is_Ramadan</code>, paired with <code>dim_Client_GCC[WorkweekType]</code>. Then compute dynamic business-day SLA & Ramadan YoY comparisons cleanly without hardcoding dates.' },
        { q: '6. A GCC client challenges our Abandonment Rate and threatens an SLA penalty. What do you audit first?', a: 'Verify 4 data-quality rules in raw ACD logs before accepting a penalty: (1) <strong>Short Abandons (&lt; 5s)</strong> excluded per contract MSA, (2) <strong>Timezone alignment</strong> (UTC logs shifted cleanly to AST +3 / GST +4), (3) <strong>Duplicate/transferred legs</strong> not double-counted as offered calls, (4) <strong>Client CRM downtime exclusions</strong> logged in the exception table.' }
      ]
    },
    sqlPack: [
      { layer: 'bronze', title: 'Bronze: Raw ACD Telephony & CRM Interactions Landing Table', why: 'Ingest Genesys/Avaya raw exports as text first so malformed durations or Arabic UTF-8 strings never crash ETL.', sql: `-- BPO Bronze Layer: Raw ACD Interaction Landing (SQL Server / T-SQL)\nCREATE TABLE bronze.raw_bpo_interactions (\n    interaction_id     NVARCHAR(80),\n    contact_timestamp  NVARCHAR(50),\n    client_code        NVARCHAR(50),\n    queue_name         NVARCHAR(150),\n    agent_id           NVARCHAR(50),\n    channel            NVARCHAR(40),\n    call_status        NVARCHAR(40),   -- Answered / Abandoned / ShortAbandon\n    wait_sec           NVARCHAR(20),\n    talk_sec           NVARCHAR(20),\n    hold_sec           NVARCHAR(20),\n    acw_sec            NVARCHAR(20),\n    csat_score         NVARCHAR(10),\n    nps_score          NVARCHAR(10),\n    _source_file       NVARCHAR(255),\n    _ingested_at       DATETIME2 DEFAULT SYSDATETIME()\n);` },
      { layer: 'silver', title: 'Silver DQ: BPO Contact Center Business Rule & Anomaly Checks', why: 'Catch negative durations, impossible CSAT scores, ghost answered calls (0s talk), and timezone mismatches before Gold.', sql: `-- BPO Silver Layer: Domain Business-Rule Data Quality Checks (Rows returned = issue)\n-- 1. Negative or absurdly long handle times (> 2 hours)\nSELECT interaction_id, agent_id, talk_sec, hold_sec, acw_sec\nFROM silver.clean_interactions\nWHERE talk_sec < 0 OR hold_sec < 0 OR acw_sec < 0\n   OR (talk_sec + hold_sec + acw_sec) > 7200;\n\n-- 2. Answered calls with 0 talk seconds (ghost / broken transfer legs)\nSELECT interaction_id, queue_name, wait_sec, talk_sec\nFROM silver.clean_interactions\nWHERE is_answered = 1 AND COALESCE(talk_sec, 0) = 0;\n\n-- 3. Out-of-range CSAT (must be 1..5) or NPS (must be 0..10)\nSELECT interaction_id, csat_score, nps_score\nFROM silver.clean_interactions\nWHERE (csat_score IS NOT NULL AND csat_score NOT BETWEEN 1 AND 5)\n   OR (nps_score IS NOT NULL AND nps_score NOT BETWEEN 0 AND 10);` },
      { layer: 'gold', title: 'Gold: GCC Daily Client SLA (80/20), Weighted AHT & CSAT Scorecard', why: 'Production Gold summary query to reconcile Power BI daily flash reports against raw DW totals.', sql: `-- BPO Gold Layer: GCC Client Daily Performance Scorecard\nSELECT\n    CAST(f.contact_timestamp AS DATE)                              AS contact_date,\n    c.country_gcc,\n    c.client_name,\n    q.queue_name,\n    SUM(f.is_offered)                                              AS offered,\n    SUM(f.is_answered)                                             AS handled,\n    ROUND(100.0 * SUM(f.is_within_sla)\n        / NULLIF(SUM(f.is_offered) - SUM(f.is_short_abandon), 0), 2) AS sla_pct,\n    ROUND(1.0 * SUM(f.talk_sec + f.hold_sec + f.acw_sec)\n        / NULLIF(SUM(f.is_answered), 0), 1)                        AS weighted_aht_sec,\n    ROUND(100.0 * SUM(CASE WHEN f.csat_score >= 4 THEN 1 ELSE 0 END)\n        / NULLIF(COUNT(f.csat_score), 0), 2)                       AS csat_pct,\n    ROUND(100.0 * SUM(f.is_fcr) / NULLIF(SUM(f.is_answered), 0), 2) AS fcr_pct\nFROM gold.fct_interactions f\nJOIN gold.dim_client_gcc c ON f.client_key = c.client_key\nJOIN gold.dim_queue q      ON f.queue_key  = q.queue_key\nGROUP BY CAST(f.contact_timestamp AS DATE), c.country_gcc, c.client_name, q.queue_name\nORDER BY contact_date DESC, offered DESC;` },
      { layer: 'gold', title: 'Gold: 72-Hour Repeat Contact Detection (True FCR Calculation)', why: 'Uses SQL LEAD()/LAG() window functions by customer phone/ID + queue to compute objective Repeat Contact & FCR flags.', sql: `-- BPO Gold Layer: Objective 72-Hour Repeat Contact Flag (Window Function)\nWITH ordered_contacts AS (\n    SELECT\n        interaction_id,\n        customer_hash_id,\n        queue_key,\n        contact_timestamp,\n        LAG(contact_timestamp) OVER (\n            PARTITION BY customer_hash_id, queue_key\n            ORDER BY contact_timestamp\n        ) AS prev_contact_ts\n    FROM silver.clean_interactions\n    WHERE is_answered = 1\n)\nSELECT\n    interaction_id,\n    CASE\n        WHEN prev_contact_ts IS NOT NULL\n         AND DATEDIFF(HOUR, prev_contact_ts, contact_timestamp) <= 72\n        THEN 1 ELSE 0\n    END AS is_repeat_72h,\n    CASE\n        WHEN prev_contact_ts IS NULL\n          OR DATEDIFF(HOUR, prev_contact_ts, contact_timestamp) > 72\n        THEN 1 ELSE 0\n    END AS is_fcr\nFROM ordered_contacts;` }
    ],
    daxPack: [
      { name: 'Service Level % (80/20)', desc: 'Contractual SLA % excluding short abandons (< 5s). Format: 0.0%', code: `Service Level % (80/20) =\n// Format: 0.0%\nVAR _WithinSLA  = SUM ( fact_Interactions[Is_WithinSLA] )\nVAR _NetOffered = SUM ( fact_Interactions[Is_Offered] ) - SUM ( fact_Interactions[Is_ShortAbandon] )\nRETURN\n    DIVIDE ( _WithinSLA, _NetOffered, BLANK () )` },
      { name: 'AHT (Seconds)', desc: 'True weighted Average Handle Time (Talk + Hold + ACW). Never average agent averages! Format: #,0"s"', code: `AHT (Seconds) =\n// Format: #,0"s"\nDIVIDE (\n    SUM ( fact_Interactions[TalkSec] ) + SUM ( fact_Interactions[HoldSec] ) + SUM ( fact_Interactions[ACWSec] ),\n    SUM ( fact_Interactions[Is_Answered] ),\n    BLANK ()\n)` },
      { name: 'AHT (mm:ss)', desc: 'Formatted mm:ss text display for executive KPI cards (depends on [AHT (Seconds)]).', code: `AHT (mm:ss) =\n// Display measure for KPI Cards (depends on [AHT (Seconds)])\nVAR _Sec = ROUND ( [AHT (Seconds)], 0 )\nVAR _Min = INT ( DIVIDE ( _Sec, 60 ) )\nVAR _Rem = MOD ( _Sec, 60 )\nRETURN\n    IF ( ISBLANK ( _Sec ), BLANK (), FORMAT ( _Min, "00" ) & ":" & FORMAT ( _Rem, "00" ) )` },
      { name: 'ASA (Seconds)', desc: 'Average Speed of Answer for answered contacts only. Format: #,0.0"s"', code: `ASA (Seconds) =\n// Format: #,0.0"s"\nDIVIDE (\n    CALCULATE ( SUM ( fact_Interactions[WaitSec] ), fact_Interactions[Is_Answered] = 1 ),\n    SUM ( fact_Interactions[Is_Answered] ),\n    BLANK ()\n)` },
      { name: 'Abandonment Rate %', desc: 'True abandonment rate excluding short abandons (< 5s). Format: 0.0%', code: `Abandonment Rate % =\n// Format: 0.0%\nVAR _TrueAbn = SUM ( fact_Interactions[Is_Abandoned] ) - SUM ( fact_Interactions[Is_ShortAbandon] )\nRETURN\n    DIVIDE ( _TrueAbn, SUM ( fact_Interactions[Is_Offered] ), BLANK () )` },
      { name: 'FCR %', desc: 'First Contact Resolution rate across handled contacts. Format: 0.0%', code: `FCR % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_Interactions[Is_FCR] ), SUM ( fact_Interactions[Is_Answered] ), BLANK () )` },
      { name: 'Repeat Contact % (72h)', desc: 'Share of contacts repeating on the same queue within 72 hours. Format: 0.0%', code: `Repeat Contact % (72h) =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_Interactions[Is_Repeat72h] ), SUM ( fact_Interactions[Is_Answered] ), BLANK () )` },
      { name: 'CSAT %', desc: 'Top-2 Box customer satisfaction (rating 4 or 5 of 5). Format: 0.0%', code: `CSAT % =\n// Format: 0.0%\nVAR _Pos = CALCULATE ( COUNTROWS ( fact_Interactions ), fact_Interactions[CSATScore] >= 4 )\nVAR _Tot = CALCULATE ( COUNTROWS ( fact_Interactions ), NOT ISBLANK ( fact_Interactions[CSATScore] ) )\nRETURN\n    DIVIDE ( _Pos, _Tot, BLANK () )` },
      { name: 'NPS Score', desc: 'Net Promoter Score (-100 to +100): % Promoters minus % Detractors. Format: +0;-0;0', code: `NPS Score =\n// Format: +0;-0;0\nVAR _Tot  = CALCULATE ( COUNTROWS ( fact_Interactions ), NOT ISBLANK ( fact_Interactions[NPSScore] ) )\nVAR _Prom = CALCULATE ( COUNTROWS ( fact_Interactions ), fact_Interactions[NPSScore] >= 9 )\nVAR _Detr = CALCULATE ( COUNTROWS ( fact_Interactions ), fact_Interactions[NPSScore] <= 6, NOT ISBLANK ( fact_Interactions[NPSScore] ) )\nRETURN\n    DIVIDE ( _Prom - _Detr, _Tot, BLANK () ) * 100` },
      { name: 'Schedule Adherence %', desc: 'WFM agent adherence to scheduled shifts, breaks & aux states. Format: 0.0%', code: `Schedule Adherence % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_WFM_AgentDay[InAdherenceMin] ), SUM ( fact_WFM_AgentDay[ScheduledMin] ), BLANK () )` },
      { name: 'Occupancy Rate %', desc: 'Active handle time vs total logged-in ready time (healthy band: 75%–85%). Format: 0.0%', code: `Occupancy Rate % =\n// Format: 0.0%\nVAR _Prod  = SUM ( fact_WFM_AgentDay[ProductiveMin] )\nVAR _Avail = SUM ( fact_WFM_AgentDay[AvailableMin] )\nRETURN\n    DIVIDE ( _Prod, _Prod + _Avail, BLANK () )` },
      { name: 'Shrinkage %', desc: 'Paid non-productive time (absenteeism, PTO, training, coaching, IT). Format: 0.0%', code: `Shrinkage % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_WFM_AgentDay[ShrinkageMin] ), SUM ( fact_WFM_AgentDay[PaidMin] ), BLANK () )` },
      { name: 'QA Audit Score %', desc: 'Average quality evaluation score across audited contacts. Format: 0.0%', code: `QA Audit Score % =\n// Format: 0.0%\nAVERAGE ( fact_Interactions[QAScorePct] )` },
      { name: 'Fatal Error Rate %', desc: 'Percentage of QA-audited contacts failing zero-tolerance compliance/PDPL rules. Format: 0.0%', code: `Fatal Error Rate % =\n// Format: 0.0%\nDIVIDE (\n    SUM ( fact_Interactions[Is_FatalError] ),\n    CALCULATE ( COUNTROWS ( fact_Interactions ), NOT ISBLANK ( fact_Interactions[QAScorePct] ) ),\n    0\n)` },
      { name: 'Cost Per Contact (SAR)', desc: 'Direct operating cost per handled interaction in SAR/AED. Format: "SAR "#,0.00', code: `Cost Per Contact (SAR) =\n// Format: "SAR "#,0.00\nDIVIDE ( SUM ( fact_Interactions[ContactCostSAR] ), SUM ( fact_Interactions[Is_Answered] ), BLANK () )` },
      { name: 'SLA vs Contract Target (pp)', desc: 'Live SLA variance against each GCC client MSA threshold. Format: +0.0%;-0.0%;0.0%', code: `SLA vs Contract Target (pp) =\n// Format: +0.0%;-0.0%;0.0%\nVAR _Actual = [Service Level % (80/20)]\nVAR _Target = AVERAGE ( dim_Client_GCC[SLATargetPct] )\nRETURN\n    IF ( ISBLANK ( _Actual ), BLANK (), _Actual - _Target )` },
      { name: 'SLA Status Label', desc: 'Conditional contract status badge (Bonus Zone / Met Target / Penalty Risk).', code: `SLA Status Label =\n// Depends on [SLA vs Contract Target (pp)]\nSWITCH (\n    TRUE (),\n    [SLA vs Contract Target (pp)] >= 0.02, "Bonus Zone",\n    [SLA vs Contract Target (pp)] >= 0,    "Met Target",\n    "Penalty Risk"\n)` },
      { isTable: true, name: 'dim_Date — GCC Calendar (New Table)', desc: 'Paste in Modeling -> New Table (supports KSA Fri–Sat & UAE Sat–Sun weekends).', code: `dim_Date =\n// Paste in Modeling -> New Table, then right-click -> Mark as Date Table (dim_Date[Date])\nVAR StartDate = DATE ( 2023, 1, 1 )\nVAR EndDate   = DATE ( 2028, 12, 31 )\nRETURN\nADDCOLUMNS (\n    CALENDAR ( StartDate, EndDate ),\n    "DateKey",        FORMAT ( [Date], "YYYYMMDD" ) + 0,\n    "Year",           YEAR ( [Date] ),\n    "MonthName",      FORMAT ( [Date], "MMMM" ),\n    "YearMonth",      YEAR ( [Date] ) * 100 + MONTH ( [Date] ),\n    "DayName",        FORMAT ( [Date], "ddd" ),\n    "DayOfWeekSun1",  WEEKDAY ( [Date], 1 ),\n    "Is_KSA_Weekend", WEEKDAY ( [Date], 1 ) IN { 6, 7 },\n    "Is_UAE_Weekend", WEEKDAY ( [Date], 1 ) IN { 1, 7 }\n)` }
    ]
  },

  ecom: {
    id: 'ecom',
    badge: 'ECOM',
    short: 'E-Commerce & Retail',
    name: 'E-Commerce & Digital Retail',
    tagline: 'Conversion funnel, GMV, AOV, repeat purchase cohorts, return rates, and unit economics (CAC vs LTV).',
    tags: ['GMV', 'AOV', 'CVR %', 'LTV/CAC', 'Returns'],
    brandColor: '#7C3AED',
    aiPersona: 'You are a Senior Power BI Developer & E-Commerce Growth Analytics Architect specializing in conversion funnels, cohort retention, and unit economics.',
    aiDomainNote: 'E-Commerce rules: Always distinguish Gross GMV vs Net Revenue (after returns/cancellations/discounts), compute AOV on DISTINCTCOUNT(OrderID), and guard LTV:CAC ratios with DIVIDE().',
    aiDefaultTask: 'Build E-Commerce DAX measures for GMV, Net Revenue, Return Rate %, AOV, Conversion Rate %, Repeat Customer Rate %, and Customer LTV:CAC Ratio.',
    copy: { brand: 'COMMERCE STUDIO', title: 'E-Commerce Growth & Funnel Command', period: 'FY 2026 • OMNICHANNEL RETAIL' },
    canvasKpis: [
      { title: 'GROSS GMV',          sub: 'Gross Merchandise Value', icon: 'revenue',    val: '$18.4M', target: '$16.5M', pct: 112, delta: '+21.5%', up: true  },
      { title: 'CONVERSION RATE',    sub: 'Sessions -> Paid Orders', icon: 'conversion', val: '3.42%',  target: '3.20%',  pct: 107, delta: '+0.3pp', up: true  },
      { title: 'AVG ORDER VALUE',    sub: 'Net Revenue / Orders',    icon: 'cart',       val: '$84.50', target: '$80.00', pct: 106, delta: '+6.2%',  up: true  },
      { title: 'RETURN RATE %',      sub: 'Refunded / Gross Orders', icon: 'returns',    val: '7.8%',   target: '7.0%',   pct: 90,  delta: '-1.1pp', up: true  },
      { title: 'REPEAT BUYER %',     sub: '2+ Orders in 12M',        icon: 'retention',  val: '38.6%',  target: '35.0%',  pct: 110, delta: '+4.4pp', up: true  },
      { title: 'LTV : CAC RATIO',    sub: 'Target >= 3.0x',          icon: 'profit',     val: '3.8x',   target: '3.0x',   pct: 127, delta: '+0.4x',  up: true  }
    ],
    canvasCharts: [
      { title: 'Daily GMV vs Net Revenue Trend',    sub: 'Gross orders vs post-return net sales',         kind: 'trend'    },
      { title: 'Traffic & Acquisition Channel Mix', sub: 'Paid Search, Social, Organic & Email share',    kind: 'donut'    },
      { title: 'Top Product Categories by GMV',     sub: 'Ranked revenue and unit volume',                kind: 'bars'     },
      { title: 'Category Return Rate & Margin',     sub: 'Return leakage & net profitability by SKU',     kind: 'table'    },
      { title: 'Cart Drop-Off & Promo Alerts',      sub: 'Checkout friction & discount erosion insights', kind: 'insights' },
      { title: 'Monthly GMV Target Attainment',     sub: 'Pacing toward seasonal campaign target',        kind: 'gauge'    }
    ],
    sqlParams: { schema: 'ecom_ops', table: 'orders', pk: 'order_id', dateCol: 'order_timestamp', metricCol: 'net_amount', catCol: 'product_category', dimTable: 'dim_customer', fkCol: 'customer_id' },
    pqParams: { server: 'sql-ecom-prod', database: 'Ecom_DW', schema: 'gold', sourceView: 'vw_fact_Orders', targetQuery: 'fact_Orders', keyCol: 'OrderID', dateCol: 'OrderDate', textCol: 'Channel', amountCol: 'NetAmount', startYear: '2024', endYear: '2026' },
    daxSamplePaste: {
      cols: [
        'Table Name\tColumn Name\tData Type\tIs Unique\tIs Key\tIs Hidden',
        'fact_Orders\tOrderKey\tInteger\tTRUE\tTRUE\tTRUE',
        'fact_Orders\tOrderID\tString\tTRUE\tFALSE\tFALSE',
        'fact_Orders\tOrderDate\tDateTime\tFALSE\tFALSE\tTRUE',
        'fact_Orders\tCustomerKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_Orders\tProductKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_Orders\tChannelKey\tInteger\tFALSE\tFALSE\tTRUE',
        'fact_Orders\tGrossAmount\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_Orders\tDiscountAmount\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_Orders\tNetAmount\tDecimal\tFALSE\tFALSE\tFALSE',
        'fact_Orders\tIs_Returned\tInteger\tFALSE\tFALSE\tFALSE',
        'fact_Orders\tUnits\tInteger\tFALSE\tFALSE\tFALSE',
        'dim_Date\tDate\tDateTime\tTRUE\tTRUE\tFALSE',
        'dim_Date\tYear\tInteger\tFALSE\tFALSE\tFALSE',
        'dim_Date\tMonthName\tString\tFALSE\tFALSE\tFALSE',
        'dim_Customer\tCustomerKey\tInteger\tTRUE\tTRUE\tTRUE',
        'dim_Customer\tCustomerSegment\tString\tFALSE\tFALSE\tFALSE',
        'dim_Customer\tAcquisitionChannel\tString\tFALSE\tFALSE\tFALSE',
        'dim_Product\tProductKey\tInteger\tTRUE\tTRUE\tTRUE',
        'dim_Product\tCategory\tString\tFALSE\tFALSE\tFALSE',
        'dim_Channel\tChannelKey\tInteger\tTRUE\tTRUE\tTRUE',
        'dim_Channel\tChannelName\tString\tFALSE\tFALSE\tFALSE'
      ].join('\n'),
      rels: [
        'Relationship\tFrom Table\tFrom Column\tFrom Cardinality\tTo Table\tTo Column\tTo Cardinality\tCross Filter\tIs Active',
        'fact_Orders[OrderDate] -> dim_Date[Date]\tfact_Orders\tOrderDate\tMany\tdim_Date\tDate\tOne\tOneDirection\tTRUE',
        'fact_Orders[CustomerKey] -> dim_Customer[CustomerKey]\tfact_Orders\tCustomerKey\tMany\tdim_Customer\tCustomerKey\tOne\tOneDirection\tTRUE',
        'fact_Orders[ProductKey] -> dim_Product[ProductKey]\tfact_Orders\tProductKey\tMany\tdim_Product\tProductKey\tOne\tOneDirection\tTRUE',
        'fact_Orders[ChannelKey] -> dim_Channel[ChannelKey]\tfact_Orders\tChannelKey\tMany\tdim_Channel\tChannelKey\tOne\tOneDirection\tTRUE'
      ].join('\n'),
      meas: [
        'Home Table\tMeasure Name\tDAX Formula\tFormat String',
        '_Measures\tGMV\tSUM ( fact_Orders[GrossAmount] )\t$#,0',
        '_Measures\tNet Revenue\tSUM ( fact_Orders[NetAmount] )\t$#,0',
        '_Measures\tReturn Rate %\tDIVIDE ( SUM ( fact_Orders[Is_Returned] ), DISTINCTCOUNT ( fact_Orders[OrderID] ), 0 )\t0.0%',
        '_Measures\tAOV\tDIVIDE ( [Net Revenue], DISTINCTCOUNT ( fact_Orders[OrderID] ), 0 )\t$#,0.00'
      ].join('\n')
    },
    modelSummary: {
      fact: 'fact_Orders (1 row per order / order line) + web sessions funnel',
      dims: ['dim_Date', 'dim_Customer (Cohort, Channel)', 'dim_Product (SKU, Category)', 'dim_Channel (Paid, Organic, App)'],
      sources: ['Shopify / Magento / Salla / Zid', 'GA4 / Amplitude', 'Meta & Google Ads', 'Payment Gateway & Logistics']
    },
    overview: {
      moneyModel: [
        '<strong>Growth Formula:</strong> Net Revenue = Traffic × Conversion Rate × AOV × (1 − Return Rate).',
        '<strong>Profitability Lever:</strong> Lower Customer Acquisition Cost (CAC), raise Repeat Purchase Rate, and curb COD (Cash-on-Delivery) return rates in MENA/GCC retail.',
        '<strong>Core Risk:</strong> Heavy discounting boosting GMV while crushing contribution margin.'
      ],
      flow: [
        { n: '01', name: 'Traffic', note: 'Paid Ads, SEO & Social' },
        { n: '02', name: 'Product View', note: 'PDP engagement' },
        { n: '03', name: 'Add to Cart', note: 'Basket intent' },
        { n: '04', name: 'Checkout', note: 'Payment / COD confirmation' },
        { n: '05', name: 'Delivery & Repeat', note: 'Returns vs 2nd order' }
      ],
      regionalTitle: 'MENA / GCC E-Commerce Nuances',
      regionalPoints: [
        '<strong>COD Return Rate:</strong> Cash-on-Delivery orders have 2–3× higher refusal/return rates than prepaid card/Mada/Apple Pay orders — always slice Return Rate by Payment Method.',
        '<strong>White Friday / Ramadan:</strong> Track promo-cohort retention separately from organic buyers.'
      ],
      stakeholders: [
        '<strong>Head of Growth / Marketing:</strong> ROAS, CAC, Conversion Rate by channel.',
        '<strong>Merchandising Team:</strong> SKU sell-through, AOV, category return rates.',
        '<strong>Operations / Logistics:</strong> On-time delivery, COD refusal rate.'
      ]
    },
    kpis: [
      { pillar: 'Revenue', name: 'GMV vs Net Revenue', target: 'Gap < 12%', desc: 'Total order value before vs after discounts, cancellations, and returns.', formula: 'SUM(GrossAmount) vs SUM(NetAmount)', trap: 'Never report GMV as recognized Finance revenue when COD returns are high.', dax: 'Net Revenue =\n// Format: $#,0\nSUM ( fact_Orders[NetAmount] )' },
      { pillar: 'Basket', name: 'Average Order Value (AOV)', target: 'Growing', desc: 'Average net revenue per completed order.', formula: 'Net Revenue / Distinct Orders', trap: 'Always use DISTINCTCOUNT(OrderID) if fact table is at line-item grain.', dax: 'AOV =\n// Format: $#,0.00\nDIVIDE ( [Net Revenue], DISTINCTCOUNT ( fact_Orders[OrderID] ), 0 )' },
      { pillar: 'Operations', name: 'Return & Refusal Rate %', target: '< 8.0%', desc: 'Share of orders returned or refused on delivery.', formula: 'SUM(Is_Returned) / Total Orders', trap: 'Segment prepaid vs COD returns to pinpoint logistics vs product quality issues.', dax: 'Return Rate % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_Orders[Is_Returned] ), DISTINCTCOUNT ( fact_Orders[OrderID] ), 0 )' },
      { pillar: 'Retention', name: 'Repeat Customer Rate %', target: '>= 35%', desc: 'Percentage of active customers who placed 2 or more orders.', formula: 'Customers with >= 2 Orders / Active Customers', trap: 'Compute dynamically inside FILTER(VALUES(CustomerKey), ...), not a static column.', dax: 'Repeat Customer Rate % =\n// Format: 0.0%\nVAR _AllCust = DISTINCTCOUNT ( fact_Orders[CustomerKey] )\nVAR _Repeat =\n    COUNTROWS (\n        FILTER (\n            VALUES ( fact_Orders[CustomerKey] ),\n            CALCULATE ( DISTINCTCOUNT ( fact_Orders[OrderID] ) ) >= 2\n        )\n    )\nRETURN\n    DIVIDE ( _Repeat, _AllCust, 0 )' }
    ],
    dailyRole: {
      cadence: [
        { freq: 'Daily', task: 'Track GMV, ad spend ROAS, checkout conversion drops, and out-of-stock top SKUs.' },
        { freq: 'Weekly', task: 'Promo campaign ROI, category margin, and COD refusal rate review.' },
        { freq: 'Monthly', task: 'Customer cohort retention matrix and LTV:CAC payback analysis.' }
      ],
      systems: ['Shopify / Magento / Salla', 'GA4 / BigQuery', 'Meta & Google Ads', 'ERP & Last-Mile Delivery APIs'],
      interviewQA: [
        { q: 'GMV jumped +30% during a flash sale, but Net Profit fell. How do you investigate?', a: 'Decompose the bridge: check <strong>Discount %</strong>, <strong>Paid Ads CAC</strong>, <strong>Return Rate %</strong> on discounted SKUs, and <strong>free-shipping subsidy cost</strong> on low-AOV baskets.' }
      ]
    },
    sqlPack: [
      { layer: 'gold', title: 'Gold: E-Commerce Channel GMV, Net Revenue & Return Rate', why: 'Measures real net contribution after discounts and returns per acquisition channel.', sql: `SELECT\n    c.channel_name,\n    COUNT(DISTINCT f.order_id) AS total_orders,\n    SUM(f.gross_amount) AS gmv,\n    SUM(f.net_amount) AS net_revenue,\n    ROUND(100.0 * SUM(f.is_returned) / NULLIF(COUNT(DISTINCT f.order_id), 0), 2) AS return_rate_pct\nFROM gold.fct_orders f\nJOIN gold.dim_channel c ON f.channel_key = c.channel_key\nGROUP BY c.channel_name\nORDER BY net_revenue DESC;` }
    ],
    daxPack: [
      { name: 'GMV', desc: 'Gross Merchandise Value before discounts and returns. Format: $#,0', code: `GMV =\n// Format: $#,0\nSUM ( fact_Orders[GrossAmount] )` },
      { name: 'Net Revenue', desc: 'Recognized net order sales after discounts and returns. Format: $#,0', code: `Net Revenue =\n// Format: $#,0\nSUM ( fact_Orders[NetAmount] )` },
      { name: 'Discount %', desc: 'Share of gross order value given away in discounts. Format: 0.0%', code: `Discount % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_Orders[DiscountAmount] ), [GMV], 0 )` },
      { name: 'Return Rate %', desc: 'Order return and COD refusal percentage. Format: 0.0%', code: `Return Rate % =\n// Format: 0.0%\nDIVIDE ( SUM ( fact_Orders[Is_Returned] ), DISTINCTCOUNT ( fact_Orders[OrderID] ), 0 )` },
      { name: 'Repeat Buyer %', desc: 'Share of active buyers who placed 2+ orders. Format: 0.0%', code: `Repeat Buyer % =\n// Format: 0.0%\nVAR _All = DISTINCTCOUNT ( fact_Orders[CustomerKey] )\nVAR _Rep =\n    COUNTROWS (\n        FILTER (\n            VALUES ( fact_Orders[CustomerKey] ),\n            CALCULATE ( DISTINCTCOUNT ( fact_Orders[OrderID] ) ) >= 2\n        )\n    )\nRETURN\n    DIVIDE ( _Rep, _All, 0 )` }
    ]
  },

  hr: {
    id: 'hr',
    badge: 'HR',
    short: 'HR & Attrition',
    name: 'HR & People Analytics (Attrition & Retention)',
    tagline: 'Headcount, voluntary attrition, flight-risk scoring, overtime burnout, tenure curves, and compensation equity.',
    tags: ['Attrition %', 'Retention', 'Flight Risk', 'Overtime', 'Tenure'],
    brandColor: '#059669',
    aiPersona: 'You are a Senior Power BI Developer & People Analytics Architect specializing in employee retention, attrition risk modeling, and workforce planning.',
    aiDomainNote: 'HR Analytics rules: Separate Active vs Leaver cohorts clearly via Is_Attrition flag, avoid counting terminated staff in active payroll averages, and use proper Sort-By columns for AgeBand and TenureBand.',
    aiDefaultTask: 'Build HR People Analytics DAX measures for Total Employees, Active Employees, Attrition Count, Attrition Rate %, Retention Rate %, Overtime Attrition %, High Flight Risk %, and Income Gap (Leavers vs Active).',
    copy: { brand: 'PEOPLE ANALYTICS', title: 'Workforce Retention & Flight Risk Command', period: 'FY 2026 • HR EXECUTIVE REVIEW' },
    canvasKpis: [
      { title: 'TOTAL EMPLOYEES',    sub: 'Active + Leaver Cohort', icon: 'headcount',   val: '1,470',  target: '1,500',  pct: 98,  delta: '+4.2%',  up: true  },
      { title: 'ATTRITION RATE %',   sub: 'Target <= 12.0%',        icon: 'churn',       val: '16.1%',  target: '12.0%',  pct: 75,  delta: '+1.8pp', up: false },
      { title: 'RETENTION RATE %',   sub: 'Active / Total Cohort',  icon: 'retention',   val: '83.9%',  target: '88.0%',  pct: 95,  delta: '-1.8pp', up: false },
      { title: 'OVERTIME ATTRITION', sub: 'OverTime = Yes Segment', icon: 'alert-risk',  val: '30.5%',  target: '15.0%',  pct: 49,  delta: '+2.4pp', up: false },
      { title: 'ACTIVE HIGH RISK %', sub: 'Flight Risk Score >= 70',icon: 'engagement',  val: '14.2%',  target: '12.0%',  pct: 85,  delta: '-0.9pp', up: true  },
      { title: 'AVG MONTHLY INCOME', sub: 'Active Workforce Pay',   icon: 'cost-wallet', val: '$6,833', target: '$6,500', pct: 105, delta: '+3.6%',  up: true  }
    ],
    canvasCharts: [
      { title: 'Attrition Rate by Tenure Band',     sub: 'Early-tenure (< 2 yrs) vs tenured turnover curve', kind: 'trend'    },
      { title: 'Active Workforce Flight Risk Mix',  sub: 'High / Medium / Low risk employee distribution',  kind: 'donut'    },
      { title: 'Department Attrition Ranking',      sub: 'Attrition % across Sales, R&D and Operations',    kind: 'bars'     },
      { title: 'Job Role Pay Gap & Overtime Matrix',sub: 'Leaver vs Active income gap & overtime exposure', kind: 'table'    },
      { title: 'Top Attrition Drivers & Actions',   sub: 'Overtime, promotion lag & satisfaction alerts',   kind: 'insights' },
      { title: 'Annual Retention Goal Attainment',  sub: 'Progress toward 88% retention benchmark',         kind: 'gauge'    }
    ],
    sqlParams: { schema: 'hr_ops', table: 'employee_attrition', pk: 'employee_number', dateCol: 'hire_date', metricCol: 'monthly_income', catCol: 'department', dimTable: 'dim_job', fkCol: 'job_key' },
    pqParams: { server: 'sql-hr-prod', database: 'HR_DW', schema: 'gold', sourceView: 'vw_Fact_EmployeeAttrition', targetQuery: 'Fact_EmployeeAttrition', keyCol: 'EmployeeNumber', dateCol: 'HireDate', textCol: 'Department', amountCol: 'MonthlyIncome', startYear: '2022', endYear: '2026' },
    daxSamplePaste: {
      cols: [
        'Table Name\tColumn Name\tData Type\tIs Unique\tIs Key\tIs Hidden',
        'Fact_EmployeeAttrition\tEmployeeNumber\tInteger\tTRUE\tTRUE\tFALSE',
        'Fact_EmployeeAttrition\tJobKey\tInteger\tFALSE\tFALSE\tTRUE',
        'Fact_EmployeeAttrition\tDemographicsKey\tInteger\tFALSE\tFALSE\tTRUE',
        'Fact_EmployeeAttrition\tTenureBandKey\tInteger\tFALSE\tFALSE\tTRUE',
        'Fact_EmployeeAttrition\tWorkConditionKey\tInteger\tFALSE\tFALSE\tTRUE',
        'Fact_EmployeeAttrition\tIs_Attrition\tInteger\tFALSE\tFALSE\tFALSE',
        'Fact_EmployeeAttrition\tMonthlyIncome\tInteger\tFALSE\tFALSE\tFALSE',
        'Fact_EmployeeAttrition\tYearsAtCompany\tInteger\tFALSE\tFALSE\tFALSE',
        'Fact_EmployeeAttrition\tRiskScore\tInteger\tFALSE\tFALSE\tFALSE',
        'Fact_EmployeeAttrition\tRiskCategory\tString\tFALSE\tFALSE\tFALSE',
        'Dim_Job\tJobKey\tInteger\tTRUE\tTRUE\tTRUE',
        'Dim_Job\tDepartment\tString\tFALSE\tFALSE\tFALSE',
        'Dim_Job\tJobRole\tString\tFALSE\tFALSE\tFALSE',
        'Dim_Demographics\tDemographicsKey\tInteger\tTRUE\tTRUE\tTRUE',
        'Dim_Demographics\tAgeBand\tString\tFALSE\tFALSE\tFALSE',
        'Dim_Demographics\tGender\tString\tFALSE\tFALSE\tFALSE',
        'Dim_TenureBand\tTenureBandKey\tInteger\tTRUE\tTRUE\tTRUE',
        'Dim_TenureBand\tTenureBand\tString\tFALSE\tFALSE\tFALSE',
        'Dim_WorkCondition\tWorkConditionKey\tInteger\tTRUE\tTRUE\tTRUE',
        'Dim_WorkCondition\tOverTime\tString\tFALSE\tFALSE\tFALSE',
        'Dim_WorkCondition\tBusinessTravel\tString\tFALSE\tFALSE\tFALSE'
      ].join('\n'),
      rels: [
        'Relationship\tFrom Table\tFrom Column\tFrom Cardinality\tTo Table\tTo Column\tTo Cardinality\tCross Filter\tIs Active',
        'Fact_EmployeeAttrition[JobKey] -> Dim_Job[JobKey]\tFact_EmployeeAttrition\tJobKey\tMany\tDim_Job\tJobKey\tOne\tOneDirection\tTRUE',
        'Fact_EmployeeAttrition[DemographicsKey] -> Dim_Demographics[DemographicsKey]\tFact_EmployeeAttrition\tDemographicsKey\tMany\tDim_Demographics\tDemographicsKey\tOne\tOneDirection\tTRUE',
        'Fact_EmployeeAttrition[TenureBandKey] -> Dim_TenureBand[TenureBandKey]\tFact_EmployeeAttrition\tTenureBandKey\tMany\tDim_TenureBand\tTenureBandKey\tOne\tOneDirection\tTRUE',
        'Fact_EmployeeAttrition[WorkConditionKey] -> Dim_WorkCondition[WorkConditionKey]\tFact_EmployeeAttrition\tWorkConditionKey\tMany\tDim_WorkCondition\tWorkConditionKey\tOne\tOneDirection\tTRUE'
      ].join('\n'),
      meas: [
        'Home Table\tMeasure Name\tDAX Formula\tFormat String',
        '_Measures\tTotal Employees\tDISTINCTCOUNT ( Fact_EmployeeAttrition[EmployeeNumber] )\t#,0',
        '_Measures\tAttrition Count\tSUM ( Fact_EmployeeAttrition[Is_Attrition] )\t#,0',
        '_Measures\tAttrition Rate\tDIVIDE ( [Attrition Count], [Total Employees] )\t0.0%',
        '_Measures\tRetention Rate\tDIVIDE ( [Total Employees] - [Attrition Count], [Total Employees] )\t0.0%'
      ].join('\n')
    },
    modelSummary: {
      fact: 'Fact_EmployeeAttrition (1 row per employee snapshot)',
      dims: ['Dim_Job (Department, JobRole, JobLevel)', 'Dim_Demographics (AgeBand, Gender)', 'Dim_TenureBand', 'Dim_WorkCondition (OverTime, Travel)'],
      sources: ['HRIS (Workday / SAP SuccessFactors)', 'Payroll', 'Engagement Surveys', 'ATS Recruiting']
    },
    overview: {
      moneyModel: [
        '<strong>Cost of Turnover:</strong> Replacing a trained employee/agent costs 0.5×–1.5× annual salary in recruiting, nesting/training time, and lost productivity.',
        '<strong>Core Focus:</strong> Identify early-tenure churn (< 1 year), overtime burnout hotspots, and active high-flight-risk talent before resignation.'
      ],
      flow: [
        { n: '01', name: 'Hiring', note: 'Time-to-fill & source quality' },
        { n: '02', name: 'Onboarding', note: '30/60/90-day ramp' },
        { n: '03', name: 'Engagement', note: 'Satisfaction & workload' },
        { n: '04', name: 'Risk Detection', note: 'Flight risk & overtime' },
        { n: '05', name: 'Retention', note: 'Promotion & pay equity' }
      ],
      regionalTitle: 'People Analytics Governance',
      regionalPoints: [
        '<strong>Privacy & RLS:</strong> Enforce Row-Level Security (RLS) by Department/Manager and hide small cells (< 5 employees) in demographic cuts.',
        '<strong>Active vs Leaver Isolation:</strong> Always compute Active Average Pay separately from Leaver Average Pay.'
      ],
      stakeholders: [
        '<strong>CHRO / HRBP:</strong> Attrition drivers, high-risk retention plans, pay equity.',
        '<strong>Operations Leaders:</strong> Team-level turnover, overtime burnout, hiring pipeline.'
      ]
    },
    kpis: [
      { pillar: 'Turnover', name: 'Attrition Rate %', target: '<= 12%', desc: 'Share of employees who exited the organization.', formula: 'SUM(Is_Attrition) / Total Employees', trap: 'In time-series HR models, divide Leavers by Average Headcount ((Start+End)/2).', dax: 'Attrition Rate % =\n// Format: 0.0%\nDIVIDE ( SUM ( Fact_EmployeeAttrition[Is_Attrition] ), DISTINCTCOUNT ( Fact_EmployeeAttrition[EmployeeNumber] ), 0 )' },
      { pillar: 'Burnout', name: 'OverTime Attrition %', target: 'Gap < 5pp', desc: 'Attrition rate specifically among staff working overtime.', formula: 'CALCULATE([Attrition Rate], OverTime = "Yes")', trap: 'Compare OverTime=Yes vs OverTime=No side by side to quantify burnout lift.', dax: 'OverTime Attrition % =\n// Format: 0.0%\nCALCULATE ( [Attrition Rate], Dim_WorkCondition[OverTime] = "Yes" )' },
      { pillar: 'Risk', name: 'Active High-Risk %', target: '< 10%', desc: 'Percentage of currently active employees flagged as High Flight Risk.', formula: 'Active High Risk / Active Employees', trap: 'Filter strictly to Is_Attrition = 0 so past leavers do not inflate current risk.', dax: 'Active High Risk % =\n// Format: 0.0%\nVAR _Act = CALCULATE ( [Total Employees], Fact_EmployeeAttrition[Is_Attrition] = 0 )\nVAR _HR  = CALCULATE ( [Total Employees], Fact_EmployeeAttrition[Is_Attrition] = 0, Fact_EmployeeAttrition[RiskCategory] = "High Risk" )\nRETURN\n    DIVIDE ( _HR, _Act, 0 )' },
      { pillar: 'Pay Equity', name: 'Income Gap (Leaver vs Active)', target: 'Near $0', desc: 'Average pay difference between employees who left vs active staff.', formula: 'Avg Income (Attrition) - Avg Income (Active)', trap: 'A large negative gap signals under-market pay driving exits.', dax: 'Income Gap (Leaver - Active) =\n// Format: +$#,0;-$#,0;$0\nVAR _Leaver = CALCULATE ( AVERAGE ( Fact_EmployeeAttrition[MonthlyIncome] ), Fact_EmployeeAttrition[Is_Attrition] = 1 )\nVAR _Active = CALCULATE ( AVERAGE ( Fact_EmployeeAttrition[MonthlyIncome] ), Fact_EmployeeAttrition[Is_Attrition] = 0 )\nRETURN\n    _Leaver - _Active' }
    ],
    dailyRole: {
      cadence: [
        { freq: 'Weekly', task: 'Track voluntary exits, open requisitions, and overtime spikes.' },
        { freq: 'Monthly', task: 'Executive HRBP review of High-Risk active cohorts and department turnover.' }
      ],
      systems: ['Workday / SAP SuccessFactors', 'Payroll Engine', 'Engagement Survey Tool', 'Power BI + RLS'],
      interviewQA: [
        { q: 'How do you prove whether Overtime actually causes Attrition?', a: 'Compare <strong>OverTime Attrition %</strong> vs <strong>No-OverTime Attrition %</strong> segmented by JobRole and IncomeBand — check if low-pay + overtime creates a compounding cliff.' }
      ]
    },
    sqlPack: [
      { layer: 'gold', title: 'Gold: Department Attrition, Overtime & Income Gap Summary', why: 'Highlights high-churn departments and pay gaps cleanly in SQL.', sql: `SELECT\n    j.department,\n    COUNT(*) AS total_employees,\n    SUM(f.is_attrition) AS attrition_count,\n    ROUND(100.0 * SUM(f.is_attrition) / NULLIF(COUNT(*), 0), 2) AS attrition_pct,\n    ROUND(AVG(CASE WHEN f.is_attrition = 0 THEN f.monthly_income END), 0) AS active_avg_income,\n    ROUND(AVG(CASE WHEN f.is_attrition = 1 THEN f.monthly_income END), 0) AS leaver_avg_income\nFROM gold.fct_employee_attrition f\nJOIN gold.dim_job j ON f.job_key = j.job_key\nGROUP BY j.department\nORDER BY attrition_pct DESC;` }
    ],
    daxPack: [
      { name: 'Active Employees', desc: 'Current headcount excluding leavers (Is_Attrition = 0). Format: #,0', code: `Active Employees =\n// Format: #,0\nCALCULATE ( [Total Employees], Fact_EmployeeAttrition[Is_Attrition] = 0 )` },
      { name: 'Attrition Rate %', desc: 'Share of employees who exited the organization. Format: 0.0%', code: `Attrition Rate % =\n// Format: 0.0%\nDIVIDE ( SUM ( Fact_EmployeeAttrition[Is_Attrition] ), [Total Employees], 0 )` },
      { name: 'Active High Risk %', desc: 'Share of active staff flagged in High Flight Risk band. Format: 0.0%', code: `Active High Risk % =\n// Format: 0.0%\nDIVIDE (\n    CALCULATE ( [Total Employees], Fact_EmployeeAttrition[Is_Attrition] = 0, Fact_EmployeeAttrition[RiskCategory] = "High Risk" ),\n    [Active Employees],\n    0\n)` }
    ]
  }
};

function getActiveBusinessDomain() {
  return BUSINESS_DOMAINS[state.businessDomain] || BUSINESS_DOMAINS.general;
}

function setBusinessDomain(domainId, opts = {}) {
  const dom = BUSINESS_DOMAINS[domainId];
  if (!dom) return;
  state.businessDomain = dom.id;

  // 1. Update Canvas KPI Slots, Chart Panels & Masthead Copy
  state.kpiSlots = dom.canvasKpis.map(k => Object.assign({}, k));
  state.chartSlots = dom.canvasCharts.map(c => Object.assign({}, c));
  state.chartSlotsCustom = dom.id !== 'general';
  state.customBrand = dom.id === 'general' ? '' : dom.copy.brand;
  state.customTitle = dom.id === 'general' ? '' : dom.copy.title;
  state.customPeriod = dom.id === 'general' ? '' : dom.copy.period;
  const inB = document.getElementById('inputBrand');
  const inT = document.getElementById('inputTitle');
  const inP = document.getElementById('inputPeriod');
  if (inB) inB.value = state.customBrand;
  if (inT) inT.value = state.customTitle;
  if (inP) inP.value = state.customPeriod;

  // Sync Card Lab (including target, sub, pct & DOM inputs) to KPI 01 of the domain
  if (state.kpiSlots[0]) {
    syncCardLabFromSlot(0);
  }

  // 2. Update DAX & Model Sample Star Schema (when using sample model or forced)
  if (state.daxIsSample || opts.forceDaxSchema) {
    state.daxIsSample = true;
    state.daxPasteCols = dom.daxSamplePaste.cols;
    state.daxPasteRels = dom.daxSamplePaste.rels;
    state.daxPasteMeas = dom.daxSamplePaste.meas;
    state.daxMap = { factTable: '', amountCol: '', costCol: '', keyCol: '', dateRef: '', dimRef: '' };
    state.erdSelectedTable = '';
    state.erdColFilter = '';
    state.daxErdPositions = {};
    state.daxErdRoles = {};
    state.daxErdSelectedRel = -1;
    const cEl = document.getElementById('pasteCols');
    const rEl = document.getElementById('pasteRels');
    const mEl = document.getElementById('pasteMeas');
    if (cEl) cEl.value = state.daxPasteCols;
    if (rEl) rEl.value = state.daxPasteRels;
    if (mEl) mEl.value = state.daxPasteMeas;
  }
  if (!state.aiTaskCustom) state.aiTask = dom.aiDefaultTask;
  state.daxLibCat = dom.id !== 'general' ? 'Domain Pack' : 'All';

  // 3. Update SQL Server Sample Schema (when in sample mode) & SQL Handbook parameters
  if (state.sqlExtractIsSample && typeof getSqlExtractSampleForDomain === 'function') {
    const sqlSamp = getSqlExtractSampleForDomain(dom.id);
    state.sqlPasteCols = sqlSamp.cols;
    state.sqlPasteRels = sqlSamp.rels;
    state.sqlPasteMeta = sqlSamp.meta;
    state.sqlErdSelectedTable = '';
    state.sqlErdColFilter = '';
    state.sqlErdPositions = {};
    state.sqlErdRoles = {};
    state.sqlErdSelectedRel = -1;
    if (!state.sqlAiTaskCustom) state.sqlAiTask = '';
    const scEl = document.getElementById('sqlPasteCols');
    const srEl = document.getElementById('sqlPasteRels');
    const smEl = document.getElementById('sqlPasteMeta');
    if (scEl) scEl.value = state.sqlPasteCols;
    if (srEl) srEl.value = state.sqlPasteRels;
    if (smEl) smEl.value = state.sqlPasteMeta;
  }
  state.sqlParams = Object.assign({}, dom.sqlParams);
  if (typeof saveSqlHandbookToStorage === 'function') saveSqlHandbookToStorage();

  // 4. Update Power Query (M) parameters
  state.pqParams = Object.assign({}, dom.pqParams);
  if (typeof savePqToStorage === 'function') savePqToStorage();

  render();
  if (!opts.silent) {
    showToast(`Domain switched to ${dom.short} — DAX, SQL, Power Query & Canvas synced`);
  }
}

function copyDomainKpiDax(idx) {
  const dom = getActiveBusinessDomain();
  const k = (dom.kpis || [])[idx];
  if (!k) return;
  copyText(k.dax, `Copied DAX for ${k.name}`);
}

function copyDomainSql(idx) {
  const dom = getActiveBusinessDomain();
  const q = (dom.sqlPack || [])[idx];
  if (!q) return;
  copyText(q.sql, `Copied SQL: ${q.title}`);
}

function copyDomainDax(idx) {
  const dom = getActiveBusinessDomain();
  const d = (dom.daxPack || [])[idx];
  if (!d) return;
  copyText(d.code, `Copied DAX: ${d.name}`);
}

function copyAllDomainDax() {
  const dom = getActiveBusinessDomain();
  const txt = toDaxQueryViewBatch(dom.daxPack || [], `${dom.name.toUpperCase()} — PRODUCTION DAX MEASURES PACK`);
  copyText(txt, `Copied all ${(dom.daxPack || []).length} ${dom.badge} DAX blocks (DAX Query View DEFINE format)`);
}

function copyAllDomainSql() {
  const dom = getActiveBusinessDomain();
  const txt = `-- ============================================================================\n-- ${dom.name.toUpperCase()} — DOMAIN SQL PACK\n-- ============================================================================\n\n`
    + (dom.sqlPack || []).map(q => `-- [${q.layer.toUpperCase()}] ${q.title}\n-- ${q.why}\n${q.sql}`).join('\n\n\n');
  copyText(txt, `Copied all ${(dom.sqlPack || []).length} ${dom.badge} SQL scripts`);
}

const UI_THEME_STORAGE_KEY = 'pbi_studio_shopify_ui_theme_v1';
const WORKSPACE_STORAGE_KEY = 'pbi_studio_workspace_v1';

function toggleSilverPanel(which, el) {
  const isOpen = Boolean(el && el.open);
  if (which === 'glance') state.sqlDqGlanceOpen = isOpen;
  else if (which === 'legend') state.sqlDqLegendOpen = isOpen;
}

let _modalOpenerEl = null;

function toggleShortcutsModal() {
  const m = document.getElementById('shortcutsModal');
  if (!m) return;
  const isOpen = Boolean(m.classList && typeof m.classList.contains === 'function' && m.classList.contains('open'));
  if (isOpen) {
    closeShortcutsModal();
  } else {
    _modalOpenerEl = document.activeElement || document.getElementById('moreMenuBtn');
    closeMoreMenu(false);
    m.classList.add('open');
    const closeBtn = document.getElementById('shortcutsCloseBtn');
    if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
    else _focusFirstIn(m);
  }
}

function closeShortcutsModal() {
  const m = document.getElementById('shortcutsModal');
  const wasOpen = Boolean(m && m.classList && typeof m.classList.contains === 'function' && m.classList.contains('open'));
  if (m) m.classList.remove('open');
  if (wasOpen && _modalOpenerEl) {
    const opener = _modalOpenerEl;
    _modalOpenerEl = null;
    _restoreFocusEl(opener);
  }
}

function handleShortcutsBackdropClick(e) {
  if (e && e.target && e.target.id === 'shortcutsModal') closeShortcutsModal();
}

function saveWorkspaceToStorage() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify({
      view: state.view,
      businessDomain: state.businessDomain,
      guideSub: state.guideSub,
      designLastView: state.designLastView,
      tplIndex: state.tplIndex,
      mode: state.mode,
      color: state.color,
      customBrand2: state.customBrand2,
      harmony: state.harmony,
      radius: state.radius,
      wash: state.wash,
      cardFinish: state.cardFinish,
      cardShadow: state.cardShadow,
      gridGap: state.gridGap,
      canvasFont: state.canvasFont,
      pageSize: state.pageSize,
      customZones: state.customZones,
      customNavTabs: state.customNavTabs,
      customSlicers: state.customSlicers,
      bgType: state.bgType,
      bgColor1: state.bgColor1,
      bgColor2: state.bgColor2,
      bgAngle: state.bgAngle,
      bgKeepAmbient: state.bgKeepAmbient,
      chartBgType: state.chartBgType,
      chartBgColor1: state.chartBgColor1,
      chartBgColor2: state.chartBgColor2,
      chartBgAngle: state.chartBgAngle,
      chartBgOpacity: state.chartBgOpacity,
      chartBgScope: state.chartBgScope,
      navBgType: state.navBgType,
      navBgColor1: state.navBgColor1,
      navBgColor2: state.navBgColor2,
      navBgAngle: state.navBgAngle,
      navBgOpacity: state.navBgOpacity,
      kpiCount: state.kpiCount,
      chartCount: state.chartCount,
      chartLayout: state.chartLayout,
      chartSlots: state.chartSlots,
      chartSlotsCustom: state.chartSlotsCustom,
      companyLogo: (state.companyLogo && state.companyLogo.svg && state.companyLogo.svg.length <= 120000) ? state.companyLogo : null,
      customBrand: state.customBrand,
      customTitle: state.customTitle,
      customPeriod: state.customPeriod,
      kpiSlots: state.kpiSlots,
      cardLab: state.cardLab,
      activeCardSlot: state.activeCardSlot,
      iconBadgeStyle: state.iconBadgeStyle,
      iconStroke: state.iconStroke,
      assignTargetSlot: state.assignTargetSlot,
      daxSub: state.daxSub,
      daxIsSample: state.daxIsSample,
      daxPasteCols: state.daxPasteCols,
      daxPasteRels: state.daxPasteRels,
      daxPasteMeas: state.daxPasteMeas,
      aiGoal: state.aiGoal,
      aiTask: state.aiTask,
      aiTaskCustom: state.aiTaskCustom,
      aiGuardrails: state.aiGuardrails,
      daxErdLayout: state.daxErdLayout,
      daxErdDetail: state.daxErdDetail,
      daxErdZoom: state.daxErdZoom,
      daxErdPositions: state.daxErdPositions,
      daxErdRoles: state.daxErdRoles
    }));
  } catch (e) {}
}

function loadWorkspaceFromStorage() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;
    const validViews = ['guide', 'sql', 'pq', 'dax', 'canvas', 'cards', 'icons'];
    if (validViews.includes(saved.view)) {
      state.view = saved.view;
    } else if (saved.view === 'home' || saved.view === 'playbook') {
      state.view = 'guide';
      state.guideSub = 'checklist';
    } else if (saved.view === 'domain') {
      state.view = 'guide';
      state.guideSub = 'kpis';
    } else if (saved.view === 'gallery') {
      state.view = 'canvas';
    }
    if (typeof saved.businessDomain === 'string' && typeof BUSINESS_DOMAINS !== 'undefined' && BUSINESS_DOMAINS[saved.businessDomain]) {
      state.businessDomain = saved.businessDomain;
    }
    if (saved.guideSub === 'checklist' || saved.guideSub === 'kpis') state.guideSub = saved.guideSub;
    if (['canvas', 'cards', 'icons'].includes(saved.designLastView)) state.designLastView = saved.designLastView;
    if (typeof saved.tplIndex === 'number' && TEMPLATES[saved.tplIndex]) state.tplIndex = saved.tplIndex;
    if (saved.mode === 'light' || saved.mode === 'dark') state.mode = saved.mode;
    if (typeof saved.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.color)) state.color = saved.color;
    if (typeof saved.customBrand2 === 'string' && (!saved.customBrand2 || /^#[0-9a-fA-F]{6}$/.test(saved.customBrand2))) state.customBrand2 = saved.customBrand2;
    if (['analogous', 'monochrome', 'split'].includes(saved.harmony)) state.harmony = saved.harmony;
    if (['sharp', 'balanced', 'soft'].includes(saved.radius)) state.radius = saved.radius;
    const washMap = { subtle: 'quiet', vivid: 'rich', quiet: 'quiet', balanced: 'balanced', rich: 'rich' };
    if (washMap[saved.wash]) state.wash = washMap[saved.wash];
    if (['clean', 'top-bar', 'left-bar', 'bordered'].includes(saved.cardFinish)) state.cardFinish = saved.cardFinish;
    if (['flat', 'soft', 'elevated'].includes(saved.cardShadow)) state.cardShadow = saved.cardShadow;
    if (['compact', 'normal', 'airy'].includes(saved.gridGap)) state.gridGap = saved.gridGap;
    if (typeof saved.canvasFont === 'string' && saved.canvasFont.trim()) state.canvasFont = saved.canvasFont;
    if (['16:9', 'wide', '16:9-hd', 'tall'].includes(saved.pageSize)) state.pageSize = saved.pageSize;
    if (Array.isArray(saved.customZones) && saved.customZones.length) state.customZones = saved.customZones;
    if (typeof saved.customNavTabs === 'string') state.customNavTabs = saved.customNavTabs;
    if (typeof saved.customSlicers === 'string') state.customSlicers = saved.customSlicers;
    if (['auto', 'solid', 'gradient'].includes(saved.bgType)) state.bgType = saved.bgType;
    if (typeof saved.bgColor1 === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.bgColor1)) state.bgColor1 = saved.bgColor1.toUpperCase();
    if (typeof saved.bgColor2 === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.bgColor2)) state.bgColor2 = saved.bgColor2.toUpperCase();
    if (['135', '90', '180', '45', 'radial'].includes(saved.bgAngle)) state.bgAngle = saved.bgAngle;
    if (typeof saved.bgKeepAmbient === 'boolean') state.bgKeepAmbient = saved.bgKeepAmbient;
    if (['auto', 'solid', 'gradient', 'glass'].includes(saved.chartBgType)) state.chartBgType = saved.chartBgType;
    if (typeof saved.chartBgColor1 === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.chartBgColor1)) state.chartBgColor1 = saved.chartBgColor1.toUpperCase();
    if (typeof saved.chartBgColor2 === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.chartBgColor2)) state.chartBgColor2 = saved.chartBgColor2.toUpperCase();
    if (['135', '90', '180', '45', 'radial'].includes(saved.chartBgAngle)) state.chartBgAngle = saved.chartBgAngle;
    if (typeof saved.chartBgOpacity === 'number' && saved.chartBgOpacity >= 20 && saved.chartBgOpacity <= 95) state.chartBgOpacity = saved.chartBgOpacity;
    if (['charts', 'all'].includes(saved.chartBgScope)) state.chartBgScope = saved.chartBgScope;
    if (['auto', 'solid', 'gradient', 'glass'].includes(saved.navBgType)) state.navBgType = saved.navBgType;
    if (typeof saved.navBgColor1 === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.navBgColor1)) state.navBgColor1 = saved.navBgColor1.toUpperCase();
    if (typeof saved.navBgColor2 === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.navBgColor2)) state.navBgColor2 = saved.navBgColor2.toUpperCase();
    if (['135', '90', '180', '45', 'radial'].includes(saved.navBgAngle)) state.navBgAngle = saved.navBgAngle;
    if (typeof saved.navBgOpacity === 'number' && saved.navBgOpacity >= 25 && saved.navBgOpacity <= 95) state.navBgOpacity = saved.navBgOpacity;
    if (saved.kpiCount === 'auto' || (typeof saved.kpiCount === 'number' && saved.kpiCount >= 0 && saved.kpiCount <= 6)) state.kpiCount = saved.kpiCount;
    if (saved.chartCount === 'auto' || (typeof saved.chartCount === 'number' && saved.chartCount >= 1 && saved.chartCount <= 6)) state.chartCount = saved.chartCount;
    if (['balanced', 'grid', 'hero'].includes(saved.chartLayout)) state.chartLayout = saved.chartLayout;
    if (Array.isArray(saved.chartSlots) && saved.chartSlots.length >= 6) state.chartSlots = saved.chartSlots;
    if (typeof saved.chartSlotsCustom === 'boolean') state.chartSlotsCustom = saved.chartSlotsCustom;
    if (saved.companyLogo && typeof saved.companyLogo === 'object' && typeof saved.companyLogo.svg === 'string') {
      state.companyLogo = Object.assign({
        svg: '', name: '', viewBox: '0 0 100 100', vbW: 100, vbH: 100, aspect: 1, rootAttrs: '',
        colors: [], frame: 'clean', size: 'md', watermark: false
      }, saved.companyLogo);
      if (state.companyLogo.svg && (!Array.isArray(state.companyLogo.colors) || !state.companyLogo.colors.length)) {
        state.companyLogo.colors = extractColorsFromSvg(state.companyLogo.svg, state.companyLogo.rootAttrs);
      }
    }
    if (typeof saved.customBrand === 'string') state.customBrand = saved.customBrand;
    if (typeof saved.customTitle === 'string') state.customTitle = saved.customTitle;
    if (typeof saved.customPeriod === 'string') state.customPeriod = saved.customPeriod;
    if (Array.isArray(saved.kpiSlots) && saved.kpiSlots.length >= 5) {
      const domDef = (typeof BUSINESS_DOMAINS !== 'undefined' && BUSINESS_DOMAINS[state.businessDomain])
        ? BUSINESS_DOMAINS[state.businessDomain].canvasKpis
        : DEFAULT_KPI_SLOTS();
      state.kpiSlots = domDef.map((d, i) => {
        const merged = saved.kpiSlots[i] ? Object.assign({}, d, saved.kpiSlots[i]) : Object.assign({}, d);
        const inf = inferSlotTargetAndPct(merged, d);
        if (saved.kpiSlots[i] && saved.kpiSlots[i].target === undefined) merged.target = inf.target;
        if (saved.kpiSlots[i] && saved.kpiSlots[i].pct === undefined) merged.pct = inf.pct;
        return merged;
      });
    }
    if (typeof saved.activeCardSlot === 'number') state.activeCardSlot = clamp(saved.activeCardSlot, 0, 5);
    if (saved.cardLab && typeof saved.cardLab === 'object') {
      Object.assign(state.cardLab, saved.cardLab);
      const activeSlot = state.kpiSlots[state.activeCardSlot];
      // Repair legacy out-of-sync saved cardLab (where switching domains left stale $5.00M / empty target or clamped pct=5)
      if (activeSlot && activeSlot.title === state.cardLab.title) {
        if ((state.cardLab.target === '$5.00M' || state.cardLab.target === '') && activeSlot.target && activeSlot.target !== '$5.00M') {
          state.cardLab.target = activeSlot.target;
        }
        if (state.cardLab.pct === 5 && typeof activeSlot.pct === 'number' && activeSlot.pct !== 5) {
          state.cardLab.pct = activeSlot.pct;
        }
        if (!state.cardLab.sub && activeSlot.sub) state.cardLab.sub = activeSlot.sub;
      }
    }
    if (typeof saved.iconBadgeStyle === 'string') state.iconBadgeStyle = saved.iconBadgeStyle;
    if (typeof saved.iconStroke === 'number') state.iconStroke = saved.iconStroke;
    if (typeof saved.assignTargetSlot === 'number') state.assignTargetSlot = clamp(saved.assignTargetSlot, 0, 5);
    if (['extract', 'prompt', 'erd', 'library', 'formats'].includes(saved.daxSub)) state.daxSub = saved.daxSub;
    if (typeof saved.daxIsSample === 'boolean') state.daxIsSample = saved.daxIsSample;
    if (typeof saved.daxPasteCols === 'string') state.daxPasteCols = saved.daxPasteCols;
    if (typeof saved.daxPasteRels === 'string') state.daxPasteRels = saved.daxPasteRels;
    if (typeof saved.daxPasteMeas === 'string') state.daxPasteMeas = saved.daxPasteMeas;
    if (typeof saved.aiGoal === 'string') state.aiGoal = saved.aiGoal;
    if (typeof saved.aiTask === 'string') state.aiTask = saved.aiTask;
    if (typeof saved.aiTaskCustom === 'boolean') state.aiTaskCustom = saved.aiTaskCustom;
    if (saved.aiGuardrails && typeof saved.aiGuardrails === 'object') Object.assign(state.aiGuardrails, saved.aiGuardrails);
    if (['star', 'layers', 'grid'].includes(saved.daxErdLayout)) state.daxErdLayout = saved.daxErdLayout;
    if (['keys', 'compact', 'all'].includes(saved.daxErdDetail)) state.daxErdDetail = saved.daxErdDetail;
    if (['75', 'fit', '100', '125'].includes(saved.daxErdZoom)) state.daxErdZoom = saved.daxErdZoom;
    if (saved.daxErdPositions && typeof saved.daxErdPositions === 'object') state.daxErdPositions = saved.daxErdPositions;
    if (saved.daxErdRoles && typeof saved.daxErdRoles === 'object') state.daxErdRoles = saved.daxErdRoles;
  } catch (e) {}
}

function resetStudioWorkspace() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(WORKSPACE_STORAGE_KEY);
  } catch (e) {}
  state.view = 'guide';
  state.guideSub = 'checklist';
  state.designLastView = 'canvas';
  state.uiTheme = 'light';
  state.mode = 'light';
  state.tplIndex = 0;
  state.businessDomain = 'general';
  state.color = '#0284C7';
  state.customBrand2 = '';
  state.harmony = 'analogous';
  state.radius = 'balanced';
  state.wash = 'balanced';
  state.cardFinish = 'clean';
  state.cardShadow = 'soft';
  state.gridGap = 'normal';
  state.canvasFont = 'Segoe UI';
  state.pageSize = '16:9';
  state.freeformMode = false;
  state.customZones = null;
  state.selectedZoneId = null;
  state.customNavTabs = '';
  state.customSlicers = '';
  state.bgType = 'auto';
  state.bgColor1 = '#070B18';
  state.bgColor2 = '#1B1438';
  state.bgAngle = '135';
  state.bgKeepAmbient = true;
  state.chartBgType = 'auto';
  state.chartBgColor1 = '#131B2E';
  state.chartBgColor2 = '#1E293B';
  state.chartBgAngle = '135';
  state.chartBgOpacity = 62;
  state.chartBgScope = 'charts';
  state.navBgType = 'auto';
  state.navBgColor1 = '#0F172A';
  state.navBgColor2 = '#1E1B4B';
  state.navBgAngle = '135';
  state.navBgOpacity = 72;
  state.kpiCount = 'auto';
  state.chartCount = 'auto';
  state.chartLayout = 'balanced';
  state.chartSlots = DEFAULT_CHART_SLOTS();
  state.chartSlotsCustom = false;
  state.companyLogo = { svg: '', name: '', viewBox: '0 0 100 100', vbW: 100, vbH: 100, aspect: 1, rootAttrs: '', colors: [], frame: 'clean', size: 'md', watermark: false };
  state.customBrand = '';
  state.customTitle = '';
  state.customPeriod = '';
  state.kpiSlots = DEFAULT_KPI_SLOTS();
  syncCardLabFromSlot(0);
  state.daxIsSample = true;
  state.daxPasteCols = SAMPLE_MODEL_PASTE.cols;
  state.daxPasteRels = SAMPLE_MODEL_PASTE.rels;
  state.daxPasteMeas = SAMPLE_MODEL_PASTE.meas;
  state.aiTaskCustom = false;
  const colsEl = document.getElementById('pasteCols');
  const relsEl = document.getElementById('pasteRels');
  const measEl = document.getElementById('pasteMeas');
  if (colsEl) colsEl.value = state.daxPasteCols;
  if (relsEl) relsEl.value = state.daxPasteRels;
  if (measEl) measEl.value = state.daxPasteMeas;
  state.sqlSub = 'extract';
  state.sqlExtractIsSample = true;
  const resetSqlSamp = getSqlExtractSampleForDomain('general');
  state.sqlPasteCols = resetSqlSamp.cols;
  state.sqlPasteRels = resetSqlSamp.rels;
  state.sqlPasteMeta = resetSqlSamp.meta;
  state.sqlAiTaskCustom = false;
  state.sqlErdSelectedTable = '';
  state.sqlErdColFilter = '';
  state.sqlErdLayout = 'star';
  state.sqlErdDetail = 'compact';
  state.sqlErdZoom = 'fit';
  state.sqlErdPositions = {};
  state.sqlErdRoles = {};
  state.sqlErdSelectedRel = -1;
  state.sqlErdComposer = '';
  state.daxErdLayout = 'star';
  state.daxErdDetail = 'compact';
  state.daxErdZoom = 'fit';
  state.daxErdPositions = {};
  state.daxErdRoles = {};
  state.daxErdSelectedRel = -1;
  state.daxErdComposer = '';
  const scR = document.getElementById('sqlPasteCols');
  const srR = document.getElementById('sqlPasteRels');
  const smR = document.getElementById('sqlPasteMeta');
  if (scR) scR.value = state.sqlPasteCols;
  if (srR) srR.value = state.sqlPasteRels;
  if (smR) smR.value = state.sqlPasteMeta;
  render();
  showToast('Studio workspace reset to defaults');
}

function setUiTheme(theme, opts = {}) {
  const next = theme === 'light' ? 'light' : 'dark';
  state.uiTheme = next;
  if (opts.syncPreview !== false && state.bgType === 'auto') {
    state.mode = next;
    state.compareMode = false;
  }
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(UI_THEME_STORAGE_KEY, next);
  } catch (e) {}
  render();
  if (!opts.silent) {
    showToast(next === 'light' ? 'Shopify Light Cream-Mint track active (Key: T)' : 'Shopify Cinematic Night track active (Key: T)');
  }
}

function toggleUiTheme() {
  setUiTheme(state.uiTheme === 'dark' ? 'light' : 'dark');
}

function loadUiThemeFromStorage() {
  try {
    if (typeof localStorage === 'undefined') return;
    const saved = localStorage.getItem(UI_THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      state.uiTheme = saved;
      state.mode = saved;
    }
  } catch (e) {}
}

// Global Keyboard Shortcuts + WCAG 2.2 Focus Traps, Menu & Tablist Navigation
document.addEventListener('keydown', (e) => {
  // 1. Focus trap for open Shortcuts Modal or Mobile Slide-Over Drawer
  const modalEl = document.getElementById('shortcutsModal');
  const modalOpen = Boolean(modalEl && modalEl.classList && typeof modalEl.classList.contains === 'function' && modalEl.classList.contains('open'));
  const activeDrawer = modalOpen ? null : _getActiveOverlayDrawer();
  const trapContainer = modalOpen ? modalEl : activeDrawer;

  if (trapContainer && e.key === 'Tab') {
    const focusables = _getFocusableEls(trapContainer);
    if (focusables.length) {
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || (trapContainer.contains && !trapContainer.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || (trapContainer.contains && !trapContainer.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
  }

  // 2. WAI-ARIA Keyboard Navigation for #moreMenu
  const moreMenuEl = document.getElementById('moreMenu');
  const moreOpen = Boolean(moreMenuEl && moreMenuEl.classList && typeof moreMenuEl.classList.contains === 'function' && moreMenuEl.classList.contains('open'));
  if (moreOpen) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMoreMenu(true);
      return;
    }
    const items = moreMenuEl.querySelectorAll ? [...moreMenuEl.querySelectorAll('[role="menuitem"]')] : [];
    if (items.length && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const idx = items.indexOf(document.activeElement);
      let next = 0;
      if (e.key === 'ArrowDown') next = idx < 0 ? 0 : (idx + 1) % items.length;
      else if (e.key === 'ArrowUp') next = idx <= 0 ? items.length - 1 : idx - 1;
      else if (e.key === 'End') next = items.length - 1;
      items[next].focus();
      return;
    }
    if (e.key === 'Tab') {
      closeMoreMenu(false);
    }
  }

  // 3. Escape closes modal, menu, or mobile drawers and restores focus cleanly
  if (e.key === 'Escape') {
    if (modalOpen) { e.preventDefault(); closeShortcutsModal(); return; }
    if (activeDrawer) { e.preventDefault(); closeAllDrawers(true); return; }
    closeAllDrawers(false);
    return;
  }

  // 4. WAI-ARIA Keyboard Navigation across all [role="tablist"] bars
  const tgt = e.target;
  if (tgt && typeof tgt.getAttribute === 'function' && tgt.getAttribute('role') === 'tab' && typeof tgt.closest === 'function') {
    const tablist = tgt.closest('[role="tablist"]');
    if (tablist && typeof tablist.querySelectorAll === 'function') {
      const isVertical = tablist.id === 'pbStepper' && typeof window !== 'undefined' && window.innerWidth > 960;
      const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight';
      const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft';
      if ([nextKey, prevKey, 'Home', 'End'].includes(e.key)) {
        const tabs = [...tablist.querySelectorAll('[role="tab"]')].filter(t => !t.disabled);
        const curIdx = tabs.indexOf(tgt);
        if (curIdx >= 0 && tabs.length > 1) {
          e.preventDefault();
          let nextIdx = curIdx;
          if (e.key === nextKey) nextIdx = (curIdx + 1) % tabs.length;
          else if (e.key === prevKey) nextIdx = (curIdx - 1 + tabs.length) % tabs.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = tabs.length - 1;
          tabs[nextIdx].focus();
          tabs[nextIdx].click();
          return;
        }
      }
    }
  }

  if (modalOpen) return;
  if (e.metaKey || e.ctrlKey) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (e.altKey) {
    if (e.key === '1') setView('guide');
    else if (e.key === '2') setView('sql');
    else if (e.key === '3') setView('pq');
    else if (e.key === '4') setView('dax');
    else if (e.key === '5') enterDesignView();
    return;
  }

  if (e.key === '?') { toggleShortcutsModal(); return; }
  const k = e.key.toLowerCase();
  if (k === 't') { toggleUiTheme(); return; }
  if (k === 'f') { toggleFocusMode(); return; }
  if (state.view === 'canvas') {
    if ((k >= '1' && k <= '9') || k === '0') {
      const idx = k === '0' ? 9 : parseInt(k, 10) - 1;
      if (TEMPLATES[idx]) selectTemplate(idx);
    } else if (k === 's') toggleSamples();
    else if (k === 'z') toggleZones();
    else if (k === 'b') toggleLabels();
    else if (k === 'c') toggleCompare();
    else if (k === 'e') toggleFreeformMode();
  }
  if (['canvas', 'cards', 'icons'].includes(state.view)) {
    if (k === 'l') setMode('light');
    else if (k === 'd') setMode('dark');
  }
});

document.addEventListener('click', (e) => {
  const wrap = e.target && e.target.closest ? e.target.closest('.more-menu-wrap') : null;
  if (!wrap) closeMoreMenu();
});

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('resize', () => {
    let changed = false;
    if (window.innerWidth > 960 && state.mobileRailOpen) { state.mobileRailOpen = false; changed = true; }
    if (window.innerWidth <= 1180 && state.inspectorOpen) {
      state.inspectorOpen = false;
      changed = true;
    }
    if (changed) render({ skipSlotEditor: true });
  });
}

loadUiThemeFromStorage();
loadWorkspaceFromStorage();
loadGuideFromStorage();
loadSqlHandbookFromStorage();
loadPqFromStorage();
if (typeof window !== 'undefined' && window.innerWidth <= 1180) state.inspectorOpen = false;
// Sync restored inputs for Card Lab, Icons, Masthead & DAX paste boxes
(function syncRestoredInputs() {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
  setVal('inputBrand', state.customBrand);
  setVal('inputTitle', state.customTitle);
  setVal('inputPeriod', state.customPeriod);
  setVal('cardTitleIn', state.cardLab.title);
  setVal('cardValIn', state.cardLab.val);
  setVal('cardDeltaIn', state.cardLab.delta);
  setVal('cardTargetIn', state.cardLab.target);
  setVal('cardPctIn', state.cardLab.pct);
  setVal('cardIconSel', state.cardLab.icon);
  setVal('cardStatusSel', state.cardLab.status);
  setVal('iconBadgeStyle', state.iconBadgeStyle);
  setVal('iconStrokeSel', String(state.iconStroke));
  setVal('assignTargetSlot', String(state.assignTargetSlot));
  if (!state.daxIsSample) {
    setVal('pasteCols', state.daxPasteCols);
    setVal('pasteRels', state.daxPasteRels);
    setVal('pasteMeas', state.daxPasteMeas);
  }
  if (!state.sqlExtractIsSample) {
    setVal('sqlPasteCols', state.sqlPasteCols);
    setVal('sqlPasteRels', state.sqlPasteRels);
    setVal('sqlPasteMeta', state.sqlPasteMeta);
  }
})();
render({ skipPersist: true });
