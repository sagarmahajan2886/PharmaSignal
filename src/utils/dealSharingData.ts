import { Article } from '../types';

export type CustomBroadsheetLayout =
  | 'bd2026-cover'
  | 'bd2026-china'
  | 'bd2026-selectivity'
  | 'bd2026-economics'
  | 'bd2026-earlier'
  | 'bd2026-portfolio'
  | 'bd2026-territory'
  | 'bd2026-capability'
  | 'bd2026-closing';

export interface CustomCarouselSlide {
  kicker: string;
  headline: string;
  headlineDark?: string;
  headlineAccent?: string;
  body: string;
  highlightLabel?: string;
  highlightText?: string;
  ctaLine?: string;
  cadenceLine?: string;
  isCover?: boolean;
  isClosing?: boolean;
  broadsheetLayout?: CustomBroadsheetLayout;
  sublines?: string[];
  statValue?: string;
  statText?: string;
  sectionLabel?: string;
  sectionText?: string;
  flowSteps?: string[];
  equationParts?: string[];
  listItems?: string[];
  listPrefix?: string;
  matrixItems?: string[];
  matrixCaption?: string;
  contrastBadLabel?: string;
  contrastBadText?: string;
  contrastGoodLabel?: string;
  contrastGoodText?: string;
  implicationLabel?: string;
  implicationText?: string;
  shiftFromLabel?: string;
  shiftFromText?: string;
  shiftToLabel?: string;
  shiftToText?: string;
  principleLabel?: string;
  principleQuote?: string;
  footerLeft?: string;
  footerRight?: string;
}

export interface BroadsheetMetricCard {
  stat: string;
  lead: string;
  detail: string;
}

export interface BroadsheetBulletItem {
  lead?: string;
  text: string;
}

export interface BroadsheetDeckData {
  slide1: {
    kicker: string;
    headline: string;
    contextLine: string;
    points: BroadsheetBulletItem[];
    footerLeft: string;
    footerRight: string;
  };
  slide2: {
    kicker: string;
    headlineDark: string;
    headlineAccent: string;
    subhead: string;
    section1Tag: string;
    section1Title: string;
    metrics: [BroadsheetMetricCard, BroadsheetMetricCard, BroadsheetMetricCard];
    section2Label: string;
    spotlightStat: string;
    spotlightBefore: string;
    spotlightGold: string;
    spotlightAfter: string;
    proofBullets: BroadsheetBulletItem[];
    closingDark: string;
    closingAccent: string;
    sourcesNote: string;
  };
  slide3: {
    kicker: string;
    headlineDark: string;
    headlineAccent: string;
    valueHeader: string;
    valuePoints: string[];
    riskHeader: string;
    riskPoints: string[];
    decisionUseCase: string;
  };
  slide4: {
    kicker: string;
    quote: string;
    checklistHeader: string;
    checkpoints: string[];
    ctaLabel: string;
    canonicalUrl: string;
    cadenceLine: string;
  };
}

export interface DealSlideData {
  slide1: {
    counterparties: {
      originator: string;
      partner: string;
      relationshipLabel: string;
      accessLabel?: string;
      tag?: string;
    };
    headline: string;
    metrics: Array<{ label: string; val: string }>;
    summary: string;
  };
  slide2: {
    title: string;
    subtitle: string;
    takeaways: string[];
    diagramLabel: string;
  };
  slide3: {
    mechanismTitle: string;
    mechanismSummary: string;
    valueHeader: string;
    valuePoints: string[];
    frictionHeader: string;
    frictionPoints: string[];
    decisionContext: string;
  };
  slide4: {
    quote: string;
    checkpoints: string[];
    ctaText: string;
    canonicalUrl: string;
  };
  broadsheet?: BroadsheetDeckData;
  linkedInPost: string;
  customSlides?: CustomCarouselSlide[];
  linkedInPoll?: string;
  decisionBriefEmail?: string;
}

// Canonical production origin
export const CANONICAL_ORIGIN = 'https://pharmasignal.com';

export function getCanonicalUrl(article: Article): string {
  const prefix = article.isDealSignal ? 'deal-signals' : 'explainers';
  return `${CANONICAL_ORIGIN}/${prefix}/${article.id}`;
}

// Tailored intelligence records for known Deal Signals and Strategic Explainers
const DEAL_SPECIFIC_INTELLIGENCE: Record<string, Partial<DealSlideData>> = {
  '7-pharma-bd-trends-that-defined-2026': {
    slide1: {
      counterparties: {
        originator: 'GLOBAL PHARMA & BIOTECH',
        partner: 'CROSS-BORDER ECOSYSTEMS',
        relationshipLabel: '2026 ANNUAL REVIEW',
        accessLabel: 'RISK · RIGHTS · EXECUTION ARCHITECTURE',
        tag: 'ANNUAL REVIEW · 2026'
      },
      headline: '7 Pharma BD Trends That Defined 2026',
      metrics: [
        { label: 'CHINA SHARE ($50M+)', val: '51% of Deals (Q3 2026)' },
        { label: 'ANNOUNCED R&D VALUE', val: '$221.1B (Through Q3)' },
        { label: 'UPFRONT SHARE', val: '~6% Cash vs. Biobucks' }
      ],
      summary: 'The biggest shift wasn\'t simply where capital moved. It was how risk, rights and execution moved into the deal structure.'
    },
    slide2: {
      title: '2026 DEAL ARCHITECTURE BLUEPRINT',
      subtitle: '7 Structural Shifts Driving Value & Risk',
      takeaways: [
        'China-origin assets, selective $221.1B bets, and ~6% upfront cash ratios reshaped capital commitment.',
        'Options, multi-program portfolio deals, territory operating maps, and partner capability defined execution.'
      ],
      diagramLabel: '2026 Deal Architecture Blueprint'
    },
    slide3: {
      mechanismTitle: 'Deal Architecture Over Asset-Only Evaluation',
      mechanismSummary: 'Biopharma is trying to access innovation faster while avoiding the cost of owning every uncertainty from day one.',
      valueHeader: 'CORE STRUCTURAL SHIFTS',
      valuePoints: [
        '51% of $50M+ upfront big-pharma deals originated in China (65% of upfront capital)',
        'Multi-asset alliances expanded (AstraZeneca–CSPC 8, BMS–Hengrui 13, Pfizer–Innovent 12)',
        '17% of analysed deals included an opt-in mechanism and staged gates'
      ],
      frictionHeader: 'VALUE LEAKAGE INTERFACES',
      frictionPoints: [
        'Headline biobucks masking ~6% upfront committed capital-at-risk',
        'Territorial boundaries mismatched against regulatory, CMC, and supply handoffs',
        'Partner scale treated as proxy instead of transaction-specific capability'
      ],
      decisionContext: 'Evaluate every 2027 transaction across four explicit layers: Asset, Economics, Architecture, and Execution.'
    },
    slide4: {
      quote: 'The more flexible the deal becomes, the more explicit its operating architecture must become.',
      checkpoints: [
        'Separate headline value, committed capital, and long-dated contingent payments.',
        'Translate territory splits into an explicit development, CMC, and supply responsibility map.',
        'Score partners against proven capability for the obligations driving value.'
      ],
      ctaText: 'Read the full 2026 Annual Review on PharmaSignal:',
      canonicalUrl: `${CANONICAL_ORIGIN}/explainers/7-pharma-bd-trends-that-defined-2026`
    },
    customSlides: [
      {
        broadsheetLayout: 'bd2026-cover',
        kicker: 'PHARMASIGNAL · 2026 ANNUAL REVIEW',
        headline: '7 PHARMA BD TRENDS THAT DEFINED 2026',
        sublines: [
          "The biggest shift wasn't simply where capital moved.",
          'It was how risk, rights and execution moved into the deal structure.'
        ],
        body: "The biggest shift wasn't simply where capital moved. It was how risk, rights and execution moved into the deal structure.",
        highlightLabel: '2026 ANNUAL REVIEW',
        highlightText: 'Risk · Rights · Execution Architecture across 7 structural shifts.',
        listItems: [
          '01 China Pipeline Source',
          '02 Strategic Selectivity',
          '03 ~6% Upfront Ratio',
          '04 Earlier Contract Risk',
          '05 Portfolio Alliances',
          '06 Territory Architecture',
          '07 Execution Capability'
        ],
        footerLeft: 'PharmaSignal · 2026 Annual Review',
        footerRight: 'Swipe for Trend 01 →',
        isCover: true
      },
      {
        broadsheetLayout: 'bd2026-china',
        kicker: 'TREND 01 OF 07 · PIPELINE SOURCING',
        headline: '01 · CHINA BECAME A CORE PIPELINE SOURCE',
        headlineDark: '01 · CHINA BECAME A CORE',
        headlineAccent: 'PIPELINE SOURCE',
        statValue: '51%',
        statText: '51% of large big-pharma licensing deals with ≥$50M upfront involved China-origin assets through Q3 2026.',
        sectionLabel: 'What changed',
        sectionText: 'China moved from alternative sourcing geography to a central source of global pipeline innovation.',
        body: '51% of large big-pharma licensing deals with ≥$50M upfront involved China-origin assets through Q3 2026. China moved from alternative sourcing geography to a central source of global pipeline innovation.',
        implicationLabel: 'BD implication',
        implicationText: 'China scouting can no longer sit outside the core global search strategy.',
        highlightLabel: 'BD IMPLICATION',
        highlightText: 'China scouting can no longer sit outside the core global search strategy.',
        footerLeft: 'PHARMASIGNAL.COM',
        footerRight: 'Swipe for Trend 02 →'
      },
      {
        broadsheetLayout: 'bd2026-selectivity',
        kicker: 'TREND 02 OF 07 · CAPITAL ALLOCATION',
        headline: '02 · FEWER BETS. BIGGER STRATEGIC CONSEQUENCES.',
        headlineDark: '02 · FEWER BETS. BIGGER',
        headlineAccent: 'STRATEGIC CONSEQUENCES.',
        body: 'Deal value increasingly concentrated around differentiated assets and platforms rather than broad transaction volume.',
        sectionLabel: 'THE MECHANISM',
        flowSteps: [
          'Pipeline pressure',
          'Scarce differentiated assets',
          'Higher strategic-fit threshold'
        ],
        implicationLabel: 'BD implication',
        implicationText: 'Ask whether the opportunity changes portfolio position—not only whether its standalone NPV works.',
        highlightLabel: 'BD IMPLICATION',
        highlightText: 'Ask whether the opportunity changes portfolio position—not only whether its standalone NPV works.',
        footerLeft: 'PHARMASIGNAL.COM',
        footerRight: 'Swipe for Trend 03 →'
      },
      {
        broadsheetLayout: 'bd2026-economics',
        kicker: 'TREND 03 OF 07 · DEAL ECONOMICS',
        headline: '03 · HEADLINE VALUE ≠ COMMITTED CAPITAL',
        headlineDark: '03 · HEADLINE VALUE ≠',
        headlineAccent: 'COMMITTED CAPITAL',
        statValue: '~6%',
        statText: 'Upfront cash represented only about 6% of announced biopharma licensing R&D value through Q3 2026.',
        body: 'Upfront cash represented only about 6% of announced biopharma licensing R&D value through Q3 2026.',
        equationParts: [
          'Headline value',
          'cash at signing',
          'capital at risk'
        ],
        implicationLabel: 'BD question',
        implicationText: 'How much value is actually committed before the next evidence inflection?',
        highlightLabel: 'BD QUESTION',
        highlightText: 'How much value is actually committed before the next evidence inflection?',
        footerLeft: 'PHARMASIGNAL.COM',
        footerRight: 'Swipe for Trend 04 →'
      },
      {
        broadsheetLayout: 'bd2026-earlier',
        kicker: 'TREND 04 OF 07 · CONTRACT ARCHITECTURE',
        headline: '04 · EARLIER PARTNERING MOVED RISK INTO THE CONTRACT',
        headlineDark: '04 · EARLIER PARTNERING MOVED',
        headlineAccent: 'RISK INTO THE CONTRACT',
        body: 'Less mature evidence increasingly means more:',
        listItems: [
          'milestones',
          'options',
          'staged handoffs',
          'decision gates',
          'reversion rights'
        ],
        sectionLabel: 'The mechanism',
        sectionText: 'Contract architecture increasingly substitutes for information that does not yet exist.',
        highlightLabel: 'THE MECHANISM',
        highlightText: 'Contract architecture increasingly substitutes for information that does not yet exist.',
        footerLeft: 'PHARMASIGNAL.COM',
        footerRight: 'Swipe for Trend 05 →'
      },
      {
        broadsheetLayout: 'bd2026-portfolio',
        kicker: 'TREND 05 OF 07 · ALLIANCE SCOPE',
        headline: '05 · ONE-ASSET DEALS EXPANDED INTO PORTFOLIO RELATIONSHIPS',
        headlineDark: '05 · ONE-ASSET DEALS EXPANDED INTO',
        headlineAccent: 'PORTFOLIO RELATIONSHIPS',
        body: '2026 saw major alliances spanning multiple programmes and platforms.',
        sectionLabel: 'Why it matters',
        equationParts: [
          'Asset economics',
          'portfolio economics',
          'shared governance'
        ],
        sectionText: 'must work together.',
        implicationLabel: 'BD implication',
        implicationText: 'Evaluate an added asset as both a standalone opportunity and a change to the wider relationship.',
        highlightLabel: 'BD IMPLICATION',
        highlightText: 'Evaluate an added asset as both a standalone opportunity and a change to the wider relationship.',
        footerLeft: 'PHARMASIGNAL.COM',
        footerRight: 'Swipe for Trend 06 →'
      },
      {
        broadsheetLayout: 'bd2026-territory',
        kicker: 'TREND 06 OF 07 · OPERATING BOUNDARIES',
        headline: '06 · TERRITORY BECAME AN OPERATING ARCHITECTURE',
        headlineDark: '06 · TERRITORY BECAME AN',
        headlineAccent: 'OPERATING ARCHITECTURE',
        body: 'A geographic boundary does not automatically define an execution boundary.',
        matrixItems: [
          'RIGHTS',
          'DEVELOPMENT',
          'REGULATORY',
          'CMC / SUPPLY',
          'MARKET ACCESS',
          'COMMERCIALIZATION'
        ],
        matrixCaption: 'can cross the boundary at different times.',
        implicationLabel: 'BD implication',
        implicationText: 'Map responsibilities—not only countries.',
        highlightLabel: 'BD IMPLICATION',
        highlightText: 'Map responsibilities—not only countries.',
        footerLeft: 'PHARMASIGNAL.COM',
        footerRight: 'Swipe for Trend 07 →'
      },
      {
        broadsheetLayout: 'bd2026-capability',
        kicker: 'TREND 07 OF 07 · PARTNER DILIGENCE',
        headline: '07 · EXECUTION CAPABILITY BECAME PART OF THE DEAL THESIS',
        headlineDark: '07 · EXECUTION CAPABILITY BECAME',
        headlineAccent: 'PART OF THE DEAL THESIS',
        body: 'Licensing transfers obligations as well as rights.',
        contrastBadLabel: 'Do not ask:',
        contrastBadText: 'Who is the strongest partner overall?',
        contrastGoodLabel: 'Ask:',
        contrastGoodText: 'Who is proven at the obligations that determine value in this deal?',
        sectionLabel: 'PHARMASIGNAL LENS',
        sectionText: 'Capability-to-Obligation Fit',
        highlightLabel: 'PHARMASIGNAL LENS',
        highlightText: 'Capability-to-Obligation Fit',
        footerLeft: 'PHARMASIGNAL.COM',
        footerRight: 'Swipe for 2026 Read →'
      },
      {
        broadsheetLayout: 'bd2026-closing',
        kicker: 'THE 2026 PHARMASIGNAL READ',
        headline: 'The more flexible the deal becomes, the more explicit its operating architecture must become.',
        body: 'Deal quality is moving from: “What is being licensed?” toward: “How are uncertainty and execution allocated?”',
        shiftFromLabel: 'Deal quality is moving from:',
        shiftFromText: '“What is being licensed?”',
        shiftToLabel: 'toward:',
        shiftToText: '“How are uncertainty and execution allocated?”',
        principleLabel: 'PHARMASIGNAL PRINCIPLE',
        principleQuote: 'The more flexible the deal becomes, the more explicit its operating architecture must become.',
        ctaLine: 'Read the full Annual Review → PharmaSignal.com',
        cadenceLine: 'Get the PharmaSignal Decision Brief — every two weeks.',
        footerLeft: 'PharmaSignal · 2026 Annual Review',
        footerRight: 'Save & share with your BD team',
        isClosing: true
      }
    ],
    linkedInPost: `2026 changed pharma BD in a way that headline deal values do not fully show.

China became a core source of global pipeline innovation. Capital concentrated into fewer, more consequential bets. Earlier-stage assets were wrapped in more milestones, options and staged handoffs. Single-asset licences expanded into portfolio relationships. And territory increasingly became a map of execution responsibility—not only geography.

Across the seven trends, one mechanism repeats:

Pharma is trying to access innovation faster without owning every uncertainty from day one.

That creates more flexible transactions. It also creates more interfaces where value can leak.

7 Pharma BD Trends That Defined 2026

Read the full Annual Review on PharmaSignal:
${CANONICAL_ORIGIN}/explainers/7-pharma-bd-trends-that-defined-2026

Get the PharmaSignal Decision Brief — every two weeks.

#PharmaBD #Licensing #PharmaSignal`,
    linkedInPoll: `POLL QUESTION:
Which 2026 shift will matter most to pharma BD teams in 2027?

OPTIONS:
1. China as a core innovation source
2. Milestone-heavy / staged economics
3. Portfolio & platform partnerships
4. Execution capability in partner selection

FOLLOW-UP PLAN:
Publish PharmaSignal’s answer 24–48 hours later and link back to the full Annual Review:
${CANONICAL_ORIGIN}/explainers/7-pharma-bd-trends-that-defined-2026`,
    decisionBriefEmail: `Subject: 7 Pharma BD Trends That Defined 2026
Preheader: The year’s biggest shift was not deal volume. It was how risk, rights and execution moved into the structure.

2026 produced larger licensing headlines, but the more important change happened underneath them.

China became central to global sourcing. Earlier-stage assets pushed more uncertainty into milestones and options. Multi-program partnerships created portfolio-level economics. Territory splits became operational handoffs. And partner capability became increasingly inseparable from asset value.

This edition of the PharmaSignal Decision Brief distils the seven shifts that most changed how BD teams should evaluate opportunities—and the mechanisms likely to remain relevant in 2027.

Read the 2026 Annual Review → ${CANONICAL_ORIGIN}/explainers/7-pharma-bd-trends-that-defined-2026

Get the PharmaSignal Decision Brief — every two weeks.`
  },
  'zydus-richter-rgb17-asset-transfer-handover': {
    slide1: {
      counterparties: {
        originator: 'GEDEON RICHTER',
        partner: 'ZYDUS',
        relationshipLabel: 'ASSET PURCHASE AGREEMENT',
        accessLabel: 'WORLDWIDE RIGHTS + PRODUCT ASSETS',
        tag: 'DEAL SIGNAL · 7 DEC 2026'
      },
      headline: 'Buying the asset does not complete the handover',
      metrics: [
        { label: 'ASSET', val: 'RGB-17 (Romiplostim)' },
        { label: 'TERRITORY', val: 'Worldwide Rights' },
        { label: 'HANDOVER', val: 'Transition + DS Supply' }
      ],
      summary: 'Zydus will acquire worldwide RGB-17 rights and assets. Richter still supports technology transfer and transitional supply.'
    },
    slide2: {
      title: 'RICHTER → RGB-17 ASSET BUNDLE → ZYDUS',
      subtitle: 'IP · cell banks · clinical and technical data · documentation · manufacturing know-how',
      takeaways: [
        'Subject to closing: worldwide RGB-17 rights & defined assets move to Zydus.',
        'After closing: Zydus leads development, regulatory & commercialization strategy.',
        'Richter supports development, analytics, tech transfer & transitional DS supply.'
      ],
      diagramLabel: 'OWNERSHIP AT CLOSING · CONTROL IN HANDOVER'
    },
    slide3: {
      mechanismTitle: 'Closing is not operating independence',
      mechanismSummary: 'ASSETS need acceptance. KNOW-HOW must become usable. SUPPLY needs an exit plan.',
      valueHeader: 'TRANSFERRED & TRANSITIONAL SCOPE',
      valuePoints: [
        'IP, cell banks, data, documentation & manufacturing know-how',
        'Zydus leads global development, regulatory & commercial strategy',
        'Upfront + deferred milestones & net-sales payments (undisclosed)'
      ],
      frictionHeader: 'UNDISCLOSED / OPEN HANDOVER GATES',
      frictionPoints: [
        'Transition support duration, staffing & completion criteria',
        'Transitional DS supply commitments, batch release & exit plan',
        'Transfer-acceptance standards & deferred-milestone governance'
      ],
      decisionContext: 'Define transfer acceptance and supply exit criteria with the same rigour as the acquired asset list.'
    },
    slide4: {
      quote: 'Ownership moves at closing. Control moves when hidden dependence ends.',
      checkpoints: [
        'What evidence makes IP, cell banks, data & know-how complete and accepted?',
        'How long do Richter’s support and DS supply last, with what exit commitments?',
        'How are deferred payments handled if transfer vs. development causes delay?'
      ],
      ctaText: 'Read the full Deal Signal.',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/zydus-richter-rgb17-asset-transfer-handover`
    },
    linkedInPost: `Buying worldwide rights does not immediately create operating independence.

Zydus and Gedeon Richter’s RGB-17 agreement makes the handover visible.

Subject to closing, Zydus will acquire the proposed romiplostim biosimilar’s worldwide rights, IP, cell banks, clinical and technical data, product documentation and manufacturing know-how. Zydus will then lead global development, regulatory strategy and commercialization.

Richter still has a defined transition role: development and analytical support, technology-transfer assistance and transitional drug-substance supply.

PharmaSignal’s read: legal ownership changes at closing; operational control arrives only when the buyer can use the transferred data, materials and know-how without hidden dependence. The practical value sits in acceptance tests, technical-support commitments, quality interfaces and the exit from transitional supply.

Deferred regulatory, commercial and sales-linked payments add another continuing interface. How will the parties distinguish ordinary development risk from delay caused by an incomplete transfer?

Read the full Deal Signal and subscribe for weekly pharma BD decision intelligence: https://pharmasignal.com/deal-signals/zydus-richter-rgb17-asset-transfer-handover

#PharmaBD #Biosimilars #PharmaSignal`,
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 7 DEC 2026',
        headline: 'Buying the asset does not complete the handover',
        contextLine: 'Zydus will acquire worldwide RGB-17 rights and assets. Richter still supports technology transfer and transitional supply.',
        points: [
          {
            lead: 'Transferred bundle:',
            text: 'Subject to closing, Zydus acquires worldwide rights, IP, cell banks, clinical/technical data, documentation and manufacturing know-how.'
          },
          {
            lead: 'Post-closing roles:',
            text: 'Zydus leads global development, regulatory and commercialization strategy; Richter supports transfer and transitional DS supply.'
          },
          {
            lead: 'Core BD tension:',
            text: 'Legal ownership transfers at closing, while operating independence depends on whether the programme functions after handover.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal map →'
      },
      slide2: {
        kicker: 'DEAL MAP · RICHTER → RGB-17 ASSET BUNDLE → ZYDUS',
        headlineDark: 'Ownership moves at closing.',
        headlineAccent: 'Control moves via handover.',
        subhead: 'IP · cell banks · clinical and technical data · documentation · manufacturing know-how.',
        section1Tag: 'TRANSFER PERIMETER',
        section1Title: 'DISCLOSED ASSET BUNDLE, ROLES & CONSIDERATION',
        metrics: [
          { stat: 'RGB-17', lead: 'Proposed Biosimilar', detail: 'Proposed romiplostim biosimilar; stage undisclosed' },
          { stat: 'Global', lead: 'Worldwide Rights', detail: 'IP, cell banks, data, docs & mfg know-how' },
          { stat: 'Undisclosed', lead: 'Deferred Structure', detail: 'Closing upfront + milestone & net-sales deferred price' }
        ],
        section2Label: 'AFTER CLOSING INTERFACE',
        spotlightStat: 'Transition',
        spotlightBefore: 'Zydus leads globally while Richter supplies ',
        spotlightGold: 'tech-transfer support + temporary drug-substance supply',
        spotlightAfter: '—duration & exit criteria undisclosed.',
        proofBullets: [
          { lead: 'Buyer leadership:', text: 'Zydus leads global development, regulatory strategy and commercialization after closing.' },
          { lead: 'Undisclosed gates:', text: 'Closing conditions, transition term, supply volume/exit and transfer acceptance are not disclosed.' }
        ],
        closingDark: 'Closing transfers legal title.',
        closingAccent: 'Usable transfer ends hidden dependence.',
        sourcesNote: 'Sources: Zydus / NSE filing & Gedeon Richter release (7 Dec 2026).'
      },
      slide3: {
        kicker: 'PHARMASIGNAL READ · ZYDUS & RICHTER',
        headlineDark: 'Closing is not',
        headlineAccent: 'operating independence.',
        valueHeader: 'MUST BE ACCEPTED & USABLE',
        valuePoints: [
          'ASSETS need verification and acceptance tests',
          'KNOW-HOW must move beyond tacit process steps',
          'SUPPLY needs quality release & exit criteria'
        ],
        riskHeader: 'CONTINUING INTERFACE / UNDISCLOSED',
        riskPoints: [
          'Support duration, staffing & completion standards',
          'Batch release, change control & deviation duties',
          'Deferred milestones if transfer vs. R&D causes delay'
        ],
        decisionUseCase: 'Separate development setback from incomplete transfer before tying deferred purchase price to post-closing milestones.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'Ownership moves at closing. Control moves when hidden dependence ends.',
        checklistHeader: 'WHAT BD LEADERS MUST ASK',
        checkpoints: [
          'What evidence makes IP, cell banks, data, documentation & know-how complete?',
          'How long do Richter’s support & DS supply continue, with what exit terms?',
          'How are deferred payments handled if delay stems from transfer performance?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/zydus-richter-rgb17-asset-transfer-handover`,
        cadenceLine: 'Subscribe for weekly BD decision intelligence.'
      }
    }
  },
  'formycon-cristalia-fyb206-latin-america-launch-window': {
    slide1: {
      counterparties: {
        originator: 'FORMYCON',
        partner: 'CRISTÁLIA',
        relationshipLabel: 'COMMERCIALIZATION LICENCE',
        accessLabel: 'BRAZIL · ARGENTINA · CHILE · MEXICO + LATAM/CARIB.',
        tag: 'DEAL SIGNAL · 30 NOV 2026'
      },
      headline: 'Territory can be secured before launch is certain',
      metrics: [
        { label: 'ASSET STATUS', val: 'FYB206 (Investigational)' },
        { label: 'TERRITORY', val: 'LatAm & Caribbean' },
        { label: 'FINANCIALS', val: 'Amounts Not Disclosed' }
      ],
      summary: 'Formycon licensed FYB206 to Cristália across major Latin American markets. Approval and the patent or exclusivity position still govern entry.'
    },
    slide2: {
      title: 'FORMYCON → FYB206 RIGHTS → CRISTÁLIA',
      subtitle: 'Brazil · Argentina · Chile · Mexico · further regional markets',
      takeaways: [
        'Proposed pembrolizumab biosimilar; not approved in any country.',
        'Two gates to launch: regulatory approval + patent or exclusivity resolution.',
        'Parties collaborate on regional submissions per local requirements.'
      ],
      diagramLabel: 'TERRITORY SECURED · LAUNCH WINDOW STILL GATED'
    },
    slide3: {
      mechanismTitle: 'Rights are not a launch date',
      mechanismSummary: 'TERRITORY is contracted. APPROVAL remains pending. IP timing is country-specific.',
      valueHeader: 'DISCLOSED STRUCTURE',
      valuePoints: [
        'Cristália receives LatAm & Caribbean FYB206 commercialization rights',
        'Upfront, potential milestones & net-sales share (amounts undisclosed)',
        'Joint regional submission prep while Formycon advances FYB206'
      ],
      frictionHeader: 'UNDISCLOSED / OPEN GATES',
      frictionPoints: [
        'Detailed filing lead, MA ownership and IP-cost split not disclosed',
        'Supply, launch duties and rights-reversion terms not disclosed',
        'Brazilian launch follows approval + patent/exclusivity resolution'
      ],
      decisionContext: 'Test territorial rights against country-specific regulatory and IP launch gates.'
    },
    slide4: {
      quote: 'Territorial rights create opportunity. Approval and IP clearance make it executable.',
      checkpoints: [
        'Country-specific filing, approval & patent or exclusivity timeline?',
        'Who leads & funds local regulatory work, IP strategy & dossier duties?',
        'How do milestones, launch duties & reversion change if gates slip?'
      ],
      ctaText: 'Read the full Deal Signal.',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/formycon-cristalia-fyb206-latin-america-launch-window`
    },
    linkedInPost: `A signed territory does not create a launch date.

Formycon’s licence of FYB206 to Cristália is useful because the announcement makes that distinction visible.

Cristália receives commercialization rights for the proposed pembrolizumab biosimilar in Brazil, Argentina, Chile, Mexico and further Latin American and Caribbean markets. Formycon receives an upfront payment, potential regulatory and commercial milestones and a share of net sales. Amounts were not disclosed.

The parties will work together on regional submissions. But FYB206 remains investigational, and Brazilian commercialization still depends on regulatory approval and the expiry or resolution of reference-product patents and exclusivities.

PharmaSignal’s read: territorial rights secure the opportunity; regulatory and IP timelines determine when it becomes executable. The practical BD test is whether filing duties, IP decisions, milestones, launch commitments and reversion rights remain aligned when country timelines diverge.

Which date is the business case really built around: signature, approval, or the earliest defensible launch?

Read the full Deal Signal and subscribe for weekly pharma BD decision intelligence: https://pharmasignal.com/deal-signals/formycon-cristalia-fyb206-latin-america-launch-window

#PharmaBD #Licensing #PharmaSignal`,
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 30 NOV 2026',
        headline: 'Territory can be secured before launch is certain',
        contextLine: 'Formycon licensed FYB206 to Cristália across major Latin American markets. Approval and the patent or exclusivity position still govern entry.',
        points: [
          {
            lead: 'Regional licence scope:',
            text: 'Cristália receives commercialization rights in Brazil, Argentina, Chile, Mexico and further Latin American and Caribbean markets.'
          },
          {
            lead: 'Disclosed consideration:',
            text: 'Formycon receives an upfront payment, potential milestones and a share of net sales (amounts not disclosed).'
          },
          {
            lead: 'Two separate launch gates:',
            text: 'FYB206 remains investigational; Brazilian entry follows approval plus patent or exclusivity expiry or resolution.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal map →'
      },
      slide2: {
        kicker: 'DEAL MAP · FORMYCON → FYB206 RIGHTS → CRISTÁLIA',
        headlineDark: 'Rights are contracted.',
        headlineAccent: 'Launch timing is gated.',
        subhead: 'Proposed pembrolizumab biosimilar across Brazil, Argentina, Chile, Mexico & further regional markets.',
        section1Tag: 'STRUCTURE',
        section1Title: 'DISCLOSED TERRITORY, ASSET & CONSIDERATION',
        metrics: [
          { stat: 'FYB206', lead: 'Investigational', detail: 'Proposed Keytruda biosimilar; not approved in any country' },
          { stat: 'LatAm', lead: 'Core Markets', detail: 'Brazil, Argentina, Chile, Mexico + further LatAm/Carib.' },
          { stat: 'Undisclosed', lead: 'Economics', detail: 'Upfront, potential milestones & share of net sales' }
        ],
        section2Label: 'TWO GATES TO LAUNCH',
        spotlightStat: '2 Gates',
        spotlightBefore: 'Commercial entry in Brazil requires ',
        spotlightGold: 'regulatory approval + patent/exclusivity resolution',
        spotlightAfter: '—separate country-specific workstreams.',
        proofBullets: [
          { lead: 'Regulatory prep:', text: 'Parties collaborate on regional submissions per local requirements; lead roles & costs undisclosed.' },
          { lead: 'Open operating terms:', text: 'MA ownership, IP strategy/costs, supply, launch duties and reversion are not disclosed.' }
        ],
        closingDark: 'Territorial rights secure the partner.',
        closingAccent: 'Approval and IP clearance decide launch.',
        sourcesNote: 'Source: Formycon press release — Formycon and Cristália partner on FYB206 (30 Nov 2026).'
      },
      slide3: {
        kicker: 'PHARMASIGNAL READ · FORMYCON & CRISTÁLIA',
        headlineDark: 'Rights are not',
        headlineAccent: 'a launch date.',
        valueHeader: 'CONTRACTED TODAY',
        valuePoints: [
          'TERRITORY is contracted across key LatAm markets',
          'Regional submission prep starts before approval',
          'Economics combine upfront, milestones & sales share'
        ],
        riskHeader: 'REMAINS PENDING / UNDISCLOSED',
        riskPoints: [
          'APPROVAL remains pending (FYB206 is investigational)',
          'IP & exclusivity timing is country-specific',
          'Detailed filing, IP-cost, supply & reversion duties'
        ],
        decisionUseCase: 'Test whether milestones, launch commitments and reversion align when approval or IP timelines diverge.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'Territorial rights create opportunity. Approval and IP clearance make it executable.',
        checklistHeader: 'WHAT BD LEADERS MUST ASK',
        checkpoints: [
          'What is the country-specific filing, approval and patent or exclusivity timeline?',
          'Who leads and funds local regulatory work, IP strategy and dossier maintenance?',
          'How do milestones, launch commitments and reversion change if either gate slips?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/formycon-cristalia-fyb206-latin-america-launch-window`,
        cadenceLine: 'Subscribe for weekly BD decision intelligence.'
      }
    }
  },
  'remegen-vor-bio-rc298-portfolio-amendment': {
    slide1: {
      counterparties: {
        originator: 'REMEGEN CO., LTD.',
        partner: 'VOR BIO',
        relationshipLabel: 'AMENDED & RESTATED LICENCE',
        accessLabel: 'EX-GREATER CHINA',
        tag: 'DUAL BAFF/APRIL INHIBITOR (RC298)'
      },
      headline: 'RemeGen & Vor Bio add RC298 without rebuilding the partnership.',
      metrics: [
        { label: 'UPFRONT PACKAGE', val: '~$56M ($10M Cash)' },
        { label: 'RC298 MILESTONES', val: 'Up to $300M' },
        { label: 'SALES ROYALTIES', val: 'Portfolio-Wide' }
      ],
      summary: 'RC298 enters the ex-Greater China telitacicept alliance with a Phase 1 handoff while extending portfolio economics.'
    },
    slide2: {
      title: 'REMEGEN → PHASE 1 → VOR BIO',
      subtitle: 'Greater China vs. Ex-Greater China Perimeter',
      takeaways: [
        'EX-GREATER CHINA (VOR BIO)',
        'RemeGen leads preclinical & Phase 1 in China',
        'Vor Bio assumes later dev, reg & commercial post-Phase 1',
        'RemeGen retains Greater China & reciprocal Vor-IP rights'
      ],
      diagramLabel: 'PHASE 1 DEVELOPMENT HANDOFF ARCHITECTURE'
    },
    slide3: {
      mechanismTitle: 'TWO ECONOMIC LAYERS',
      mechanismSummary: 'Adding an IND-enabling asset alters both asset milestones and shared portfolio obligations.',
      valueHeader: 'DISCLOSED ECONOMIC STRUCTURE',
      valuePoints: [
        'ASSET: ~$56M upfront ($10M cash + ~$46M warrants) & up to $300M milestones ($20M initial dev/tech transfer)',
        'PORTFOLIO: Aggregate sales milestones and royalties across all licensed products',
        'SEPARATE CASH VS. WARRANTS: 2.3M pre-funded shares valued at 11 Nov close'
      ],
      frictionHeader: 'UNDISCLOSED / OPEN DILIGENCE GATES',
      frictionPoints: [
        'Objective Phase 1 data, tech-transfer and CMC handoff criteria remain undisclosed.',
        'Shared budgets, decision rights and portfolio-tier calculation mechanics remain open.'
      ],
      decisionContext: 'Evaluate amendments twice: as an asset plan and as a shift to aggregate relationship economics.'
    },
    slide4: {
      quote: 'A portfolio amendment should define the new asset’s handoff while showing which economics remain shared across the wider relationship.',
      checkpoints: [
        'Read the full Deal Signal.',
        'Subscribe for weekly BD decision intelligence.',
        'Amendment signed 11 Nov; announced 12 Nov 2026.'
      ],
      ctaText: 'Subscribe to PharmaSignal for weekly pharma BD decision intelligence.',
      canonicalUrl: 'https://pharmasignal.com/deal-signals/remegen-vor-bio-rc298-portfolio-amendment'
    },
    linkedInPost: `Adding an asset to an existing licence is not a small administrative change.

RemeGen and Vor Bio have added RC298, a next-generation dual BAFF/APRIL inhibitor, to their existing autoimmune partnership. The Greater-China/ex-Greater-China territorial split remains in place, while development responsibility changes after Phase 1.

The economics operate at two levels. RC298 has up to $300 million in potential development and commercial milestones. Existing sales milestones and royalties continue across aggregate sales of all licensed products.

The approximately $56 million upfront also needs separation: $10 million cash plus pre-funded warrants valued at approximately $46 million using Vor Bio’s 11 November closing share price.

PharmaSignal’s read: portfolio amendments should be evaluated as both an asset plan and a relationship change. The key questions are the handoff test, shared-development accountability and how aggregate economics work when products progress differently.

Read the full Deal Signal and subscribe for pharma BD decision intelligence: https://pharmasignal.com/deal-signals/remegen-vor-bio-rc298-portfolio-amendment

#PharmaBD #Licensing #PharmaSignal`,
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 12 NOV 2026',
        headline: 'Adding an asset to an existing licence rewires the whole deal',
        contextLine: 'RemeGen & Vor Bio — RC298 Amended & Restated Licence (Vor Bio Form 8-K)',
        points: [
          {
            lead: 'Pipeline entry inside an existing frame:',
            text: 'IND-enabling dual BAFF/APRIL inhibitor RC298 joins the 2025 telitacicept ex-Greater China alliance.'
          },
          {
            lead: 'Handoff moves; territory stays fixed:',
            text: 'RemeGen leads preclinical and China Phase 1 before Vor Bio assumes ex-China development and commercialization.'
          },
          {
            lead: 'Two economic layers operate at once:',
            text: 'RC298 carries up to $300M in own milestones while sales tiers span aggregate portfolio net sales.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal anatomy →'
      },
      slide2: {
        kicker: 'REMEGEN & VOR BIO · PORTFOLIO AMENDMENT',
        headlineDark: 'New asset, same map.',
        headlineAccent: 'Two economic layers.',
        subhead: 'Why adding IND-enabling RC298 changes both asset milestones and aggregate portfolio obligations.',
        section1Tag: 'ECONOMICS',
        section1Title: 'ASSET CONSIDERATION VS. PORTFOLIO EXPOSURE',
        metrics: [
          { stat: '$10M', lead: 'Cash upfront', detail: 'Hard cash within ~$56M headline consideration' },
          { stat: '~$46M', lead: 'Pre-funded warrants', detail: '2.3M shares priced at 11 Nov close—not fixed cash' },
          { stat: '$300M', lead: 'RC298 milestones', detail: 'Includes $20M initial dev & tech-transfer tranche' }
        ],
        section2Label: 'STAGE HANDOFF & PORTFOLIO PERIMETER',
        spotlightStat: 'Phase 1',
        spotlightBefore: 'RemeGen runs China preclinical & Phase 1; Vor Bio takes ex-China control ',
        spotlightGold: 'after Phase 1 handoff',
        spotlightAfter: ' while sales royalties remain portfolio-wide.',
        proofBullets: [
          { lead: 'Territory unchanged:', text: 'Vor Bio holds ex-Greater China; RemeGen keeps reciprocal Greater China rights.' },
          { lead: 'Aggregate royalty base:', text: 'Existing sales milestones and royalties aggregate across all licensed products.' }
        ],
        closingDark: 'Portfolio amendments need two tests:',
        closingAccent: 'the asset handoff and the aggregate economics.',
        sourcesNote: 'Sources: Vor Bio SEC Form 8-K & release (12 Nov 2026); RemeGen filing (13 Nov 2026).'
      },
      slide3: {
        kicker: 'ARCHITECTURE · REMEGEN & VOR BIO',
        headlineDark: 'Stable geography.',
        headlineAccent: 'Open handoff & tier mechanics.',
        valueHeader: 'VALUE DRIVERS',
        valuePoints: [
          'Avoids renegotiating Greater China vs. ex-China boundaries',
          'Separates $10M cash from ~$46M equity-linked warrant value',
          'Captures follow-on BAFF/APRIL asset with $20M early transfer tranche'
        ],
        riskHeader: 'OPEN DILIGENCE GATES',
        riskPoints: [
          'Objective Phase 1 data, CMC & tech-transfer exit criteria undisclosed',
          'Shared early-stage budgets and JDC voting mechanics remain open',
          'Cross-product royalty stacking and staggered-launch tier rules'
        ],
        decisionUseCase: 'Evaluate amendments twice: as a standalone asset plan and as a shift to aggregate relationship economics.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'A portfolio amendment should define the new asset’s handoff while showing which economics remain shared across the wider relationship.',
        checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
        checkpoints: [
          'Which objective data, CMC and regulatory gates trigger the post-Phase 1 handoff?',
          'How are shared budgets and decision rights governed while both teams contribute early?',
          'How do aggregate sales tiers behave if one product stalls or is sublicensed?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL ANALYSIS',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/remegen-vor-bio-rc298-portfolio-amendment`,
        cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
      }
    }
  },
  'synact-hipolabor-brazil-dengue-shared-economics': {
    slide1: {
      counterparties: {
        originator: 'SYNACT PHARMA',
        partner: 'HIPOLABOR',
        relationshipLabel: 'CO-DEVELOPMENT & COMMERCIALIZATION',
        accessLabel: 'BRAZIL (DENGUE)',
        tag: 'SELECTIVE MELANOCORTIN AGONIST'
      },
      headline: '50/50 does not mean the whole asset is shared.',
      metrics: [
        { label: 'DEV COSTS', val: '50/50 Shared' },
        { label: 'COMMERCIAL PROFIT', val: '50/50 Shared' },
        { label: 'SALES TRIGGER', val: 'US$200M' }
      ],
      summary: 'SynAct and Hipolabor split Brazil dengue development cost and potential profit. Other resomelagon rights stay with SynAct.'
    },
    slide2: {
      title: 'SYNACT PHARMA ↔ HIPOLABOR',
      subtitle: 'Brazil · Dengue Perimeter',
      takeaways: [
        'BRAZIL · DENGUE',
        '50/50 development cost',
        '50/50 potential profit',
        'Other indications and territories remain fully retained by SynAct.'
      ],
      diagramLabel: 'BOUNDED 50/50 CO-DEVELOPMENT PERIMETER'
    },
    slide3: {
      mechanismTitle: 'ONE BOUNDARY. THREE QUESTIONS.',
      mechanismSummary: 'Shared economics are only as clear as the perimeter and operating definitions around them.',
      valueHeader: 'PHARMASIGNAL DILIGENCE QUESTIONS',
      valuePoints: [
        'What defines profit? Which costs sit above or below the 50/50 calculation?',
        'Who owns regulatory accountability and Brazilian authority filings?',
        'How will a future supply agreement affect the shared economics?'
      ],
      frictionHeader: 'UNDISCLOSED / OPEN EVALUATION GATES',
      frictionPoints: [
        'Governance, decision rights and budget approval mechanisms remain undisclosed.',
        'Manufacturing and packaging still require negotiation of a separate supply agreement.'
      ],
      decisionContext: 'Shared economics work best when the same scope governs costs, profits, rights and operating accountability.'
    },
    slide4: {
      quote: 'Shared economics are credible only when their scope, cost base and delivery accountability are defined together.',
      checkpoints: [
        'Read the full Deal Signal.',
        'Subscribe for weekly BD decision intelligence.',
        'Agreement announced 27 Oct 2026.'
      ],
      ctaText: 'Subscribe to PharmaSignal for weekly pharma BD decision intelligence.',
      canonicalUrl: 'https://pharmasignal.com/deal-signals/synact-hipolabor-brazil-dengue-shared-economics'
    },
    linkedInPost: `A 50/50 deal can sound broader than it is.

SynAct Pharma and Hipolabor will share development costs equally for resomelagon in dengue in Brazil. Their commercial licence also provides for equal profit sharing, with additional sales milestones linked to cumulative net sales of US$200 million.

But the boundary matters. SynAct retains control of resomelagon outside this indication-and-territory scope. Manufacturing and packaging are not yet allocated: Hipolabor may provide them only under a separate supply agreement.

PharmaSignal’s read is that the economics are aligned at headline level—shared development exposure and shared potential reward inside Brazil dengue. The execution test is whether profit definition, budget control, regulatory accountability and the future supply terms use that same boundary.

For BD teams, “50/50” is the start of diligence, not the end. What exactly is shared, which costs enter the calculation, and who owns each delivery decision?

Read the full Deal Signal and subscribe for pharma BD decision intelligence: https://pharmasignal.com/deal-signals/synact-hipolabor-brazil-dengue-shared-economics

#PharmaBD #Licensing #PharmaSignal`,
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 27 OCT 2026',
        headline: '50/50 does not mean the whole asset is shared',
        contextLine: 'SynAct Pharma & Hipolabor — Resomelagon Brazil Dengue Co-Dev Agreement',
        points: [
          {
            lead: 'Tight indication-territory box:',
            text: 'Equal cost and profit sharing applies strictly to resomelagon for dengue in Brazil.'
          },
          {
            lead: 'Global optionality preserved:',
            text: 'SynAct retains full control across all other indications and international territories.'
          },
          {
            lead: 'Next contract still pending:',
            text: 'Manufacturing and packaging remain subject to negotiating a separate supply agreement.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal anatomy →'
      },
      slide2: {
        kicker: 'SYNACT PHARMA & HIPOLABOR · SHARED ECONOMICS',
        headlineDark: 'One defined boundary.',
        headlineAccent: 'Not a blanket split.',
        subhead: 'Equal development exposure and commercial profit share sit strictly inside Brazil dengue.',
        section1Tag: 'SPLIT',
        section1Title: 'BOUNDED BRAZIL DENGUE ECONOMICS',
        metrics: [
          { stat: '50 / 50', lead: 'Development costs', detail: 'Shared equally for Brazil regulatory approval' },
          { stat: '50 / 50', lead: 'Commercial profit', detail: 'Equal profit split inside Brazil dengue licence' },
          { stat: '$200M', lead: 'Net sales trigger', detail: 'Cumulative net sales threshold for added milestones' }
        ],
        section2Label: 'RETAINED CONTROL & SUPPLY CARVE-OUT',
        spotlightStat: '1 Scope',
        spotlightBefore: 'Broader resomelagon rights stay with SynAct, while ',
        spotlightGold: 'manufacturing & packaging',
        spotlightAfter: ' require a separate supply contract.',
        proofBullets: [
          { lead: 'Aligned incentives:', text: 'Both partners share approval investment and commercial outcome.' },
          { lead: 'No asset giveaway:', text: 'SynAct keeps unencumbered global partnering optionality.' }
        ],
        closingDark: '50/50 is the start of diligence:',
        closingAccent: 'profit scope and supply terms decide who keeps value.',
        sourcesNote: 'Sources: SynAct Pharma announcement (27 Oct 2026); term sheet disclosure (19 Aug 2026).'
      },
      slide3: {
        kicker: 'ARCHITECTURE · SYNACT & HIPOLABOR',
        headlineDark: 'Clear perimeter.',
        headlineAccent: 'Three open operating definitions.',
        valueHeader: 'VALUE DRIVERS',
        valuePoints: [
          'Pairs local Brazilian regulatory & distribution reach with originator IP',
          'Shares clinical outlay equally while exploring non-dilutive funding',
          'Protects ex-Brazil & non-dengue asset value for global partnering'
        ],
        riskHeader: 'OPEN DILIGENCE GATES',
        riskPoints: [
          'Net-profit definition and budget-approval governance undisclosed',
          'Brazilian registration & filing ownership not publicly allocated',
          'Future supply transfer price could reshape the shared profit pool'
        ],
        decisionUseCase: 'Shared economics work best when the same scope governs costs, profits, regulatory ownership and supply terms.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'Shared economics are credible only when their scope, cost base and delivery accountability are defined together.',
        checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
        checkpoints: [
          'Which R&D, launch and overhead costs sit above or below the 50/50 profit line?',
          'Who holds the Brazilian registration and final regulatory filing accountability?',
          'How will transfer pricing in the future supply agreement affect the profit pool?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL ANALYSIS',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/synact-hipolabor-brazil-dengue-shared-economics`,
        cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
      }
    }
  },
  'ocugen-roots-ocu400-mena-execution': {
    slide1: {
      counterparties: {
        originator: 'OCUGEN',
        partner: 'ROOTS PHARMACEUTICAL',
        relationshipLabel: 'EXCLUSIVE MENA LICENCE',
        accessLabel: 'CERTAIN MENA COUNTRIES',
        tag: 'MODIFIER GENE THERAPY'
      },
      headline: 'Regional licences need operating boundaries, not only territory.',
      metrics: [
        { label: 'ROYALTY RATE', val: '22% Net Sales' },
        { label: 'DEV/REG MILESTONES', val: 'Up to USD 4M' },
        { label: 'SALES MILESTONES', val: 'Up to USD 255M' }
      ],
      summary: 'For OCU400, Roots controls MENA regulatory and commercial execution. Ocugen keeps product supply and the global safety database.'
    },
    slide2: {
      title: 'Ocugen · OCU400 + SUPPLY → EXCLUSIVE MENA LICENCE → Roots Pharmaceutical',
      subtitle: 'Roots: regulatory submissions and commercialization. Ocugen: manufacture and supply.',
      takeaways: [
        'Roots: regulatory submissions and commercialization.',
        'Ocugen: manufacture and supply.',
        '22% royalty on Roots’ territorial net sales.'
      ],
      diagramLabel: 'OPERATING BOUNDARIES & GLOBAL PRODUCT CONTROLS'
    },
    slide3: {
      mechanismTitle: 'Why the structure matters',
      mechanismSummary: 'Local accountability: Roots manages regulators. Global control: Ocugen retains safety data and supply.',
      valueHeader: 'STRUCTURAL RESPONSIBILITY DIVISION',
      valuePoints: [
        'LOCAL ACCOUNTABILITY — Roots manages regulators and commercialization.',
        'GLOBAL CONTROL — Ocugen retains safety data and supply.',
        'ECONOMICS — Sales milestones and royalties follow regional performance.'
      ],
      frictionHeader: 'UNDISCLOSED / OPEN EVALUATION GATES',
      frictionPoints: [
        'Exact country list across MENA remains undisclosed.',
        'Supply pricing, capacity commitments and service levels are not public.'
      ],
      decisionContext: 'Good regional licences separate local execution from global product control—and make the handoffs between them workable.'
    },
    slide4: {
      quote: 'Good regional licences separate local execution from global product control—and make the handoffs between them workable.',
      checkpoints: [
        'Read the full Deal Signal.',
        'Subscribe for weekly BD decision intelligence.',
        'Agreement entered into 13 Oct 2026; announced 14 Oct 2026.'
      ],
      ctaText: 'Subscribe to PharmaSignal for weekly pharma BD decision intelligence.',
      canonicalUrl: 'https://pharmasignal.com/deal-signals/ocugen-roots-ocu400-mena-execution'
    },
    linkedInPost: `A regional licence is not only a map of who owns which countries.

Ocugen’s OCU400 agreement with Roots Pharmaceutical shows why operating boundaries matter just as much.

Roots receives exclusive rights in certain MENA countries and sole control over territorial regulatory submissions and authority communications. It must use commercially reasonable efforts to develop, register, obtain approval for and commercialize OCU400 there.

Ocugen keeps the global safety database and will manufacture commercial supply.

The economics reinforce the split: an upfront fee plus potential regulatory and development milestones of up to USD 4 million in aggregate, up to USD 255 million in sales milestones, and a 22% royalty on Roots’ territorial net sales.

PharmaSignal’s read: the deal gives each partner an area of accountability. The next value test is the interface—forecasting, safety exchange, regulatory changes, quality release and what happens when a country plan slips.

For BD leaders, the question is not only whether duties are allocated. Are the handoffs workable?

Read the full Deal Signal and subscribe for pharma BD decision intelligence: https://pharmasignal.com/deal-signals/ocugen-roots-ocu400-mena-execution

#PharmaBD #Licensing #PharmaSignal`,
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 14 OCT 2026',
        headline: 'Regional licences need operating boundaries, not only country maps',
        contextLine: 'Ocugen & Roots Pharmaceutical — OCU400 Exclusive MENA Licence (Form 8-K)',
        points: [
          {
            lead: 'Local execution stays in-region:',
            text: 'Roots holds sole control over MENA regulatory submissions, authority talks and commercialization.'
          },
          {
            lead: 'Global controls stay centralized:',
            text: 'Ocugen retains the global safety database and manufactures commercial gene-therapy supply.'
          },
          {
            lead: 'Participation tracks commercial volume:',
            text: 'Modest near-term fees pair with up to $255M in sales milestones and a 22% net sales royalty.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal anatomy →'
      },
      slide2: {
        kicker: 'OCUGEN & ROOTS · REGIONAL OPERATING SPLIT',
        headlineDark: 'Local regulatory control.',
        headlineAccent: 'Global product custody.',
        subhead: 'Separating regional commercialization from centralized safety governance and gene-therapy supply.',
        section1Tag: 'ECONOMICS',
        section1Title: 'BACKLOADED TO TERRITORIAL NET SALES',
        metrics: [
          { stat: '22%', lead: 'Net sales royalty', detail: 'Continuing share on Roots’ territorial revenues' },
          { stat: '$4M', lead: 'Upfront + reg cap', detail: 'Combined cap for upfront & early reg milestones' },
          { stat: '$255M', lead: 'Sales milestones', detail: 'Contingent on MENA commercial scale-up' }
        ],
        section2Label: 'CONTROL ARCHITECTURE',
        spotlightStat: 'Global / Local',
        spotlightBefore: 'Roots leads regional filings and launch, while Ocugen owns the ',
        spotlightGold: 'safety database & supply',
        spotlightAfter: ' across the licensed MENA footprint.',
        proofBullets: [
          { lead: 'Explicit diligence covenant:', text: 'Roots accepts commercially reasonable efforts across dev & approval.' },
          { lead: 'Two-stream participation:', text: '22% royalty plus separate commercial supply revenue.' }
        ],
        closingDark: 'Clear role allocation is step one;',
        closingAccent: 'workable safety and supply handoffs decide execution.',
        sourcesNote: 'Sources: Ocugen SEC Form 8-K (15 Oct 2026); joint licence release (14 Oct 2026).'
      },
      slide3: {
        kicker: 'ARCHITECTURE · OCUGEN & ROOTS',
        headlineDark: 'Clean split of duties.',
        headlineAccent: 'Supply & country scope untested.',
        valueHeader: 'VALUE DRIVERS',
        valuePoints: [
          'Assigns sole local authority accountability to a regional partner',
          'Protects global safety & vector CMC integrity with originator',
          'Aligns upside via 22% net sales royalty and $255M sales triggers'
        ],
        riskHeader: 'OPEN DILIGENCE GATES',
        riskPoints: [
          'Exact list of covered MENA countries remains undisclosed in 8-K',
          'Commercial supply pricing, batch capacity & SLAs not public',
          'Remedies for missed country launch timelines require contract checks'
        ],
        decisionUseCase: 'Separate local regulatory execution from global safety & supply custody—then lock down SLA and quality handoffs.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'Good regional licences separate local execution from global product control—and make the handoffs between them workable.',
        checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
        checkpoints: [
          'Which safety and label changes require originator consent across borders?',
          'Do supply SLAs lock in forecasting, batch release and disruption remedies?',
          'Which named countries carry binding launch clocks and step-in rights?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL ANALYSIS',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/ocugen-roots-ocu400-mena-execution`,
        cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
      }
    }
  },
  'hengrui-novo-hrs1596-territorial-boundary': {
    slide1: {
      counterparties: {
        originator: 'HENGRUI PHARMA',
        partner: 'NOVO',
        relationshipLabel: 'EXCLUSIVE EX-GREATER-CHINA LICENCE',
        accessLabel: 'GLOBAL (EX-GREATER-CHINA & TAIWAN)',
        tag: 'PHASE I-READY ASSET'
      },
      headline: 'THE TERRITORY SPLIT HAPPENS BEFORE PHASE I.',
      metrics: [
        { label: 'UPFRONT CAPITAL', val: 'USD 300M' },
        { label: 'POTENTIAL CEILING', val: 'Up to USD 2.6B' },
        { label: 'TERRITORY SCOPE', val: 'Global ex-Greater-China' }
      ],
      summary: 'Hengrui and Novo divided control while HRS-1596’s clinical evidence and product choices are still being formed.'
    },
    slide2: {
      title: 'HENGRUI PHARMA → EX-GREATER-CHINA RIGHTS → NOVO',
      subtitle: 'One Asset · Two Territory Paths',
      takeaways: [
        'HRS-1596 · Phase I-ready with potential for once-weekly oral dosing',
        'NOVO → Exclusive rights to develop, manufacture and commercialise globally',
        'TERRITORY → Excludes Chinese mainland, Hong Kong, Macao and Taiwan',
        'ECONOMICS → USD 300M upfront; up to USD 2.6B potential milestones + royalties'
      ],
      diagramLabel: 'TERRITORIAL BOUNDARY ARCHITECTURE'
    },
    slide3: {
      mechanismTitle: 'A TERRITORY SCHEDULE IS NOT AN OPERATING PLAN',
      mechanismSummary: 'Dividing rights clearly while leaving the cross-border evidence and CMC interface undisclosed.',
      valueHeader: 'STRUCTURAL EXECUTION INTERFACE',
      valuePoints: [
        'RIGHTS CLEARLY DIVIDED — Clear territorial boundary defined at signing.',
        'CONTROL BUNDLED WITH NOVO — Development, manufacturing and commercialisation sit under one partner.',
        'INTERFACE NOT DISCLOSED — Cross-territory data sharing and global CMC change rules remain undisclosed.'
      ],
      frictionHeader: 'OPEN DILIGENCE QUESTION FOR BD TEAMS',
      frictionPoints: [
        'What access does each party receive to clinical, safety and regulatory data generated by the other?',
        'Who controls global CMC strategy, comparability and manufacturing changes across both programmes?',
        'Which events trigger contingent payments, and what happens if either programme is delayed?'
      ],
      decisionContext: 'Dose selection, safety reporting, formulation comparability and manufacturing changes will shape the same asset across both programmes long before launch.'
    },
    slide4: {
      quote: 'A territorial carve-out works only when the rights boundary is matched by clear rules for the evidence and product decisions that cross it.',
      checkpoints: [
        'Read the full Deal Signal.',
        'Subscribe for weekly BD decision intelligence.',
        'Agreement entered into 29 Sep 2026; subject to closing.'
      ],
      ctaText: 'Subscribe to PharmaSignal for weekly pharma BD decision intelligence.',
      canonicalUrl: 'https://pharmasignal.com/deal-signals/hengrui-novo-hrs1596-territorial-boundary'
    },
    linkedInPost: `The territory schedule in a licensing deal can look cleaner than the execution it creates.

Hengrui Pharma has agreed to license HRS-1596 to Novo outside Chinese mainland, Hong Kong, Macao and Taiwan. Novo receives exclusive development, manufacturing and commercialisation rights. HRS-1596 is phase I-ready, and Hengrui has China approval to initiate phase I trials.

Novo will pay USD 300 million upfront. The total potential value is up to USD 2.6 billion, contingent on development, regulatory and commercial milestones, plus potential royalties.

The overlooked issue is timing. The territory boundary is fixed before clinical evidence, formulation, specifications and manufacturing processes are mature.

PharmaSignal’s read: the licence clearly allocates ex-China control, but the public announcement does not explain how data, safety information or CMC changes will move between territorial programmes.

For BD teams, the question is not only where rights stop. It is which product decisions must still cross the boundary—and under whose rules.

Read the full Deal Signal and subscribe for pharma BD decision intelligence: https://pharmasignal.com/deal-signals/hengrui-novo-hrs1596-territorial-boundary

#PharmaBD #Licensing #PharmaSignal`,
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 02 OCT 2026',
        headline: 'The territory split locks in before Phase I even starts',
        contextLine: 'Hengrui Pharma & Novo Nordisk — Oral GLP-1/GIP HRS-1596 Ex-China Licence',
        points: [
          {
            lead: 'Full operating bundle to Novo:',
            text: 'Exclusive global ex-Greater China development, manufacturing and commercialization rights.'
          },
          {
            lead: 'Early clinical timing:',
            text: 'Boundary is drawn at Phase I readiness, before formulation, dosing and CMC specifications mature.'
          },
          {
            lead: 'High-conviction upfront capital:',
            text: 'USD 300M cash upfront against up to USD 2.6B total potential value plus tiered royalties.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal anatomy →'
      },
      slide2: {
        kicker: 'HENGRUI & NOVO · EARLY TERRITORIAL BOUNDARY',
        headlineDark: 'Clean map at signing.',
        headlineAccent: 'Shared evidence challenge ahead.',
        subhead: 'When ex-China rights transfer before Phase I, data and CMC choices still cross the border.',
        section1Tag: 'ECONOMICS',
        section1Title: 'PHASE I-READY ORAL INCRETIN TERMS',
        metrics: [
          { stat: '$300M', lead: 'Upfront payment', detail: 'Immediate committed cash for Phase I-ready asset' },
          { stat: '$2.6B', lead: 'Milestone ceiling', detail: 'Aggregate dev, regulatory & sales potential' },
          { stat: '1x / wk', lead: 'Oral GLP-1/GIP', detail: 'Hengrui cleared to start Phase I in China' }
        ],
        section2Label: 'PRE-MATURITY SPLIT ARCHITECTURE',
        spotlightStat: 'Pre-Ph 1',
        spotlightBefore: 'Novo takes full ex-China dev, CMC & launch control ',
        spotlightGold: 'before clinical proof',
        spotlightAfter: ', while Hengrui runs parallel China Phase I development.',
        proofBullets: [
          { lead: 'Bundled ex-China rights:', text: 'Dev, supply and commercial duties sit under one operator.' },
          { lead: 'Strategic modality fit:', text: 'Aligns directly with Novo’s oral peptide cardiometabolic engine.' }
        ],
        closingDark: 'A territory map divides rights;',
        closingAccent: 'data exchange and CMC rules protect asset value.',
        sourcesNote: 'Sources: Hengrui Pharma release (29 Sep 2026); Novo Nordisk via GlobeNewswire.'
      },
      slide3: {
        kicker: 'ARCHITECTURE · HENGRUI & NOVO',
        headlineDark: 'Strong partner fit.',
        headlineAccent: 'Cross-border CMC & data gates open.',
        valueHeader: 'VALUE DRIVERS',
        valuePoints: [
          'Avoids split dev/supply duties by bundling all 3 functions with Novo',
          'Secures $300M upfront validation at Phase I readiness',
          'Retains Greater China commercial upside for Hengrui'
        ],
        riskHeader: 'OPEN DILIGENCE GATES',
        riskPoints: [
          'Cross-territory clinical, safety & regulatory data sharing undisclosed',
          'Global CMC comparability & formulation change authority undefined publicly',
          'Milestone triggers and royalty rate tiers remain confidential'
        ],
        decisionUseCase: 'When carving out early-stage assets, codify data rights and CMC comparability rules alongside geographic maps.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'A territorial carve-out works only when the rights boundary is matched by clear rules for the evidence and product decisions that cross it.',
        checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
        checkpoints: [
          'Does each party receive automatic regulatory access to the other’s Phase I data?',
          'Who holds veto authority over global CMC specifications and formulation changes?',
          'How are milestone clocks adjusted if one regional trial diverges or stalls?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL ANALYSIS',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/hengrui-novo-hrs1596-territorial-boundary`,
        cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
      }
    }
  },
  'shilpa-spimaco-mena-local-manufacturing': {
    slide1: {
      counterparties: {
        originator: 'SHILPA BIOLOGICALS',
        partner: 'SPIMACO BIO',
        relationshipLabel: 'EXCLUSIVE MENA LICENSING',
        accessLabel: 'SAUDI ARABIA & MENA ACCESS',
        tag: 'PHASED TECHNOLOGY TRANSFER'
      },
      headline: 'MARKET ENTRY NOW. LOCAL MANUFACTURING IN PHASES.',
      metrics: [
        { label: 'DEAL SIGNAL', val: '16 September 2026' },
        { label: 'ASSET CLASS', val: 'PD-1 Biosimilars' },
        { label: 'GEOGRAPHY', val: 'MENA & Saudi Arabia' }
      ],
      summary: 'Shilpa and SPIMACO divide immediate MENA market-entry roles from phased Saudi manufacturing localization.'
    },
    slide2: {
      title: 'IMMEDIATE COMMERCIALIZATION → PHASED SAUDI LOCALIZATION',
      subtitle: 'Operating Division & Capability Handover',
      takeaways: [
        'SHILPA → Retains IP, Clinical Development & Exclusive Product Supply',
        'SPIMACO BIO → Leads MENA Regulatory, Access & Commercial Execution',
        'SAUDI LOCAL MANUFACTURING → Phased technology transfer once validation gates are satisfied.'
      ],
      diagramLabel: 'OPERATING DIVISION & PHASED LOCALIZATION GATES'
    },
    slide3: {
      mechanismTitle: 'WHY THE STRUCTURE MATTERS',
      mechanismSummary: 'Separating immediate market-entry responsibilities from long-term capability transfer.',
      valueHeader: 'CORE VALUE ARCHITECTURE',
      valuePoints: [
        'DEVELOPMENT & SUPPLY — Shilpa maintains asset control and manufacturing during initial launch.',
        'ACCESS & CHANNELS — SPIMACO Bio provides regional regulatory navigation and hospital distribution.',
        'TRANSITION ARCHITECTURE — Technology transfer is planned in accountable phases rather than on day one.'
      ],
      frictionHeader: 'DILIGENCE CONSIDERATION / OPEN GATES',
      frictionPoints: [
        'Objective triggers for Saudi facility transfer remain undisclosed.',
        'Batch release and marketing authorization ownership during imported vs. local phase.',
        'Economic transition from product supply margins to transfer royalties.'
      ],
      decisionContext: 'Structure localization agreements so today’s commercial launch and tomorrow’s capability transfer operate as separate, accountable stages.'
    },
    slide4: {
      quote: 'Good localization deals define today’s operating roles and tomorrow’s capability transfer as separate, accountable stages.',
      checkpoints: [
        'What objective milestones trigger the start of technology transfer to local manufacturing?',
        'Who holds marketing authorizations and batch-release authority in each regional market?',
        'What dual-sourcing or safety-stock mechanisms protect supply if localization extends?',
        'How do supply margins convert to transfer royalties once local production is validated?'
      ],
      ctaText: 'Read the full Deal Signal. Subscribe for weekly BD decision intelligence:',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/shilpa-spimaco-mena-local-manufacturing`
    },
    linkedInPost: `Regional licensing and manufacturing localization are often discussed as if they begin at the same time.

Shilpa Biologicals and SPIMACO Bio’s new MENA partnership shows a clearer division:
- Immediate model: Shilpa keeps IP, development and exclusive manufacturing; SPIMACO leads regulatory execution, market access and commercialization across MENA.
- Future model: Phased technology transfer to establish local manufacturing in Saudi Arabia.

That distinction matters because the responsibilities that support initial launch are not the same responsibilities that govern local manufacturing.

The BD question: Have you defined today's operating roles and tomorrow's capability transfer as separate, accountable stages?

Read the full Deal Signal on PharmaSignal: ${CANONICAL_ORIGIN}/deal-signals/shilpa-spimaco-mena-local-manufacturing

#PharmaBD #Biosimilars #Localization #PharmaSignal`
  },
  'biocon-brazil-pertuzumab-market-access': {
    slide1: {
      counterparties: {
        originator: 'BIOCON',
        partner: 'BAHIAFARMA & BIONOVIS',
        relationshipLabel: '10-YEAR PERTUZUMAB PDP',
        accessLabel: 'BRAZIL PUBLIC HEALTHCARE ACCESS',
        tag: 'PHASED LOCALIZATION'
      },
      headline: 'A PRODUCT IS NOT A ROUTE TO MARKET',
      metrics: [
        { label: 'DEAL SIGNAL', val: '8 September 2026' },
        { label: 'ALLOCATION', val: '100% of Pertuzumab PDP' },
        { label: 'PUBLIC DEMAND', val: '~70% of National Demand' }
      ],
      summary: 'Biocon’s Brazil partnership connects pertuzumab supply with public-market access and phased localization.'
    },
    slide2: {
      title: 'PRODUCT + LOCAL PARTNERS → MARKET ACCESS',
      subtitle: 'Rights Partition & Commercial Pathway',
      takeaways: [
        'BIOCON → 10-YEAR PERTUZUMAB PDP ← BAHIAFARMA + BIONOVIS',
        'BRAZIL PUBLIC HEALTHCARE ACCESS with phased localization over a 10-year horizon.'
      ],
      diagramLabel: 'PRODUCT + LOCAL PARTNERS → MARKET ACCESS (100% of PDP Allocation)'
    },
    slide3: {
      mechanismTitle: 'WHY THE STRUCTURE MATTERS',
      mechanismSummary: 'Connecting product capability and local partners directly to Brazil’s public healthcare route.',
      valueHeader: 'CORE VALUE ARCHITECTURE',
      valuePoints: [
        'PRODUCT — Biocon brings pertuzumab capability.',
        'ACCESS — The PDP provides a public-market route.',
        'EXECUTION — The 10-year structure supports phased localization.'
      ],
      frictionHeader: 'DISCLOSED BOUNDARY / LIMITATION',
      frictionPoints: [
        'Detailed operating responsibilities remain undisclosed.',
        '100% allocation applies to the PDP, not Brazil’s total market.',
        'Public channel represents ~70% of national demand, not guaranteed revenue.'
      ],
      decisionContext: 'Evaluate whether partner structures secure the actual procurement and institutional access route rather than only local presence.'
    },
    slide4: {
      quote: 'Good partnerships connect complementary capabilities to the market’s actual access route—and define who must deliver each step.',
      checkpoints: [
        'Does the partner structure secure the actual procurement and institutional-access route—or only local presence?',
        'Are localization stages tied to clear technology-transfer, quality, investment and supply-continuity responsibilities?',
        'Do the economics keep every partner committed when localization costs rise or timelines move?'
      ],
      ctaText: 'Read the full Deal Signal. Subscribe for weekly BD decision intelligence:',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/biocon-brazil-pertuzumab-market-access`
    },
    linkedInPost: `A strong product does not create market access by itself.

Biocon’s 10-year pertuzumab partnership in Brazil is interesting because the access route sits inside the transaction.

Biocon brings the product and biopharmaceutical capability. Bahiafarma and Bionovis bring relevant Brazilian public-sector and biologics capabilities. Together, the consortium received 100% allocation under Brazil’s pertuzumab PDP—an opportunity linked to the public healthcare channel, reported to represent approximately 70% of national demand.

The distinction matters. This is not 100% of Brazil’s total market, and the press announcement does not allocate every operating responsibility.

The structure nevertheless connects three things that emerging-market business cases often separate: product supply, institutional access and phased localization.

The hard work now moves to execution—registration, tenders, supply continuity, technology transfer, quality and accountability during localization.

The BD question is not only, “Do we have the right product?”

It is, “Have we built the partnership required to reach the market and deliver what the market expects?”

Read the full Deal Signal and subscribe for weekly pharma BD decision intelligence: ${CANONICAL_ORIGIN}/deal-signals/biocon-brazil-pertuzumab-market-access

#PharmaBD #Licensing #PharmaSignal`
  },
  'biocon-brazil-pertuzumab-market-access-partnership': {
    slide1: {
      counterparties: {
        originator: 'BIOCON',
        partner: 'BAHIAFARMA & BIONOVIS',
        relationshipLabel: '10-YEAR PERTUZUMAB PDP',
        accessLabel: 'BRAZIL PUBLIC HEALTHCARE ACCESS',
        tag: 'PHASED LOCALIZATION'
      },
      headline: 'A PRODUCT IS NOT A ROUTE TO MARKET',
      metrics: [
        { label: 'DEAL SIGNAL', val: '8 September 2026' },
        { label: 'ALLOCATION', val: '100% of Pertuzumab PDP' },
        { label: 'PUBLIC DEMAND', val: '~70% of National Demand' }
      ],
      summary: 'Biocon’s Brazil partnership connects pertuzumab supply with public-market access and phased localization.'
    },
    slide2: {
      title: 'PRODUCT + LOCAL PARTNERS → MARKET ACCESS',
      subtitle: 'Rights Partition & Commercial Pathway',
      takeaways: [
        'BIOCON → 10-YEAR PERTUZUMAB PDP ← BAHIAFARMA + BIONOVIS',
        'BRAZIL PUBLIC HEALTHCARE ACCESS with phased localization over a 10-year horizon.'
      ],
      diagramLabel: 'PRODUCT + LOCAL PARTNERS → MARKET ACCESS (100% of PDP Allocation)'
    },
    slide3: {
      mechanismTitle: 'WHY THE STRUCTURE MATTERS',
      mechanismSummary: 'Connecting product capability and local partners directly to Brazil’s public healthcare route.',
      valueHeader: 'CORE VALUE ARCHITECTURE',
      valuePoints: [
        'PRODUCT — Biocon brings pertuzumab capability.',
        'ACCESS — The PDP provides a public-market route.',
        'EXECUTION — The 10-year structure supports phased localization.'
      ],
      frictionHeader: 'DISCLOSED BOUNDARY / LIMITATION',
      frictionPoints: [
        'Detailed operating responsibilities remain undisclosed.',
        '100% allocation applies to the PDP, not Brazil’s total market.',
        'Public channel represents ~70% of national demand, not guaranteed revenue.'
      ],
      decisionContext: 'Evaluate whether partner structures secure the actual procurement and institutional access route rather than only local presence.'
    },
    slide4: {
      quote: 'Good partnerships connect complementary capabilities to the market’s actual access route—and define who must deliver each step.',
      checkpoints: [
        'Does the partner structure secure the actual procurement and institutional-access route—or only local presence?',
        'Are localization stages tied to clear technology-transfer, quality, investment and supply-continuity responsibilities?',
        'Do the economics keep every partner committed when localization costs rise or timelines move?'
      ],
      ctaText: 'Read the full Deal Signal. Subscribe for weekly BD decision intelligence:',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/biocon-brazil-pertuzumab-market-access`
    },
    linkedInPost: `A strong product does not create market access by itself.

Biocon’s 10-year pertuzumab partnership in Brazil is interesting because the access route sits inside the transaction.

Biocon brings the product and biopharmaceutical capability. Bahiafarma and Bionovis bring relevant Brazilian public-sector and biologics capabilities. Together, the consortium received 100% allocation under Brazil’s pertuzumab PDP—an opportunity linked to the public healthcare channel, reported to represent approximately 70% of national demand.

The distinction matters. This is not 100% of Brazil’s total market, and the press announcement does not allocate every operating responsibility.

The structure nevertheless connects three things that emerging-market business cases often separate: product supply, institutional access and phased localization.

The hard work now moves to execution—registration, tenders, supply continuity, technology transfer, quality and accountability during localization.

The BD question is not only, “Do we have the right product?”

It is, “Have we built the partnership required to reach the market and deliver what the market expects?”

Read the full Deal Signal and subscribe for weekly pharma BD decision intelligence: ${CANONICAL_ORIGIN}/deal-signals/biocon-brazil-pertuzumab-market-access

#PharmaBD #Licensing #PharmaSignal`
  },

  'hutchmed-gsk-deal-structure-hmpl-a830': {
    slide1: {
      counterparties: {
        originator: 'HUTCHMED',
        partner: 'GSK',
        relationshipLabel: 'TERRITORIAL CARVE-OUT + STAGED TRANSFER',
        accessLabel: 'EX-GREATER CHINA GLOBAL RIGHTS',
        tag: 'ASSET-SPECIFIC ROFN'
      },
      headline: 'HUTCHMED & GSK: One Deal, Three Boundaries',
      metrics: [
        { label: 'ASSET CLASS', val: 'KRAS-EGFR ATTC (HMPL-A830)' },
        { label: 'DEAL STRUCTURE', val: 'Carve-Out + Staged Transfer + ROFN' },
        { label: 'GEOGRAPHIC SCOPE', val: 'Greater China Retained / Ex-China to GSK' }
      ],
      summary: 'HUTCHMED retains Greater China while licensing worldwide rights to GSK for $110M upfront and up to $1.185B in milestones, maintaining Phase I control before staged clinical handover.'
    },
    slide2: {
      title: 'TRANSACTION ARCHITECTURE',
      subtitle: 'Rights Partition & Development Handover',
      takeaways: [
        'Territory is carved out, preserving originator domestic sovereignty in Greater China.',
        'Development responsibility transitions after Phase I; future platform access is governed by an asset ROFN rather than automatic licensing.'
      ],
      diagramLabel: 'Three Boundaries: Territory, Handover & Platform Access'
    },
    slide3: {
      mechanismTitle: 'Independent Boundary Architecture',
      mechanismSummary: 'Structuring territory, development responsibility, and future pipeline access as distinct contractual boundaries.',
      valueHeader: 'COMMERCIAL RATIONALE / VALUE DRIVERS',
      valuePoints: [
        'Significant upfront capital ($110M) while preserving full domestic ownership and upside',
        'Global development scale: GSK assumes late-stage development and commercialization ex-China',
        'Platform protection: single-asset ROFN limits partner access without granting broader pipeline rights'
      ],
      frictionHeader: 'OPERATIONAL INTERFACE / EXECUTION RISK',
      frictionPoints: [
        'Objective Phase I data completion criteria required to trigger development handover',
        'Joint development committee alignment on global registration strategy and safety reporting',
        'Allocation of global chemistry, manufacturing, and controls (CMC) validation costs'
      ],
      decisionContext: 'When originators wish to retain home-market sovereignty, run early clinical development, and restrict partner rights to a single asset.'
    },
    slide4: {
      quote: 'Good deal structuring gives each right, responsibility and future option a boundary that matches the partners\' capabilities and ambitions.',
      checkpoints: [
        'Are transition triggers between Phase I and late-stage development objective and data-gated?',
        'Does the contract clearly distinguish asset-specific options from platform-wide access?',
        'How are global regulatory and safety costs allocated between retained and licensed territories?'
      ],
      ctaText: 'Read full Deal Signal analysis & interactive architecture:',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/hutchmed-gsk-deal-structure-hmpl-a830`
    },
    linkedInPost: `HUTCHMED's licensing deal with GSK for HMPL-A830 shows how senior dealmakers establish clear boundaries around geography, development, and future asset access.

THE DEAL SIGNAL
HUTCHMED granted GSK exclusive worldwide rights (excluding Greater China) to its KRAS-EGFR ATTC candidate HMPL-A830. HUTCHMED receives $110M upfront, up to $1.185B in milestones, and tiered royalties. HUTCHMED leads global Phase I before GSK assumes subsequent ex-China development and commercialization. GSK also receives a right of first negotiation (ROFN) on one earlier-stage candidate.

STRATEGIC MECHANISM: THREE INDEPENDENT BOUNDARIES
1. Territorial boundary: Greater China retained; ex-China licensed.
2. Responsibility boundary: Handover occurs after Phase I completion.
3. Pipeline boundary: Access is restricted to a single-asset ROFN rather than an automatic platform license.

CRITICAL EXECUTION QUESTIONS
1. Handover Triggers: Are Phase I data completion standards objectively defined to avoid clinical transition delays?
2. Regulatory Interfaces: How are cross-territorial safety filings and CMC data packages coordinated between partners?
3. Cost Apportionment: How are shared CMC scale-up expenses partitioned across retained and licensed regions?

THE BD PRINCIPLE
Good deal structuring gives each right, responsibility and future option a boundary that matches the partners' capabilities and ambitions.

Read the complete analysis and transaction diagram on PharmaSignal:
${CANONICAL_ORIGIN}/deal-signals/hutchmed-gsk-deal-structure-hmpl-a830

#PharmaBD #BiopharmaLicensing #Oncology #PharmaSignal`,
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 03 SEP 2026',
        headline: 'One licensing agreement. Three independent deal boundaries.',
        contextLine: 'HUTCHMED & GSK — KRAS-EGFR ATTC (HMPL-A830) Ex-China Licence',
        points: [
          {
            lead: 'Boundary 1 — Geography:',
            text: 'HUTCHMED retains Greater China; GSK receives exclusive ex-Greater China rights.'
          },
          {
            lead: 'Boundary 2 — Stage handover:',
            text: 'HUTCHMED leads global Phase I before GSK assumes ex-China late-stage development.'
          },
          {
            lead: 'Boundary 3 — Platform access:',
            text: 'GSK gets a single-asset ROFN rather than blanket access to the ATTC platform.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal anatomy →'
      },
      slide2: {
        kicker: 'HUTCHMED & GSK · BOUNDARY ARCHITECTURE',
        headlineDark: 'Broader rights in one dimension,',
        headlineAccent: 'without giving away the platform.',
        subhead: 'How geography, clinical handover and future pipeline options are priced and fenced separately.',
        section1Tag: 'ECONOMICS',
        section1Title: 'HMPL-A830 EX-GREATER CHINA TERMS',
        metrics: [
          { stat: '$110M', lead: 'Upfront payment', detail: 'Committed cash at signing for ex-China rights' },
          { stat: '$1.185B', lead: 'Milestone ceiling', detail: 'Development, regulatory & commercial tiers + royalties' },
          { stat: '1-Asset', lead: 'ROFN fence', detail: 'Negotiating right on 1 earlier candidate—no platform sweep' }
        ],
        section2Label: 'STAGE-GATED CLINICAL TRANSFER',
        spotlightStat: 'Ph 1 → GSK',
        spotlightBefore: 'HUTCHMED retains domestic sovereignty and runs ',
        spotlightGold: 'global Phase I execution',
        spotlightAfter: ' before handing ex-China late-stage scale to GSK.',
        proofBullets: [
          { lead: 'Platform protected:', text: 'ROFN restricts partner optionality to a single follow-on asset.' },
          { lead: 'Capability match:', text: 'Early translational speed stays with originator; global scale goes to GSK.' }
        ],
        closingDark: 'Good deal structuring fences each right',
        closingAccent: 'to match partner capabilities—not bundle them.',
        sourcesNote: 'Sources: HUTCHMED Press Release (03 Sep 2026).'
      },
      slide3: {
        kicker: 'ARCHITECTURE · HUTCHMED & GSK',
        headlineDark: 'Three clean fences.',
        headlineAccent: 'Governance sits under the surface.',
        valueHeader: 'VALUE DRIVERS',
        valuePoints: [
          '$110M non-dilutive capital while preserving Greater China upside',
          'Deploys GSK global oncology scale after Phase I de-risking',
          'Prevents platform leakage via single-asset ROFN boundary'
        ],
        riskHeader: 'OPEN DILIGENCE GATES',
        riskPoints: [
          'Objective Phase I completion criteria for handover remain private',
          'Cross-border CMC scale-up cost apportionment not disclosed',
          'ROFN timing and deadlock mechanics require careful drafting'
        ],
        decisionUseCase: 'Deploy when originators want home-market sovereignty, Phase I leadership and strict limits on platform follow-on rights.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'Good deal structuring gives each right, responsibility and future option a boundary that matches the partners’ capabilities and ambitions.',
        checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
        checkpoints: [
          'Are Phase I completion and handover criteria objective and data-gated?',
          'Does the ROFN clearly ring-fence one asset without blocking platform partnering?',
          'How are global CMC scale-up and safety filing costs split across territories?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL ANALYSIS',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/hutchmed-gsk-deal-structure-hmpl-a830`,
        cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
      }
    }
  },

  'alvotech-lotus-selective-commercial-ownership': {
    slide1: {
      counterparties: {
        originator: 'ALVOTECH',
        partner: 'LOTUS PHARMACEUTICAL',
        relationshipLabel: 'TIERED COMMERCIAL PARTITION',
        accessLabel: 'U.S. CO-COMMERCIALIZATION & ASIA ACCESS',
        tag: 'MARKET-BY-MARKET RIGHTS'
      },
      headline: 'Alvotech Does Not License Every Market the Same Way',
      metrics: [
        { label: 'ASSET CLASS', val: 'Biosimilar Biologics (AVT34 & AVT87)' },
        { label: 'DEAL STRUCTURE', val: 'Shared US Co-Comm / Exclusive Asia License' },
        { label: 'GEOGRAPHIC SCOPE', val: 'United States & 8 Asian Markets' }
      ],
      summary: 'Alvotech partners with Lotus across two biosimilars, retaining shared U.S. commercialization while granting exclusive commercialization across eight Asian regional markets.'
    },
    slide2: {
      title: 'TRANSACTION ARCHITECTURE',
      subtitle: 'Market-by-Market Economic Ownership',
      takeaways: [
        'In Asia, Alvotech operates as developer and supplier, delegating commercialization to Lotus.',
        'In the U.S., Alvotech directly participates in commercialization, utilizing Alvogen\'s distribution footprint.'
      ],
      diagramLabel: 'Segmented Value Chains Across U.S. and Asian Markets'
    },
    slide3: {
      mechanismTitle: 'Segmented Commercial Ownership',
      mechanismSummary: 'Adapting commercial rights market-by-market based on operating capabilities rather than applying a single uniform global agreement.',
      valueHeader: 'COMMERCIAL RATIONALE / VALUE DRIVERS',
      valuePoints: [
        'Direct participation in high-volume U.S. commercial economics as corporate capabilities mature',
        'Leverages Lotus\'s established regulatory and commercial teams across 8 Asian markets',
        'Up to ~$150M in upfront/milestones plus ongoing commercial product supply revenue'
      ],
      frictionHeader: 'OPERATIONAL INTERFACE / EXECUTION RISK',
      frictionPoints: [
        'Shared commercial governance and customer account allocation in the U.S. market',
        'Fragmented local regulatory filings, pricing approvals, and tender timelines across Asia',
        'Long-term manufacturing capacity commitments across multiple disparate geographies'
      ],
      decisionContext: 'When an originator has matured enough to co-commercialize in primary markets but requires local partners for regional territories.'
    },
    slide4: {
      quote: 'Licensing structures create maximum value when commercial rights follow regional operating capabilities rather than a single uniform global agreement.',
      checkpoints: [
        'Do partner capabilities in regional territories justify relinquishing commercial economics?',
        'Is the co-commercialization governance clear on pricing authority and account management?',
        'Are commercial supply terms sustainable across both shared and licensed regions?'
      ],
      ctaText: 'Read full Deal Signal analysis & interactive architecture:',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/alvotech-lotus-selective-commercial-ownership`
    },
    linkedInPost: `Alvotech's partnership with Lotus Pharmaceutical demonstrates how biosimilar originators partition commercial rights market by market.

THE DEAL SIGNAL
Alvotech and Lotus entered into a licensing and commercialization agreement for two proposed biosimilars: AVT34 (durvalumab) and AVT87 (emicizumab). Alvotech retains shared commercialization rights in the U.S. alongside Lotus subsidiary Alvogen, while Lotus receives exclusive commercialization across eight Asian markets. Financial consideration includes up to approximately $150M in upfront and milestone payments plus commercial supply revenue.

STRATEGIC MECHANISM: SEGMENTED COMMERCIAL OWNERSHIP
Instead of applying a single licensing model globally, rights are tailored to regional operating maturity:
- Asia: Pure developer/manufacturer model, delegating local regulatory and commercial execution to Lotus.
- United States: Co-commercialization model, capturing downstream commercial participation as internal capabilities expand.

CRITICAL EXECUTION QUESTIONS
1. Governance Split: How are pricing discretion and hospital contracting divided between co-promoters in the U.S.?
2. Regional Access: How do regional tender dynamics in Southeast Asia impact minimum batch volume economics?
3. Supply Continuity: How are commercial supply allocations prioritized during early launch supply constraints?

THE BD PRINCIPLE
Licensing structures create maximum value when commercial rights follow regional operating capabilities rather than a single uniform global agreement.

Read the full analysis and transaction diagram on PharmaSignal:
${CANONICAL_ORIGIN}/deal-signals/alvotech-lotus-selective-commercial-ownership

#PharmaBD #Biosimilars #CommercialStrategy #PharmaSignal`
  },

  'haisco-sentivera-newco-licensing': {
    slide1: {
      counterparties: {
        originator: 'HAISCO PHARMACEUTICAL',
        partner: 'SENTIVERA (NEWCO)',
        relationshipLabel: 'NEWCO ASSET CARVE-OUT',
        accessLabel: 'GLOBAL EX-CHINA DEVELOPMENT',
        tag: 'EQUITY + LICENSING'
      },
      headline: 'Instead of Finding a Licensee, Haisco Helped Create One',
      metrics: [
        { label: 'ASSET CLASS', val: 'Targeted Small Molecule (HSK39297)' },
        { label: 'DEAL STRUCTURE', val: 'Asset Out-License + Equity Co-Sponsorship' },
        { label: 'GEOGRAPHIC SCOPE', val: 'Global ex-China (Greater China Retained)' }
      ],
      summary: 'Haisco co-sponsors purpose-built Newco Sentivera to acquire ex-China rights to HSK39297, capturing equity upside, milestones, and royalties without overseas clinical overhead.'
    },
    slide2: {
      title: 'TRANSACTION ARCHITECTURE',
      subtitle: 'Newco Equity & Licensing Partition',
      takeaways: [
        'Instead of waiting for a conventional licensee, the originator created the counterparty.',
        'Greater China rights remain fully retained, while Newco raises Western capital for global trials.'
      ],
      diagramLabel: 'Dual Value Capture: Licensing Terms + Equity Appreciation'
    },
    slide3: {
      mechanismTitle: 'Originator Newco Architecture',
      mechanismSummary: 'Creating a dedicated cross-border Newco to fund and execute global development when standard out-licensing pathways stall.',
      valueHeader: 'COMMERCIAL RATIONALE / VALUE DRIVERS',
      valuePoints: [
        'Retains substantial equity ownership alongside traditional licensing milestones and royalties',
        'Accesses Western venture capital and specialized clinical management',
        'Originator maintains domestic development pace and home-market commercial rights'
      ],
      frictionHeader: 'OPERATIONAL INTERFACE / EXECUTION RISK',
      frictionPoints: [
        'Newco financing dependency and external clinical trial execution risks',
        'Cross-border IP assignment covenants and clinical data sharing protocols',
        'Governance representation and alignment on global registration endpoints'
      ],
      decisionContext: 'When promising domestic assets face slow cross-border licensing demand or originators want substantial equity upside.'
    },
    slide4: {
      quote: 'When traditional licensing pathways stall, creating the counterparty aligns development speed with capital formation.',
      checkpoints: [
        'Is the Newco capitalized adequately to reach meaningful clinical inflection milestones?',
        'Are data-sharing and IP covenants structured to protect the originator\'s home-market rights?',
        'Does the originator retain sufficient board and governance control over asset strategy?'
      ],
      ctaText: 'Read full Deal Signal analysis & interactive architecture:',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/haisco-sentivera-newco-licensing`
    },
    linkedInPost: `Haisco Pharmaceutical's transaction for HSK39297 illustrates how originators can deploy Newco structures to advance global development.

THE DEAL SIGNAL
Haisco out-licensed global ex-China development and commercialization rights for its oral targeted therapy HSK39297 to Sentivera, a purpose-built Newco co-sponsored with healthcare venture investors. Haisco retained Greater China rights while securing equity in Sentivera, upfront capital, clinical and commercial milestones, and royalties.

STRATEGIC MECHANISM: ORIGINATOR NEWCO ARCHITECTURE
Rather than waiting for a multinational pharma partner to evaluate the asset, Haisco helped create the licensee. This structure allows the originator to:
- Access Western capital and clinical trial infrastructure.
- Retain complete control over domestic development and commercialization.
- Capture dual value through contract milestones and equity appreciation.

CRITICAL EXECUTION QUESTIONS
1. Capital Runway: Is Newco financing sufficient to fund global Phase II clinical readouts without premature dilution?
2. Data Interfaces: How seamlessly do preclinical and Phase I data packages transition across borders?
3. Strategic Governance: Do shareholder covenants protect the originator's domestic rights in the event of a future Newco trade sale?

THE BD PRINCIPLE
When traditional licensing pathways stall, creating the counterparty aligns development speed with capital formation.

Read the full analysis and transaction diagram on PharmaSignal:
${CANONICAL_ORIGIN}/deal-signals/haisco-sentivera-newco-licensing

#PharmaBD #NewcoStrategy #BiopharmaLicensing #PharmaSignal`
  },

  'roche-alnylam-rnai-expansion': {
    slide1: {
      counterparties: {
        originator: 'ALNYLAM PHARMACEUTICALS',
        partner: 'ROCHE',
        relationshipLabel: 'CO-DEVELOPMENT & CO-COMMERCIALIZATION',
        accessLabel: 'GLOBAL CARDIOVASCULAR ACCESS',
        tag: '50/50 US PROFIT SPLIT'
      },
      headline: 'Roche & Alnylam: Late-Stage Capability Pairing',
      metrics: [
        { label: 'ASSET CLASS', val: 'RNAi Therapeutic (Zilebesiran)' },
        { label: 'DEAL STRUCTURE', val: 'Global Co-Dev / US Co-Comm / Ex-US License' },
        { label: 'GEOGRAPHIC SCOPE', val: 'Worldwide (US Shared / Ex-US to Roche)' }
      ],
      summary: 'Alnylam partners with Roche on hypertension RNAi zilebesiran, securing $310M upfront, 50/50 U.S. profit share, and tiered ex-U.S. royalties backed by Roche\'s commercial scale.'
    },
    slide2: {
      title: 'TRANSACTION ARCHITECTURE',
      subtitle: 'Global Rights & Cost-Sharing Model',
      takeaways: [
        'Alnylam preserves 50% U.S. commercial participation while Roche shoulders large-scale cardiovascular trials.',
        'Roche gains exclusive commercialization rights outside the U.S., deploying its global primary care footprint.'
      ],
      diagramLabel: 'Co-Commercialization in U.S. Combined with Ex-U.S. Multinational Licensing'
    },
    slide3: {
      mechanismTitle: 'Late-Stage Capability Pairing',
      mechanismSummary: 'Pairing specialized biotech platform innovation with multinational commercial and cardiovascular trial infrastructure.',
      valueHeader: 'COMMERCIAL RATIONALE / VALUE DRIVERS',
      valuePoints: [
        'Substantial non-dilutive capital ($310M upfront, up to $2.8B total) and 50% shared development costs',
        'Equal profit sharing and field-force participation in the high-value U.S. market',
        'Immediate access to Roche\'s massive ex-U.S. regulatory and commercial distribution network'
      ],
      frictionHeader: 'OPERATIONAL INTERFACE / EXECUTION RISK',
      frictionPoints: [
        'Massive clinical expenditure commitments required under the 50/50 global co-development budget',
        'Complex joint commercial committee governance for U.S. launch positioning and payer access',
        'Clinical outcome trial risk in large-population hypertension indications'
      ],
      decisionContext: 'When late-stage platform assets require cardiovascular-scale trial funding and global commercial reach.'
    },
    slide4: {
      quote: 'Co-commercialization preserves long-term asset value only when both partners possess genuine field-level execution infrastructure.',
      checkpoints: [
        'Can internal balance sheets absorb long-term 50% co-development cost commitments?',
        'Are field-force allocation and co-promotion details explicitly agreed for the U.S. launch?',
        'Are ex-U.S. royalty tiers protected against generic erosion or secondary indication carve-outs?'
      ],
      ctaText: 'Read full Deal Signal analysis & interactive architecture:',
      canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/roche-alnylam-rnai-expansion`
    },
    linkedInPost: `The Roche-Alnylam transaction for zilebesiran illustrates how late-stage biotechs leverage co-commercialization to balance risk and commercial upside.

THE DEAL SIGNAL
Alnylam partnered with Roche to co-develop and co-commercialize zilebesiran, an investigational RNAi therapeutic for hypertension. Alnylam received $310M upfront and is eligible for up to $2.8B in milestones. The agreement establishes a 50/50 U.S. profit split and co-promotion structure, while Roche leads commercialization ex-U.S. under tiered royalties.

STRATEGIC MECHANISM: LATE-STAGE CAPABILITY PAIRING
Primary-care indications like hypertension require cardiovascular outcomes trials (CVOT) and commercial reach that exceed standard biotech infrastructure. By partnering with Roche:
- Development costs are shared 50/50, substantially lowering Alnylam's capital exposure.
- Alnylam maintains equal commercial stature in the U.S. market.
- Roche provides the global distribution footprint required for primary care scale.

CRITICAL EXECUTION QUESTIONS
1. Co-Promotion Operations: How are target physician calls and marketing spend apportioned between commercial teams?
2. Capital Burden: Can the originator maintain its 50% development contribution if phase III trial timelines expand?
3. Ex-U.S. Pricing Alignment: How do European tender reference prices impact U.S. gross-to-net realization?

THE BD PRINCIPLE
Co-commercialization preserves long-term asset value only when both partners possess genuine field-level execution infrastructure.

Read the full analysis and transaction diagram on PharmaSignal:
${CANONICAL_ORIGIN}/deal-signals/roche-alnylam-rnai-expansion

#PharmaBD #RNAi #CoCommercialization #PharmaSignal`
  },
  'biohaven-ono-mode-degrader-licensing': {
    slide1: {
      counterparties: {
        originator: 'BIOHAVEN',
        partner: 'ONO PHARMACEUTICAL',
        relationshipLabel: 'EXCLUSIVE EAST ASIA & ASEAN LICENCE',
        accessLabel: 'JAPAN, S. KOREA, TAIWAN & ASEAN',
        tag: 'TERRITORIAL CARVE-OUT'
      },
      headline: 'Biohaven funds Phase 3 independence by carving out East Asia & ASEAN.',
      metrics: [
        { label: 'NEAR-TERM CASH', val: 'Up to $100M ($80M Upfront)' },
        { label: 'ROYALTY TIER', val: '~20% Net Sales' },
        { label: 'RETAINED CORE', val: 'US, Europe & China' }
      ],
      summary: 'Biohaven licenses its MoDE pan-IgG degrader portfolio in East Asia and ASEAN to Ono, securing non-dilutive capital while keeping 100% of Western and China rights.'
    },
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 08 OCT 2026',
        headline: 'A regional carve-out that funds global independence',
        contextLine: 'Biohaven & Ono Pharmaceutical — MoDE Pan-IgG Degrader Portfolio (BHV-1300)',
        points: [
          {
            lead: 'Core Western & China rights kept:',
            text: 'Biohaven retains 100% commercial ownership in the US, Europe and China.'
          },
          {
            lead: 'High-conviction near-term cash:',
            text: '$80M upfront plus $20M 12-month milestone non-dilutively supports pivotal Phase 3.'
          },
          {
            lead: 'Above-market regional royalty:',
            text: '~20% tiered net sales royalties reflect Phase 3 maturity and autoinjector scale.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal anatomy →'
      },
      slide2: {
        kicker: 'BIOHAVEN & ONO · TERRITORIAL CAPITAL ARBITRAGE',
        headlineDark: 'Monetize East Asia now.',
        headlineAccent: 'Keep the US and Europe whole.',
        subhead: 'How late-stage regional licensing replaces equity dilution with strategic non-dilutive capital.',
        section1Tag: 'ECONOMICS',
        section1Title: 'PHASE 3 MODE PAN-IGG DEGRADER TERMS',
        metrics: [
          { stat: '$80M', lead: 'Closing upfront', detail: 'Plus $20M development milestone within 12 months' },
          { stat: '~20%', lead: 'Net sales royalty', detail: 'Well above typical 10–15% East Asia regional tiers' },
          { stat: '3 Markets', lead: 'Retained core', detail: 'US, Europe & China stay 100% with Biohaven' }
        ],
        section2Label: 'CAPABILITY-TO-OBLIGATION FIT',
        spotlightStat: 'Ph 3 Core',
        spotlightBefore: 'Ono deploys PMDA, MFDS & specialist immunology teams in Asia, while Biohaven preserves ',
        spotlightGold: '100% Western upside',
        spotlightAfter: ' for Graves’ disease.',
        proofBullets: [
          { lead: 'Zero equity dilution:', text: '$100M near-term cash funds pivotal global trials cleanly.' },
          { lead: 'Platform breadth:', text: 'Covers lead BHV-1300 plus follow-ons BHV-1310 and BHV-1320.' }
        ],
        closingDark: 'Regional carve-outs work best',
        closingAccent: 'when they finance control of the highest-margin markets.',
        sourcesNote: 'Sources: Biohaven Ltd. & Ono Pharmaceutical corporate disclosures (08 Oct 2026).'
      },
      slide3: {
        kicker: 'ARCHITECTURE · BIOHAVEN & ONO',
        headlineDark: 'Clean geographic fence.',
        headlineAccent: 'Device & bridging rules matter next.',
        valueHeader: 'VALUE DRIVERS',
        valuePoints: [
          'Funds Phase 3 Graves’ disease execution without issuing equity',
          'Captures ~20% royalties from an established Japanese & APAC leader',
          'Covers both lead BHV-1300 and next-gen MoDE degraders'
        ],
        riskHeader: 'OPEN DILIGENCE GATES',
        riskPoints: [
          'Bridging rules between PMDA/MFDS and US FDA/EMA Phase 3 files',
          'Autoinjector device CMC control and supply allocation across regions',
          'Gating triggers for BHV-1310/1320 and regional indication sequencing'
        ],
        decisionUseCase: 'Use when late-stage originators need non-dilutive capital while keeping US and European commercial independence.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'A successful regional carve-out does not dilute the global asset; it funds the independence needed to commercialize it.',
        checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
        checkpoints: [
          'How do regional Japan/Korea trial readouts integrate with global FDA/EMA filings?',
          'Who controls autoinjector CMC specifications and commercial supply security?',
          'What gates govern activation of follow-on degraders BHV-1310 and BHV-1320?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL ANALYSIS',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/biohaven-ono-mode-degrader-licensing`,
        cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
      }
    }
  },
  'sk-biopharm-biohaven-epilepsy-platform': {
    slide1: {
      counterparties: {
        originator: 'BIOHAVEN',
        partner: 'SK BIOPHARMACEUTICALS',
        relationshipLabel: 'WORLDWIDE PLATFORM ACQUISITION',
        accessLabel: 'GLOBAL KV7 ION CHANNEL RIGHTS',
        tag: 'COMMERCIAL INFRASTRUCTURE ADVANTAGE'
      },
      headline: 'SK deploys its XCOPRI sales engine to buy global Kv7 platform rights.',
      metrics: [
        { label: 'NEAR-TERM CASH', val: '$400M ($350M Close + $50M ’27)' },
        { label: 'PLATFORM CEILING', val: 'Up to $795M + Royalties' },
        { label: 'LEAD ASSET', val: 'Opakalim (BHV-7000 Ph II/III)' }
      ],
      summary: 'Rather than licensing regional Asia rights, SK Biopharma leverages its established US/global epilepsy franchise to acquire worldwide rights ahead of pivotal readout.'
    },
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 26 AUG 2026',
        headline: 'Commercial infrastructure is now an acquisition weapon',
        contextLine: 'SK Biopharma & Biohaven — Worldwide Kv7 Epilepsy Platform (Opakalim)',
        points: [
          {
            lead: 'Beyond regional in-licensing:',
            text: 'SK acquires worldwide rights—not just Korea or APAC—ahead of RISE3 Phase II/III readout.'
          },
          {
            lead: 'XCOPRI engine lowers launch cost:',
            text: 'Existing epilepsy field force and regulatory footprint remove greenfield commercialization overhead.'
          },
          {
            lead: 'High-conviction upfront structure:',
            text: '$350M at close plus $50M in 2027, up to $795M total plus assumed dev costs.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal anatomy →'
      },
      slide2: {
        kicker: 'SK BIOPHARM & BIOHAVEN · GLOBAL PLATFORM BID',
        headlineDark: 'Asian specialty pharma isn’t just regional.',
        headlineAccent: 'It is buying worldwide rights.',
        subhead: 'Why an established US epilepsy sales organization lets SK outbid for global Kv7 innovation.',
        section1Tag: 'ECONOMICS',
        section1Title: 'WORLDWIDE KV7 PLATFORM CONSIDERATION',
        metrics: [
          { stat: '$350M', lead: 'Closing cash', detail: 'Paid upfront by SK ahead of H2 2026 RISE3 readout' },
          { stat: '$400M', lead: 'Near-term total', detail: 'Includes additional $50M guaranteed payment in 2027' },
          { stat: '$795M', lead: 'Platform ceiling', detail: 'Plus tiered royalties & assumed programme dev costs' }
        ],
        section2Label: 'FRANCHISE ADJACENCY LEVERAGE',
        spotlightStat: 'Global',
        spotlightBefore: 'Established cenobamate (XCOPRI) neurology infrastructure turns ',
        spotlightGold: 'launch readiness',
        spotlightAfter: ' into a valuation edge for global asset acquisitions.',
        proofBullets: [
          { lead: 'Zero duplicate SG&A:', text: 'Opakalim plugs directly into SK’s specialist epilepsy channels.' },
          { lead: 'Regional supply shrinks:', text: 'Global buys by specialty players lock out later APAC carve-outs.' }
        ],
        closingDark: 'Commercial infrastructure isn’t just for launch;',
        closingAccent: 'once built, it becomes an acquisition advantage.',
        sourcesNote: 'Sources: Biohaven Investor Relations & SK Biopharmaceuticals announcement (26 Aug 2026).'
      },
      slide3: {
        kicker: 'ARCHITECTURE · SK BIOPHARM & BIOHAVEN',
        headlineDark: 'Global franchise leverage.',
        headlineAccent: 'Pre-readout clinical risk absorbed.',
        valueHeader: 'VALUE DRIVERS',
        valuePoints: [
          'Amortizes XCOPRI commercial team across next-gen Kv7 pipeline',
          'Secures whole platform before competitive pivotal readout bidding',
          'Delivers $400M near-term liquidity + cost relief to Biohaven'
        ],
        riskHeader: 'OPEN DILIGENCE GATES',
        riskPoints: [
          'Assumes clinical risk prior to pivotal RISE3 epilepsy data readout',
          'Absorbs ongoing R&D spend and legacy programme obligations',
          'Requires smooth multi-indication portfolio prioritization post-close'
        ],
        decisionUseCase: 'Evaluate specialty acquirers with active field infrastructure as credible bidders for global—not just regional—rights.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'Commercial infrastructure is not merely a launch capability. Once established, it becomes an acquisition advantage.',
        checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
        checkpoints: [
          'Does the buyer’s active field force meaningfully compress incremental launch SG&A?',
          'How much pre-readout clinical & legacy obligation risk transfers at closing?',
          'Are follow-on Kv7 molecules gated cleanly against opakalim milestones?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL ANALYSIS',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/sk-biopharm-biohaven-epilepsy-platform`,
        cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
      }
    }
  },
  'bms-terminates-cellares-manufacturing-scale-deficit': {
    slide1: {
      counterparties: {
        originator: 'CELLARES',
        partner: 'BRISTOL MYERS SQUIBB',
        relationshipLabel: 'AUTOMATED CAR-T ALLIANCE TERMINATED',
        accessLabel: 'GLOBAL COMMERCIAL SUPPLY (BREYANZI)',
        tag: 'EXECUTION DEFICIT'
      },
      headline: 'Clinical GMP feasibility does not equal commercial manufacturing scale',
      metrics: [
        { label: 'ALLIANCE VALUE', val: 'Up to $380M (Terminated)' },
        { label: 'THERAPY', val: 'Breyanzi Autologous CAR-T' },
        { label: 'CONSTRAINT', val: 'Commercial Throughput & Cost' }
      ],
      summary: 'BMS ended its automated Cell Shuttle manufacturing alliance with Cellares after concluding the platform could not satisfy commercial-scale reliability standards.'
    },
    broadsheet: {
      slide1: {
        kicker: 'DEAL SIGNAL · 25 AUG 2026',
        headline: 'Manufacturing risk hides at clinical scale until commercial volume arrives',
        contextLine: 'Bristol Myers Squibb & Cellares — Termination of $380M Automated CAR-T Deal',
        points: [
          {
            lead: 'Alliance ended by BMS:',
            text: 'Collaboration worth up to $380M for automated Breyanzi manufacturing terminated in Aug 2026.'
          },
          {
            lead: 'Throughput & cost deficit:',
            text: 'Automated Cell Shuttle platform did not meet BMS commercial reliability and scale benchmarks.'
          },
          {
            lead: 'BD diligence lesson:',
            text: 'Complex modality deals require stress-testing commercial failure rates before signing.'
          }
        ],
        footerLeft: 'PharmaSignal · Deal Desk',
        footerRight: 'Swipe for deal anatomy →'
      },
      slide2: {
        kicker: 'BMS & CELLARES · COMMERCIAL SCALE CONSTRAINT',
        headlineDark: 'Clinical batches worked.',
        headlineAccent: 'Commercial throughput did not.',
        subhead: 'Why automated cell therapy platforms can pass early feasibility yet miss commercial reliability standards.',
        section1Tag: 'TERMINATION',
        section1Title: 'BREYANZI AUTOMATION ALLIANCE BREAKDOWN',
        metrics: [
          { stat: '$380M', lead: 'Original deal cap', detail: 'Collaboration scope terminated in August 2026' },
          { stat: 'CAR-T', lead: 'Autologous Breyanzi', detail: 'High-complexity vein-to-vein batch reliability' },
          { stat: 'Scale Gap', lead: 'Commercial hurdle', detail: 'Throughput & unit cost failed operational test' }
        ],
        section2Label: 'CLINICAL VS. COMMERCIAL MANUFACTURING DIVIDE',
        spotlightStat: 'Scale Test',
        spotlightBefore: 'Passing early GMP demonstration did not guarantee ',
        spotlightGold: 'continuous commercial throughput',
        spotlightAfter: ', forcing BMS to exit and protect supply reliability.',
        proofBullets: [
          { lead: 'Stress-test volume early:', text: 'Audit failure rates, batch turnaround and cost per dose at peak load.' },
          { lead: 'Preserve Plan B:', text: 'Never tie commercial launch supply to a single unvalidated automation tech.' }
        ],
        closingDark: 'In complex modalities, CMC feasibility at signing',
        closingAccent: 'often breaks when real commercial volume arrives.',
        sourcesNote: 'Sources: Reuters reporting on BMS & Cellares termination (25 Aug 2026).'
      },
      slide3: {
        kicker: 'ARCHITECTURE · BMS & CELLARES',
        headlineDark: 'Automation promise.',
        headlineAccent: 'Execution deficit exposed at scale.',
        valueHeader: 'INITIAL RATIONALE',
        valuePoints: [
          'Targeted automated closed-system throughput for autologous CAR-T',
          'Aimed to compress cleanroom footprint and per-dose labor cost',
          'Structured staged validation gates prior to commercial lock-in'
        ],
        riskHeader: 'EXPOSED SCALE FRICTIONS',
        riskPoints: [
          'Automated platform fell short on sustained commercial reliability',
          'Clinical-batch success masked commercial failure rate sensitivity',
          'Late termination creates timeline rework and fallback supply cost'
        ],
        decisionUseCase: 'In CAR-T, ADC and biologic alliances, tie milestone release to sustained peak-throughput stress tests and maintain secondary supply.'
      },
      slide4: {
        kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
        quote: 'Manufacturing risk often appears solved at clinical scale—until commercial demand exposes the constraint.',
        checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
        checkpoints: [
          'What batch failure rates and cycle times hold under full commercial throughput?',
          'Are upfront and milestone tranches gated behind multi-lot commercial stress tests?',
          'Does the supply plan keep an independent backup site active during scale-up?'
        ],
        ctaLabel: 'READ THE FULL DEAL SIGNAL ANALYSIS',
        canonicalUrl: `${CANONICAL_ORIGIN}/deal-signals/bms-terminates-cellares-manufacturing-scale-deficit`,
        cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
      }
    }
  }
};

function splitHeadlineForTwoTone(text: string): { dark: string; accent: string } {
  const clean = (text || '').trim();
  const colonIdx = clean.indexOf(':');
  if (colonIdx > 4 && colonIdx < clean.length - 6) {
    return {
      dark: clean.slice(0, colonIdx + 1).trim(),
      accent: clean.slice(colonIdx + 1).trim()
    };
  }
  const periodIdx = clean.indexOf('. ');
  if (periodIdx > 6 && periodIdx < clean.length - 8) {
    return {
      dark: clean.slice(0, periodIdx + 1).trim(),
      accent: clean.slice(periodIdx + 2).trim()
    };
  }
  const words = clean.split(/\s+/);
  if (words.length <= 4) {
    return { dark: clean, accent: '' };
  }
  const splitAt = Math.ceil(words.length * 0.55);
  return {
    dark: words.slice(0, splitAt).join(' '),
    accent: words.slice(splitAt).join(' ')
  };
}

function buildFallbackBroadsheet(
  article: Article,
  s1: DealSlideData['slide1'],
  s2: DealSlideData['slide2'],
  s3: DealSlideData['slide3'],
  s4: DealSlideData['slide4']
): BroadsheetDeckData {
  const isDeal = !!article.isDealSignal;
  const dateTag = (article.date || '2026').toUpperCase();
  const kickerLabel = isDeal ? `DEAL SIGNAL · ${dateTag}` : `DECISION LENS · ${dateTag}`;

  const rawPoints = (article.pharmaSignalTake || '')
    .split(/\n+/)
    .map(p => p.trim())
    .filter(Boolean);

  const fallbackBullets = [
    s1.summary,
    ...s2.takeaways,
    ...s3.valuePoints
  ].filter(Boolean);

  const slide1Points: BroadsheetBulletItem[] = [0, 1, 2].map((idx) => {
    const raw = rawPoints[idx] || fallbackBullets[idx] || 'Clear allocation of territorial rights, governance and execution obligations.';
    return { text: raw };
  });

  const twoTone = splitHeadlineForTwoTone(s1.headline || article.shortTitle || article.title);
  const punchTwoTone = splitHeadlineForTwoTone(s3.decisionContext || s4.quote);

  const m0 = s1.metrics[0] || { label: 'ASSET', val: article.assetClass || 'Biopharma Asset' };
  const m1 = s1.metrics[1] || { label: 'STRUCTURE', val: article.dealStructure || 'Licensing & Co-Dev' };
  const m2 = s1.metrics[2] || { label: 'TERRITORY', val: article.geographicScope || 'Regional Scope' };

  const shortenCleanly = (input: string, maxLen: number): string => {
    const clean = (input || '').trim();
    if (clean.length <= maxLen) return clean;
    const firstSentence = clean.split(/(?<=[.!?])\s+/)[0] || clean;
    if (firstSentence.length <= maxLen && firstSentence.length >= 36) return firstSentence;
    const cut = clean.slice(0, maxLen - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, '')}.`;
  };

  const toTitleLabel = (raw: string): string => {
    const clean = (raw || '').trim().toLowerCase();
    return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Detail';
  };

  const compactStat = (val: string, fallback: string): string => {
    const dollarMatch = val.match(/(?:US)?\$[\d,.]+[MBK]?/i);
    if (dollarMatch) return dollarMatch[0];
    const pctMatch = val.match(/~?\d+%/);
    if (pctMatch) return pctMatch[0];
    const ratioMatch = val.match(/\d+\/\d+/);
    if (ratioMatch) return ratioMatch[0];
    const base = val.split('(')[0].split('+')[0].trim();
    if (base.length <= 15) return base;
    if (/small molecule/i.test(base)) return 'Small Molecule';
    if (/monoclonal|antibody/i.test(base)) return 'Biologic mAb';
    if (/gene therapy/i.test(base)) return 'Gene Therapy';
    if (/biosimilar/i.test(base)) return 'Biosimilar';
    if (/ex-china/i.test(base)) return 'Ex-China';
    if (/global/i.test(base)) return 'Global';
    if (/newco/i.test(base)) return 'Newco';
    if (/royalt/i.test(base)) return 'Royalties';
    const words = base.split(/\s+/).filter(Boolean);
    return words.slice(0, 2).join(' ') || fallback;
  };

  return {
    slide1: {
      kicker: kickerLabel,
      headline: s1.headline || article.shortTitle || article.title,
      contextLine: `${s1.counterparties.originator} & ${s1.counterparties.partner} — ${s1.counterparties.relationshipLabel}`,
      points: slide1Points,
      footerLeft: isDeal ? 'PharmaSignal · Deal Desk' : 'PharmaSignal · Decision Lens',
      footerRight: 'Swipe for deal anatomy →'
    },
    slide2: {
      kicker: `${s1.counterparties.originator} & ${s1.counterparties.partner}`,
      headlineDark: twoTone.dark,
      headlineAccent: twoTone.accent || (isDeal ? 'Execution sits in the structure.' : 'Execution closes the gap.'),
      subhead: shortenCleanly(article.featuredSummary || s1.summary || article.description, 118),
      section1Tag: isDeal ? 'STRUCTURE' : 'FRAMEWORK',
      section1Title: isDeal ? 'CORE TRANSACTION PARAMETERS' : 'DECISION ARCHITECTURE PARAMETERS',
      metrics: [
        { stat: compactStat(m0.val, 'Asset'), lead: toTitleLabel(m0.label), detail: m0.val },
        { stat: compactStat(m1.val, 'Terms'), lead: toTitleLabel(m1.label), detail: m1.val },
        { stat: compactStat(m2.val, 'Scope'), lead: toTitleLabel(m2.label), detail: m2.val }
      ],
      section2Label: 'PRIMARY STRUCTURAL MECHANISM',
      spotlightStat: isDeal ? 'Architecture' : 'Lens',
      spotlightBefore: `${s3.mechanismTitle}: `,
      spotlightGold: s1.counterparties.accessLabel || article.geographicScope || 'Operating Boundary',
      spotlightAfter: ` — ${shortenCleanly(s3.mechanismSummary, 130)}`,
      proofBullets: [
        { lead: 'Value lever:', text: s3.valuePoints[0] || 'Aligns rights with verified operational capability.' },
        { lead: 'Boundary check:', text: s3.frictionPoints[0] || 'Defines objective clinical, CMC and supply handoffs.' }
      ],
      closingDark: punchTwoTone.dark,
      closingAccent: punchTwoTone.accent,
      sourcesNote: article.sourceNote || article.sourceLabel || 'Sources: Official company announcements and public regulatory disclosures.'
    },
    slide3: {
      kicker: `ARCHITECTURE · ${s1.counterparties.tag || (isDeal ? 'DEAL SIGNAL' : 'DECISION LENS')}`,
      headlineDark: 'Transaction architecture:',
      headlineAccent: 'value drivers vs. diligence gates.',
      valueHeader: s3.valueHeader || 'VALUE DRIVERS',
      valuePoints: s3.valuePoints.slice(0, 3),
      riskHeader: s3.frictionHeader || 'OPEN DILIGENCE GATES',
      riskPoints: s3.frictionPoints.slice(0, 3),
      decisionUseCase: s3.decisionContext
    },
    slide4: {
      kicker: 'PHARMASIGNAL PRINCIPLE · BD CHECKLIST',
      quote: s4.quote,
      checklistHeader: 'WHAT BD LEADERS MUST VERIFY',
      checkpoints: s4.checkpoints.slice(0, 3),
      ctaLabel: isDeal ? 'READ THE FULL DEAL SIGNAL ANALYSIS' : 'READ THE FULL DECISION LENS',
      canonicalUrl: s4.canonicalUrl,
      cadenceLine: 'PharmaSignal Decision Brief — published every two weeks.'
    }
  };
}

/**
 * Derives verified, executive-grade intelligence data for any Deal Signal or Explainer.
 * Fallback algorithms guarantee evidence-based, professional BD voice without generic jargon.
 */
export function getDealSlideData(article: Article): DealSlideData {
  const custom = DEAL_SPECIFIC_INTELLIGENCE[article.id];
  const isDeal = !!article.isDealSignal;
  const canonicalUrl = getCanonicalUrl(article);

  // Extract counterparties from title or tags
  let originator = 'ORIGINATOR';
  let partner = 'PARTNER';
  const words = article.title.split(' ');

  if (article.tags && article.tags.length > 2) {
    const candidateTags = article.tags.filter(t => 
      !['DEAL SIGNAL', 'LICENSING', 'BIOSIMILARS', 'ONCOLOGY', 'MARKET ACCESS'].includes(t)
    );
    if (candidateTags.length >= 2) {
      originator = candidateTags[0];
      partner = candidateTags[1];
    } else if (candidateTags.length === 1) {
      originator = candidateTags[0];
      partner = 'COMMERCIAL PARTNER';
    }
  } else if (words.length >= 3) {
    originator = words[0];
    partner = words[2] || 'COMMERCIAL PARTNER';
  }

  const relationshipLabel = article.dealStructure 
    ? article.dealStructure.toUpperCase() 
    : (isDeal ? 'STRATEGIC LICENSING & EXECUTION PARTNERSHIP' : 'CROSS-FUNCTIONAL DECISION ARCHITECTURE');

  const defaultSlide1: DealSlideData['slide1'] = {
    counterparties: {
      originator: originator.toUpperCase(),
      partner: partner.toUpperCase(),
      relationshipLabel,
      accessLabel: article.geographicScope ? article.geographicScope.toUpperCase() : 'TERRITORIAL EXECUTION',
      tag: isDeal ? 'DEAL SIGNAL' : 'DECISION FRAMEWORK'
    },
    headline: article.shortTitle || article.title,
    metrics: isDeal ? [
      { label: 'ASSET CLASS', val: article.assetClass || 'Targeted Biopharmaceutical' },
      { label: 'DEAL STRUCTURE', val: article.dealStructure || 'Territorial Licensing & Execution Handover' },
      { label: 'GEOGRAPHIC SCOPE', val: article.geographicScope || 'Territorial Rights Allocation' }
    ] : [
      { label: 'FOCUS AREA', val: article.assetClass || article.category || 'Decision Intelligence' },
      { label: 'CORE MECHANISM', val: article.dealStructure || 'Governance Architecture' },
      { label: 'DECISION SCOPE', val: article.geographicScope || 'Enterprise Portfolio & Access' }
    ],
    summary: article.featuredSummary || article.description
  };

  const defaultSlide2: DealSlideData['slide2'] = {
    title: isDeal ? 'TRANSACTION ARCHITECTURE' : 'DECISION FRAMEWORK ARCHITECTURE',
    subtitle: isDeal ? 'Rights Partition & Commercial Pathway' : 'Structural Framework & Strategic Mechanism',
    takeaways: [
      article.featuredSummary 
        ? article.featuredSummary.slice(0, 160) + '...'
        : 'Transaction partitions territorial control, development responsibilities, and future commercial value streams.',
      'Operational handovers require objective data-driven triggers to prevent execution friction.'
    ],
    diagramLabel: isDeal ? 'Rights Partition & Commercial Value Flow' : 'Decision Framework Schematic'
  };

  const defaultSlide3: DealSlideData['slide3'] = {
    mechanismTitle: article.mechanism || (isDeal ? 'Territorial & Responsibility Boundary Architecture' : 'Strategic Decision Architecture'),
    mechanismSummary: article.pharmaSignalRead 
      ? article.pharmaSignalRead.split('\n')[0].replace(/^(Product capability|Mechanism|Partner fit)\.?\s*/i, '')
      : (article.description || 'Structuring rights and obligations to reflect field-level capabilities.'),
    valueHeader: isDeal ? 'COMMERCIAL RATIONALE / VALUE DRIVERS' : 'CORE ANALYTICAL DRIVERS',
    valuePoints: [
      'Aligns commercial rights with verified regional operational capabilities',
      'Preserves balance sheet efficiency while securing market access milestones',
      'Provides clear contractual boundaries between originators and partners'
    ],
    frictionHeader: isDeal ? 'OPERATIONAL INTERFACE / EXECUTION RISK' : 'KEY STRUCTURAL FRICTIONS',
    frictionPoints: [
      'Transition friction during post-Phase I clinical or regulatory handover',
      'Supply continuity and batch consistency during tech-transfer phases',
      'Governance alignment across cross-functional joint operating committees'
    ],
    decisionContext: article.useThisWhen || 'Deploy when evaluating cross-border licensing agreements where partner capabilities must match territorial responsibilities.'
  };

  const defaultSlide4: DealSlideData['slide4'] = {
    quote: article.principleQuote || (isDeal
      ? 'Good deal structuring gives each right, responsibility and future option a boundary that matches the partners\' capabilities and ambitions.'
      : 'The strongest opportunities do not always create the most value. The opportunities that close the Approval Gap do.'),
    checkpoints: [
      'Do the partner\'s verified local capabilities match the announced commercial obligations?',
      'Are development and supply transition triggers defined with objective criteria?',
      'Do the economic terms keep counterparties committed as timelines evolve?'
    ],
    ctaText: isDeal 
      ? 'Read full Deal Signal analysis & interactive architecture:' 
      : 'Read complete Decision Lens & interactive framework:',
    canonicalUrl
  };

  const defaultPost = `${article.title}

${isDeal ? 'THE DEAL SIGNAL' : 'THE DECISION LENS'}
${article.featuredSummary || article.description}

${isDeal ? 'STRATEGIC MECHANISM' : 'CORE FRAMEWORK'}: ${(article.mechanism || 'Deal Structuring').toUpperCase()}
${article.pharmaSignalTake || article.pharmaSignalRead || article.description}

CRITICAL EXECUTION QUESTIONS
1. Are transition milestones objectively verifiable to prevent handover delays?
2. Do local regulatory and distribution capabilities match the commercial rights granted?
3. How do economic terms protect supply continuity over multi-year horizons?

THE BD PRINCIPLE
${defaultSlide4.quote}

Read the full analysis and interactive diagram on PharmaSignal:
${canonicalUrl}

#PharmaBD #BiopharmaLicensing #LifeSciences #PharmaSignal`;

  const resolvedSlide1 = custom?.slide1 ? { ...defaultSlide1, ...custom.slide1 } : defaultSlide1;
  const resolvedSlide2 = custom?.slide2 ? { ...defaultSlide2, ...custom.slide2 } : defaultSlide2;
  const resolvedSlide3 = custom?.slide3 ? { ...defaultSlide3, ...custom.slide3 } : defaultSlide3;
  const resolvedSlide4 = custom?.slide4 ? { ...defaultSlide4, ...custom.slide4 } : defaultSlide4;

  return {
    slide1: resolvedSlide1,
    slide2: resolvedSlide2,
    slide3: resolvedSlide3,
    slide4: resolvedSlide4,
    broadsheet: custom?.broadsheet || buildFallbackBroadsheet(
      article,
      resolvedSlide1,
      resolvedSlide2,
      resolvedSlide3,
      resolvedSlide4
    ),
    linkedInPost: custom?.linkedInPost || defaultPost,
    customSlides: custom?.customSlides,
    linkedInPoll: custom?.linkedInPoll,
    decisionBriefEmail: custom?.decisionBriefEmail
  };
}
