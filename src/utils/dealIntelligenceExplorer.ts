import { DEAL_SIGNALS_DATA, parseArticleDate } from '../articlesData';
import { Article, DecisionLensName, DealIntelligencePublic } from '../types';

export interface ExplorerDealItem {
  id: string;
  article: Article;
  title: string;
  shortTitle: string;
  date: string;
  timestamp: number;
  sourceUrl?: string;
  sourceDisplay: string;
  publicData: DealIntelligencePublic;
}

export type ExplorerSortOption = 'NEWEST' | 'DEAL_VALUE' | 'COMPANY_AZ';

export const LENS_ANCHOR_MAP: Record<DecisionLensName, string> = {
  'Approval Gap': 'approval-gap',
  'Execution Deficit': 'execution-deficit',
  'Opportunity Creation': 'opportunity-creation',
  'Route-to-Market Friction': 'route-to-market-friction',
  'Governance Debt': 'governance-debt',
  'Partner Capability Gap': 'partner-capability-gap'
};

const EXPLAINER_ID_TO_LENS: Record<string, DecisionLensName> = {
  'the-approval-gap': 'Approval Gap',
  'execution-deficit': 'Execution Deficit',
  'opportunity-creation-processing': 'Opportunity Creation',
  'route-to-market-friction': 'Route-to-Market Friction',
  'governance-debt': 'Governance Debt',
  'deal-failures': 'Governance Debt',
  'partner-capability-gap': 'Partner Capability Gap',
  'biggest-partner-not-always-best-partner': 'Partner Capability Gap'
};

function inferYearFromDate(dateStr?: string): number {
  if (!dateStr) return 2026;
  const match = dateStr.match(/\b(20\d{2})\b/);
  return match ? Number(match[1]) : 2026;
}

function buildFallbackPublicData(article: Article): DealIntelligencePublic {
  const mappedLenses: DecisionLensName[] = [];
  for (const link of article.linkedExplainers || []) {
    const lens = EXPLAINER_ID_TO_LENS[link.id];
    if (lens && !mappedLenses.includes(lens)) {
      mappedLenses.push(lens);
    }
  }
  if (mappedLenses.length === 0) {
    mappedLenses.push('Execution Deficit');
  }

  return {
    counterparties: article.sourceOrg || 'Counterparties disclosed in full signal',
    companies: article.sourceOrg ? article.sourceOrg.split('&').map(s => s.trim()).filter(Boolean) : [],
    assetName: article.assetClass || 'Asset details in full signal',
    assetModalityStage: article.assetClass || 'Not disclosed',
    dealType: article.dealStructure || 'Strategic Partnership / Licence',
    developmentStage: 'Stage in full signal',
    territoryPrimary: article.geographicScope || 'Global / Regional',
    territorySummary: article.geographicScope || 'Not disclosed',
    disclosedEconomics: {
      upfront: 'Not disclosed',
      milestones: 'Not disclosed',
      royaltyOrProfitShare: 'Not disclosed',
      sortValueUsdMillions: null
    },
    rightsTransferred: article.dealStructure || 'See full Deal Signal for rights partition',
    rightsRetained: 'Not disclosed',
    responsibilities: {
      development: 'Not disclosed',
      regulatory: 'Not disclosed',
      manufacturing: 'Not disclosed',
      commercialization: 'Not disclosed'
    },
    executionDependency: article.featuredSummary || article.description,
    primaryMechanismCategory: article.mechanism || 'Deal Architecture',
    bdDecisionQuestion: article.useThisWhen || 'How are operating rights, responsibilities, and handoff gates matched to partner capabilities?',
    relatedLenses: mappedLenses,
    year: inferYearFromDate(article.date)
  };
}

/**
 * Resolves a canonical Deal Signal into a strictly public-safe Explorer record.
 * Deliberately ignores `article.internalMetadata` so private editorial fields
 * remain only in the internal data model and are never exposed in public UI.
 */
export function resolveDealExplorerRecord(article: Article): ExplorerDealItem {
  const publicData = article.dealIntelligence || buildFallbackPublicData(article);
  const sourceDisplay =
    article.sourceLabel ||
    [article.sourceOrg, article.sourceDate].filter(Boolean).join(' · ') ||
    article.sourceNote ||
    'Public disclosure cited in full Deal Signal';

  return {
    id: article.id,
    article,
    title: article.title,
    shortTitle: article.shortTitle || article.title,
    date: article.date,
    timestamp: parseArticleDate(article.date),
    sourceUrl: article.sourceUrl,
    sourceDisplay,
    publicData
  };
}

export function getCanonicalExplorerDeals(): ExplorerDealItem[] {
  return DEAL_SIGNALS_DATA.map(resolveDealExplorerRecord);
}

export function formatValueBadge(sortValueUsdMillions: number | null, totalLabel?: string): string {
  if (totalLabel) return totalLabel;
  if (sortValueUsdMillions === null) return 'Financial terms undisclosed / capped';
  if (sortValueUsdMillions >= 1000) {
    const billions = sortValueUsdMillions / 1000;
    return `$${Number.isInteger(billions) ? billions : billions.toFixed(2).replace(/\.?0+$/, '')}B disclosed`;
  }
  return `$${sortValueUsdMillions}M disclosed`;
}
