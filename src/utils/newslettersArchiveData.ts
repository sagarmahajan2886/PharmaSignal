import {
  NOVEMBER_2026_PUBLISHED_ANCHORS,
  NOVEMBER_2026_TRACKED_LEADS,
  NOVEMBER_DILIGENCE_CHECKLIST,
  NOVEMBER_NEWSLETTER_META
} from './novemberNewsletterData';

export type BriefingIssueKey = 'NOV_2026' | 'OCT_2026' | 'SEP_2026' | 'AUG_2026';

export type AugustDealFilter = 'ALL' | 'ALLIANCES' | 'TERRITORIES' | 'PLATFORMS';

export interface MonthlyDealRow {
  id: string;
  filterKey: string;
  counterparties: string;
  date: string;
  structureAndAsset: string;
  territoryScope: string;
  mechanism: string;
  economicsLabel: string;
  executiveTake: string;
  bdDiligenceQuestion: string;
  sourceLabel: string;
  sourceUrl: string;
  articleId?: string;
  articleSlug?: string;
}

export interface MonthlyMacroShift {
  index: string;
  tag: string;
  title: string;
  summary: string;
}

export interface MonthlyKpiItem {
  label: string;
  value: string;
  note: string;
}

export interface MonthlyFeaturedBriefing {
  articleId: string;
  badge: string;
  date: string;
  readTime: string;
  title: string;
  subtitle: string;
  keyFacts: string[];
  principle: string;
  ctaLabel: string;
  carouselLabel: string;
  canonicalUrl: string;
}

export interface MonthlyReportEdition {
  key: BriefingIssueKey;
  urlSlug: 'november-2026' | 'october-2026' | 'september-2026' | 'august-2026';
  monthLabel: string;
  shortMonth: string;
  issueNumber: string;
  publishedDate: string;
  publishedIso: string;
  publishedLabel: string;
  statusLabel: string;
  dealCountLabel: string;
  title: string;
  subtitle: string;
  openingLead: string;
  openingContext: string;
  kpis: [MonthlyKpiItem, MonthlyKpiItem, MonthlyKpiItem];
  macroShifts: [MonthlyMacroShift, MonthlyMacroShift, MonthlyMacroShift];
  filterTabs: Array<{ id: string; label: string }>;
  deals: MonthlyDealRow[];
  featuredBriefings?: MonthlyFeaturedBriefing[];
  principleQuote: string;
  checklist: [string, string, string];
  verificationNote: string;
}

export interface AugustDealBrief {
  articleId: string;
  category: 'ALLIANCES' | 'TERRITORIES' | 'PLATFORMS';
  counterparties: string;
  date: string;
  headline: string;
  headlineSummary: string;
  mechanism: string;
  structureType: string;
  signalAndEconomics: string;
  pharmaSignalRead: string;
  bdDecisionRule: string;
  keyFrictionOrRisk: string;
  articleSlug: string;
}

export interface ScheduledMonthlyIssue {
  issueNumber: string;
  monthLabel: string;
  shortMonth: string;
  scheduledDateLabel: string;
  scheduledIso: string;
  scopeNote: string;
}

export function getLastDayOfMonth(year: number, monthZeroIndexed: number): Date {
  return new Date(year, monthZeroIndexed + 1, 0);
}

export function getUpcomingMonthlySchedule(count = 3): ScheduledMonthlyIssue[] {
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Starts right after November 2026 (Issue 11) -> December 2026 (Issue 12) and rolls forward
  const results: ScheduledMonthlyIssue[] = [];
  let year = 2026;
  let month = 11; // December (0-indexed)
  let issueNum = 12;

  for (let i = 0; i < count; i++) {
    const lastDay = getLastDayOfMonth(year, month);
    const dayNum = lastDay.getDate();
    const mName = monthNames[month];
    const sName = shortMonths[month];
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(dayNum).padStart(2, '0');

    results.push({
      issueNumber: `Issue ${issueNum}`,
      monthLabel: `${mName} ${year}`,
      shortMonth: `${sName} ${year}`,
      scheduledDateLabel: `${mName} ${dayNum}, ${year}`,
      scheduledIso: `${year}-${mm}-${dd}`,
      scopeNote: `Scheduled for month-end publication on ${mName} ${dayNum}, ${year} covering all verified ${mName} deal disclosures and primary filings.`
    });

    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
    issueNum += 1;
  }

  return results;
}

export const AUGUST_MACRO_MECHANISMS: MonthlyMacroShift[] = [
  {
    index: '01',
    tag: 'Option De-Risking',
    title: 'Milestone-Gated Tranches',
    summary:
      'Roche/Alnylam ($310M trigger) and miRecule/EMS proved that option structures let buyers defer capital until Phase IIb de-risking while originators preserve 50/50 terminal profit upside.'
  },
  {
    index: '02',
    tag: 'Infrastructure Leverage',
    title: 'Specialty Footprint Arbitrage',
    summary:
      'SK Biopharm leveraged its existing US neuro sales force to outbid non-commercial buyers for Biohaven’s epilepsy platform, turning existing SG&A into an M&A competitive advantage.'
  },
  {
    index: '03',
    tag: 'Commercial Scale Deficit',
    title: 'Manufacturing Reality Test',
    summary:
      'BMS’s termination of the $380M Cellares alliance demonstrated that platform automation that satisfies clinical trials often fails under commercial cost, yield, and throughput constraints.'
  }
];

export const AUGUST_DEALS_BRIEFS: AugustDealBrief[] = [
  {
    articleId: 'roche-alnylam-rnai-expansion',
    category: 'ALLIANCES',
    counterparties: 'ROCHE & ALNYLAM',
    date: 'August 28, 2026',
    headline: 'Roche Exercises $310M Option on Alnylam’s Zilebesiran in $2.8B Cardiovascular Alliance',
    headlineSummary: '$310M Option Trigger via Clinical De-risking & 50/50 US Profit Share',
    mechanism: 'Option Trigger via Clinical De-Risking',
    structureType: 'Option Trigger Milestone & Co-Commercialization',
    signalAndEconomics:
      'Roche triggered a $310M option exercise milestone for cardiovascular RNAi candidate zilebesiran following Phase IIb KARDIA-2 data, solidifying a 50/50 US profit-and-loss share alongside tiered ex-US royalties.',
    pharmaSignalRead:
      'Instead of committing massive upfront capital during exploratory Phase I/IIa, Roche bought structural optionality. Alnylam retained equal US commercial standing, leveraging Roche’s cardiovascular field force ex-US while avoiding terminal economic dilution.',
    bdDecisionRule:
      'In capital-intensive chronic indications, structure milestone-gated option tranches tied to definitive Phase IIb clinical endpoints rather than attempting all-in rights transfers prematurely.',
    keyFrictionOrRisk: 'High Phase III cardiovascular outcome trial cost obligations shared under 50/50 US terms.',
    articleSlug: '/deal-signals/roche-alnylam-rnai-expansion'
  },
  {
    articleId: 'sk-biopharm-biohaven-epilepsy-platform',
    category: 'ALLIANCES',
    counterparties: 'SK BIOPHARM & BIOHAVEN',
    date: 'August 26, 2026',
    headline: 'SK Biopharm Acquires Worldwide Biohaven Kv7 Epilepsy Platform for $400M Near-Term',
    headlineSummary: 'Specialty Commercial Footprint Deployed as an M&A Acquisition Advantage',
    mechanism: 'Commercial Infrastructure as Acquisition Advantage',
    structureType: 'Worldwide Platform Acquisition ($400M Near-Term)',
    signalAndEconomics:
      'SK Biopharmaceuticals acquired worldwide development and commercial rights to Biohaven’s Kv7 potassium channel opener platform (BHV-7000) for $400M in upfront and near-term considerations.',
    pharmaSignalRead:
      'SK Biopharm already built an established US neuro-specialty sales force for cenobamate. Because adding a second epilepsy asset to an existing sales call incurs minimal incremental SG&A, SK Biopharm unlocked synergy value inaccessible to non-commercial buyers.',
    bdDecisionRule:
      'When evaluating asset acquisitions, existing institutional and specialty field force infrastructure acts as financial capital—prioritize pipeline assets that leverage active physician call points.',
    keyFrictionOrRisk: 'Trial execution risk in refractory focal seizures where competitor clinical benchmarks are intensifying.',
    articleSlug: '/deal-signals/sk-biopharm-biohaven-epilepsy-platform'
  },
  {
    articleId: 'haisco-sentivera-newco-licensing',
    category: 'ALLIANCES',
    counterparties: 'HAISCO & SENTIVERA (NEWCO)',
    date: 'August 25, 2026',
    headline: 'Haisco Forms and Licenses Ex-China Immunology Asset to US Newco Sentivera ($75.9M Upfront)',
    headlineSummary: 'Opportunity Creation through Newco Architecture for Ex-China Rights',
    mechanism: 'Opportunity Creation through Newco Architecture',
    structureType: 'Newco Licensing, Equity Co-Founding & $1.46B Milestones',
    signalAndEconomics:
      'Haisco Pharmaceutical out-licensed ex-China global rights for dual-target small molecule HSK44459 to Sentivera Therapeutics—a US vehicle backed by specialist venture capital—receiving upfront value, equity ownership, and up to $1.46B in milestones.',
    pharmaSignalRead:
      'In selective cross-border licensing windows, waiting passively for pharma buyers slows execution. Co-founding a dedicated Newco with venture capital secured US clinical leadership while keeping equity upside.',
    bdDecisionRule:
      'When conventional licensing channels offer discounted valuations, pair dedicated venture capital with a structured Newco to retain asset governance and equity upside.',
    keyFrictionOrRisk: 'Subsequent Series B/C syndication risk and governance overhead across cross-border boards.',
    articleSlug: '/deal-signals/haisco-sentivera-newco-licensing'
  },
  {
    articleId: 'bms-terminates-cellares-manufacturing-scale-deficit',
    category: 'PLATFORMS',
    counterparties: 'BMS & CELLARES',
    date: 'August 25, 2026',
    headline: 'BMS Ends $380M Cellares Breyanzi CAR-T Deal as Automated Scale-Up Fails Commercial Test',
    headlineSummary: 'Manufacturing Scale Deficit: When Clinical Success Fails Commercial Stress-Testing',
    mechanism: 'Clinical vs Commercial Scale Constraint',
    structureType: 'Automated Manufacturing Alliance Termination ($380M)',
    signalAndEconomics:
      'Bristol Myers Squibb terminated its $380M automated cell-therapy manufacturing alliance with Cellares for CAR-T assets, exiting reserved capacity and unvested technology access milestones.',
    pharmaSignalRead:
      'A manufacturing platform that satisfies Phase I/II clinical trial tolerances can still fail commercial cost-of-goods, multi-product changeover, and regulatory batch-release speed tests.',
    bdDecisionRule:
      'In advanced therapy alliances, stress-test automated platforms against commercial peak demand, cleanroom changeover times, and batch-abort economics before authorizing capacity reservation fees.',
    keyFrictionOrRisk: 'Sunken tech-transfer integration hours and fallback onto internal cleanrooms.',
    articleSlug: '/deal-signals/bms-terminates-cellares-manufacturing-scale-deficit'
  },
  {
    articleId: 'alvotech-lotus-selective-commercial-ownership',
    category: 'TERRITORIES',
    counterparties: 'ALVOTECH & LOTUS PHARMACEUTICAL',
    date: 'August 21, 2026',
    headline: 'Alvotech and Lotus Split US Co-Commercialization and 8 Asian Markets in ~$150M Biosimilar Deal',
    headlineSummary: 'Selective Commercial Ownership: Co-Commercializing in the US, Out-Licensing in Asia',
    mechanism: 'Selective Commercial Ownership',
    structureType: 'Semi-Exclusive US Co-Comm / Exclusive 8-Country Asia License',
    signalAndEconomics:
      'Alvotech partnered biosimilar candidates with Lotus in a ~$150M transaction: exclusive commercialization for Lotus across eight Asian markets alongside shared US co-commercialization and margin participation.',
    pharmaSignalRead:
      'One-size-fits-all licensing ignores regional margin realities. Alvotech monetized fragmented Asian tender markets through Lotus while maintaining commercial equity in the high-value US market.',
    bdDecisionRule:
      'Segment territory allocations by gross-margin potential and internal capability—preserve co-ownership in tier-one commercial markets.',
    keyFrictionOrRisk: 'Dual governance structures and co-promotional accounting in the US territory.',
    articleSlug: '/deal-signals/alvotech-lotus-selective-commercial-ownership'
  },
  {
    articleId: 'kaigene-taisho-japan-licensing',
    category: 'TERRITORIES',
    counterparties: 'KAIGENE & TAISHO',
    date: 'August 18, 2026',
    headline: 'Kaigene Licenses Japan Rights for KG006 FcRn Inhibitor to Taisho ($5M Upfront)',
    headlineSummary: 'Territorial Execution Transfer to Resolve Domestic Regulatory & Commercial Deficits',
    mechanism: 'Territorial Execution Transfer',
    structureType: 'Exclusive Japan License ($5M Upfront + Milestones)',
    signalAndEconomics:
      'Kaigene licensed exclusive Japanese development, registration, and commercialization rights for FcRn inhibitor KG006 to Taisho Pharmaceutical for $5M upfront, milestones, and double-digit tiered royalties.',
    pharmaSignalRead:
      'Retaining Japan without local PMDA regulatory relationships and specialist hospital detailing creates an execution deficit. Kaigene traded regional upside for Taisho’s proven domestic execution.',
    bdDecisionRule:
      'If your organization lacks domestic regulatory relationships and local specialist detailing in a complex jurisdiction, partner early with an established local champion.',
    keyFrictionOrRisk: 'Capped territorial upside in exchange for downside mitigation and execution certainty.',
    articleSlug: '/deal-signals/kaigene-taisho-japan-licensing'
  },
  {
    articleId: 'aurigene-dr-reddys-tech-transfer',
    category: 'PLATFORMS',
    counterparties: 'AURIGENE & DR. REDDY’S',
    date: 'August 15, 2026',
    headline: 'Aurigene (Dr. Reddy’s) Secures 20+ Product Global Tech-Transfer & CDMO Supply Deal',
    headlineSummary: 'Contract Manufacturing Protocols Converted into Durable Strategic Sticky Ties',
    mechanism: 'Tech-Transfer as Portfolio Architecture',
    structureType: 'Multi-Product Tech Transfer & Commercial Supply',
    signalAndEconomics:
      'Aurigene concluded a multi-product technology transfer agreement covering 20+ injectable generic ANDAs with Dr. Reddy’s, locking in long-term commercial manufacturing and supply.',
    pharmaSignalRead:
      'CDMO contracts focused solely on isolated batch delivery face constant re-tendering. Embedding shared regulatory filings and analytical validation converts manufacturing into durable switching barriers.',
    bdDecisionRule:
      'In supply and tech-transfer transactions, design the analytical validation dossier to establish operational switching barriers that preserve long-term margin.',
    keyFrictionOrRisk: 'Prolonged technology validation timelines across legacy generic regulatory filings.',
    articleSlug: '/deal-signals/aurigene-dr-reddys-tech-transfer'
  },
  {
    articleId: 'merck-alimatravir-voluntary-licensing',
    category: 'TERRITORIES',
    counterparties: 'MERCK & GENERIC CONSORTIUM (129 LMICs)',
    date: 'August 12, 2026',
    headline: 'Merck Grants 7 Voluntary LMIC Generics Licences for Alimatravir Across 129 Countries',
    headlineSummary: 'Pre-Approval Voluntary Licensing Across 129 LMICs to Eliminate Availability Gaps',
    mechanism: 'Market Access Before Approval',
    structureType: '7 Pre-Approval Royalty-Free Voluntary Licenses (129 LMICs)',
    signalAndEconomics:
      'Merck signed 7 royalty-free voluntary licensing agreements for investigational oral protease inhibitor alimatravir across 129 low- and middle-income countries while the asset remained in Phase III.',
    pharmaSignalRead:
      'Waiting until FDA/EMA approval to negotiate emerging-market licences creates a 3- to 5-year access lag. Overlapping Phase III trials with voluntary tech-transfer prepares generic supply before launch day.',
    bdDecisionRule:
      'For global health and infectious-disease assets, initiate tiered voluntary licensing and tech-transfer protocols during Phase III to eliminate approval-to-access lag.',
    keyFrictionOrRisk: 'Partner capacity misallocation if Phase III trials miss primary endpoints.',
    articleSlug: '/deal-signals/merck-alimatravir-voluntary-licensing'
  },
  {
    articleId: 'mirecule-ems-upstream-platform',
    category: 'PLATFORMS',
    counterparties: 'MIRECULE & EMS GROUP (RIO BIOFARMA)',
    date: 'August 4, 2026',
    headline: 'miRecule & EMS Group (Rio Biofarma) Partner Upstream on Co-Owned 3-Target RNA Platform',
    headlineSummary: 'Upstream Capability-Led Co-Ownership to Generate First-in-Class Assets',
    mechanism: 'Upstream Capability-Led Co-Ownership',
    structureType: 'Upstream R&D Consortium (50/50 Global Ownership)',
    signalAndEconomics:
      'miRecule and EMS Group’s Rio Biofarma entered a co-development collaboration leveraging miRecule’s antibody-RNA conjugate platform across 3 targets with shared discovery costs and 50/50 global ownership.',
    pharmaSignalRead:
      'Mid-sized global pharma companies often get outbid in late-stage auctions. Funding upstream chemistry and delivery platforms secures 50/50 ownership before competitive asset pricing sets in.',
    bdDecisionRule:
      'Construct upstream co-development alliances around proprietary delivery platforms to build co-owned pipelines before late-stage competitive bidding begins.',
    keyFrictionOrRisk: 'Early translational pharmacology risk across extra-hepatic RNA targets.',
    articleSlug: '/deal-signals/mirecule-ems-upstream-platform'
  }
];

export const MONTHLY_NEWSLETTER_EDITIONS: Record<BriefingIssueKey, MonthlyReportEdition> = {
  NOV_2026: {
    key: 'NOV_2026',
    urlSlug: 'november-2026',
    monthLabel: 'November 2026',
    shortMonth: 'Nov 2026',
    issueNumber: 'Issue 11',
    publishedDate: 'November 30, 2026',
    publishedIso: '2026-11-30',
    publishedLabel: 'Published November 30, 2026 · Covering November 2026 Deals',
    statusLabel: 'Latest Monthly BD Review',
    dealCountLabel: '5 Tracked Leads · 1 Lead Deal Signal',
    title: NOVEMBER_NEWSLETTER_META.title,
    subtitle: NOVEMBER_NEWSLETTER_META.subtitle,
    openingLead: NOVEMBER_NEWSLETTER_META.openingLead,
    openingContext: NOVEMBER_NEWSLETTER_META.openingContext,
    kpis: [
      {
        label: 'NOVEMBER LEAD SIGNALS',
        value: '5 Tracked Deals',
        note: 'RemeGen–Vor Bio + 4 primary SEC/HKEX leads'
      },
      {
        label: 'FEATURED AMENDMENT',
        value: '~$56M ($10M Cash)',
        note: 'RC298 Phase 1 handoff & $300M milestone cap'
      },
      {
        label: 'REGIONAL & REVERSIONS',
        value: '31 LATAM · 10 APAC',
        note: 'Santhera, Ocugen & JW/Eureka filings'
      }
    ],
    macroShifts: [
      {
        index: '01',
        tag: 'Portfolio Amendments',
        title: 'Follow-On Assets Added Inside Existing Boundaries',
        summary:
          'RemeGen and Vor Bio added IND-enabling RC298 (~$56M upfront: $10M cash + ~$46M warrants) into their 2025 telitacicept licence—keeping Greater China/ex-China territory fixed while resetting Phase 1 handoffs.'
      },
      {
        index: '02',
        tag: 'Modular Regional Maps',
        title: 'Multi-Country Regional Sequencing Replaces Ad-Hoc Deals',
        summary:
          'Santhera–SteinCares (31 LATAM & Caribbean markets) and Ocugen–Celairis (ANZ + 8 ASEAN markets) demonstrated how originators carve regional access around anchor countries while retaining central supply.'
      },
      {
        index: '03',
        tag: 'Governance & Reversions',
        title: 'Ex-China Options & Shareholder-Gated Asset Returns',
        summary:
          'Tempest–Hebei Senlang converted an ex-China option into global ex-China rights, while JW Therapeutics–Eureka proved exit and asset reversion clauses must specify regulatory dossier and closing mechanics.'
      }
    ],
    filterTabs: [
      { id: 'ALL', label: `All Leads (${NOVEMBER_2026_TRACKED_LEADS.length})` },
      { id: 'EX_CHINA_OPTIONS', label: 'Ex-China Options (1)' },
      { id: 'REGIONAL_ACCESS', label: 'Regional & Access (2)' },
      { id: 'REVERSIONS_PORTFOLIO', label: 'Portfolio & Reversions (2)' }
    ],
    deals: NOVEMBER_2026_TRACKED_LEADS.map((lead) => ({
      id: lead.id,
      filterKey: lead.category,
      counterparties: lead.counterparties,
      date: lead.date,
      structureAndAsset: `${lead.transactionType} — ${lead.assetOrPlatform}`,
      territoryScope: lead.territoryScope,
      mechanism: lead.mechanism,
      economicsLabel: lead.headlineMetric || 'Financial terms undisclosed in primary filing',
      executiveTake: lead.factualSummary,
      bdDiligenceQuestion: lead.bdDiligenceQuestion,
      sourceLabel: lead.sourceLabel,
      sourceUrl: lead.sourceUrl,
      articleId: lead.publishedArticleId,
      articleSlug: lead.publishedArticleSlug
    })),
    featuredBriefings: NOVEMBER_2026_PUBLISHED_ANCHORS.map((a) => ({
      articleId: a.articleId,
      badge: a.badge,
      date: a.date,
      readTime: a.readTime,
      title: a.title,
      subtitle: a.subtitle,
      keyFacts: a.keyFacts,
      principle: a.principle,
      ctaLabel: a.ctaLabel,
      carouselLabel: a.carouselLabel,
      canonicalUrl: a.canonicalUrl
    })),
    principleQuote: NOVEMBER_NEWSLETTER_META.principleQuote,
    checklist: [
      NOVEMBER_DILIGENCE_CHECKLIST[0],
      NOVEMBER_DILIGENCE_CHECKLIST[1],
      NOVEMBER_DILIGENCE_CHECKLIST[2]
    ],
    verificationNote:
      'Cross-referenced against SEC Form 8-K filings (Vor Bio, Tempest, Ocugen), HKEX filings (JW Therapeutics/Eureka), and official disclosures. Undisclosed financial terms are explicitly labeled without estimates.'
  },

  OCT_2026: {
    key: 'OCT_2026',
    urlSlug: 'october-2026',
    monthLabel: 'October 2026',
    shortMonth: 'Oct 2026',
    issueNumber: 'Issue 10',
    publishedDate: 'October 31, 2026',
    publishedIso: '2026-10-31',
    publishedLabel: 'Published October 31, 2026 · Covering October 2026 Deals',
    statusLabel: 'Monthly BD Review',
    dealCountLabel: '4 Deals + 1 Partner Explainer',
    title: 'October 2026 in Pharma BD: Bounded Carve-Outs, Cash Arbitrage & Capability Fit',
    subtitle:
      'How originators funded Western independence via Asian carve-outs, structured 50/50 single-country risk, and safeguarded global safety & supply across regional licences.',
    openingLead:
      'October 2026 demonstrated how biotechs can raise meaningful non-dilutive capital and unlock emerging-market revenue without surrendering core global asset control.',
    openingContext:
      'From Novo Nordisk’s $300M upfront ex-China GLP-1/GIP deal with Hengrui and Biohaven’s $100M near-term East Asia MoDE carve-out with Ono, to Ocugen’s MENA gene-therapy split with Roots and SynAct’s 50/50 Brazil dengue agreement with Hipolabor—every deal succeeded or risked leakage on how cleanly boundaries and operating handoffs were drawn.',
    kpis: [
      {
        label: 'OCTOBER TRANSACTIONS',
        value: '4 Deal Signals',
        note: 'Ex-China GLP-1, East Asia IgG, MENA Gene & Brazil Dengue'
      },
      {
        label: 'TOP UPFRONT COMMITMENT',
        value: '$300M Upfront',
        note: 'Hengrui–Novo HRS-1596 ($2.6B ceiling)'
      },
      {
        label: 'FOUNDATIONAL EXPLAINER',
        value: 'Partner Fit > Scale',
        note: 'The Biggest Partner Is Not Always the Best Partner'
      }
    ],
    macroShifts: [
      {
        index: '01',
        tag: 'Non-Dilutive Financing',
        title: 'East Asia Carve-Outs Fund Pivotal Western Trials',
        summary:
          'Biohaven raised $100M near-term cash ($80M upfront + $20M within 12 months) plus ~20% royalties from Ono across Japan, Korea, Taiwan & ASEAN while retaining 100% of US, Europe, and China upside.'
      },
      {
        index: '02',
        tag: 'Global Control Retention',
        title: 'Regional Execution Separated From Safety & Supply',
        summary:
          'Ocugen handed MENA regulatory and commercial accountability for OCU400 to Roots (22% net sales royalty) while keeping the global safety database and commercial gene-therapy supply.'
      },
      {
        index: '03',
        tag: 'Defined Perimeters',
        title: '50/50 Co-Development Scoped to One Indication & Market',
        summary:
          'SynAct and Hipolabor split Brazil dengue costs and profits 50/50 while leaving SynAct in full control of resomelagon elsewhere—and keeping manufacturing subject to a separate supply contract.'
      }
    ],
    filterTabs: [
      { id: 'ALL', label: 'All Deals (4)' },
      { id: 'EX_CHINA', label: 'Ex-China & Asia (2)' },
      { id: 'EMERGING', label: 'MENA & LATAM (2)' }
    ],
    deals: [
      {
        id: 'synact-hipolabor-oct',
        filterKey: 'EMERGING',
        counterparties: 'SynAct Pharma & Hipolabor',
        date: 'October 27, 2026',
        structureAndAsset: 'Co-Dev & Commercial Licence — Resomelagon (AP1189) for Dengue',
        territoryScope: 'Brazil dengue only (SynAct retains all other indications & territories)',
        mechanism: 'Bounded 50/50 Cost & Profit Split',
        economicsLabel: '50/50 Brazil dev cost & profit share + sales milestones ($200M sales trigger)',
        executiveTake:
          'Aligns development expense and commercial upside strictly inside Brazil dengue while leaving manufacturing and packaging to a separate future supply negotiation.',
        bdDiligenceQuestion:
          'Which costs sit above or below the 50/50 profit line, who approves launch budgets, and how will future manufacturing transfer pricing interact with shared profit?',
        sourceLabel: 'SynAct Pharma Release (27 Oct 2026)',
        sourceUrl:
          'https://www.synactpharma.com/en/synact-pharma-signs-first-commercial-partnership-for-resomelagon-with-leading-brazilian-pharmaceutical-company/',
        articleId: 'synact-hipolabor-brazil-dengue-shared-economics',
        articleSlug: '/deal-signals/synact-hipolabor-brazil-dengue-shared-economics'
      },
      {
        id: 'ocugen-roots-oct',
        filterKey: 'EMERGING',
        counterparties: 'Ocugen & Roots Pharmaceutical',
        date: 'October 14, 2026',
        structureAndAsset: 'Exclusive Regional Licence — OCU400 Modifier Gene Therapy',
        territoryScope: 'Certain MENA markets (exact country map undisclosed)',
        mechanism: 'Local Execution vs Global Product Control',
        economicsLabel: 'Up to $4M upfront/dev/reg + $255M sales milestones + 22% net sales royalty',
        executiveTake:
          'Roots controls MENA regulatory submissions and commercialization while Ocugen keeps the global safety database and manufactures commercial supply.',
        bdDiligenceQuestion:
          'Do commercial supply schedules define forecasting, batch quality release, capacity priority, and remedies if regional authority timelines diverge?',
        sourceLabel: 'Ocugen SEC Form 8-K (15 Oct 2026)',
        sourceUrl: 'https://www.sec.gov/Archives/edgar/data/1372299/000110465926115921/tm2627592d1_8k.htm',
        articleId: 'ocugen-roots-ocu400-mena-execution',
        articleSlug: '/deal-signals/ocugen-roots-ocu400-mena-execution'
      },
      {
        id: 'biohaven-ono-oct',
        filterKey: 'EX_CHINA',
        counterparties: 'Biohaven & Ono Pharmaceutical',
        date: 'October 9, 2026',
        structureAndAsset: 'Exclusive Regional Licence — MoDE Pan-IgG Degraders (BHV-1300 Phase 3)',
        territoryScope: 'Japan, South Korea, Taiwan & ASEAN (Biohaven retains US, Europe & China)',
        mechanism: 'Targeted Regional Carve-Out & Capital Arbitrage',
        economicsLabel: '$100M near-term ($80M upfront + $20M within 12m) + ~20% tiered royalties',
        executiveTake:
          'Monetizes East Asia & ASEAN through a specialist regional partner at an above-market ~20% royalty rate to help self-fund Phase 3 Graves’ disease trials in Western markets.',
        bdDiligenceQuestion:
          'How do East Asian clinical datasets interface with FDA/EMA filings, and who controls autoinjector device CMC specifications and comparability?',
        sourceLabel: 'Biohaven Release (8 Oct 2026)',
        sourceUrl: 'https://www.biohaven.com',
        articleId: 'biohaven-ono-mode-degrader-licensing',
        articleSlug: '/deal-signals/biohaven-ono-mode-degrader-licensing'
      },
      {
        id: 'hengrui-novo-oct',
        filterKey: 'EX_CHINA',
        counterparties: 'Hengrui Pharma & Novo Nordisk',
        date: 'October 2, 2026',
        structureAndAsset: 'Exclusive Ex-Greater-China Licence — HRS-1596 Oral GLP-1/GIP',
        territoryScope: 'Global ex-Greater China (Hengrui retains mainland China, HK, Macau & Taiwan)',
        mechanism: 'Early-Stage Territorial Licensing & Interface Governance',
        economicsLabel: '$300M upfront + up to $2.6B total potential value + royalties (announced 29 Sep)',
        executiveTake:
          'Transfers global development, manufacturing, and commercialization outside Greater China prior to Phase I completion while Hengrui initiates Phase I in China.',
        bdDiligenceQuestion:
          'How will dose selection, clinical data portability, and global CMC formulation standards stay synchronized across parallel China and ex-China Phase I paths?',
        sourceLabel: 'Hengrui Release (29 Sep 2026)',
        sourceUrl: 'https://www.hengrui.com/en/media/detail-1042.html',
        articleId: 'hengrui-novo-hrs1596-territorial-boundary',
        articleSlug: '/deal-signals/hengrui-novo-hrs1596-territorial-boundary'
      }
    ],
    featuredBriefings: [
      {
        articleId: 'biggest-partner-not-always-best-partner',
        badge: 'FEATURED EXPLAINER · OCTOBER 04, 2026',
        date: 'October 4, 2026',
        readTime: '6 min read',
        title: 'The Biggest Partner Is Not Always the Best Partner',
        subtitle:
          'Why pharma licensing value depends on matching execution capability to transferred responsibility—not counterparty balance-sheet size.',
        keyFacts: [
          'Enterprise capability vs. transaction capability: What a mega-cap can theoretically do matters far less than which dedicated team actually runs your asset.',
          'Priority dilution risk: Mid-sized or regional champions often deliver faster regulatory and hospital execution when the asset sits at the top of their commercial agenda.',
          'Capability-to-Obligation Fit: Score prospective licensees on the exact regulatory, CMC, safety, and reimbursement obligations transferred at signing.'
        ],
        principle: 'Partner scale creates optionality, but partner fit creates execution.',
        ctaLabel: 'Read Full Explainer',
        carouselLabel: 'Open Explainer Carousel',
        canonicalUrl: 'https://pharmasignal.com/explainers/biggest-partner-not-always-best-partner'
      }
    ],
    principleQuote: 'A successful regional carve-out does not dilute the global asset; it funds the independence needed to commercialize it.',
    checklist: [
      'Price regional carve-outs around Western upside preservation—retaining US/EU/China commercial rights wherever possible when monetizing regional territories.',
      'Lock down safety database governance, supply transfer pricing, and device comparability schedules whenever local partners own regional registration.',
      'Define excluded-territory data sharing and CMC comparability rules early when Phase I trials run concurrently inside and outside Greater China.'
    ],
    verificationNote:
      'Built exclusively from October 2026 published Deal Signals, Ocugen SEC Form 8-K filings, and official disclosures from Hengrui, Novo Nordisk, Biohaven, Ono, and SynAct Pharma.'
  },

  SEP_2026: {
    key: 'SEP_2026',
    urlSlug: 'september-2026',
    monthLabel: 'September 2026',
    shortMonth: 'Sep 2026',
    issueNumber: 'Issue 09',
    publishedDate: 'September 30, 2026',
    publishedIso: '2026-09-30',
    publishedLabel: 'Published September 30, 2026 · Covering September 2026 Deals',
    statusLabel: 'Monthly BD Review',
    dealCountLabel: '4 Deals Analyzed',
    title: 'September 2026 in Pharma BD: Preclinical Discipline, ROFNs & Phased Localization',
    subtitle:
      'Separating three distinct contract boundaries at once, anchoring emerging-market entry in public procurement routes, and pacing domestic manufacturing transfers.',
    openingLead:
      'September 2026 highlighted how sophisticated dealmakers separate geographical ownership, clinical execution handoffs, manufacturing localization timelines, and future pipeline access into distinct contractual gates.',
    openingContext:
      'Across four published transactions—HUTCHMED–GSK ($110M upfront + 1-asset ROFN), Biocon’s 10-year Brazilian public pertuzumab consortium, Shilpa–SPIMACO’s phased Saudi PD-1 localization licence, and Novartis–BoomRay’s up-to-$900M preclinical radioligand agreement—value depended on separating what happens on day one from what triggers later.',
    kpis: [
      {
        label: 'SEPTEMBER TRANSACTIONS',
        value: '4 Deal Signals',
        note: 'ATTC oncology, public PDP, MENA biosimilar & preclinical RLT'
      },
      {
        label: 'HIGHEST DISCLOSED UPFRONT',
        value: '$110M Cash',
        note: 'HUTCHMED–GSK HMPL-A830 (+1-asset ROFN)'
      },
      {
        label: 'HEADLINE RLT CEILING',
        value: 'Up to $900M',
        note: 'Novartis–BoomRay preclinical radioligand'
      }
    ],
    macroShifts: [
      {
        index: '01',
        tag: 'Boundary Separation',
        title: 'Territory, Stage Handoff & ROFN Negotiated Separately',
        summary:
          'HUTCHMED kept Greater China and Phase I leadership for HMPL-A830 while licensing ex-China rights to GSK for $110M upfront—limiting future platform access strictly to a single-asset ROFN.'
      },
      {
        index: '02',
        tag: 'Public Access Routing',
        title: 'Emerging-Market Partnerships Anchored in Tender Channels',
        summary:
          'Biocon, Bionovis & Bahiafarma secured 100% allocation of Brazil’s 10-year pertuzumab PDP (~70% public SUS demand), integrating procurement and phased localization before day one.'
      },
      {
        index: '03',
        tag: 'Phased Localization',
        title: 'Day-One Supply Decoupled From Domestic Tech Transfer',
        summary:
          'Shilpa Biologicals retained IP and initial manufacturing while licensing MENA PD-1 biosimilars to SPIMACO Bio—treating Saudi manufacturing localization as a staged post-launch transition.'
      }
    ],
    filterTabs: [
      { id: 'ALL', label: 'All Deals (4)' },
      { id: 'EX_CHINA_GLOBAL', label: 'Global & Ex-China (2)' },
      { id: 'LOCALIZATION', label: 'Public Access & Localization (2)' }
    ],
    deals: [
      {
        id: 'novartis-boomray-sep',
        filterKey: 'EX_CHINA_GLOBAL',
        counterparties: 'Novartis & BoomRay Pharmaceuticals',
        date: 'September 25, 2026',
        structureAndAsset: 'Exclusive Global Preclinical Licence — Radioligand Therapy (RLT)',
        territoryScope: 'Worldwide / Global Rights',
        mechanism: 'Preclinical Radioligand Licensing & Backloaded De-Risking',
        economicsLabel: 'Undisclosed upfront + up to $900M milestones + tiered royalties',
        executiveTake:
          'Transfers global RLT rights early to leverage Novartis’s cyclotron/isotope network while capping buyer exposure through heavily milestone-weighted clinical gates.',
        bdDiligenceQuestion:
          'What fraction of $900M sits in near-term IND-enabling vs. commercial sales milestones, and what reversion covenants apply if development stalls?',
        sourceLabel: 'BoomRay Announcement (22 Sep 2026)',
        sourceUrl: 'https://www.pharmexec.com',
        articleId: 'novartis-boomray-preclinical-radioligand-licensing',
        articleSlug: '/deal-signals/novartis-boomray-preclinical-radioligand-licensing'
      },
      {
        id: 'shilpa-spimaco-sep',
        filterKey: 'LOCALIZATION',
        counterparties: 'Shilpa Biologicals & SPIMACO Bio',
        date: 'September 16, 2026',
        structureAndAsset: 'Exclusive Regional Licence + Phased Tech Transfer — PD-1 Biosimilar Portfolio',
        territoryScope: 'Middle East & North Africa (MENA) / Saudi Arabia',
        mechanism: 'Licensing & Phased Manufacturing Localization',
        economicsLabel: 'Upfront + dev/commercial milestones + supply revenue (amounts undisclosed)',
        executiveTake:
          'Assigns immediate MENA regulatory and market-access execution to SPIMACO while Shilpa supplies launch batches ahead of phased Saudi manufacturing localization.',
        bdDiligenceQuestion:
          'What volume or approval gates trigger Saudi tech transfer, who owns Marketing Authorizations across phases, and how does supply margin transition to royalties?',
        sourceLabel: 'Express Pharma Disclosure (16 Sep 2026)',
        sourceUrl:
          'https://www.expresspharma.in/shilpa-biologicals-and-spimaco-bio-sign-strategic-license-agreement-for-pd-1-biosimilar-for-mena-market/',
        articleId: 'shilpa-spimaco-mena-local-manufacturing',
        articleSlug: '/deal-signals/shilpa-spimaco-mena-local-manufacturing'
      },
      {
        id: 'biocon-brazil-sep',
        filterKey: 'LOCALIZATION',
        counterparties: 'Biocon, Bionovis & Bahiafarma',
        date: 'September 8, 2026',
        structureAndAsset: 'Tripartite Consortium & 10-Year Public PDP Supply — Pertuzumab',
        territoryScope: 'Brazil Public Healthcare SUS Channel (~70% national demand)',
        mechanism: 'Market Access Integration via Public PDP',
        economicsLabel: 'Milestone payments + revenue share (amounts undisclosed)',
        executiveTake:
          'Locks in 100% allocation of Brazil’s 10-year Productive Development Partnership before commercial entry, pairing Biocon’s biologic supply with domestic partners.',
        bdDiligenceQuestion:
          'Who holds registration and tender accountability among the three consortium partners, and what quality/capex gates govern each localization milestone?',
        sourceLabel: 'Biocon Corporate Release (8 Sep 2026)',
        sourceUrl: 'https://www.biocon.com/',
        articleId: 'biocon-brazil-pertuzumab-market-access',
        articleSlug: '/deal-signals/biocon-brazil-pertuzumab-market-access'
      },
      {
        id: 'hutchmed-gsk-sep',
        filterKey: 'EX_CHINA_GLOBAL',
        counterparties: 'HUTCHMED & GSK',
        date: 'September 3, 2026',
        structureAndAsset: 'Ex-China Licence + Staged Transfer + 1-Asset ROFN — HMPL-A830 (KRAS/EGFR ATTC)',
        territoryScope: 'Rest of World to GSK | Greater China retained by HUTCHMED',
        mechanism: 'Three-Boundary Deal Architecture + Scoped ROFN',
        economicsLabel: '$110M upfront + up to $1.185B additional milestones ($1.3B total) + royalties',
        executiveTake:
          'Separates geography (ex-China), execution handoff (HUTCHMED runs global Phase I), and future access (narrow 1-asset ROFN rather than platform-wide option rights).',
        bdDiligenceQuestion:
          'Which objective Phase I completion gates transfer global control to GSK, and how narrow are notice/matching windows on the single-asset ROFN?',
        sourceLabel: 'HUTCHMED Press Release (3 Sep 2026)',
        sourceUrl: 'https://www.hutch-med.com/hutchmed-gsk-licensing-agreement-kras-egfr-attc/',
        articleId: 'hutchmed-gsk-deal-structure-hmpl-a830',
        articleSlug: '/deal-signals/hutchmed-gsk-deal-structure-hmpl-a830'
      }
    ],
    principleQuote:
      'Good deal structuring gives each right, responsibility and future option a boundary that matches the partners’ capabilities and ambitions.',
    checklist: [
      'Separate territory carve-outs, clinical handover triggers, and future pipeline options (ROFNs) so granting one never concedes the whole platform.',
      'When public tenders or sovereign localization policies govern access (Brazil, MENA), structure day-one imported supply separately from phased facility transfer gates.',
      'Benchmark preclinical radioligand and advanced-modality headlines strictly on committed upfront cash and reversion triggers, not cumulative bio-dollar ceilings.'
    ],
    verificationNote:
      'Compiled from September 2026 published Deal Signals and official releases from HUTCHMED, GSK, Biocon, Shilpa Biologicals/SPIMACO, and BoomRay/Novartis.'
  },

  AUG_2026: {
    key: 'AUG_2026',
    urlSlug: 'august-2026',
    monthLabel: 'August 2026',
    shortMonth: 'Aug 2026',
    issueNumber: 'Issue 08',
    publishedDate: 'August 31, 2026',
    publishedIso: '2026-08-31',
    publishedLabel: 'Published August 31, 2026 · Covering August 2026 Deals',
    statusLabel: 'Monthly BD Review Archive',
    dealCountLabel: '9 Deals Analyzed',
    title: 'August 2026 in Pharma BD: Option Triggers, Newco Creation & Commercial Scale Reality',
    subtitle:
      'How 9 biopharma transactions structured optionality, leveraged specialty sales footprints, and confronted automated cell-therapy scale constraints.',
    openingLead:
      'August 2026 transaction flow reflected a decisive shift away from passive whole-asset out-licensing toward capability-contingent deal architecture.',
    openingContext:
      'Across nine published Deal Signals—from Roche’s $310M zilebesiran option exercise and SK Biopharm’s $400M Biohaven epilepsy acquisition to Haisco’s Sentivera Newco structure and BMS’s exit from Cellares—commercial execution capability and manufacturing scale determined where value survived.',
    kpis: [
      {
        label: 'AUGUST TRANSACTIONS',
        value: '9 Published Deals',
        note: 'Alliances, regional licensing & manufacturing tech-transfer'
      },
      {
        label: 'DOMINANT PLAYBOOKS',
        value: '3 Core Mechanisms',
        note: 'Options, footprint arbitrage & commercial scale testing'
      },
      {
        label: 'LARGEST OPTION TRIGGER',
        value: '$310M Milestone',
        note: 'Roche–Alnylam Phase IIb cardiovascular opt-in'
      }
    ],
    macroShifts: [
      AUGUST_MACRO_MECHANISMS[0],
      AUGUST_MACRO_MECHANISMS[1],
      AUGUST_MACRO_MECHANISMS[2]
    ],
    filterTabs: [
      { id: 'ALL', label: 'All August Deals (9)' },
      { id: 'ALLIANCES', label: 'Alliances & M&A (3)' },
      { id: 'TERRITORIES', label: 'Territories & Access (3)' },
      { id: 'PLATFORMS', label: 'CMC & Platforms (3)' }
    ],
    deals: AUGUST_DEALS_BRIEFS.map((b) => {
      const augTerritoryMap: Record<string, string> = {
        'roche-alnylam-rnai-expansion': 'US 50/50 Co-Comm | Ex-US Roche',
        'sk-biopharm-biohaven-epilepsy-platform': 'Worldwide Rights',
        'haisco-sentivera-newco-licensing': 'Ex-China Global Rights',
        'bms-terminates-cellares-manufacturing-scale-deficit': 'Global Automated Supply Alliance',
        'alvotech-lotus-selective-commercial-ownership': 'US Co-Comm | 8 Asian Markets',
        'kaigene-taisho-japan-licensing': 'Japan Exclusive (Kaigene retains RoW)',
        'aurigene-dr-reddys-tech-transfer': 'Global Multi-Product Supply',
        'merck-alimatravir-voluntary-licensing': '129 Low & Middle-Income Countries',
        'mirecule-ems-upstream-platform': 'Global 50/50 Co-Ownership'
      };
      return {
        id: b.articleId,
        filterKey: b.category,
        counterparties: b.counterparties,
        date: b.date,
        structureAndAsset: b.structureType,
        territoryScope: augTerritoryMap[b.articleId] || b.structureType,
        mechanism: b.mechanism,
        economicsLabel: b.headlineSummary,
        executiveTake: b.signalAndEconomics,
        bdDiligenceQuestion: b.bdDecisionRule,
        sourceLabel: 'PharmaSignal Deal Signal',
        sourceUrl: `https://pharmasignal.com${b.articleSlug}`,
        articleId: b.articleId,
        articleSlug: b.articleSlug
      };
    }),
    principleQuote:
      'Pharma deal value is shaped by the terms agreed at signing and by how rights, responsibilities and execution capabilities work together afterward.',
    checklist: [
      'Tie late-stage cardiovascular and chronic-indication opt-ins to definitive Phase IIb clinical readouts with preserved originator co-commercialization upside.',
      'Treat existing specialty sales forces (e.g., CNS/epilepsy field teams) as acquirer synergy capital, while stress-testing automated CMC platforms against peak commercial demand.',
      'Segment regional rights by margin profile—retaining US co-ownership where capital permits while partnering Japan, Asia, and LMICs early to specialist execution champions.'
    ],
    verificationNote:
      'Compiled from all 9 August 2026 PharmaSignal Deal Signals covering published biopharma alliances, M&A, regional licences, and manufacturing terminations.'
  }
};

export const MONTHLY_EDITION_ORDER: BriefingIssueKey[] = [
  'NOV_2026',
  'OCT_2026',
  'SEP_2026',
  'AUG_2026'
];

export const MONTHWISE_NEWSLETTER_INDEX = MONTHLY_EDITION_ORDER.map((k) => {
  const ed = MONTHLY_NEWSLETTER_EDITIONS[k];
  return {
    key: ed.key,
    monthLabel: ed.monthLabel,
    shortMonth: ed.shortMonth,
    issueNumber: ed.issueNumber,
    publishedLabel: ed.publishedLabel,
    title: ed.title,
    subtitle: ed.subtitle,
    dealCountLabel: ed.dealCountLabel,
    statusLabel: ed.statusLabel
  };
});
