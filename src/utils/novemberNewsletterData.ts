import { CANONICAL_ORIGIN } from './dealSharingData';

export type NovemberLeadCategory =
  | 'ALL'
  | 'EX_CHINA_OPTIONS'
  | 'REGIONAL_ACCESS'
  | 'REVERSIONS_PORTFOLIO';

export interface NovemberTrackedLead {
  id: string;
  category: Exclude<NovemberLeadCategory, 'ALL'>;
  categoryLabel: string;
  counterparties: string;
  date: string;
  transactionType: string;
  assetOrPlatform: string;
  territoryScope: string;
  mechanism: string;
  factualSummary: string;
  bdDiligenceQuestion: string;
  sourceLabel: string;
  sourceUrl: string;
  publishedArticleId?: string;
  publishedArticleSlug?: string;
  headlineMetric?: string;
}

export interface NovemberPublishedAnchor {
  articleId: string;
  badge: string;
  date: string;
  readTime: string;
  title: string;
  subtitle: string;
  canonicalUrl: string;
  keyFacts: string[];
  principle: string;
  ctaLabel: string;
  carouselLabel: string;
}

export const NOVEMBER_2026_PUBLISHED_ANCHORS: NovemberPublishedAnchor[] = [
  {
    articleId: 'remegen-vor-bio-rc298-portfolio-amendment',
    badge: 'LEAD DEAL SIGNAL · NOVEMBER 12, 2026',
    date: 'November 12, 2026',
    readTime: '3 min read',
    title: 'RemeGen & Vor Bio: ~$56M Ex-China RC298 Amendment Extends Portfolio Economics',
    subtitle: 'Signed 11 Nov 2026 (Vor Bio Form 8-K, 12 Nov; RemeGen filing, 13 Nov). Adding IND-enabling RC298 preserves the Greater China / ex-China boundary while creating a Phase 1 operating handoff and portfolio-wide sales tiers.',
    canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/remegen-vor-bio-rc298-portfolio-amendment`,
    keyFacts: [
      'Upfront separation: ~$56M headline equals $10M cash plus pre-funded warrants for 2.3M Vor Bio shares valued at ~$46M at the 11 November closing share price.',
      'Stage handoff: RemeGen leads preclinical & Phase 1 in China; Vor Bio assumes ex-Greater-China development, regulatory & commercialization post-Phase 1.',
      'Two economic layers: Up to $300M RC298 milestones ($20M initial clinical & tech transfer) sit alongside aggregate portfolio sales milestones and royalties.'
    ],
    principle: 'A portfolio amendment should define the new asset’s handoff while showing which economics remain shared across the wider relationship.',
    ctaLabel: 'Read Deal Signal',
    carouselLabel: 'Open Deal Carousel'
  },
  {
    articleId: '7-pharma-bd-trends-that-defined-2026',
    badge: '2026 ANNUAL REVIEW · NOVEMBER 27, 2026',
    date: 'November 27, 2026',
    readTime: '12 min read',
    title: '7 Pharma BD Trends That Defined 2026',
    subtitle: 'Cut-off 27 Nov 2026 across 10 primary banking, consulting & legal datasets. Capital moved selectively into China-origin innovation (~51% of $50M+ big-pharma deals Q3 YTD), options, portfolio alliances, and execution architecture.',
    canonicalUrl: `${CANONICAL_ORIGIN}/explainers/7-pharma-bd-trends-that-defined-2026`,
    keyFacts: [
      'China pipeline core: 51% of global big-pharma licensing deals ≥$50M upfront through Q3 2026 involved China-origin assets (65% of upfront capital in those deals — J.P. Morgan / DealForma).',
      'Headline vs. committed cash: Upfront cash represented ~6% of $221.1B announced licensing R&D value through Q3 2026; 17% of analysed deals used opt-ins (Goodwin).',
      'Execution shift: Single-asset deals expanded into multi-programme alliances (AZ–CSPC 8, BMS–Hengrui 13, Pfizer–Innovent 12) and territory operating maps.'
    ],
    principle: 'The more flexible the deal becomes, the more explicit its operating architecture must become.',
    ctaLabel: 'Read Annual Review',
    carouselLabel: 'Open 9-Slide Broadsheet Carousel'
  }
];

export const NOVEMBER_2026_TRACKED_LEADS: NovemberTrackedLead[] = [
  {
    id: 'remegen-vor-bio-lead',
    category: 'REVERSIONS_PORTFOLIO',
    categoryLabel: 'Portfolio Amendment & Handoff',
    counterparties: 'RemeGen & Vor Bio',
    date: 'November 11–13, 2026',
    transactionType: 'Amended and restated licence',
    assetOrPlatform: 'RC298 (IND-enabling dual BAFF/APRIL inhibitor) added to 2025 telitacicept licence',
    territoryScope: 'Vor Bio: exclusive ex-Greater China | RemeGen: reciprocal Greater China rights',
    mechanism: 'Portfolio Amendment + Phase 1 Handoff',
    headlineMetric: '~$56M upfront ($10M cash + ~$46M warrants) · up to $300M milestones',
    factualSummary: 'RemeGen leads preclinical and China Phase 1 work (with both contributing) before handing off ex-Greater-China development, regulatory, and commercialization to Vor Bio. Existing sales milestones and royalties continue across aggregate sales of all licensed products.',
    bdDiligenceQuestion: 'What objective data, tech-transfer, and CMC readiness gates trigger the Phase 1 handoff—and how do aggregate portfolio royalty tiers operate if products launch sequentially?',
    sourceLabel: 'Vor Bio SEC Form 8-K (12 Nov 2026) & RemeGen Filing (13 Nov 2026)',
    sourceUrl: 'https://www.sec.gov/Archives/edgar/data/1817229/000119312526456955/vor-20261111.htm',
    publishedArticleId: 'remegen-vor-bio-rc298-portfolio-amendment',
    publishedArticleSlug: '/deal-signals/remegen-vor-bio-rc298-portfolio-amendment'
  },
  {
    id: 'tempest-senlang-lead',
    category: 'EX_CHINA_OPTIONS',
    categoryLabel: 'Ex-China Option Exercise',
    counterparties: 'Tempest Therapeutics & Hebei Senlang',
    date: 'November 11, 2026',
    transactionType: 'Option exercise / licence',
    assetOrPlatform: 'Hebei Senlang platform',
    territoryScope: 'Worldwide rights excluding China',
    mechanism: 'Staged Option Conversion · Ex-China Boundary',
    factualSummary: 'Tempest executed an option exercise / licence covering Hebei Senlang’s platform for worldwide rights outside China. The structure illustrates how staged options convert earlier evaluation rights into ex-China development territories while keeping China rights with the domestic originator.',
    bdDiligenceQuestion: 'When an ex-China option is exercised, how cleanly can China-generated preclinical/CMC dossiers and clinical data cross into FDA/EMA regulatory filings without repeating work?',
    sourceLabel: 'Tempest Therapeutics SEC Form 8-K (11 Nov 2026)',
    sourceUrl: 'https://www.sec.gov/Archives/edgar/data/1544227/000121390026118986/ea0311982-8k_tempest.htm'
  },
  {
    id: 'santhera-steincares-lead',
    category: 'REGIONAL_ACCESS',
    categoryLabel: 'LATAM Distribution Architecture',
    counterparties: 'Santhera Pharmaceuticals & SteinCares',
    date: 'November 12, 2026',
    transactionType: 'Exclusive distribution agreement',
    assetOrPlatform: 'AGAMREE',
    territoryScope: '31 Latin American and Caribbean countries (Brazil first)',
    mechanism: 'Multi-Country Regional Sequencing',
    factualSummary: 'Santhera granted SteinCares exclusive distribution rights for AGAMREE across 31 Latin American and Caribbean markets, with Brazil prioritized first. Multi-country regional distribution concentrates registration and market-access sequencing in one specialty partner rather than fragmented country contracts.',
    bdDiligenceQuestion: 'Beyond Brazil as the anchor market, which tier-two countries carry binding regulatory submission timelines, minimum purchase obligations, or reversion triggers?',
    sourceLabel: 'Santhera Official Press Release (12 Nov 2026)',
    sourceUrl: 'https://www.santhera.com/assets/files/press-releases/261112-Santhera-Distribution-Agreement-in-LATAM-Final-ENG.pdf'
  },
  {
    id: 'ocugen-celairis-lead',
    category: 'REGIONAL_ACCESS',
    categoryLabel: 'ANZ & ASEAN Regional Licence',
    counterparties: 'Ocugen & Celairis',
    date: 'November 10, 2026',
    transactionType: 'Exclusive regional licence',
    assetOrPlatform: 'OCU400',
    territoryScope: 'Australia, New Zealand, and eight ASEAN markets',
    mechanism: 'Modular Regional Licensing',
    factualSummary: 'Ocugen granted Celairis an exclusive regional licence for OCU400 across Australia, New Zealand, and eight ASEAN markets—continuing a modular geographic licensing strategy after its October 2026 MENA licence with Roots Pharmaceutical.',
    bdDiligenceQuestion: 'Across separate regional licensees (MENA, ANZ/ASEAN), how does the originator enforce consistent pharmacovigilance, clinical data standards, and commercial gene-therapy supply priority?',
    sourceLabel: 'Ocugen SEC Form 8-K (10 Nov 2026)',
    sourceUrl: 'https://www.sec.gov/Archives/edgar/data/1372299/000110465926124836/tm2629434d1_8k.htm'
  },
  {
    id: 'jw-eureka-lead',
    category: 'REVERSIONS_PORTFOLIO',
    categoryLabel: 'Rights Return & Assignment',
    counterparties: 'JW Therapeutics & Eureka Therapeutics',
    date: 'November 9, 2026',
    transactionType: 'Licence and assignment (subject to shareholder approval)',
    assetOrPlatform: 'Cell-therapy rights and assets',
    territoryScope: 'Greater China and ASEAN rights returned to Eureka',
    mechanism: 'Asset Reversion & Governance Gate',
    factualSummary: 'JW Therapeutics and Eureka entered a licence and assignment returning Greater China and ASEAN cell-therapy rights and assets to Eureka, conditioned on shareholder approval. A clear reminder that exit and reversion clauses matter as much as entry economics.',
    bdDiligenceQuestion: 'If a regional partner reprioritizes its pipeline, do reversion clauses automatically transfer regulatory dossiers, assay know-how, and clinical data—or require fresh shareholder and closing approvals?',
    sourceLabel: 'HKEX Regulatory Filing (9 Nov 2026)',
    sourceUrl: 'https://www1.hkexnews.hk/search/titlesearch.xhtml?category=0&lang=EN&market=SEHK&stockId=1000061921'
  }
];

export const NOVEMBER_NEWSLETTER_META = {
  issueNumber: 'Issue 11',
  editionLabel: 'PHARMASIGNAL DECISION BRIEF · NOVEMBER 2026 LINKEDIN NEWSLETTER',
  publishedLabel: 'December 2026 · Covering November 2026 Leads',
  title: 'November 2026 in Pharma BD: Portfolio Amendments, Regional Execution Maps, and the 7 Shifts Defining 2026',
  subtitle: 'A structured LinkedIn Newsletter digest of November’s verified biopharma licensing leads, primary SEC/HKEX disclosures, and the structural mechanisms carrying into 2027.',
  openingLead:
    'November 2026 reinforced a defining lesson across global biopharma dealmaking: transaction value increasingly sits in how rights, handoffs, and operating obligations are partitioned—not simply in headline deal size.',
  openingContext:
    'Across November’s verified disclosures—from RemeGen and Vor Bio adding IND-enabling RC298 into an existing ex-China alliance, to multi-country regional licensing in LATAM and ANZ/ASEAN, an ex-China option exercise, a Greater China/ASEAN asset reversion, and PharmaSignal’s 2026 Annual Review—five structural questions separated durable execution from future friction.',
  principleQuote: 'The more flexible the deal becomes, the more explicit its operating architecture must become.',
  cadenceLine: 'Get the PharmaSignal Decision Brief — every two weeks.'
};

export const NOVEMBER_DILIGENCE_CHECKLIST = [
  'Separate hard cash from equity-linked consideration and conditional biobucks before comparing deal economics (RemeGen–Vor Bio: $10M cash vs. ~$46M warrants; 2026 Annual Review: ~6% average upfront cash share).',
  'Define objective handoff standards (Phase 1 data, CMC readiness, regulatory portability) whenever China and ex-China or regional execution boundaries sit inside one program.',
  'Audit multi-country regional licences and reversion pathways early—making sure country launch triggers, safety databases, supply allocations, and termination returns are contractually enforceable.'
];

export function buildLinkedInNewsletterArticleText(): string {
  return `PHARMASIGNAL DECISION BRIEF · NOVEMBER 2026 EDITION
${NOVEMBER_NEWSLETTER_META.title}

${NOVEMBER_NEWSLETTER_META.openingLead}

${NOVEMBER_NEWSLETTER_META.openingContext}

---

1. LEAD DEAL SIGNAL: REMEGEN & VOR BIO EXPAND EX-CHINA ALLIANCE WITH RC298
Published November 12, 2026 (Signed Nov 11 | Vor Bio Form 8-K Nov 12 | RemeGen filing Nov 13)

• Structure: Amended and restated licence adding IND-enabling dual BAFF/APRIL inhibitor RC298 to the 2025 telitacicept partnership.
• Boundary & Handoff: Vor Bio holds exclusive ex-Greater China rights (outside mainland China, Hong Kong, Macau, Taiwan); RemeGen holds reciprocal Greater China rights. RemeGen leads preclinical and Phase 1 in China before handing off ex-China development, regulatory, and commercialization to Vor Bio after Phase 1.
• Economics Across Two Layers: ~$56M disclosed upfront ($10M cash + pre-funded warrants for 2.3M shares valued at ~$46M at 11 Nov close), up to $300M in RC298 milestones ($20M initial development and tech transfer), while existing sales milestones and royalties continue across aggregate sales of all licensed products.
• BD Takeaway: Evaluate portfolio amendments twice—once for the new asset’s Phase 1 handoff criteria, and once for how aggregate portfolio sales tiers change shared economics.

Read the full Deal Signal: ${CANONICAL_ORIGIN}/deal-signals/remegen-vor-bio-rc298-portfolio-amendment

---

2. NOVEMBER 2026 TRACKED DEAL LEADS (PRIMARY SEC, HKEX & COMPANY DISCLOSURES)

• Tempest Therapeutics & Hebei Senlang (Nov 11, 2026 — Option Exercise / Licence)
  Tempest exercised an option / licence covering the Hebei Senlang platform for worldwide rights excluding China. Key diligence test: how cleanly China preclinical/CMC packages cross into ex-China regulatory filings.
  Source: https://www.sec.gov/Archives/edgar/data/1544227/000121390026118986/ea0311982-8k_tempest.htm

• Santhera Pharmaceuticals & SteinCares (Nov 12, 2026 — Exclusive Distribution)
  Exclusive distribution agreement for AGAMREE across 31 Latin American and Caribbean countries, starting with Brazil. Key diligence test: country launch sequencing and binding registration timelines beyond the anchor market.
  Source: https://www.santhera.com/assets/files/press-releases/261112-Santhera-Distribution-Agreement-in-LATAM-Final-ENG.pdf

• Ocugen & Celairis (Nov 10, 2026 — Exclusive Regional Licence)
  Exclusive regional licence for OCU400 across Australia, New Zealand, and eight ASEAN markets—extending Ocugen’s modular geographic licensing architecture alongside centralized supply and safety controls.
  Source: https://www.sec.gov/Archives/edgar/data/1372299/000110465926124836/tm2629434d1_8k.htm

• JW Therapeutics & Eureka Therapeutics (Nov 9, 2026 — Licence & Assignment)
  Greater China and ASEAN cell-therapy rights and assets returned to Eureka, subject to shareholder approval—a practical case study in governance gates and asset reversion mechanics.
  Source: https://www1.hkexnews.hk/search/titlesearch.xhtml?category=0&lang=EN&market=SEHK&stockId=1000061921

---

3. THE 2026 ANNUAL REVIEW: 7 PHARMA BD TRENDS THAT DEFINED 2026
Published November 27, 2026 (Cut-off: 27 Nov 2026 across 10 industry & legal datasets)

1) China became a core pipeline source: 51% of global big-pharma licensing deals ≥$50M upfront through Q3 2026 involved China-origin assets (65% of upfront capital in those deals).
2) Fewer, more selective bets: $221.1B in announced biopharma licensing R&D value through Q3 2026 concentrated in differentiated platforms and clinical assets.
3) Headline value ≠ committed capital: Upfront cash represented ~6% of announced biopharma licensing R&D value through Q3 2026.
4) Earlier partnering moved risk into the contract: 17% of analysed deals included opt-ins, staged handoffs, and reversion gates.
5) Single-asset deals expanded into portfolio relationships (e.g., AZ–CSPC 8 programmes, BMS–Hengrui 13, Pfizer–Innovent 12).
6) Territory became an operating architecture: Development, regulatory, CMC/supply, market access, and commercialization cross borders at different times.
7) Execution capability became part of the deal thesis: Score partners on Capability-to-Obligation Fit, not company scale.

Read the full 2026 Annual Review: ${CANONICAL_ORIGIN}/explainers/7-pharma-bd-trends-that-defined-2026

---

4. THREE BD QUESTIONS FOR YOUR NEXT TERM SHEET

1. ${NOVEMBER_DILIGENCE_CHECKLIST[0]}
2. ${NOVEMBER_DILIGENCE_CHECKLIST[1]}
3. ${NOVEMBER_DILIGENCE_CHECKLIST[2]}

PHARMASIGNAL PRINCIPLE
“${NOVEMBER_NEWSLETTER_META.principleQuote}”

---

Explore all published Deal Signals and Decision Lenses at ${CANONICAL_ORIGIN}
${NOVEMBER_NEWSLETTER_META.cadenceLine}`;
}

export function buildLinkedInTeaserPostText(): string {
  return `November 2026 gave biopharma BD teams a clear cross-section of how modern licensing risk is being allocated.

In this month’s edition of the PharmaSignal Decision Brief on LinkedIn, we break down November’s verified deal leads and our 2026 Annual Review:

1. RemeGen & Vor Bio (~$56M upfront: $10M cash + ~$46M warrants) — adding IND-enabling RC298 into an existing ex-China alliance with a Phase 1 handoff and portfolio-wide sales tiers.
2. Tracked November filings — Tempest–Senlang (ex-China option exercise), Santhera–SteinCares (31-country LATAM distribution), Ocugen–Celairis (ANZ & 8 ASEAN regional licence), and JW Therapeutics–Eureka (China/ASEAN asset reversion).
3. 7 Pharma BD Trends That Defined 2026 — why ~51% China-origin share in ≥$50M upfront big-pharma deals and ~6% average upfront cash ratios make operating architecture the real deal thesis.

Read the November 2026 Decision Brief and explore the full analyses:
${CANONICAL_ORIGIN}/explainers/7-pharma-bd-trends-that-defined-2026

Get the PharmaSignal Decision Brief — every two weeks.

#PharmaBD #BiopharmaLicensing #BusinessDevelopment #PharmaSignal`;
}

export function buildLinkedInNewsletterHtml(): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const leadRows = NOVEMBER_2026_TRACKED_LEADS.map(
    (lead) => `
      <tr>
        <td style="padding:12px;border:1px solid #DDD3C0;vertical-align:top;"><strong>${esc(lead.counterparties)}</strong><br/><span style="color:#64748B;font-size:12px;">${esc(lead.date)}</span></td>
        <td style="padding:12px;border:1px solid #DDD3C0;vertical-align:top;">${esc(lead.transactionType)}<br/><span style="color:#64748B;font-size:12px;">${esc(lead.assetOrPlatform)}</span></td>
        <td style="padding:12px;border:1px solid #DDD3C0;vertical-align:top;">${esc(lead.territoryScope)}</td>
        <td style="padding:12px;border:1px solid #DDD3C0;vertical-align:top;">${esc(lead.bdDiligenceQuestion)}</td>
        <td style="padding:12px;border:1px solid #DDD3C0;vertical-align:top;"><a href="${esc(lead.sourceUrl)}" style="color:#142370;font-weight:600;">${esc(lead.sourceLabel)}</a></td>
      </tr>`
  ).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(NOVEMBER_NEWSLETTER_META.title)}</title>
</head>
<body style="margin:0;padding:32px 16px;background:#F8F4EC;color:#111827;font-family:Georgia,'Times New Roman',serif;line-height:1.65;">
  <article style="max-width:780px;margin:0 auto;background:#FFFFFF;border:1px solid #E4DDD0;padding:40px 36px;">
    <p style="margin:0 0 8px;font-family:monospace;font-size:12px;letter-spacing:0.12em;color:#A34E2D;font-weight:700;text-transform:uppercase;">
      ${esc(NOVEMBER_NEWSLETTER_META.editionLabel)} · ${esc(NOVEMBER_NEWSLETTER_META.issueNumber)}
    </p>
    <h1 style="margin:0 0 12px;font-size:32px;line-height:1.18;color:#061426;">
      ${esc(NOVEMBER_NEWSLETTER_META.title)}
    </h1>
    <p style="margin:0 0 24px;font-size:17px;font-style:italic;color:#475569;">
      ${esc(NOVEMBER_NEWSLETTER_META.subtitle)}
    </p>
    <hr style="border:0;border-top:1px solid #E4DDD0;margin:0 0 24px;" />
    <p style="font-size:16px;font-weight:700;color:#061426;">${esc(NOVEMBER_NEWSLETTER_META.openingLead)}</p>
    <p style="font-size:16px;color:#334155;">${esc(NOVEMBER_NEWSLETTER_META.openingContext)}</p>

    <h2 style="margin:32px 0 12px;font-size:22px;color:#061426;border-bottom:1px solid #E4DDD0;padding-bottom:8px;">
      1. Lead November Deal Signal: RemeGen &amp; Vor Bio (RC298)
    </h2>
    <p>${esc(NOVEMBER_2026_PUBLISHED_ANCHORS[0].subtitle)}</p>
    <ul>
      ${NOVEMBER_2026_PUBLISHED_ANCHORS[0].keyFacts.map((f) => `<li style="margin-bottom:8px;">${esc(f)}</li>`).join('')}
    </ul>
    <p><a href="${esc(NOVEMBER_2026_PUBLISHED_ANCHORS[0].canonicalUrl)}" style="color:#142370;font-weight:700;">Read the full RemeGen &amp; Vor Bio Deal Signal &rarr;</a></p>

    <h2 style="margin:32px 0 12px;font-size:22px;color:#061426;border-bottom:1px solid #E4DDD0;padding-bottom:8px;">
      2. November 2026 Tracked BD Deal Leads
    </h2>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:13px;">
        <thead>
          <tr style="background:#14213D;color:#FFFFFF;text-align:left;">
            <th style="padding:10px;border:1px solid #14213D;">Counterparties</th>
            <th style="padding:10px;border:1px solid #14213D;">Structure &amp; Asset</th>
            <th style="padding:10px;border:1px solid #14213D;">Territory</th>
            <th style="padding:10px;border:1px solid #14213D;">Core BD Question</th>
            <th style="padding:10px;border:1px solid #14213D;">Primary Filing</th>
          </tr>
        </thead>
        <tbody>${leadRows}</tbody>
      </table>
    </div>

    <h2 style="margin:32px 0 12px;font-size:22px;color:#061426;border-bottom:1px solid #E4DDD0;padding-bottom:8px;">
      3. 2026 Annual Review: 7 Pharma BD Trends That Defined 2026
    </h2>
    <p>${esc(NOVEMBER_2026_PUBLISHED_ANCHORS[1].subtitle)}</p>
    <ul>
      ${NOVEMBER_2026_PUBLISHED_ANCHORS[1].keyFacts.map((f) => `<li style="margin-bottom:8px;">${esc(f)}</li>`).join('')}
    </ul>
    <p><a href="${esc(NOVEMBER_2026_PUBLISHED_ANCHORS[1].canonicalUrl)}" style="color:#142370;font-weight:700;">Read the full 2026 Annual Review &rarr;</a></p>

    <div style="margin:28px 0;padding:22px 24px;background:#142370;color:#FFFFFF;">
      <p style="margin:0 0 8px;font-family:monospace;font-size:11px;letter-spacing:0.12em;color:#E5B94C;font-weight:700;">PHARMASIGNAL PRINCIPLE</p>
      <p style="margin:0;font-size:20px;font-style:italic;font-weight:700;">“${esc(NOVEMBER_NEWSLETTER_META.principleQuote)}”</p>
    </div>

    <p style="font-size:14px;color:#475569;margin-top:24px;">
      ${esc(NOVEMBER_NEWSLETTER_META.cadenceLine)} Explore more at <a href="${CANONICAL_ORIGIN}" style="color:#142370;font-weight:700;">${CANONICAL_ORIGIN}</a>.
    </p>
  </article>
</body>
</html>`;
}
