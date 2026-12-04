import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { Article, DecisionLensName } from '../types';
import {
  ExplorerDealItem,
  ExplorerSortOption,
  LENS_ANCHOR_MAP,
  formatValueBadge,
  getCanonicalExplorerDeals
} from '../utils/dealIntelligenceExplorer';

interface DealIntelligenceExplorerProps {
  darkMode: boolean;
  onOpenArticle: (article: Article) => void;
  onBackToDealSignals: () => void;
  onNavigateToLens: (lensAnchor: string) => void;
  onSuggestClick: () => void;
  onSubscribeClick: () => void;
}

export default function DealIntelligenceExplorer({
  darkMode,
  onOpenArticle,
  onBackToDealSignals,
  onNavigateToLens,
  onSuggestClick,
  onSubscribeClick
}: DealIntelligenceExplorerProps) {
  const allItems = useMemo(() => getCanonicalExplorerDeals(), []);

  // Search, Filters, Sort & Expand state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompanyAsset, setSelectedCompanyAsset] = useState('ALL');
  const [selectedDealType, setSelectedDealType] = useState('ALL');
  const [selectedStage, setSelectedStage] = useState('ALL');
  const [selectedTerritory, setSelectedTerritory] = useState('ALL');
  const [selectedMechanism, setSelectedMechanism] = useState('ALL');
  const [selectedLens, setSelectedLens] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [sortBy, setSortBy] = useState<ExplorerSortOption>('NEWEST');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Top Summary metrics (computed dynamically from canonical dataset)
  const summaryStats = useMemo(() => {
    const territories = new Set<string>();
    const mechanisms = new Set<string>();
    const lenses = new Set<DecisionLensName>();

    allItems.forEach((item) => {
      if (item.publicData.territoryPrimary) territories.add(item.publicData.territoryPrimary);
      if (item.publicData.primaryMechanismCategory) mechanisms.add(item.publicData.primaryMechanismCategory);
      item.publicData.relatedLenses.forEach((l) => lenses.add(l));
    });

    return {
      totalDeals: allItems.length,
      territoriesCount: territories.size,
      mechanismsCount: mechanisms.size,
      lensesCount: lenses.size
    };
  }, [allItems]);

  // Filter Option Lists (strictly populated from canonical dataset)
  const filterOptions = useMemo(() => {
    const companyAssetSet = new Set<string>();
    const dealTypes = new Set<string>();
    const stages = new Set<string>();
    const territories = new Set<string>();
    const mechanisms = new Set<string>();
    const lenses = new Set<DecisionLensName>();
    const years = new Set<string>();

    allItems.forEach((item) => {
      item.publicData.companies.forEach((c) => companyAssetSet.add(c));
      if (item.publicData.assetName) companyAssetSet.add(item.publicData.assetName);
      if (item.publicData.dealType) dealTypes.add(item.publicData.dealType);
      if (item.publicData.developmentStage) stages.add(item.publicData.developmentStage);
      if (item.publicData.territoryPrimary) territories.add(item.publicData.territoryPrimary);
      if (item.publicData.primaryMechanismCategory) mechanisms.add(item.publicData.primaryMechanismCategory);
      item.publicData.relatedLenses.forEach((l) => lenses.add(l));
      years.add(String(item.publicData.year));
    });

    return {
      companyAssets: Array.from(companyAssetSet).sort((a, b) => a.localeCompare(b)),
      dealTypes: Array.from(dealTypes).sort((a, b) => a.localeCompare(b)),
      stages: Array.from(stages).sort((a, b) => a.localeCompare(b)),
      territories: Array.from(territories).sort((a, b) => a.localeCompare(b)),
      mechanisms: Array.from(mechanisms).sort((a, b) => a.localeCompare(b)),
      lenses: Array.from(lenses).sort((a, b) => a.localeCompare(b)),
      years: Array.from(years).sort((a, b) => Number(b) - Number(a))
    };
  }, [allItems]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim()) count += 1;
    if (selectedCompanyAsset !== 'ALL') count += 1;
    if (selectedDealType !== 'ALL') count += 1;
    if (selectedStage !== 'ALL') count += 1;
    if (selectedTerritory !== 'ALL') count += 1;
    if (selectedMechanism !== 'ALL') count += 1;
    if (selectedLens !== 'ALL') count += 1;
    if (selectedYear !== 'ALL') count += 1;
    return count;
  }, [
    searchQuery,
    selectedCompanyAsset,
    selectedDealType,
    selectedStage,
    selectedTerritory,
    selectedMechanism,
    selectedLens,
    selectedYear
  ]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCompanyAsset('ALL');
    setSelectedDealType('ALL');
    setSelectedStage('ALL');
    setSelectedTerritory('ALL');
    setSelectedMechanism('ALL');
    setSelectedLens('ALL');
    setSelectedYear('ALL');
  };

  // Filtered + Sorted items
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = allItems.filter((item) => {
      const p = item.publicData;

      if (q) {
        const haystack = [
          item.title,
          item.shortTitle,
          p.counterparties,
          p.assetName,
          p.assetModalityStage,
          p.dealType,
          p.developmentStage,
          p.territoryPrimary,
          p.territorySummary,
          p.primaryMechanismCategory,
          p.executionDependency,
          p.bdDecisionQuestion,
          p.relatedLenses.join(' ')
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (selectedCompanyAsset !== 'ALL') {
        const matchCompany = p.companies.includes(selectedCompanyAsset) || p.assetName === selectedCompanyAsset;
        if (!matchCompany) return false;
      }

      if (selectedDealType !== 'ALL' && p.dealType !== selectedDealType) return false;
      if (selectedStage !== 'ALL' && p.developmentStage !== selectedStage) return false;
      if (selectedTerritory !== 'ALL' && p.territoryPrimary !== selectedTerritory) return false;
      if (selectedMechanism !== 'ALL' && p.primaryMechanismCategory !== selectedMechanism) return false;
      if (selectedLens !== 'ALL' && !p.relatedLenses.includes(selectedLens as DecisionLensName)) return false;
      if (selectedYear !== 'ALL' && String(p.year) !== selectedYear) return false;

      return true;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'DEAL_VALUE') {
        const valA = a.publicData.disclosedEconomics.sortValueUsdMillions;
        const valB = b.publicData.disclosedEconomics.sortValueUsdMillions;
        if (valA !== null && valB !== null && valB !== valA) return valB - valA;
        if (valA !== null && valB === null) return -1;
        if (valA === null && valB !== null) return 1;
        return b.timestamp - a.timestamp;
      }
      if (sortBy === 'COMPANY_AZ') {
        const cmp = a.publicData.counterparties.localeCompare(b.publicData.counterparties);
        if (cmp !== 0) return cmp;
        return b.timestamp - a.timestamp;
      }
      // NEWEST default
      if (b.timestamp !== a.timestamp) return b.timestamp - a.timestamp;
      return a.id.localeCompare(b.id);
    });
  }, [
    allItems,
    searchQuery,
    selectedCompanyAsset,
    selectedDealType,
    selectedStage,
    selectedTerritory,
    selectedMechanism,
    selectedLens,
    selectedYear,
    sortBy
  ]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectClass = `w-full min-h-[44px] px-3 py-2 text-xs font-sans border rounded-none outline-none transition-colors cursor-pointer ${
    darkMode
      ? 'bg-[#061426] border-[#1E3A55] text-[#F8FAFC] focus:border-[#C5A059]'
      : 'bg-white border-[#DDD3C0] text-[#061426] focus:border-[#0B1B2D]'
  }`;

  const labelClass = `block text-[10px] font-mono uppercase tracking-[0.1em] font-bold mb-1.5 ${
    darkMode ? 'text-[#C5A059]' : 'text-[#8C651E]'
  }`;

  return (
    <section
      id="deal-intelligence-explorer"
      className={`py-8 sm:py-12 transition-colors duration-300 border-b ${
        darkMode ? 'bg-[#050F1A] border-white/5 text-[#F8FAFC]' : 'bg-[#FAF7F0] border-[#E5DDD0] text-[#061426]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <div className="mb-5">
          <button
            type="button"
            onClick={onBackToDealSignals}
            className={`inline-flex items-center gap-2 min-h-[44px] pr-3 text-xs font-mono uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
              darkMode ? 'text-[#CBD5E1] hover:text-[#C5A059]' : 'text-slate-600 hover:text-[#061426]'
            }`}
          >
            <ArrowLeft size={13} />
            <span>Back to Deal Signals</span>
          </button>
        </div>

        {/* Masthead Header */}
        <div className="text-left max-w-3xl pb-6 border-b border-[#C5A059]/30">
          <span className="inline-block text-[10.5px] font-mono tracking-[0.14em] text-[#8C651E] dark:text-[#C5A059] uppercase font-bold mb-1.5">
            PHARMASIGNAL DECISION INTELLIGENCE
          </span>
          <h1
            className={`font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12] mb-2.5 ${
              darkMode ? 'text-white' : 'text-[#001B2A]'
            }`}
          >
            Deal Intelligence Explorer
          </h1>
          <div className="h-[2px] w-12 bg-[#C5A059] mb-3" />
          <p
            className={`font-sans text-sm sm:text-[15px] leading-relaxed ${
              darkMode ? 'text-[#CBD5E1]' : 'text-slate-700'
            }`}
          >
            Compare how rights, disclosed economics, operating responsibilities, and execution handoffs are structured across published biopharma transactions.
          </p>
        </div>

        {/* Top Summary Strip */}
        <div
          className={`grid grid-cols-2 lg:grid-cols-4 gap-px border my-6 tabular-nums ${
            darkMode
              ? 'bg-[#1E3A55] border-[#1E3A55]'
              : 'bg-[#E5DDD0] border-[#E5DDD0]'
          }`}
        >
          <div className={`p-4 sm:p-5 text-left flex flex-col justify-between ${darkMode ? 'bg-[#0B1B2D]' : 'bg-white'}`}>
            <div className="text-[10px] font-mono uppercase tracking-[0.12em] font-bold text-[#8C651E] dark:text-[#C5A059] mb-2">
              Total Deals Analysed
            </div>
            <div className={`font-serif text-2xl sm:text-3xl font-bold ${darkMode ? 'text-white' : 'text-[#001B2A]'}`}>
              {summaryStats.totalDeals}
            </div>
          </div>

          <div className={`p-4 sm:p-5 text-left flex flex-col justify-between ${darkMode ? 'bg-[#0B1B2D]' : 'bg-white'}`}>
            <div className="text-[10px] font-mono uppercase tracking-[0.12em] font-bold text-[#8C651E] dark:text-[#C5A059] mb-2">
              Territories Represented
            </div>
            <div className={`font-serif text-2xl sm:text-3xl font-bold ${darkMode ? 'text-white' : 'text-[#001B2A]'}`}>
              {summaryStats.territoriesCount}
            </div>
          </div>

          <div className={`p-4 sm:p-5 text-left flex flex-col justify-between ${darkMode ? 'bg-[#0B1B2D]' : 'bg-white'}`}>
            <div className="text-[10px] font-mono uppercase tracking-[0.12em] font-bold text-[#8C651E] dark:text-[#C5A059] mb-2">
              Primary Mechanisms
            </div>
            <div className={`font-serif text-2xl sm:text-3xl font-bold ${darkMode ? 'text-white' : 'text-[#001B2A]'}`}>
              {summaryStats.mechanismsCount}
            </div>
          </div>

          <div className={`p-4 sm:p-5 text-left flex flex-col justify-between ${darkMode ? 'bg-[#0B1B2D]' : 'bg-white'}`}>
            <div className="text-[10px] font-mono uppercase tracking-[0.12em] font-bold text-[#8C651E] dark:text-[#C5A059] mb-2">
              Decision Lenses
            </div>
            <div className={`font-serif text-2xl sm:text-3xl font-bold ${darkMode ? 'text-white' : 'text-[#001B2A]'}`}>
              {summaryStats.lensesCount}
            </div>
          </div>
        </div>

        {/* Search + Filter Controls + Sort Bar */}
        <div
          className={`p-4 sm:p-6 border mb-6 ${
            darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-[#E5DDD0]'
          }`}
        >
          {/* Row 1: Fast Search + Mobile Filters Toggle + Sort */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search
                size={15}
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search company, asset, territory, mechanism, or lens..."
                aria-label="Search deals by company, asset, territory, mechanism, or lens"
                className={`w-full min-h-[44px] pl-10 pr-10 py-2.5 text-sm font-sans border rounded-none outline-none transition-colors ${
                  darkMode
                    ? 'bg-[#061426] border-[#1E3A55] text-white placeholder:text-slate-400 focus:border-[#C5A059]'
                    : 'bg-[#FBFBFC] border-[#DDD3C0] text-[#061426] placeholder:text-slate-500 focus:border-[#0B1B2D]'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-[#C5A059] cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Mobile Filter Drawer Toggle */}
            <div className="flex items-center justify-between gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className={`flex-1 min-h-[44px] px-4 py-2 border font-mono text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer ${
                  darkMode
                    ? 'bg-[#061426] border-[#1E3A55] text-[#F8FAFC]'
                    : 'bg-[#FAF7F0] border-[#DDD3C0] text-[#061426]'
                }`}
              >
                <SlidersHorizontal size={14} className="text-[#C5A059]" />
                <span>
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
                {mobileFiltersOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            </div>

            {/* Sort Segmented Control */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0">
              <span
                className={`text-[10px] font-mono uppercase tracking-[0.1em] font-bold mr-1 hidden sm:inline ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Sort:
              </span>
              {(
                [
                  { id: 'NEWEST', label: 'Newest' },
                  { id: 'DEAL_VALUE', label: 'Deal Value' },
                  { id: 'COMPANY_AZ', label: 'Company A–Z' }
                ] as const
              ).map((opt) => {
                const isSelected = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`flex-1 sm:flex-initial min-h-[44px] px-3.5 py-2 border font-mono text-[11px] uppercase tracking-wider font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#C5A059] border-[#C5A059] text-[#061426]'
                        : darkMode
                          ? 'bg-[#061426] border-[#1E3A55] text-[#CBD5E1] hover:border-[#C5A059]/60'
                          : 'bg-[#FBFBFC] border-[#DDD3C0] text-slate-700 hover:border-[#0B1B2D]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7 Filter Selects (always visible on lg+, collapsible on mobile/tablet) */}
          <div
            className={`${
              mobileFiltersOpen ? 'grid' : 'hidden lg:grid'
            } grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-4 pt-4 border-t ${
              darkMode ? 'border-[#1E3A55]' : 'border-[#EAE2D3]'
            }`}
          >
            <div>
              <label htmlFor="filter-company-asset" className={labelClass}>
                Company / Asset
              </label>
              <select
                id="filter-company-asset"
                value={selectedCompanyAsset}
                onChange={(e) => setSelectedCompanyAsset(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Companies &amp; Assets</option>
                {filterOptions.companyAssets.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-deal-type" className={labelClass}>
                Deal Type
              </label>
              <select
                id="filter-deal-type"
                value={selectedDealType}
                onChange={(e) => setSelectedDealType(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Deal Types</option>
                {filterOptions.dealTypes.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-stage" className={labelClass}>
                Development Stage
              </label>
              <select
                id="filter-stage"
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Development Stages</option>
                {filterOptions.stages.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-territory" className={labelClass}>
                Territory / Geography
              </label>
              <select
                id="filter-territory"
                value={selectedTerritory}
                onChange={(e) => setSelectedTerritory(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Territories</option>
                {filterOptions.territories.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-mechanism" className={labelClass}>
                Primary BD Mechanism
              </label>
              <select
                id="filter-mechanism"
                value={selectedMechanism}
                onChange={(e) => setSelectedMechanism(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Primary Mechanisms</option>
                {filterOptions.mechanisms.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-lens" className={labelClass}>
                PharmaSignal Decision Lens
              </label>
              <select
                id="filter-lens"
                value={selectedLens}
                onChange={(e) => setSelectedLens(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Decision Lenses</option>
                {filterOptions.lenses.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-year" className={labelClass}>
                Year
              </label>
              <select
                id="filter-year"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Years</option>
                {filterOptions.years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={clearAllFilters}
                disabled={activeFilterCount === 0}
                className={`w-full min-h-[44px] px-4 py-2 border font-mono text-xs uppercase tracking-wider font-bold transition-colors ${
                  activeFilterCount > 0
                    ? darkMode
                      ? 'border-[#C5A059] text-[#C5A059] hover:bg-[#C5A059]/10 cursor-pointer'
                      : 'border-[#0B1B2D] text-[#0B1B2D] hover:bg-slate-100 cursor-pointer'
                    : darkMode
                      ? 'border-[#1E3A55] text-slate-500 cursor-not-allowed opacity-60'
                      : 'border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                }`}
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Result Count + Active Filter Summary */}
          <div
            className={`mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums ${
              darkMode ? 'border-[#1E3A55]/70 text-[#CBD5E1]' : 'border-[#EAE2D3] text-slate-600'
            }`}
          >
            <span>
              Showing <strong className={darkMode ? 'text-white' : 'text-[#061426]'}>{filteredItems.length}</strong> of{' '}
              <strong className={darkMode ? 'text-white' : 'text-[#061426]'}>{allItems.length}</strong> analysed deals
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#8C651E] dark:text-[#C5A059] hover:underline cursor-pointer"
              >
                Reset ({activeFilterCount})
              </button>
            )}
          </div>
        </div>

        {/* Deal Cards List */}
        {filteredItems.length === 0 ? (
          <div
            className={`p-10 text-center border ${
              darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-[#E5DDD0]'
            }`}
          >
            <p className="font-serif text-xl font-bold mb-2">No matching transactions in this filter view</p>
            <p className={`text-sm font-sans mb-5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Adjust one or more filter dimensions or clear filters to review all {allItems.length} published deals.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-[44px] px-5 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-mono text-xs font-bold uppercase tracking-widest cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item: ExplorerDealItem) => {
              const isExpanded = !!expandedIds[item.id];
              const p = item.publicData;

              return (
                <article
                  key={item.id}
                  className={`border transition-colors text-left ${
                    darkMode
                      ? 'bg-[#0B1B2D] border-[#1E3A55] hover:border-[#C5A059]/60'
                      : 'bg-white border-[#E5DDD0] hover:border-[#C5A059]'
                  }`}
                >
                  {/* Compact Header Button (Tap / Click to Expand) */}
                  <button
                    type="button"
                    onClick={() => toggleExpand(item.id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left p-5 sm:p-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059]"
                  >
                    {/* Metadata Line + Date */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#C5A059]/20">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-mono uppercase tracking-[0.08em] font-bold text-[#8C651E] dark:text-[#C5A059]">
                        <span>{p.dealType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{p.territoryPrimary}</span>
                        <span aria-hidden="true">·</span>
                        <span>{p.developmentStage}</span>
                      </div>
                      <span
                        className={`text-[11px] font-mono font-semibold uppercase tracking-wider tabular-nums ${
                          darkMode ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {item.date}
                      </span>
                    </div>

                    {/* Deal Title */}
                    <h2
                      className={`font-serif text-lg sm:text-xl lg:text-[22px] font-bold tracking-tight leading-snug mb-3 ${
                        darkMode ? 'text-white' : 'text-[#001B2A]'
                      }`}
                    >
                      {item.title}
                    </h2>

                    {/* Compact Summary Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs font-sans">
                      <div className="md:col-span-4">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Counterparties
                        </span>
                        <span className={`font-semibold ${darkMode ? 'text-slate-100' : 'text-[#061426]'}`}>
                          {p.counterparties}
                        </span>
                      </div>

                      <div className="md:col-span-5">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Asset / Modality / Stage
                        </span>
                        <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>
                          {p.assetModalityStage}
                        </span>
                      </div>

                      <div className="md:col-span-3">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Disclosed Economics
                        </span>
                        <span className={`font-mono text-[11.5px] font-semibold tabular-nums ${darkMode ? 'text-[#E5B94C]' : 'text-[#8C651E]'}`}>
                          {formatValueBadge(p.disclosedEconomics.sortValueUsdMillions, p.disclosedEconomics.totalValueLabel)}
                        </span>
                      </div>
                    </div>

                    {/* Mechanism + Lens + Expand Affordance Footer */}
                    <div
                      className={`mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
                        darkMode ? 'border-[#1E3A55]/70' : 'border-[#EAE2D3]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10.5px] uppercase tracking-wider">
                        <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>
                          Mechanism: <strong className={darkMode ? 'text-white' : 'text-[#061426]'}>{p.primaryMechanismCategory}</strong>
                        </span>
                        <span aria-hidden="true" className="text-[#C5A059]">·</span>
                        <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>
                          Lens: <strong className="text-[#8C651E] dark:text-[#C5A059]">{p.relatedLenses.join(' / ')}</strong>
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1.5 min-h-[32px] font-mono text-[11px] font-bold uppercase tracking-wider text-[#8C651E] dark:text-[#C5A059]">
                        <span>{isExpanded ? 'Hide Structure' : 'Inspect Structure'}</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </span>
                    </div>
                  </button>

                  {/* Expanded View — Visually Separating DISCLOSED FACTS vs PHARMASIGNAL INTERPRETATION */}
                  {isExpanded && (
                    <div
                      className={`px-5 sm:px-6 pb-6 pt-2 border-t space-y-5 ${
                        darkMode ? 'border-[#1E3A55]' : 'border-[#E5DDD0]'
                      }`}
                    >
                      {/* PANEL 1: DISCLOSED FACTS */}
                      <div
                        className={`p-4 sm:p-5 border ${
                          darkMode ? 'bg-[#061426] border-[#1E3A55]' : 'bg-[#FBFBFC] border-slate-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-4 border-b border-slate-200 dark:border-[#1E3A55]">
                          <span className="text-[11px] font-mono uppercase tracking-[0.14em] font-bold text-[#061426] dark:text-white">
                            DISCLOSED FACTS
                          </span>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Verified Public Terms Only · Undisclosed shown explicitly
                          </span>
                        </div>

                        {/* Core Identity & Territory */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 mb-4 border-b border-slate-200 dark:border-[#1E3A55]/70 text-xs font-sans">
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                              Counterparties
                            </div>
                            <p className={darkMode ? 'text-slate-100 font-medium' : 'text-[#061426] font-medium'}>
                              {p.counterparties}
                            </p>
                          </div>
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                              Asset / Modality / Stage
                            </div>
                            <p className={darkMode ? 'text-slate-200' : 'text-slate-700'}>
                              {p.assetModalityStage}
                            </p>
                          </div>
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                              Territory
                            </div>
                            <p className={darkMode ? 'text-slate-200' : 'text-slate-700'}>
                              {p.territorySummary}
                            </p>
                          </div>
                        </div>

                        {/* Disclosed Economics */}
                        <div className="pb-4 mb-4 border-b border-slate-200 dark:border-[#1E3A55]/70">
                          <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-2.5">
                            Disclosed Economics
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-sans">
                            <div className={`p-3 border ${darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-slate-200'}`}>
                              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                Upfront
                              </div>
                              <div className={`font-medium leading-relaxed tabular-nums ${darkMode ? 'text-slate-100' : 'text-[#061426]'}`}>
                                {p.disclosedEconomics.upfront}
                              </div>
                            </div>
                            <div className={`p-3 border ${darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-slate-200'}`}>
                              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                Milestones
                              </div>
                              <div className={`font-medium leading-relaxed tabular-nums ${darkMode ? 'text-slate-100' : 'text-[#061426]'}`}>
                                {p.disclosedEconomics.milestones}
                              </div>
                            </div>
                            <div className={`p-3 border ${darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-slate-200'}`}>
                              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                Royalty / Profit Share
                              </div>
                              <div className={`font-medium leading-relaxed tabular-nums ${darkMode ? 'text-slate-100' : 'text-[#061426]'}`}>
                                {p.disclosedEconomics.royaltyOrProfitShare}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Rights Transferred vs Retained */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 mb-4 border-b border-slate-200 dark:border-[#1E3A55]/70 text-xs font-sans">
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                              Rights Transferred
                            </div>
                            <p className={`leading-relaxed ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                              {p.rightsTransferred}
                            </p>
                          </div>
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                              Rights Retained
                            </div>
                            <p className={`leading-relaxed ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                              {p.rightsRetained}
                            </p>
                          </div>
                        </div>

                        {/* Functional Responsibilities Matrix */}
                        <div className="pb-4 mb-4 border-b border-slate-200 dark:border-[#1E3A55]/70">
                          <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-2.5">
                            Development / Regulatory / Manufacturing / Commercial Responsibility
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans">
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                                Development
                              </span>
                              <p className={`leading-relaxed ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                {p.responsibilities.development}
                              </p>
                            </div>
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                                Regulatory
                              </span>
                              <p className={`leading-relaxed ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                {p.responsibilities.regulatory}
                              </p>
                            </div>
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                                Manufacturing
                              </span>
                              <p className={`leading-relaxed ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                {p.responsibilities.manufacturing}
                              </p>
                            </div>
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 block mb-0.5">
                                Commercialization
                              </span>
                              <p className={`leading-relaxed ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                {p.responsibilities.commercialization}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Key Handoff / Execution Dependency & Primary Source */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs font-sans">
                          <div className="md:col-span-7">
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                              Key Handoff or Execution Dependency
                            </div>
                            <p className={`leading-relaxed ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                              {p.executionDependency}
                            </p>
                          </div>
                          <div className="md:col-span-5">
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
                              Primary Source
                            </div>
                            {item.sourceUrl ? (
                              <a
                                href={item.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-start gap-1.5 text-xs font-sans font-medium text-[#0A66C2] dark:text-[#60A5FA] hover:underline break-words"
                              >
                                <span>{item.sourceDisplay}</span>
                                <ExternalLink size={12} className="shrink-0 mt-0.5" />
                              </a>
                            ) : (
                              <p className={darkMode ? 'text-slate-300' : 'text-slate-600'}>{item.sourceDisplay}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* PANEL 2: PHARMASIGNAL INTERPRETATION */}
                      <div
                        className={`p-4 sm:p-5 border ${
                          darkMode
                            ? 'bg-[#081B2E] border-[#C5A059]/45'
                            : 'bg-[#FAF7F0] border-[#C5A059]/60'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-4 border-b border-[#C5A059]/30">
                          <span className="text-[11px] font-mono uppercase tracking-[0.14em] font-bold text-[#8C651E] dark:text-[#C5A059]">
                            PHARMASIGNAL INTERPRETATION
                          </span>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Analytical Mechanism Read
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs sm:text-[13px] font-sans">
                          <div className="md:col-span-4">
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#8C651E] dark:text-[#C5A059] mb-1">
                              Primary Value Mechanism
                            </div>
                            <p className={`font-serif text-sm sm:text-base font-bold ${darkMode ? 'text-white' : 'text-[#001B2A]'}`}>
                              {p.primaryMechanismCategory}
                            </p>
                            {item.article.mechanism &&
                              item.article.mechanism.toLowerCase() !== p.primaryMechanismCategory.toLowerCase() && (
                                <p className={`text-xs mt-1 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                                  {item.article.mechanism}
                                </p>
                              )}
                          </div>

                          <div className="md:col-span-5">
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#8C651E] dark:text-[#C5A059] mb-1">
                              BD Decision Question
                            </div>
                            <p className={`font-serif text-sm italic leading-relaxed ${darkMode ? 'text-slate-100' : 'text-[#061426]'}`}>
                              {p.bdDecisionQuestion}
                            </p>
                          </div>

                          <div className="md:col-span-3">
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#8C651E] dark:text-[#C5A059] mb-1.5">
                              Related PharmaSignal Lens
                            </div>
                            <div className="flex flex-col items-start gap-1.5">
                              {p.relatedLenses.map((lens) => (
                                <button
                                  key={lens}
                                  type="button"
                                  onClick={() => onNavigateToLens(LENS_ANCHOR_MAP[lens])}
                                  className={`inline-flex items-center gap-1.5 min-h-[32px] text-left font-mono text-[11px] font-bold uppercase tracking-wider underline underline-offset-4 cursor-pointer transition-colors ${
                                    darkMode
                                      ? 'text-[#E5B94C] hover:text-white'
                                      : 'text-[#061426] hover:text-[#8C651E]'
                                  }`}
                                >
                                  <Compass size={12} className="text-[#C5A059] shrink-0" />
                                  <span>{lens}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Actions Footer */}
                        <div className="mt-5 pt-4 border-t border-[#C5A059]/25 flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => toggleExpand(item.id)}
                            className={`min-h-[44px] px-4 py-2 border font-mono text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors ${
                              darkMode
                                ? 'border-[#1E3A55] text-slate-300 hover:border-[#C5A059]'
                                : 'border-[#DDD3C0] text-slate-700 hover:border-[#0B1B2D]'
                            }`}
                          >
                            Collapse
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenArticle(item.article)}
                            className="min-h-[44px] px-5 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Read Full Deal Signal</span>
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Editorial CTAs */}
        <div
          className={`mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-8 ${
            darkMode ? 'border-[#1E3A55]' : 'border-[#E5DDD0]'
          }`}
        >
          <div
            className={`p-6 border flex flex-col justify-between text-left ${
              darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-[#E5DDD0]'
            }`}
          >
            <div>
              <span className="block text-[10px] font-mono uppercase tracking-[0.12em] font-bold text-[#8C651E] dark:text-[#C5A059] mb-1.5">
                DEAL DESK SUBMISSIONS
              </span>
              <h3 className={`font-serif text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-[#001B2A]'}`}>
                See a deal worth deconstructing?
              </h3>
              <p className={`text-xs sm:text-sm font-sans mb-5 leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Nominate a licensing transaction, co-development alliance, or manufacturing transfer for structural review.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onSuggestClick}
                className="min-h-[44px] px-5 py-2.5 border border-[#C5A059] text-[#8C651E] dark:text-[#C5A059] hover:bg-[#C5A059] hover:text-[#061426] font-mono text-xs tracking-widest font-bold uppercase transition-colors cursor-pointer"
              >
                Suggest a Deal Signal
              </button>
            </div>
          </div>

          <div
            className={`p-6 border flex flex-col justify-between text-left ${
              darkMode ? 'bg-[#081B2E] border-[#C5A059]/40' : 'bg-[#061426] border-[#061426] text-white'
            }`}
          >
            <div>
              <span className="block text-[10px] font-mono uppercase tracking-[0.12em] font-bold text-[#C5A059] mb-1.5">
                PHARMASIGNAL DECISION BRIEF
              </span>
              <h3 className="font-serif text-xl font-bold text-white mb-2">
                Get the PharmaSignal Decision Brief — every two weeks.
              </h3>
              <p className="text-xs sm:text-sm font-sans text-slate-300 mb-5 leading-relaxed">
                Concise structural briefings on rights allocation, partner capabilities, and execution risk across biopharma BD.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onSubscribeClick}
                className="min-h-[44px] px-5 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-mono text-xs tracking-widest font-bold uppercase transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Subscribe Free</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
