export interface LinkedExplainer {
  id: string;
  title: string;
}

export type DecisionLensName =
  | 'Approval Gap'
  | 'Execution Deficit'
  | 'Opportunity Creation'
  | 'Route-to-Market Friction'
  | 'Governance Debt'
  | 'Partner Capability Gap';

export interface DealIntelligencePublic {
  counterparties: string;
  companies: string[];
  assetName: string;
  assetModalityStage: string;
  dealType: string;
  developmentStage: string;
  territoryPrimary: string;
  territorySummary: string;
  disclosedEconomics: {
    upfront: string;
    milestones: string;
    royaltyOrProfitShare: string;
    totalValueLabel?: string;
    sortValueUsdMillions: number | null;
  };
  rightsTransferred: string;
  rightsRetained: string;
  responsibilities: {
    development: string;
    regulatory: string;
    manufacturing: string;
    commercialization: string;
  };
  executionDependency: string;
  primaryMechanismCategory: string;
  bdDecisionQuestion: string;
  relatedLenses: DecisionLensName[];
  year: number;
}

export interface DealIntelligenceInternal {
  editorialConfidence?: 'filing-verified' | 'press-release-verified';
  privateDiligenceNotes?: string;
  internalClassificationCode?: string;
}

export interface Article {
  id: string;
  category: string;
  title: string;
  subtitle?: string;
  description: string;
  meta: string;
  author: string;
  readTime: string;
  date: string;
  featuredSummary: string;
  content: string;
  isDealSignal?: boolean;
  mechanism?: string;
  pharmaSignalTake?: string;
  pharmaSignalRead?: string;
  sourceUrl?: string;
  sourceLabel?: string;
  sourceOrg?: string;
  sourceTitle?: string;
  sourceDate?: string;
  useThisWhen?: string;
  linkedExplainers?: LinkedExplainer[];
  tags?: string[];
  sourceNote?: string;
  imageUrl?: string;
  imageUrlLight?: string;
  imageUrlDark?: string;
  imageAlt?: string;
  shortTitle?: string;
  assetClass?: string;
  dealStructure?: string;
  geographicScope?: string;
  principleQuote?: string;
  hideFromHomepage?: boolean;
  isDraft?: boolean;
  dealIntelligence?: DealIntelligencePublic;
  internalMetadata?: DealIntelligenceInternal;
}

export type ActiveTab =
  | 'HOME'
  | 'EXPLAINERS'
  | 'DEAL SIGNALS'
  | 'DEAL INTELLIGENCE'
  | 'NEWSLETTERS'
  | 'LENSES'
  | 'ABOUT'
  | 'NEWSLETTER'
  | '404';

export interface NewsletterSubscriber {
  email: string;
  timestamp: string;
}

