import { useState, useEffect, useMemo, FormEvent, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  Linkedin, 
  Rss,
  CheckCircle2,
  Clock,
  FileText,
  Radio,
  Compass,
  BookOpen,
  Activity,
  Layers,
  Shield,
  Target,
  Users,
  Sparkles,
  ExternalLink,
  X,
  FileDown
} from 'lucide-react';

import { EXPLAINERS_DATA, DEAL_SIGNALS_DATA, ALL_ARTICLES, DRAFT_EXPLAINERS_DATA, parseArticleDate } from './articlesData';
import { ActiveTab, Article } from './types';
import Navigation from './components/Navigation';
import { PolicyTab } from './components/PolicyModal';
import ApprovalGapDiagram from './components/ApprovalGapDiagram';
import HeroMechanismDiagram from './components/HeroMechanismDiagram';
import SuggestDealModal from './components/SuggestDealModal';
import ExecutiveBriefingBox from './components/ExecutiveBriefingBox';
import ArticleModal from './components/ArticleModal';
import { PolicyModal } from './components/PolicyModal';
import AboutPage from './components/AboutPage';
import NotFoundPage from './components/NotFoundPage';
import SampleBriefingModal from './components/SampleBriefingModal';
import NewslettersPage from './components/NewslettersPage';
import { BriefingIssueKey, MONTHLY_NEWSLETTER_EDITIONS } from './utils/newslettersArchiveData';
import { downloadNewsletterPdf } from './utils/newsletterPdfGenerator';
import { useAuth } from './context/AuthContext';
import SubscriberAuthModal, { GoogleLogoIcon } from './components/SubscriberAuthModal';

// Lazily load secondary pages with retry
const LensesPage = lazy(() => import('./components/LensesPage'));
const LinkedInCarouselModal = lazy(() => import('./components/LinkedInCarouselModal'));
const DealIntelligenceExplorer = lazy(() => import('./components/DealIntelligenceExplorer'));

export type DealCategoryFilter = 
  | 'ALL' 
  | 'COMMERCIAL_ARCHITECTURE' 
  | 'NEWCO_CREATION' 
  | 'UPSTREAM_DISCOVERY'
  | 'OPPORTUNITY_CREATION' 
  | 'TERRITORIAL_ARCHITECTURE' 
  | 'COMMERCIAL_SCALE' 
  | 'OPTIONS_ACCESS';

export const getCategoryBadgeClass = (category: string = '') => {
  const cat = category.toUpperCase();
  if (cat.includes('OPPORTUNITY') || cat.includes('CREATION') || cat.includes('NEWCO')) {
    return 'badge-category-opportunity';
  }
  if (cat.includes('SCALE') || cat.includes('MANUFACTURING') || cat.includes('TECH TRANSFER') || cat.includes('CELL & GENE')) {
    return 'badge-category-scale';
  }
  if (cat.includes('DEFICIT') || cat.includes('FAILURE') || cat.includes('RISK') || cat.includes('GAP') || cat.includes('TERMINATION')) {
    return 'badge-category-risk';
  }
  return 'badge-category-licensing';
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('HOME');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [carouselArticle, setCarouselArticle] = useState<Article | null>(null);
  const [suggestModalOpen, setSuggestModalOpen] = useState(false);
  
  // Canonical publication date sorting (newest first, with deterministic tie-break)
  const sortedDealSignals = useMemo(() => {
    return [...DEAL_SIGNALS_DATA].sort((a, b) => {
      const diff = parseArticleDate(b.date) - parseArticleDate(a.date);
      if (diff !== 0) return diff;
      return a.id.localeCompare(b.id);
    });
  }, []);

  // Canonical publication date sorting for Explainers (newest first, with deterministic tie-break)
  const sortedExplainers = useMemo(() => {
    return [...EXPLAINERS_DATA].sort((a, b) => {
      const diff = parseArticleDate(b.date) - parseArticleDate(a.date);
      if (diff !== 0) return diff;
      return a.id.localeCompare(b.id);
    });
  }, []);

  // Curated Homepage Featured Explainers (manual selection of 3 core authority explainers, independent of archive chronological sort)
  const homepageFeaturedExplainers = useMemo(() => {
    const curatedIds = [
      'opportunity-creation-processing',
      'execution-deficit',
      'biggest-partner-not-always-best-partner'
    ];
    return curatedIds
      .map(id => EXPLAINERS_DATA.find(e => e.id === id))
      .filter((e): e is Article => Boolean(e));
  }, []);

  const publishedDealsCount = DEAL_SIGNALS_DATA.length;
  
  // Policy Modal state
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [policyTab, setPolicyTab] = useState<PolicyTab>('privacy');
  const [sampleBriefingOpen, setSampleBriefingOpen] = useState(false);
  const [newsletterInitialIssue, setNewsletterInitialIssue] = useState<BriefingIssueKey>('NOV_2026');
  const [homePdfDownloaded, setHomePdfDownloaded] = useState(false);
  const [draftTrayDismissed, setDraftTrayDismissed] = useState(false);

  const isPreviewEnv = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const h = window.location.hostname;
    const p = new URLSearchParams(window.location.search);
    return (
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h.includes('ais-dev-') ||
      h.includes('ais-pre-') ||
      p.has('preview') ||
      p.has('draft')
    );
  }, []);

  const { subscriber, authLoading, authError, signInWithGoogle, signInAsIndividual } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [newsEmail, setNewsEmail] = useState('');
  const [subscribedMessage, setSubscribedMessage] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const [earlyEmail, setEarlyEmail] = useState('');
  const [earlySubscribedMessage, setEarlySubscribedMessage] = useState(false);
  const [earlySubscribing, setEarlySubscribing] = useState(false);
  const [earlySubscribeError, setEarlySubscribeError] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const userTheme = localStorage.getItem('pharmasignal_theme');
      return userTheme === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (darkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('pharmasignal_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('pharmasignal_theme', 'light');
      }
      localStorage.removeItem('pharmasignal_darkmode');
    } catch (e) {
      console.error(e);
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  const openPolicy = (tab: PolicyTab) => {
    setPolicyTab(tab);
    setPolicyModalOpen(true);
    window.history.pushState(null, '', `?policy=${tab}`);
  };

  const closePolicy = () => {
    setPolicyModalOpen(false);
    if (selectedArticle) {
      const prefix = selectedArticle.isDealSignal ? '/deal-signals' : '/explainers';
      window.history.pushState(null, '', `${prefix}/${selectedArticle.id}`);
    } else if (activeTab === 'DEAL INTELLIGENCE') {
      window.history.pushState(null, '', '/deal-intelligence');
    } else if (activeTab === 'DEAL SIGNALS') {
      window.history.pushState(null, '', '/deal-signals');
    } else if (activeTab === 'EXPLAINERS') {
      window.history.pushState(null, '', '/explainers');
    } else if (activeTab === 'NEWSLETTERS') {
      window.history.pushState(null, '', '/newsletters');
    } else if (activeTab === 'LENSES') {
      window.history.pushState(null, '', '/lenses');
    } else {
      window.history.pushState(null, '', '/');
    }
  };

  // Safe article lookups
  const annualReview2026Article = EXPLAINERS_DATA.find(a => a.id === '7-pharma-bd-trends-that-defined-2026') || EXPLAINERS_DATA[0];
  const approvalGapArticle = EXPLAINERS_DATA.find(a => a.id === 'the-approval-gap') || EXPLAINERS_DATA[0];
  const executionDeficitArticle = EXPLAINERS_DATA.find(a => a.id === 'execution-deficit') || EXPLAINERS_DATA[1];
  const opportunityCreationArticle = EXPLAINERS_DATA.find(a => a.id === 'opportunity-creation-processing') || EXPLAINERS_DATA[2];
  const dealFailuresArticle = EXPLAINERS_DATA.find(a => a.id === 'deal-failures') || EXPLAINERS_DATA[3] || EXPLAINERS_DATA[0];
  const evidenceMaturityArticle = EXPLAINERS_DATA.find(a => a.id === 'evidence-maturity') || EXPLAINERS_DATA[4] || EXPLAINERS_DATA[0];
  const bioconDealSignal = DEAL_SIGNALS_DATA.find(d => d.id === 'biocon-brazil-pertuzumab-market-access') || DEAL_SIGNALS_DATA[0];
  const kaigeneDealSignal = DEAL_SIGNALS_DATA.find(d => d.id === 'kaigene-taisho-japan-licensing') || DEAL_SIGNALS_DATA[0];

  // Custom routing functions to support clean, deep-linked browser URLs for articles & pages
  const openArticle = (art: Article) => {
    setSelectedArticle(art);
    const prefix = art.isDealSignal ? '/deal-signals' : '/explainers';
    window.history.pushState(null, '', `${prefix}/${art.id}`);
  };

  const closeArticle = () => {
    setSelectedArticle(null);
    if (activeTab === 'DEAL INTELLIGENCE' || window.location.pathname.startsWith('/deal-intelligence')) {
      window.history.pushState(null, '', '/deal-intelligence');
    } else if (activeTab === 'DEAL SIGNALS' || window.location.pathname.startsWith('/deal-signals')) {
      window.history.pushState(null, '', '/deal-signals');
    } else if (activeTab === 'EXPLAINERS' || window.location.pathname.startsWith('/explainers')) {
      window.history.pushState(null, '', '/explainers');
    } else if (activeTab === 'NEWSLETTERS' || window.location.pathname.startsWith('/newsletters')) {
      window.history.pushState(null, '', '/newsletters');
    } else if (activeTab === 'LENSES' || window.location.pathname.startsWith('/lenses')) {
      window.history.pushState(null, '', '/lenses');
    } else {
      window.history.pushState(null, '', '/');
    }
  };

  const navigateToNewsletters = (issue: BriefingIssueKey = 'NOV_2026') => {
    setNewsletterInitialIssue(issue);
    setActiveTab('NEWSLETTERS');
    const slug = MONTHLY_NEWSLETTER_EDITIONS[issue].urlSlug;
    window.history.pushState(null, '', `/newsletters?issue=${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToDealIntelligence = () => {
    setSelectedArticle(null);
    setActiveTab('DEAL INTELLIGENCE');
    window.history.pushState(null, '', '/deal-intelligence');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHomePdfDownload = () => {
    downloadNewsletterPdf('NOV_2026');
    setHomePdfDownloaded(true);
    setTimeout(() => setHomePdfDownloaded(false), 2400);
  };

  const navigateToLenses = (lensAnchor?: string) => {
    setActiveTab('LENSES');
    window.history.pushState(null, '', lensAnchor ? `/lenses#${lensAnchor}` : '/lenses');
    if (lensAnchor) {
      setTimeout(() => {
        const el = document.getElementById(lensAnchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // URL Deep-linking Route Handler (supports pathname, query params ?deal=/?article=/?policy=, and hash)
  useEffect(() => {
    const handleUrlRoute = () => {
      const path = window.location.pathname;
      const searchParams = new URLSearchParams(window.location.search);
      const hash = window.location.hash;

      // 0. Check Policy Query Parameters (e.g. ?policy=privacy | terms | editorial | cookies)
      const queryPolicy = searchParams.get('policy');
      if (queryPolicy && ['privacy', 'terms', 'editorial', 'cookies'].includes(queryPolicy)) {
        setPolicyTab(queryPolicy as PolicyTab);
        setPolicyModalOpen(true);
      }

      // 0b. Helper for Slug & Alias Resolution
      const findArticleBySlugOrId = (idOrSlug: string) => {
        if (idOrSlug === 'biocon-brazil-pertuzumab-market-access-partnership' || idOrSlug === 'biocon-brazil-pertuzumab-market-access') {
          return ALL_ARTICLES.find(a => a.id === 'biocon-brazil-pertuzumab-market-access' || a.id === 'biocon-brazil-pertuzumab-market-access-partnership');
        }
        if (idOrSlug === 'capability-to-obligation-lens' || idOrSlug === 'capability-to-obligation' || idOrSlug === 'partner-capability-matters-more-than-partner-size') {
          return ALL_ARTICLES.find(a => a.id === 'biggest-partner-not-always-best-partner');
        }
        if (idOrSlug === 'hengrui-novo' || idOrSlug === 'hengrui-novo-territorial-boundary' || idOrSlug === 'hengrui-novo-hrs1596') {
          return ALL_ARTICLES.find(a => a.id === 'hengrui-novo-hrs1596-territorial-boundary');
        }
        if (idOrSlug === 'biohaven-ono' || idOrSlug === 'biohaven-ono-mode' || idOrSlug === 'biohaven-ono-bhv-1300' || idOrSlug === 'biohaven-ono-mode-degrader') {
          return ALL_ARTICLES.find(a => a.id === 'biohaven-ono-mode-degrader-licensing');
        }
        if (idOrSlug === 'ocugen-roots' || idOrSlug === 'ocugen-roots-mena' || idOrSlug === 'ocu400' || idOrSlug === 'ocugen-roots-ocu400' || idOrSlug === 'ocugen-roots-ocu400-mena-execution') {
          return ALL_ARTICLES.find(a => a.id === 'ocugen-roots-ocu400-mena-execution');
        }
        if (idOrSlug === 'synact-hipolabor' || idOrSlug === 'synact-hipolabor-brazil' || idOrSlug === 'synact-hipolabor-dengue' || idOrSlug === 'resomelagon-dengue' || idOrSlug === 'synact-hipolabor-brazil-dengue-shared-economics') {
          return ALL_ARTICLES.find(a => a.id === 'synact-hipolabor-brazil-dengue-shared-economics');
        }
        return ALL_ARTICLES.find(a => a.id === idOrSlug);
      };

      // 0c. Check Carousel / LinkedIn Share Query Parameters (e.g. ?carousel=... or ?share=...)
      const queryCarouselId = searchParams.get('carousel') || searchParams.get('share');
      if (queryCarouselId) {
        const found = findArticleBySlugOrId(queryCarouselId);
        if (found) {
          setCarouselArticle(found);
          setActiveTab(found.isDealSignal ? 'DEAL SIGNALS' : 'EXPLAINERS');
          return;
        }
      }

      // 0d. Check LinkedIn Newsletter / Decision Brief Query Parameter
      const queryNewsletter = searchParams.get('newsletter') || searchParams.get('briefing');
      if (queryNewsletter) {
        setSampleBriefingOpen(true);
      }

      // 1. Check Query Parameters (e.g. ?draft=... or ?deal=... or ?article=... or ?explainer=... or ?id=...)
      const queryDraftId = searchParams.get('draft');
      if (queryDraftId) {
        const draftFound = DRAFT_EXPLAINERS_DATA.find(a => a.id === queryDraftId);
        if (draftFound) {
          setSelectedArticle(draftFound);
          setActiveTab('EXPLAINERS');
          return;
        }
      }

      const queryArticleId = searchParams.get('deal') || searchParams.get('article') || searchParams.get('explainer') || searchParams.get('id');
      if (queryArticleId) {
        const found = findArticleBySlugOrId(queryArticleId) || DRAFT_EXPLAINERS_DATA.find(a => a.id === queryArticleId);
        if (found) {
          setSelectedArticle(found);
          setActiveTab(found.isDealSignal ? 'DEAL SIGNALS' : 'EXPLAINERS');
          return;
        }
      }

      // 2. Check Hash Routing (e.g. #/deal-signals/..., #/explainers/..., #deal=...)
      if (hash) {
        const cleanHash = hash.replace(/^#\/?/, '');
        const hashMatch = cleanHash.match(/^(?:deal-signals|explainers|article)\/([a-zA-Z0-9_-]+)/);
        if (hashMatch) {
          const found = findArticleBySlugOrId(hashMatch[1]);
          if (found) {
            setSelectedArticle(found);
            setActiveTab(found.isDealSignal ? 'DEAL SIGNALS' : 'EXPLAINERS');
            return;
          }
        }
      }

      // 3. Check Standard Path Routing
      if (path === '/about' || path.startsWith('/about')) {
        setActiveTab('ABOUT');
        setSelectedArticle(null);
        return;
      }

      if (path === '/deal-intelligence' || path.startsWith('/deal-intelligence')) {
        setActiveTab('DEAL INTELLIGENCE');
        setSelectedArticle(null);
        return;
      }

      if (path === '/deal-signals') {
        setActiveTab('DEAL SIGNALS');
        setSelectedArticle(null);
        return;
      }

      if (path === '/explainers') {
        setActiveTab('EXPLAINERS');
        setSelectedArticle(null);
        return;
      }

      if (
        path === '/newsletters' ||
        path.startsWith('/newsletters') ||
        path === '/briefings' ||
        path.startsWith('/briefings')
      ) {
        const issueParam = (searchParams.get('issue') || '').toLowerCase();
        if (issueParam === 'august-2026' || issueParam === 'aug-2026') {
          setNewsletterInitialIssue('AUG_2026');
        } else if (issueParam === 'september-2026' || issueParam === 'sep-2026') {
          setNewsletterInitialIssue('SEP_2026');
        } else if (issueParam === 'october-2026' || issueParam === 'oct-2026') {
          setNewsletterInitialIssue('OCT_2026');
        } else {
          setNewsletterInitialIssue('NOV_2026');
        }
        setActiveTab('NEWSLETTERS');
        setSelectedArticle(null);
        return;
      }

      if (path === '/lenses' || path.startsWith('/lenses')) {
        setActiveTab('LENSES');
        setSelectedArticle(null);
        return;
      }

      const explainerMatch = path.match(/^\/explainers\/([a-zA-Z0-9_-]+)/);
      if (explainerMatch) {
        const articleId = explainerMatch[1];
        const found = ALL_ARTICLES.find(a => a.id === articleId) || DRAFT_EXPLAINERS_DATA.find(a => a.id === articleId);
        if (found) {
          setSelectedArticle(found);
          setActiveTab('EXPLAINERS');
          return;
        }
      }

      const dealMatch = path.match(/^\/deal-signals\/([a-zA-Z0-9_-]+)/);
      if (dealMatch) {
        const articleId = dealMatch[1];
        const found = findArticleBySlugOrId(articleId);
        if (found) {
          setSelectedArticle(found);
          setActiveTab('DEAL SIGNALS');
          return;
        }
      }

      if (path === '/' || path === '') {
        setActiveTab('HOME');
        setSelectedArticle(null);
        return;
      }

      // Unrecognized path fallback to 404
      setActiveTab('404');
      setSelectedArticle(null);
    };

    handleUrlRoute();
    window.addEventListener('popstate', handleUrlRoute);
    window.addEventListener('hashchange', handleUrlRoute);
    return () => {
      window.removeEventListener('popstate', handleUrlRoute);
      window.removeEventListener('hashchange', handleUrlRoute);
    };
  }, []);

  // Smooth scroll helpers
  const scrollToSection = (id: string) => {
    if (activeTab !== 'HOME') {
      setActiveTab('HOME');
      window.history.pushState(null, '', '/');
    }
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  };

  // Subscribe Handler
  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const emailToSubmit = newsEmail.trim();
    if (!emailToSubmit || !emailToSubmit.includes('@')) {
      setSubscribeError('Please enter a valid work email address.');
      return;
    }

    setSubscribing(true);
    setSubscribeError(null);

    const ok = await signInAsIndividual(emailToSubmit);
    if (ok) {
      setNewsEmail('');
      setSubscribedMessage(true);
      setTimeout(() => {
        setSubscribedMessage(false);
      }, 8000);
    } else {
      setSubscribeError('Could not process subscription. Please try again.');
    }
    setSubscribing(false);
  };

  // Early Subscribe Handler
  const handleEarlySubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const emailToSubmit = earlyEmail.trim();
    if (!emailToSubmit || !emailToSubmit.includes('@')) {
      setEarlySubscribeError('Please enter a valid work email address.');
      return;
    }

    setEarlySubscribing(true);
    setEarlySubscribeError(null);

    const ok = await signInAsIndividual(emailToSubmit);
    if (ok) {
      setEarlyEmail('');
      setEarlySubscribedMessage(true);
      setTimeout(() => {
        setEarlySubscribedMessage(false);
      }, 8000);
    } else {
      setEarlySubscribeError('Could not process subscription. Please try again.');
    }
    setEarlySubscribing(false);
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-[#C5A059] selection:text-[#061426] transition-colors duration-300 ${
      darkMode ? 'bg-[#061426] text-[#F8FAFC]' : 'bg-[#FBFBFC] text-[#061426]'
    }`}>
      
      {/* 1. Header / Navigation */}
      <Navigation 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onSubscribeClick={() => scrollToSection('subscribe-section')}
        onSignInClick={() => setAuthModalOpen(true)}
        onSuggestClick={() => setSuggestModalOpen(true)}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

      {/* Main Content Router */}
      {activeTab === 'ABOUT' ? (
        /* Dedicated /about Page */
        <AboutPage 
          darkMode={darkMode} 
          setActiveTab={setActiveTab} 
          openSubscription={() => scrollToSection('subscribe-section')}
        />
      ) : activeTab === '404' ? (
        /* Dedicated 404 Page */
        <NotFoundPage 
          darkMode={darkMode} 
          setActiveTab={setActiveTab} 
        />
      ) : activeTab === 'NEWSLETTERS' ? (
        /* Dedicated /newsletters Page (Monthwise Newsletters & Comparative Tables) */
        <NewslettersPage
          darkMode={darkMode}
          initialIssue={newsletterInitialIssue}
          onSelectArticle={openArticle}
          onOpenCarousel={(article) => setCarouselArticle(article)}
          onSubscribeClick={() => scrollToSection('subscribe-section')}
        />
      ) : activeTab === 'LENSES' ? (
        /* Dedicated /lenses Page */
        <Suspense fallback={<div className="min-h-screen py-16 flex items-center justify-center font-mono text-xs text-brand-gold">Loading lenses...</div>}>
          <LensesPage 
            darkMode={darkMode} 
            openArticle={openArticle}
            explainers={EXPLAINERS_DATA}
            dealSignals={DEAL_SIGNALS_DATA}
          />
        </Suspense>
      ) : activeTab === 'DEAL INTELLIGENCE' ? (
        /* Dedicated /deal-intelligence Decision Explorer */
        <Suspense fallback={<div className="min-h-screen py-16 flex items-center justify-center font-mono text-xs text-brand-gold">Loading Deal Intelligence Explorer...</div>}>
          <DealIntelligenceExplorer
            darkMode={darkMode}
            onOpenArticle={openArticle}
            onBackToDealSignals={() => {
              setActiveTab('DEAL SIGNALS');
              window.history.pushState(null, '', '/deal-signals');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateToLens={(anchor) => navigateToLenses(anchor)}
            onSuggestClick={() => setSuggestModalOpen(true)}
            onSubscribeClick={() => scrollToSection('subscribe-section')}
          />
        </Suspense>
      ) : activeTab === 'DEAL SIGNALS' ? (
        /* Dedicated Deal Signals Listing View */
        <section 
          id="deal-signals-page"
          className={`py-8 sm:py-12 transition-colors duration-300 border-b ${
            darkMode ? 'bg-[#050F1A] border-white/5' : 'bg-[#FAF7F0] border-[#E5DDD0]'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 sm:mb-10 pb-5 border-b border-brand-gold/20">
              <div className="text-left max-w-3xl">
                <span className="inline-block text-[10px] font-mono tracking-widest text-brand-gold-antique dark:text-brand-gold uppercase font-bold mb-1">
                  PUBLISHED DEAL ANALYSES · DEAL MECHANISMS
                </span>
                <h1 className={`font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-1.5 ${
                  darkMode ? 'text-white' : 'text-[#001B2A]'
                }`}>
                  Deal Signals
                </h1>
                <div className="h-[2px] w-10 bg-brand-gold mb-2.5" />
                <p className={`font-serif text-xs sm:text-sm leading-relaxed ${
                  darkMode ? 'text-white/85' : 'text-brand-charcoal/85'
                }`}>
                  A PharmaSignal filter on pharma BD deals, partnerships and licensing activity — focused on what each deal reveals about execution, market access, partner capability and value creation.
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={navigateToDealIntelligence}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-3 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <span>Explore Deal Intelligence →</span>
                </button>
              </div>
            </div>

            {/* Grid displaying all published Deal Cards (canonical newest-first) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-stretch">
              {sortedDealSignals.map((deal) => (
                      <div 
                        key={deal.id}
                        className={`overflow-hidden border transition-all duration-300 flex flex-col justify-between text-left rounded-none h-full shadow-sm ${
                          darkMode 
                            ? 'bg-[#0B1B2D] border-white/10 hover:border-brand-gold/45' 
                            : 'bg-white border-[#E5DDD0] hover:border-brand-gold/60'
                        }`}
                      >
                        <div className="p-4 sm:p-5 pb-2.5">
                          <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-brand-gold/10">
                            <span className={`inline-block text-[9.5px] font-mono tracking-[0.12em] font-bold uppercase px-2 py-0.5 border ${getCategoryBadgeClass(deal.category)}`}>
                              {deal.category}
                            </span>
                            <span className="text-[10px] font-mono text-brand-gold-antique/85 dark:text-brand-gold/80 tracking-wider font-semibold tnum tabular-nums">
                              {deal.date}
                            </span>
                          </div>
                          
                          <h2 
                            onClick={() => openArticle(deal)}
                            className={`font-serif text-base sm:text-lg font-bold tracking-tight hover:text-brand-gold cursor-pointer transition-colors leading-snug ${
                              darkMode ? 'text-white' : 'text-[#001B2A]'
                            }`}
                          >
                            {deal.shortTitle || deal.title}
                          </h2>
                        </div>

                        {deal.imageUrl && (
                          <div 
                            className="w-full aspect-[16/9] overflow-hidden bg-brand-deep border-y border-brand-gold/20 relative group cursor-pointer" 
                            onClick={() => openArticle(deal)}
                          >
                            <img 
                              src={darkMode ? (deal.imageUrlDark || deal.imageUrl) : (deal.imageUrlLight || deal.imageUrl)} 
                              alt={deal.shortTitle || deal.title}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute top-2 right-2 bg-[#050F1A]/90 border border-brand-gold/40 px-1.5 py-0.5 text-[8px] font-mono font-bold tracking-widest text-brand-gold uppercase">
                              EDITORIAL DIAGRAM
                            </div>
                          </div>
                        )}

                        <div className="p-4 sm:p-5 pt-3 flex-1 flex flex-col justify-between">
                          <div>
                            {/* Tags */}
                            <div className="flex flex-wrap items-center gap-1.5 mb-2">
                              {(deal.tags || ['Licensing', 'Commercialization']).slice(0, 3).map((tag, tIdx) => (
                                <span 
                                  key={tIdx}
                                  className={`text-[9px] font-mono tracking-wider font-medium px-1.5 py-0.5 border ${
                                    darkMode 
                                      ? 'bg-white/[0.04] text-white/70 border-white/10' 
                                      : 'bg-brand-gold/5 text-brand-charcoal/80 border-[#E5DDD0]'
                                  }`}
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>

                            {/* Summary */}
                            <p className={`font-sans text-xs leading-relaxed mb-2.5 ${
                              darkMode ? 'text-white/80' : 'text-brand-charcoal/85'
                            }`}>
                              {deal.featuredSummary || deal.description}
                            </p>
                          </div>
                          
                          <div className="pt-2.5 border-t border-brand-gold/10 flex flex-wrap items-center justify-between gap-2 mt-auto">
                            <div className="flex items-center gap-2.5">
                              <span className="flex items-center gap-1 text-[9.5px] font-mono text-brand-gold-antique dark:text-brand-gold font-bold uppercase tnum tabular-nums">
                                <Clock size={10} strokeWidth={2.5} /> {deal.readTime}
                              </span>
                              <button
                                onClick={() => setCarouselArticle(deal)}
                                className="flex items-center gap-1 text-[9.5px] font-mono tracking-wider font-semibold text-[#0A66C2] hover:text-white transition-colors cursor-pointer border border-[#0A66C2]/40 hover:border-[#0A66C2] px-2 py-0.5 bg-[#0A66C2]/10"
                                title="Export LinkedIn Carousel"
                              >
                                <Linkedin size={10} fill="currentColor" />
                                <span>Carousel</span>
                              </button>
                            </div>
                            <button
                              onClick={() => openArticle(deal)}
                              className="px-3.5 py-1.5 bg-brand-gold hover:bg-brand-gold-hover text-brand-primary font-sans text-xs tracking-widest font-bold uppercase transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                            >
                              Read Deal Signal <ArrowRight size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
            </div>
          </div>
        </section>
      ) : activeTab === 'EXPLAINERS' ? (
        /* Dedicated Strategic Explainers Archive Page */
        <section 
          id="explainers-page"
          className={`py-8 sm:py-12 transition-colors duration-300 border-b ${
            darkMode ? 'bg-[#050F1A] border-white/5' : 'bg-[#FAF7F0] border-[#E5DDD0]'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-left max-w-3xl mb-8 sm:mb-10 pb-4 border-b border-brand-gold/20">
              <span className="inline-block text-[10px] font-mono tracking-widest text-brand-gold-antique dark:text-brand-gold uppercase font-bold mb-1">
                PUBLISHED STRATEGIC EXPLAINERS · {sortedExplainers.length} EXPLAINERS (SORTED BY DATE)
              </span>
              <h1 className={`font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-1.5 ${
                darkMode ? 'text-white' : 'text-[#001B2A]'
              }`}>
                Strategic Explainers
              </h1>
              <div className="h-[2px] w-10 bg-brand-gold mb-2.5" />
              <p className={`font-serif text-xs sm:text-sm leading-relaxed ${
                darkMode ? 'text-white/85' : 'text-brand-charcoal/85'
              }`}>
                In-depth structural briefings on recurring deal dynamics, post-signature execution, partner capability, and upstream opportunity creation.
              </p>
            </div>

            {/* Grid displaying all published Explainers (canonical newest-first) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-stretch">
              {sortedExplainers.map((explainer) => (
                <div 
                  key={explainer.id}
                  className={`overflow-hidden border transition-all duration-300 flex flex-col justify-between text-left rounded-none h-full shadow-sm ${
                    darkMode 
                      ? 'bg-[#0B1B2D] border-white/10 hover:border-brand-gold/45' 
                      : 'bg-white border-[#E5DDD0] hover:border-brand-gold/60'
                  }`}
                >
                  <div className="p-4 sm:p-5 pb-2.5">
                    <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-brand-gold/10">
                      <span className={`inline-block text-[9.5px] font-mono tracking-[0.12em] font-bold uppercase px-2 py-0.5 border ${getCategoryBadgeClass(explainer.category)}`}>
                        {explainer.category}
                      </span>
                      <span className="text-[10px] font-mono text-brand-gold-antique/85 dark:text-brand-gold/80 tracking-wider font-semibold tnum tabular-nums">
                        {explainer.date}
                      </span>
                    </div>
                    
                    <h2 
                      onClick={() => openArticle(explainer)}
                      className={`font-serif text-base sm:text-lg font-bold tracking-tight hover:text-brand-gold cursor-pointer transition-colors leading-snug ${
                        darkMode ? 'text-white' : 'text-[#001B2A]'
                      }`}
                    >
                      {explainer.title}
                    </h2>
                    {explainer.subtitle && (
                      <p className={`font-serif text-xs italic font-medium mt-1 ${darkMode ? 'text-[#C5A059]' : 'text-amber-900'}`}>
                        {explainer.subtitle}
                      </p>
                    )}
                  </div>

                  {explainer.imageUrl && (
                    <div 
                      className="w-full aspect-[16/9] overflow-hidden bg-brand-deep border-y border-brand-gold/20 relative group cursor-pointer" 
                      onClick={() => openArticle(explainer)}
                    >
                      <img 
                        src={darkMode ? (explainer.imageUrlDark || explainer.imageUrl) : (explainer.imageUrlLight || explainer.imageUrl)} 
                        alt={explainer.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-2 right-2 bg-[#050F1A]/90 border border-brand-gold/40 px-1.5 py-0.5 text-[8px] font-mono font-bold tracking-widest text-brand-gold uppercase">
                        STRATEGIC FRAMEWORK
                      </div>
                    </div>
                  )}

                  <div className="p-4 sm:p-5 pt-3 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Tags */}
                      {explainer.tags && explainer.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 mb-2">
                          {explainer.tags.slice(0, 3).map((tag, tIdx) => (
                            <span 
                              key={tIdx}
                              className={`text-[9px] font-mono tracking-wider font-medium px-1.5 py-0.5 border ${
                                darkMode 
                                  ? 'bg-white/[0.04] text-white/70 border-white/10' 
                                  : 'bg-brand-gold/5 text-brand-charcoal/80 border-[#E5DDD0]'
                              }`}
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Summary */}
                      <p className={`font-sans text-xs leading-relaxed mb-2.5 ${
                        darkMode ? 'text-white/80' : 'text-brand-charcoal/85'
                      }`}>
                        {explainer.featuredSummary || explainer.description}
                      </p>
                    </div>
                    
                    <div className="pt-2.5 border-t border-brand-gold/10 flex flex-wrap items-center justify-between gap-2 mt-auto">
                      <div className="flex items-center gap-2.5">
                        <span className="flex items-center gap-1 text-[9.5px] font-mono text-brand-gold-antique dark:text-brand-gold font-bold uppercase tnum tabular-nums">
                          <Clock size={10} strokeWidth={2.5} /> {explainer.readTime}
                        </span>
                        <button
                          onClick={() => setCarouselArticle(explainer)}
                          className="flex items-center gap-1 text-[9.5px] font-mono tracking-wider font-semibold text-[#0A66C2] hover:text-white transition-colors cursor-pointer border border-[#0A66C2]/40 hover:border-[#0A66C2] px-2 py-0.5 bg-[#0A66C2]/10"
                          title="Export LinkedIn Carousel"
                        >
                          <Linkedin size={10} fill="currentColor" />
                          <span>Carousel</span>
                        </button>
                      </div>
                      <button
                        onClick={() => openArticle(explainer)}
                        className="px-3.5 py-1.5 bg-brand-gold hover:bg-brand-gold-hover text-brand-primary font-sans text-xs tracking-widest font-bold uppercase transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        Read Explainer <ArrowRight size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Preview-Only Unpublished Drafts Staging Section (hidden on public production domains) */}
            {isPreviewEnv && DRAFT_EXPLAINERS_DATA.length > 0 && (
              <div className={`mt-10 pt-8 border-t border-dashed ${
                darkMode ? 'border-brand-gold/40' : 'border-brand-gold/60'
              }`}>
                <div className="mb-4 text-left">
                  <span className="inline-block text-[10px] font-mono tracking-widest text-brand-gold uppercase font-bold">
                    INTERNAL EDITORIAL REVIEW · UNPUBLISHED DRAFTS (NOINDEX · NOT LIVE)
                  </span>
                  <h3 className={`font-serif text-lg sm:text-xl font-bold mt-1 ${
                    darkMode ? 'text-white' : 'text-[#061426]'
                  }`}>
                    Drafts Pending Founder Input &amp; Publication Approval
                  </h3>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {DRAFT_EXPLAINERS_DATA.map((draft) => (
                    <div
                      key={draft.id}
                      className={`p-5 border text-left flex flex-col justify-between gap-4 ${
                        darkMode
                          ? 'bg-[#091829] border-brand-gold/50'
                          : 'bg-[#FAF6EE] border-brand-gold/70'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-mono tracking-widest font-bold uppercase text-brand-gold">
                            DRAFT · NOINDEX · {draft.date}
                          </span>
                          <span className={`text-[10px] font-mono ${darkMode ? 'text-white/60' : 'text-slate-500'}`}>
                            {draft.readTime}
                          </span>
                        </div>
                        <h4 className={`font-serif text-lg font-bold ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                          {draft.title}
                        </h4>
                        <p className={`text-xs mt-1.5 leading-relaxed ${darkMode ? 'text-white/80' : 'text-slate-700'}`}>
                          {draft.subtitle}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-brand-gold/20">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-brand-gold font-bold">
                          5 [FOUNDER INPUT] SLOTS OPEN
                        </span>
                        <button
                          type="button"
                          onClick={() => openArticle(draft)}
                          className="px-4 py-2 bg-[#061426] hover:bg-brand-gold text-white hover:text-[#061426] font-mono text-[11px] font-bold tracking-wider uppercase transition-colors cursor-pointer inline-flex items-center gap-1.5"
                        >
                          Open Draft Preview <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      ) : (
        /* Executive Intelligence Homepage Layout */
        <>
          {/* SECTION 1 — HERO */}
          <section 
            id="about-section"
            className={`relative overflow-hidden py-10 sm:py-14 lg:py-16 transition-colors duration-300 border-b ${
              darkMode ? 'bg-[#061426] border-[#1E3A55]' : 'bg-[#FBFBFC] border-slate-200'
            }`}
          >
            <div className="absolute inset-0 opacity-[0.025] pointer-events-none bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:40px_40px]" />
            
            <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="max-w-3xl flex flex-col items-start text-left">
                
                <motion.div 
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex items-center gap-2 mb-2.5"
                >
                  <div className="h-[1.5px] w-6 bg-[#C5A059]" />
                  <span className="font-mono text-[11px] sm:text-[12px] tracking-[0.08em] text-[#C5A059] font-bold uppercase">
                    BIOPHARMA BD DECISION INTELLIGENCE
                  </span>
                </motion.div>

                <motion.h1 
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className={`font-serif text-[34px] sm:text-[38px] lg:text-[46px] xl:text-[50px] font-bold tracking-tight leading-[1.08] mb-3.5 text-balance ${
                    darkMode ? 'text-[#F8FAFC]' : 'text-[#061426]'
                  }`}
                >
                  How Pharma Deals Really Work
                </motion.h1>
                <div className="h-[2px] w-12 bg-[#C5A059] mb-4" />

                <motion.p 
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className={`font-sans text-[15px] sm:text-[16px] lg:text-[17px] leading-[1.65] mb-2 max-w-2xl ${
                    darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'
                  }`}
                >
                  PharmaSignal explains the mechanisms that create, protect, delay or destroy value in pharma licensing, partnerships and M&A.
                </motion.p>

                <motion.p 
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.17 }}
                  className={`font-sans text-[13px] sm:text-[14px] leading-relaxed mb-5 max-w-2xl ${
                    darkMode ? 'text-[#94A3B8]' : 'text-slate-500'
                  }`}
                >
                  For BD &amp; Licensing, Portfolio Strategy, Alliance and Commercial leaders.
                </motion.p>

                {/* Clean Unboxed Proof Metrics Strip */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.18 }}
                  className={`flex flex-wrap items-center gap-3 sm:gap-4 mb-6 pb-4 border-b text-[11px] sm:text-[12px] font-mono tracking-[0.08em] uppercase font-semibold tabular-nums ${
                    darkMode ? 'border-[#1E3A55] text-[#94A3B8]' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <span>{publishedDealsCount} DEALS ANALYZED</span>
                  <span aria-hidden="true" className="text-[#C5A059]">·</span>
                  <span>{EXPLAINERS_DATA.length} STRATEGIC EXPLAINERS</span>
                  <span aria-hidden="true" className="text-[#C5A059]">·</span>
                  <span>6 DECISION LENSES</span>
                </motion.div>

                {/* Action Buttons */}
                <motion.div 
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="flex flex-wrap gap-3 w-full sm:w-auto"
                >
                  <button
                    onClick={() => scrollToSection('deal-signals-section')}
                    className="w-full sm:w-auto px-6 py-3.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer rounded-none shadow-xs whitespace-nowrap"
                  >
                    View Deal Signals <ArrowRight size={13} />
                  </button>
                  
                  <button
                    onClick={() => navigateToNewsletters('NOV_2026')}
                    className={`w-full sm:w-auto px-6 py-3.5 bg-transparent font-sans text-xs tracking-widest font-bold uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer rounded-none border whitespace-nowrap ${
                      darkMode 
                        ? 'border-[#1E3A55] text-[#F8FAFC] hover:bg-[#0D243A] hover:border-[#C5A059]' 
                        : 'border-slate-300 text-[#061426] hover:bg-slate-100 hover:border-slate-400'
                    }`}
                  >
                    <FileText size={13} />
                    <span>Briefings</span>
                  </button>
                </motion.div>
              </div>
            </div>
          </section>

          {/* SECTION 1B — ELEVATED CONVERSION BRIEFING & NOVEMBER NEWSLETTER SPOTLIGHT */}
          <section
            id="subscribe-section"
            className={`py-8 sm:py-10 transition-colors duration-300 border-b ${
              darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-[#F4EFE4] border-[#DDD3C0]'
            }`}
          >
            <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                {/* Left 7 cols: High-Engagement Fortnightly Subscribe Box */}
                <div
                  className={`lg:col-span-7 p-6 sm:p-7 border flex flex-col justify-between text-left ${
                    darkMode ? 'bg-[#0D243A] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono tracking-[0.12em] text-[#A34E2D] dark:text-[#E5B94C] uppercase font-bold mb-2">
                      <span>PHARMASIGNAL DECISION BRIEF</span>
                      <span aria-hidden="true">·</span>
                      <span>FORTNIGHTLY (EVERY TWO WEEKS)</span>
                    </div>

                    <h2
                      className={`font-serif text-2xl sm:text-[28px] font-bold tracking-tight leading-[1.16] mb-2 text-balance ${
                        darkMode ? 'text-white' : 'text-[#061426]'
                      }`}
                    >
                      One Pharma BD Insight Worth Saving
                    </h2>

                    <p
                      className={`font-sans text-xs sm:text-[13.5px] leading-relaxed mb-4 ${
                        darkMode ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      Every two weeks, receive a concise PharmaSignal briefing on deal structure, partner responsibilities, and execution risk—with immediate implications for your next licensing or M&amp;A decision.
                    </p>

                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 py-3 mb-4 border-y text-xs font-sans ${
                        darkMode ? 'border-[#1E3A55] text-slate-200' : 'border-[#EAE2D3] text-slate-700'
                      }`}
                    >
                      <span>• Fortnightly curated BD deal digest</span>
                      <span>• Rights &amp; deal mechanism breakdowns</span>
                      <span>• SEC/HKEX filing &amp; term-sheet checks</span>
                      <span>• Zero promotional sponsor clutter</span>
                    </div>
                  </div>

                  <div>
                    <AnimatePresence mode="wait">
                      {!subscribedMessage && !subscriber ? (
                        <form onSubmit={handleSubscribe} className="space-y-3">
                          <div className="flex flex-col sm:flex-row gap-2.5">
                            <input
                              type="email"
                              required
                              value={newsEmail}
                              disabled={subscribing || authLoading}
                              onChange={(e) => setNewsEmail(e.target.value)}
                              placeholder="Enter your work email"
                              className={`w-full px-3.5 py-2.5 text-xs sm:text-[13px] font-sans border outline-none transition-colors rounded-none ${
                                darkMode
                                  ? 'bg-[#061426] border-[#1E3A55] text-white placeholder:text-slate-400 focus:border-[#C5A059]'
                                  : 'bg-[#FAF8F4] border-[#CFC5B2] text-[#061426] placeholder:text-slate-500 focus:border-[#142370]'
                              } ${(subscribing || authLoading) ? 'opacity-65 cursor-not-allowed' : ''}`}
                            />
                            <button
                              type="submit"
                              disabled={subscribing || authLoading}
                              className={`w-full sm:w-auto px-5 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] transition-colors text-xs font-sans tracking-widest font-bold whitespace-nowrap uppercase rounded-none cursor-pointer ${
                                (subscribing || authLoading) ? 'opacity-65 cursor-not-allowed' : ''
                              }`}
                            >
                              {subscribing ? 'Submitting...' : 'Subscribe Free'}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              disabled={subscribing || authLoading}
                              onClick={() => void signInWithGoogle()}
                              className={`w-full sm:w-auto px-4 py-2 border text-xs font-sans font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-none ${
                                darkMode
                                  ? 'bg-white text-[#061426] border-white hover:bg-slate-100'
                                  : 'bg-white text-[#061426] border-[#CFC5B2] hover:border-[#061426]'
                              } ${(subscribing || authLoading) ? 'opacity-65 cursor-not-allowed' : ''}`}
                            >
                              <GoogleLogoIcon size={15} />
                              <span>Continue with Google</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setAuthModalOpen(true)}
                              className={`text-[11px] font-mono underline hover:text-[#C5A059] cursor-pointer ${
                                darkMode ? 'text-slate-300' : 'text-slate-600'
                              }`}
                            >
                              Individual subscriber login →
                            </button>
                          </div>

                          {(subscribeError || authError) && (
                            <div className="text-xs text-red-500 font-sans">{subscribeError || authError}</div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
                            <span>Free. No spam. Unsubscribe anytime.</span>
                            <span>
                              Read our{' '}
                              <button
                                type="button"
                                onClick={() => openPolicy('privacy')}
                                className="underline hover:text-[#C5A059] cursor-pointer"
                              >
                                Privacy Policy
                              </button>
                              .
                            </span>
                          </div>
                        </form>
                      ) : (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="py-3 px-4 border border-[#C5A059]/40 bg-[#C5A059]/10 flex flex-wrap items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <CheckCircle2 size={17} className="text-[#C5A059] shrink-0" />
                            <p className={`font-sans text-xs font-medium ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                              {subscriber
                                ? <>Signed in as <strong className="font-semibold">{subscriber.email}</strong> ({subscriber.authProvider === 'google' ? 'Google' : 'Individual'}). You are subscribed to the fortnightly PharmaSignal briefing.</>
                                : 'Subscription confirmed. You will receive the next fortnightly PharmaSignal briefing.'}
                            </p>
                          </div>
                          {subscriber && (
                            <button
                              type="button"
                              onClick={() => setAuthModalOpen(true)}
                              className="text-[11px] font-mono font-bold text-[#C5A059] hover:underline cursor-pointer shrink-0"
                            >
                              Manage account
                            </button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Right 5 cols: PharmaSignal Monthly BD Review Spotlight + Direct PDF Download */}
                <div className="lg:col-span-5 bg-gradient-to-b from-[#142370] to-[#0B154A] text-white p-6 sm:p-7 border border-[#E5B94C]/45 flex flex-col justify-between text-left">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.12em] text-[#E5B94C] font-bold mb-2">
                      <span>PHARMASIGNAL MONTHLY BD REVIEW</span>
                      <span>MONTHLY · ISSUE 11</span>
                    </div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug text-white mb-2">
                      Portfolio Amendments, Regional Execution &amp; Reversions
                    </h3>
                    <p className="text-xs text-slate-200 leading-relaxed mb-3">
                      Explore every Monthly BD Review from August through November 2026—each with a 3-insight mobile preview and full PDF edition.
                    </p>
                    <p className="text-[11px] font-mono text-[#E5B94C]/90 mb-4">
                      Monthly cadence (last day of month) · Latest: Nov 30, 2026
                    </p>

                    <div className="grid grid-cols-3 gap-2 py-3 mb-4 border-y border-white/20 tabular-nums">
                      <div>
                        <div className="text-[9.5px] font-mono text-[#E5B94C] uppercase">Archive</div>
                        <div className="font-serif text-sm sm:text-base font-bold">Aug – Nov</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-mono text-[#E5B94C] uppercase">Nov Lead</div>
                        <div className="font-serif text-sm sm:text-base font-bold">~$56M</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-mono text-[#E5B94C] uppercase">Nov Filings</div>
                        <div className="font-serif text-sm sm:text-base font-bold">5 Tracked</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigateToNewsletters('NOV_2026')}
                      className="flex-1 px-4 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <span>Open Briefings</span>
                      <ArrowRight size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={handleHomePdfDownload}
                      className={`px-3.5 py-2.5 border font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        homePdfDownloaded
                          ? 'bg-emerald-700 border-emerald-500 text-white'
                          : 'bg-white/10 hover:bg-white/20 border-white/25 text-white'
                      }`}
                    >
                      {homePdfDownloaded ? <CheckCircle2 size={12} /> : <FileDown size={12} />}
                      <span>{homePdfDownloaded ? 'Saved PDF' : 'Nov PDF'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2 — COMPACT FEATURED EXPLAINER: THE APPROVAL GAP */}
          <section 
            id="featured-explainer-section"
            className={`py-8 sm:py-10 lg:py-12 transition-colors duration-300 border-b ${
              darkMode ? 'bg-[#0A1A2E] border-[#1E3A55]' : 'bg-[#F4F1EA] border-[#E2DDD3]'
            }`}
          >
            <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className={`p-5 sm:p-7 lg:p-8 border relative overflow-hidden shadow-xs ${
                darkMode ? 'bg-[#0D243A] border-[#1E3A55]' : 'bg-white border-[#E2DDD3]'
              }`}>
                <div className="absolute top-0 left-0 w-20 h-[3px] bg-[#C5A059]" />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                  
                  <div className="lg:col-span-7 flex flex-col items-start text-left">
                    <span className={`inline-block text-[10px] font-mono tracking-[0.08em] font-bold uppercase mb-2 px-2.5 py-0.5 border ${
                      darkMode ? 'text-[#C5A059] border-[#C5A059]/30 bg-[#061426]' : 'text-[#061426] border-slate-300 bg-slate-100'
                    }`}>
                      FEATURED EXPLAINER · DECISION LENS 01
                    </span>

                    <h2 className={`font-serif text-[24px] sm:text-[28px] lg:text-[32px] font-bold tracking-tight mb-2 leading-[1.15] ${
                      darkMode ? 'text-[#F8FAFC]' : 'text-[#061426]'
                    }`}>
                      The Approval Gap
                    </h2>

                    <p className={`font-serif text-sm sm:text-base italic font-semibold mb-2.5 leading-relaxed ${
                      darkMode ? 'text-[#C5A059]' : 'text-amber-900'
                    }`}>
                      Why attractive opportunities lose momentum before internal approval—and how cross-functional alignment protects deal value.
                    </p>

                    <p className={`font-sans text-[13.5px] sm:text-[14px] leading-relaxed mb-5 max-w-xl ${
                      darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'
                    }`}>
                      Unresolved evaluation criteria across BD, regulatory, and finance delay decision-making. Cross-functional alignment closes the gap between commercial appeal and execution readiness.
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => openArticle(approvalGapArticle)}
                        className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-xs rounded-none group"
                      >
                        Read Explainer <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                      </button>

                      <button
                        onClick={() => setCarouselArticle(approvalGapArticle)}
                        className="flex items-center gap-1.5 text-[11px] font-mono tracking-wider font-semibold text-slate-500 hover:text-[#0A66C2] dark:text-slate-400 dark:hover:text-[#C5A059] transition-colors cursor-pointer px-3 py-2 border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#0A66C2]"
                        title="View & Export Carousel Slide Deck"
                      >
                        <Linkedin size={12} />
                        <span>View Slides</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 w-full flex items-center justify-center">
                    <div className={`w-full border p-2.5 sm:p-3 max-w-md mx-auto ${
                      darkMode ? 'border-[#1E3A55] bg-[#0A1A2B]' : 'border-slate-200 bg-[#FAF9F5]'
                    }`}>
                      <ApprovalGapDiagram darkMode={darkMode} />
                    </div>
                  </div>

                </div>

              </div>

              {/* Small, secondary navigation CTA below the featured Approval Gap section */}
              <div className="mt-4 sm:mt-5 text-center sm:text-right">
                <button
                  onClick={() => {
                    setActiveTab('EXPLAINERS');
                    window.history.pushState(null, '', '/explainers');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`inline-flex items-center gap-1 text-xs font-mono tracking-wider uppercase transition-colors cursor-pointer group ${
                    darkMode 
                      ? 'text-slate-400 hover:text-[#C5A059]' 
                      : 'text-slate-500 hover:text-[#061426]'
                  }`}
                >
                  <span className="hover:underline underline-offset-4">
                    View All Strategic Explainers ({sortedExplainers.length}) →
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 3 — DEAL SIGNALS (PUBLISHED DEAL ANALYSES) */}
          <section 
            id="deal-signals-section"
            className={`py-14 sm:py-20 lg:py-24 transition-colors duration-300 border-b ${
              darkMode ? 'bg-[#081B2E] border-[#1E3A55]' : 'bg-[#F8FAFC] border-slate-200'
            }`}
          >
            <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Section Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4 pb-4 border-b border-[#1E3A55]/70">
                <div className="text-left max-w-2xl">
                  <span className="inline-block text-[11px] sm:text-[12px] font-mono tracking-[0.08em] text-[#C5A059] uppercase font-bold mb-1.5">
                    PUBLISHED DEAL ANALYSES · {publishedDealsCount} DEALS ANALYZED
                  </span>
                  <h2 className={`font-serif text-[26px] sm:text-[30px] lg:text-[34px] font-bold tracking-tight leading-[1.15] mb-2 ${
                    darkMode ? 'text-[#F8FAFC]' : 'text-[#061426]'
                  }`}>
                    Latest Deal Signals
                  </h2>
                  <div className="h-[2px] w-10 bg-[#C5A059] mb-2.5" />
                  <p className={`font-sans text-[14px] sm:text-[15px] leading-[1.65] ${
                    darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'
                  }`}>
                    How deal terms, partner responsibilities and execution affect value across published biopharma transactions.
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => navigateToNewsletters('NOV_2026')}
                    className={`text-xs font-mono tracking-wider font-bold uppercase transition-all px-3.5 py-2.5 border cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      darkMode 
                        ? 'border-[#1E3A55] bg-[#0D243A] text-[#E5B94C] hover:border-[#C5A059]' 
                        : 'border-[#142370]/30 bg-white text-[#142370] hover:border-[#142370]'
                    }`}
                  >
                    <Linkedin size={12} />
                    <span>Nov Monthly BD Review</span>
                  </button>
                  <button
                    onClick={() => setSuggestModalOpen(true)}
                    className={`text-xs font-sans tracking-widest font-bold uppercase transition-all px-4 py-2.5 border cursor-pointer ${
                      darkMode 
                        ? 'border-[#C5A059]/40 text-[#C5A059] hover:bg-[#C5A059]/10' 
                        : 'border-slate-300 text-[#061426] hover:bg-slate-100'
                    }`}
                  >
                    Suggest a Deal Signal
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('DEAL SIGNALS');
                      window.history.pushState(null, '', '/deal-signals');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`text-xs font-sans tracking-widest font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer px-4 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-bold`}
                  >
                    All Signals Archive <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              {/* Deal Signals Card Grid: 3 Neatly Laid Tiles of Most Recent Deal Signals */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch text-left">
                {sortedDealSignals
                  .filter((deal) => !deal.hideFromHomepage)
                  .slice(0, 3)
                  .map((deal) => (
                    <div 
                      key={deal.id}
                      className={`border transition-all duration-300 flex flex-col justify-between rounded-none overflow-hidden group shadow-xs hover:shadow-md ${
                        darkMode 
                          ? 'bg-[#0D243A] border-[#1E3A55] hover:border-[#C5A059]/60' 
                          : 'bg-white border-slate-200 hover:border-[#C5A059]/60'
                      }`}
                    >
                      <div className="p-5 sm:p-6 pb-3">
                        {/* 1. Date and Category Tag */}
                        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-[#1E3A55]/50">
                          <span className={`inline-block text-[10px] font-mono tracking-[0.08em] font-bold uppercase px-2 py-0.5 border ${getCategoryBadgeClass(deal.category)}`}>
                            {deal.category || 'DEAL SIGNAL'}
                          </span>
                          <span className={`text-[11px] font-mono tracking-wider font-semibold tnum tabular-nums ${darkMode ? 'text-[#94A3B8]' : 'text-slate-500'}`}>
                            {deal.date?.toUpperCase()}
                          </span>
                        </div>

                        {/* 2. Heading */}
                        <h3 
                          onClick={() => openArticle(deal)}
                          className={`font-serif text-[18px] sm:text-[19px] lg:text-[20px] font-bold tracking-tight cursor-pointer transition-colors leading-[1.28] mb-2 ${
                            darkMode ? 'text-[#F8FAFC] group-hover:text-[#C5A059]' : 'text-[#061426] group-hover:text-[#0A66C2]'
                          }`}
                        >
                          {deal.shortTitle || deal.title}
                        </h3>
                      </div>

                      {/* 3. Editorial Diagram / Image with Mechanism Overlay Badge */}
                      {(deal.imageUrl || deal.imageUrlLight || deal.imageUrlDark) && (
                        <div 
                          onClick={() => openArticle(deal)}
                          className={`w-full aspect-[16/9] overflow-hidden cursor-pointer border-y relative transition-colors duration-300 ${
                            darkMode ? 'bg-[#0A1A2B] border-[#1E3A55]' : 'bg-slate-100 border-slate-200'
                          }`}
                        >
                          <img 
                            src={darkMode ? (deal.imageUrlDark || deal.imageUrl) : (deal.imageUrlLight || deal.imageUrl)} 
                            alt={deal.title} 
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500" 
                          />
                          <div className={`absolute top-2.5 right-2.5 px-2 py-0.5 text-[9px] font-mono font-bold tracking-[0.08em] uppercase border ${
                            darkMode 
                              ? 'bg-[#061426]/90 border-[#C5A059]/40 text-[#C5A059]' 
                              : 'bg-white/95 border-[#C5A059]/60 text-[#8A6718] shadow-xs'
                          }`}>
                            EDITORIAL DIAGRAM
                          </div>
                        </div>
                      )}

                      <div className="p-5 sm:p-6 pt-3.5 flex-1 flex flex-col justify-between">
                        <div>
                          {/* 4. Tags */}
                          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                            {(deal.tags || ['Licensing', 'Commercialization']).slice(0, 3).map((tag, tIdx) => (
                              <span 
                                key={tIdx}
                                className={`text-[9.5px] font-mono tracking-wider font-medium px-2 py-0.5 border ${
                                  darkMode 
                                    ? 'bg-[#061426] text-[#CBD5E1] border-[#1E3A55]' 
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>

                          {/* 5. Summary */}
                          <p className={`font-sans text-[13.5px] leading-[1.6] line-clamp-3 mb-3 ${
                            darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'
                          }`}>
                            {deal.featuredSummary || deal.description}
                          </p>
                        </div>

                        {/* Footer Read Time & Action */}
                        <div className="pt-3 border-t border-[#1E3A55]/60 flex flex-wrap items-center justify-between gap-2 mt-auto">
                          <span className={`flex items-center gap-1 text-[11px] font-mono font-bold uppercase tnum tabular-nums ${darkMode ? 'text-[#C5A059]' : 'text-slate-500'}`}>
                            <Clock size={11} strokeWidth={2.5} /> {deal.readTime || '4 MIN READ'}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setCarouselArticle(deal)}
                              className="flex items-center gap-1 text-[10px] font-mono tracking-wider font-semibold text-[#0A66C2] hover:text-white transition-colors cursor-pointer border border-[#0A66C2]/40 hover:border-[#0A66C2] px-2.5 py-1 bg-[#0A66C2]/10"
                              title="Export LinkedIn Carousel"
                            >
                              <Linkedin size={11} fill="currentColor" />
                              <span>Carousel</span>
                            </button>
                            <button
                              onClick={() => openArticle(deal)}
                              className="px-3.5 py-1.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              Read Signal <ArrowRight size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Clear Link for More Deal Signals */}
              <div className={`mt-8 p-6 sm:p-7 border flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left ${
                darkMode ? 'border-[#1E3A55] bg-[#0D243A]' : 'border-slate-200 bg-white shadow-xs'
              }`}>
                <div>
                  <h4 className={`font-serif text-[18px] sm:text-[20px] font-bold ${darkMode ? 'text-[#F8FAFC]' : 'text-[#061426]'}`}>
                    Explore all {publishedDealsCount} transactions in our Deal Intelligence desk
                  </h4>
                  <p className={`text-xs sm:text-sm font-sans mt-0.5 ${darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'}`}>
                    Review biopharma licensing and partnerships categorized by commercial mechanisms.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSuggestModalOpen(true)}
                    className="px-4 py-2.5 border border-[#C5A059]/60 text-[#C5A059] hover:bg-[#C5A059]/10 font-sans text-xs tracking-widest font-bold uppercase transition-all cursor-pointer whitespace-nowrap"
                  >
                    Suggest a Deal
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('DEAL SIGNALS');
                      window.history.pushState(null, '', '/deal-signals');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 bg-[#0B121E] hover:bg-brand-cobalt text-white dark:bg-[#C5A059] dark:text-[#061426] dark:hover:bg-[#D8B869] font-sans text-xs tracking-widest font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    View All {publishedDealsCount} Signals Archive <ArrowRight size={12} />
                  </button>
                </div>
              </div>

            </div>
          </section>

          {/* SECTION 4 — CORE EXPLAINER LIBRARY */}
          <section 
            id="latest-explainers-section"
            className={`py-14 sm:py-20 lg:py-24 transition-colors duration-300 border-b ${
              darkMode ? 'bg-[#081B2E] border-[#1E3A55]' : 'bg-[#F8FAFC] border-slate-200'
            }`}
          >
            <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Section Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4 pb-4 border-b border-[#1E3A55]/70">
                <div className="text-left max-w-2xl">
                  <span className="inline-block text-[11px] sm:text-[12px] font-mono tracking-[0.08em] text-[#C5A059] uppercase font-bold mb-1.5">
                    REUSABLE MECHANISMS · FEATURED EXPLAINERS
                  </span>
                  <h2 className={`font-serif text-[26px] sm:text-[30px] lg:text-[34px] font-bold tracking-tight leading-[1.15] mb-2 ${
                    darkMode ? 'text-[#F8FAFC]' : 'text-[#061426]'
                  }`}>
                    Core Explainer Library
                  </h2>
                  <div className="h-[2px] w-10 bg-[#C5A059] mb-2.5" />
                  <p className={`font-sans text-[14px] sm:text-[15px] leading-[1.65] ${
                    darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'
                  }`}>
                    In-depth structural briefings on recurring deal dynamics, post-signature execution, partner capability, and upstream opportunity creation.
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => {
                      setActiveTab('EXPLAINERS');
                      window.history.pushState(null, '', '/explainers');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`text-xs font-sans tracking-widest font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer px-4 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-bold`}
                  >
                    All Explainers Archive <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              {/* Flagship 2026 Annual Review Broadsheet Strip */}
              <div className={`mb-7 p-5 sm:p-6 border grid grid-cols-1 lg:grid-cols-12 gap-5 items-center text-left ${
                darkMode
                  ? 'bg-[#0D243A] border-[#E5B94C]/40'
                  : 'bg-[#F8F4EC] border-[#DDD3C0]'
              }`}>
                <div className="lg:col-span-7 space-y-2.5">
                  <div className="font-mono text-[10px] tracking-[0.14em] uppercase font-bold text-[#A34E2D] dark:text-[#E5B94C]">
                    2026 ANNUAL REVIEW · NOV 27, 2026 · 12 MIN READ
                  </div>
                  <h3
                    onClick={() => openArticle(annualReview2026Article)}
                    className={`font-serif text-xl sm:text-2xl font-bold tracking-tight cursor-pointer transition-colors ${
                      darkMode ? 'text-white hover:text-[#E5B94C]' : 'text-[#111827] hover:text-[#A34E2D]'
                    }`}
                  >
                    {annualReview2026Article.title}
                  </h3>
                  <p className={`font-sans text-xs sm:text-sm leading-relaxed ${
                    darkMode ? 'text-[#CBD5E1]' : 'text-[#475569]'
                  }`}>
                    {annualReview2026Article.subtitle}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => openArticle(annualReview2026Article)}
                      className="px-4 py-2 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      Read Annual Review <ArrowRight size={12} />
                    </button>
                    <button
                      onClick={() => setCarouselArticle(annualReview2026Article)}
                      className="px-3.5 py-2 bg-[#142370] hover:bg-[#1B2F8F] text-[#E5B94C] font-mono text-[11px] tracking-wider font-bold uppercase transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Export 9-Slide Editorial Broadsheet Carousel"
                    >
                      <Linkedin size={12} fill="currentColor" />
                      <span>9-Slide Broadsheet Carousel</span>
                    </button>
                  </div>
                </div>
                <div
                  onClick={() => openArticle(annualReview2026Article)}
                  className={`lg:col-span-5 aspect-[16/9] overflow-hidden border cursor-pointer ${
                    darkMode ? 'border-white/15 bg-[#081322]' : 'border-[#DDD3C0] bg-white'
                  }`}
                >
                  <img
                    src={darkMode ? (annualReview2026Article.imageUrlDark || annualReview2026Article.imageUrl) : (annualReview2026Article.imageUrlLight || annualReview2026Article.imageUrl)}
                    alt={annualReview2026Article.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Grid of 3 Curated Featured Explainers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch text-left">
                {homepageFeaturedExplainers.map((explainer) => (
                  <div 
                    key={explainer.id}
                    className={`border transition-all duration-300 flex flex-col justify-between rounded-none h-full group shadow-xs hover:shadow-md ${
                      darkMode 
                        ? 'bg-[#0D243A] border-[#1E3A55] hover:border-[#C5A059]/60' 
                        : 'bg-white border-slate-200 hover:border-[#C5A059]/60'
                    }`}
                  >
                    <div className="p-5 sm:p-6 pb-3">
                      <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-[#1E3A55]/50">
                        <span className={`inline-block text-[10px] font-mono tracking-[0.08em] font-bold uppercase px-2 py-0.5 border ${getCategoryBadgeClass(explainer.category)}`}>
                          {explainer.category}
                        </span>
                        <span className={`text-[11px] font-mono tracking-wider font-semibold tnum tabular-nums ${darkMode ? 'text-[#94A3B8]' : 'text-slate-500'}`}>
                          {explainer.date?.toUpperCase()}
                        </span>
                      </div>
                      <h3 
                        onClick={() => openArticle(explainer)}
                        className={`font-serif text-[18px] sm:text-[19px] lg:text-[20px] font-bold tracking-tight mb-2 cursor-pointer transition-colors leading-[1.28] ${
                          darkMode ? 'text-[#F8FAFC] group-hover:text-[#C5A059]' : 'text-[#061426] group-hover:text-[#0A66C2]'
                        }`}
                      >
                        {explainer.title}
                      </h3>
                      {explainer.subtitle && (
                        <p className={`font-serif text-xs italic font-medium mb-2 leading-relaxed ${darkMode ? 'text-[#C5A059]' : 'text-amber-900'}`}>
                          {explainer.subtitle}
                        </p>
                      )}
                      <p className={`font-sans text-[13.5px] leading-[1.6] line-clamp-3 mb-2 ${
                        darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'
                      }`}>
                        {explainer.featuredSummary || explainer.description}
                      </p>
                    </div>

                    {explainer.imageUrl && (
                      <div 
                        className="w-full aspect-[16/9] overflow-hidden bg-brand-deep border-y border-[#1E3A55]/50 relative group cursor-pointer" 
                        onClick={() => openArticle(explainer)}
                      >
                        <img 
                          src={darkMode ? (explainer.imageUrlDark || explainer.imageUrl) : (explainer.imageUrlLight || explainer.imageUrl)} 
                          alt={explainer.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-2 right-2 bg-[#050F1A]/90 border border-brand-gold/40 px-1.5 py-0.5 text-[8px] font-mono font-bold tracking-widest text-brand-gold uppercase">
                          STRATEGIC FRAMEWORK
                        </div>
                      </div>
                    )}

                    <div className="p-5 sm:p-6 pt-3 border-t border-[#1E3A55]/60 flex flex-wrap items-center justify-between gap-2 mt-auto">
                      <div className="flex items-center gap-2">
                        <span className={`flex items-center gap-1 text-[11px] font-mono font-bold uppercase tnum tabular-nums ${darkMode ? 'text-[#C5A059]' : 'text-slate-500'}`}>
                          <Clock size={11} strokeWidth={2.5} /> {explainer.readTime?.toUpperCase()}
                        </span>
                        <button
                          onClick={() => setCarouselArticle(explainer)}
                          className="flex items-center gap-1 text-[10px] font-mono tracking-wider font-semibold text-[#0A66C2] hover:text-white transition-colors cursor-pointer border border-[#0A66C2]/40 hover:border-[#0A66C2] px-2.5 py-1 bg-[#0A66C2]/10"
                          title="Export LinkedIn Carousel"
                        >
                          <Linkedin size={11} fill="currentColor" />
                          <span>Carousel</span>
                        </button>
                      </div>
                      <button
                        onClick={() => openArticle(explainer)}
                        className="px-3.5 py-1.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        Read Explainer <ArrowRight size={11} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Clear Link for All Strategic Explainers */}
              <div className={`mt-8 p-6 sm:p-7 border flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left ${
                darkMode ? 'border-[#1E3A55] bg-[#0D243A]' : 'border-slate-200 bg-white shadow-xs'
              }`}>
                <div>
                  <h4 className={`font-serif text-[18px] sm:text-[20px] font-bold ${darkMode ? 'text-[#F8FAFC]' : 'text-[#061426]'}`}>
                    Explore all {sortedExplainers.length} strategic explainers in our Foundational Library
                  </h4>
                  <p className={`text-xs sm:text-sm font-sans mt-0.5 ${darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'}`}>
                    Deep-dive into biopharma partnership mechanisms, decision friction, and upstream rights structuring.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('EXPLAINERS');
                    window.history.pushState(null, '', '/explainers');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 bg-[#0B121E] hover:bg-brand-cobalt text-white dark:bg-[#C5A059] dark:text-[#061426] dark:hover:bg-[#D8B869] font-sans text-xs tracking-widest font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                >
                  View All {sortedExplainers.length} Explainers Archive <ArrowRight size={12} />
                </button>
              </div>

            </div>
          </section>

          {/* SECTION 5 — THE LENSES FRAMEWORK PREVIEW */}
          <section 
            id="lenses-preview-section"
            className={`py-14 sm:py-20 lg:py-24 transition-colors duration-300 border-b ${
              darkMode ? 'bg-[#061426] border-[#1E3A55]' : 'bg-[#FBFBFC] border-slate-200'
            }`}
          >
            <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4 pb-4 border-b border-[#1E3A55]/70">
                <div className="text-left max-w-2xl">
                  <span className="inline-block text-[11px] sm:text-[12px] font-mono tracking-[0.08em] text-[#C5A059] uppercase font-bold mb-1.5">
                    DECISION LENSES · 6 MENTAL MODELS
                  </span>
                  <h2 className={`font-serif text-[26px] sm:text-[30px] lg:text-[34px] font-bold tracking-tight leading-[1.15] mb-2 ${
                    darkMode ? 'text-[#F8FAFC]' : 'text-[#061426]'
                  }`}>
                    The PharmaSignal Decision Lenses
                  </h2>
                  <div className="h-[2px] w-10 bg-[#C5A059] mb-2.5" />
                  <p className={`font-sans text-[14px] sm:text-[15px] leading-[1.65] ${
                    darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'
                  }`}>
                    Reusable mental models for interpreting recurring pharmaceutical licensing, valuation, and post-signature execution decisions.
                  </p>
                </div>

                <div>
                  <button
                    onClick={() => {
                      setActiveTab('LENSES');
                      window.history.pushState(null, '', '/lenses');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`text-xs font-sans tracking-widest font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer px-4 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-bold`}
                  >
                    Explore All 6 Lenses <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              {/* 6 Lenses Responsive Grid (3 columns on md+, 2 on sm, 1 on mobile) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 lg:gap-7 items-stretch text-left">
                {[
                  {
                    num: 'LENS 01',
                    title: 'Approval Gap',
                    subtitle: 'Unresolved internal evaluation criteria delay a decision before signing.',
                    type: 'Explainer',
                    action: () => openArticle(approvalGapArticle)
                  },
                  {
                    num: 'LENS 02',
                    title: 'Execution Deficit',
                    subtitle: 'Capability, resource or handover gaps prevent delivery after agreement.',
                    type: 'Explainer',
                    action: () => openArticle(executionDeficitArticle)
                  },
                  {
                    num: 'LENS 03',
                    title: 'Opportunity Creation',
                    subtitle: 'Upstream structuring that creates proprietary optionality before auctions.',
                    type: 'Explainer',
                    action: () => openArticle(opportunityCreationArticle)
                  },
                  {
                    num: 'LENS 04',
                    title: 'Route-to-Market Friction',
                    subtitle: 'Market access, pricing and institutional adoption frictions that erode modeled revenue.',
                    type: 'Deal Signal',
                    action: () => openArticle(bioconDealSignal)
                  },
                  {
                    num: 'LENS 05',
                    title: 'Governance Debt',
                    subtitle: 'Deferred or unclear decision rights create future operational paralysis.',
                    type: 'Explainer',
                    action: () => openArticle(dealFailuresArticle)
                  },
                  {
                    num: 'LENS 06',
                    title: 'Partner Capability Gap',
                    subtitle: 'The operational disconnect between expected partner execution and verified readiness.',
                    type: 'Deal Signal',
                    action: () => openArticle(kaigeneDealSignal)
                  }
                ].map((item, idx) => (
                  <div 
                    key={idx}
                    onClick={item.action}
                    className={`p-5 sm:p-6 border transition-all duration-300 flex flex-col justify-between cursor-pointer group rounded-none shadow-xs hover:shadow-md ${
                      darkMode 
                        ? 'bg-[#0D243A] border-[#1E3A55] hover:border-[#C5A059]/70 hover:bg-[#102c46]' 
                        : 'bg-white border-slate-200 hover:border-[#C5A059]/60 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <span className={`text-[10px] font-mono tracking-[0.08em] uppercase font-bold px-2 py-0.5 border ${
                          darkMode ? 'text-[#C5A059] border-[#C5A059]/30 bg-[#061426]' : 'text-brand-cobalt border-blue-200 bg-blue-50/70'
                        }`}>
                          {item.num}
                        </span>
                        <Compass size={15} className="text-[#C5A059] opacity-80 group-hover:opacity-100" />
                      </div>
                      <h3 className={`font-serif text-[18px] sm:text-[19px] font-bold tracking-tight mb-2 leading-[1.28] transition-colors ${
                        darkMode ? 'text-[#F8FAFC] group-hover:text-[#C5A059]' : 'text-[#061426] group-hover:text-[#0A66C2]'
                      }`}>
                        {item.title}
                      </h3>
                      <p className={`font-sans text-[13px] leading-[1.55] ${
                        darkMode ? 'text-[#CBD5E1]' : 'text-slate-600'
                      }`}>
                        {item.subtitle}
                      </p>
                    </div>

                    <div className={`pt-3 mt-4 border-t border-slate-100 dark:border-[#1E3A55]/60 flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider ${
                      darkMode ? 'text-[#C5A059]' : 'text-slate-700 group-hover:text-brand-cobalt'
                    }`}>
                      <span>Read {item.type}</span>
                      <ArrowRight size={11} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom link to full lenses page */}
              <div className="mt-8 text-center">
                <button
                  onClick={() => navigateToLenses()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C5A059] text-xs font-mono font-bold uppercase tracking-widest text-[#C5A059] hover:bg-[#C5A059] hover:text-[#061426] transition-all duration-200 cursor-pointer"
                >
                  <span>Explore All 6 Decision Lenses</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </section>

        </>
      )}

      {/* SECTION 9 — FOOTER */}
      <footer className={`pt-8 pb-6 border-t relative z-10 ${
        darkMode ? 'bg-[#060B12] text-white border-white/10' : 'bg-[#FBFBFC] text-[#0B121E] border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6 border-b border-brand-gold/20 items-center">
            
            {/* Left Brand Col */}
            <div className="md:col-span-4 flex flex-col space-y-1 text-left w-full">
              <span className={`font-serif text-xl sm:text-2xl font-bold tracking-wider ${darkMode ? 'text-white' : 'text-[#0B121E]'}`}>
                PHARMA<span className="text-brand-gold">SIGNAL</span>
              </span>
              <span className="block text-[10px] font-mono tracking-widest text-brand-gold uppercase font-semibold mt-0.5">
                Decision intelligence for smarter pharma business development.
              </span>
            </div>

            {/* Center Principle Block */}
            <div className="md:col-span-4 text-center w-full">
              <span className="font-serif text-sm sm:text-base italic text-brand-gold font-semibold tracking-wide block">
                "What mechanism created or destroyed value?"
              </span>
              <span className={`block text-[11px] font-mono mt-0.5 uppercase tracking-wider ${darkMode ? 'text-white/50' : 'text-slate-500'}`}>
                © 2026 PharmaSignal. All rights reserved.
              </span>
            </div>

            {/* Right Footer Links & Social */}
            <div className="md:col-span-4 flex flex-col md:items-end justify-center text-left md:text-right space-y-3 w-full">
              <nav className={`flex flex-wrap md:justify-end gap-x-4 gap-y-1.5 text-[11px] font-sans font-bold uppercase tracking-wider ${
                darkMode ? 'text-white/80' : 'text-slate-600'
              }`}>
                <button 
                  onClick={() => {
                    setActiveTab('EXPLAINERS');
                    window.history.pushState(null, '', '/explainers');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  Explainers
                </button>
                <button 
                  onClick={() => scrollToSection('deal-signals-section')}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  Deal Signals
                </button>
                <button 
                  onClick={() => navigateToNewsletters('NOV_2026')}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  Briefings
                </button>
                <button 
                  onClick={() => {
                    setActiveTab('LENSES');
                    window.history.pushState(null, '', '/lenses');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer text-brand-gold"
                >
                  Lenses
                </button>
                <button 
                  onClick={() => {
                    setActiveTab('ABOUT');
                    window.history.pushState(null, '', '/about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  About
                </button>
                <button 
                  onClick={() => scrollToSection('subscribe-section')}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  Subscribe
                </button>
                <a 
                  href="/rss.xml" 
                  target="_blank" 
                  rel="noreferrer"
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer flex items-center gap-1"
                >
                  <Rss size={11} className="text-brand-gold" /> RSS Feed
                </a>
                <button 
                  onClick={() => openPolicy('privacy')}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  Privacy
                </button>
                <button 
                  onClick={() => openPolicy('terms')}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  Terms
                </button>
                <button 
                  onClick={() => openPolicy('editorial')}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  Editorial
                </button>
                <button 
                  onClick={() => openPolicy('cookies')}
                  className="hover:text-brand-cobalt dark:hover:text-brand-gold transition-colors block py-0.5 cursor-pointer"
                >
                  Cookies
                </button>
              </nav>

              {/* Verified Syndication & Social Links */}
              <div className="flex items-center space-x-2.5">
                <a 
                  href="https://www.linkedin.com/company/pharmasignal/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`p-1.5 transition-colors border ${
                    darkMode 
                      ? 'bg-white/5 text-white/80 hover:text-[#58a6ff] hover:bg-white/10 border-white/5 hover:border-[#58a6ff]/40' 
                      : 'bg-slate-100 text-slate-700 hover:text-[#0A66C2] hover:bg-white border-slate-200 hover:border-[#0A66C2]/40'
                  }`}
                  aria-label="PharmaSignal on LinkedIn"
                  title="Follow PharmaSignal on LinkedIn"
                >
                  <Linkedin size={14} fill="currentColor" />
                </a>
                <a 
                  href="/rss.xml" 
                  target="_blank" 
                  rel="noreferrer"
                  className={`p-1.5 transition-colors border ${
                    darkMode 
                      ? 'bg-white/5 text-white/80 hover:text-brand-gold hover:bg-white/10 border-white/5 hover:border-brand-gold/30' 
                      : 'bg-slate-100 text-slate-700 hover:text-brand-cobalt hover:bg-white border-slate-200 hover:border-brand-cobalt/40'
                  }`}
                  aria-label="RSS Feed XML"
                  title="RSS Feed XML for Auto-Syndication"
                >
                  <Rss size={14} />
                </a>
              </div>
            </div>

          </div>

          <div className="pt-4 text-center text-[9px] font-mono text-white/20 flex flex-col sm:flex-row justify-between items-center gap-2">
            <p className={darkMode ? 'text-white/25' : 'text-brand-charcoal/30'}>
              Standard disclaimer: All valuations and strategic analyses are informational and do not represent financial or investment advice.
            </p>
          </div>

        </div>
      </footer>

      {/* Floating Reader Modal for Articles */}
      <AnimatePresence>
        {selectedArticle && (
          <ArticleModal 
            article={selectedArticle} 
            onClose={closeArticle} 
            darkMode={darkMode}
            onSelectArticleId={(id) => {
              const art = ALL_ARTICLES.find(a => a.id === id);
              if (art) setSelectedArticle(art);
            }}
            onViewAllExplainers={() => {
              closeArticle();
              setActiveTab('EXPLAINERS');
              window.history.pushState(null, '', '/explainers');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </AnimatePresence>

      {/* Floating Policy Modal */}
      <AnimatePresence>
        {policyModalOpen && (
          <PolicyModal 
            isOpen={policyModalOpen}
            activeTab={policyTab}
            onTabChange={(tab) => {
              setPolicyTab(tab);
              const url = new URL(window.location.href);
              url.searchParams.set('policy', tab);
              window.history.pushState(null, '', url.toString());
            }}
            onClose={closePolicy}
            darkMode={darkMode}
          />
        )}
      </AnimatePresence>

      {/* Standalone LinkedIn Carousel Modal */}
      <AnimatePresence>
        {carouselArticle && (
          <Suspense fallback={null}>
            <LinkedInCarouselModal 
              article={carouselArticle}
              isOpen={!!carouselArticle}
              onClose={() => setCarouselArticle(null)}
              darkMode={darkMode}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {/* Executive Briefing & LinkedIn Newsletter Modal */}
      <SampleBriefingModal
        isOpen={sampleBriefingOpen}
        onClose={() => setSampleBriefingOpen(false)}
        darkMode={darkMode}
        onSelectArticle={(article) => {
          setSampleBriefingOpen(false);
          openArticle(article);
        }}
        onOpenCarousel={(article) => {
          setSampleBriefingOpen(false);
          setCarouselArticle(article);
        }}
      />

      {/* Suggest a Deal Signal Modal */}
      <SuggestDealModal
        isOpen={suggestModalOpen}
        onClose={() => setSuggestModalOpen(false)}
        darkMode={darkMode}
      />

      {/* Subscriber Sign In Modal (Google Login + Individual Subscriber Login) */}
      <SubscriberAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        darkMode={darkMode}
      />

      {/* Preview-Only Floating Draft Review Launcher (AI Studio Preview / localhost only; hidden on public domains) */}
      {isPreviewEnv && !draftTrayDismissed && !selectedArticle && DRAFT_EXPLAINERS_DATA.length > 0 && (
        <div
          id="draft-preview-launcher"
          className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] sm:max-w-sm bg-[#061426] text-white border border-[#C5A059] shadow-2xl p-3.5 text-left"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#C5A059] font-bold">
                UNPUBLISHED DRAFT · NOINDEX
              </div>
              <div className="font-serif text-sm font-bold text-white leading-snug mt-0.5">
                {DRAFT_EXPLAINERS_DATA[0].title}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDraftTrayDismissed(true)}
              aria-label="Dismiss draft preview launcher"
              className="text-white/60 hover:text-white p-1 cursor-pointer shrink-0"
            >
              <X size={14} />
            </button>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            <span className="font-mono text-[10px] text-white/70">Includes simulator &amp; visuals</span>
            <button
              type="button"
              onClick={() => {
                setActiveTab('EXPLAINERS');
                openArticle(DRAFT_EXPLAINERS_DATA[0]);
              }}
              className="px-3 py-1.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-mono text-[10.5px] font-bold tracking-wider uppercase cursor-pointer inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              Review Draft <ArrowRight size={11} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
