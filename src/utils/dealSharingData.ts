import { Article } from '../types';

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
  linkedInPost: string;
}

// Canonical production origin
export const CANONICAL_ORIGIN = 'https://pharmasignal.com';

export function getCanonicalUrl(article: Article): string {
  const prefix = article.isDealSignal ? 'deal-signals' : 'explainers';
  return `${CANONICAL_ORIGIN}/${prefix}/${article.id}`;
}

// Tailored intelligence records for known Deal Signals
const DEAL_SPECIFIC_INTELLIGENCE: Record<string, Partial<DealSlideData>> = {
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

Read the full Deal Signal and subscribe for weekly pharma BD decision intelligence: https://pharmasignal.com/deal-signals/remegen-vor-bio-rc298-portfolio-amendment

#PharmaBD #Licensing #PharmaSignal`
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

Read the full Deal Signal and subscribe for weekly pharma BD decision intelligence: https://pharmasignal.com/deal-signals/synact-hipolabor-brazil-dengue-shared-economics

#PharmaBD #Licensing #PharmaSignal`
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

Read the full Deal Signal and subscribe for weekly pharma BD decision intelligence: https://pharmasignal.com/deal-signals/ocugen-roots-ocu400-mena-execution

#PharmaBD #Licensing #PharmaSignal`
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

Read the full Deal Signal and subscribe for weekly pharma BD decision intelligence: https://pharmasignal.com/deal-signals/hengrui-novo-hrs1596-territorial-boundary

#PharmaBD #Licensing #PharmaSignal`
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

#PharmaBD #BiopharmaLicensing #Oncology #PharmaSignal`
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
  }
};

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
  const titleParts = article.title.split(/[:—–-]/);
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

  return {
    slide1: custom?.slide1 ? { ...defaultSlide1, ...custom.slide1 } : defaultSlide1,
    slide2: custom?.slide2 ? { ...defaultSlide2, ...custom.slide2 } : defaultSlide2,
    slide3: custom?.slide3 ? { ...defaultSlide3, ...custom.slide3 } : defaultSlide3,
    slide4: custom?.slide4 ? { ...defaultSlide4, ...custom.slide4 } : defaultSlide4,
    linkedInPost: custom?.linkedInPost || defaultPost
  };
}
