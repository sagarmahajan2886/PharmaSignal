import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
  Linkedin,
  Download,
  BookOpen,
  FileDown,
  Calendar
} from 'lucide-react';
import { FormEvent, MouseEvent, useState, useMemo, useEffect } from 'react';
import { ALL_ARTICLES } from '../articlesData';
import { Article } from '../types';
import {
  buildLinkedInNewsletterArticleText,
  buildLinkedInTeaserPostText,
  buildLinkedInNewsletterHtml
} from '../utils/novemberNewsletterData';
import {
  BriefingIssueKey,
  MONTHLY_EDITION_ORDER,
  MONTHLY_NEWSLETTER_EDITIONS,
  MonthlyReportEdition,
  getUpcomingMonthlySchedule
} from '../utils/newslettersArchiveData';
import { downloadNewsletterPdf } from '../utils/newsletterPdfGenerator';
import { useAuth } from '../context/AuthContext';
import { GoogleLogoIcon } from './SubscriberAuthModal';

export type { BriefingIssueKey };

interface SampleBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  darkMode: boolean;
  onSelectArticle?: (article: Article) => void;
  onOpenCarousel?: (article: Article) => void;
  initialIssue?: BriefingIssueKey;
}

type ModalViewTab = 'REPORT' | 'LINKEDIN_KIT';
type CopyFormatTab = 'NEWSLETTER' | 'POST';

function buildMonthlyLinkedInArticle(edition: MonthlyReportEdition): string {
  if (edition.key === 'NOV_2026') {
    return buildLinkedInNewsletterArticleText();
  }
  const dealLines = edition.deals
    .map(
      (d, idx) =>
        `${idx + 1}. ${d.counterparties} (${d.date})\n   • Structure: ${d.structureAndAsset}\n   • Territory: ${d.territoryScope}\n   • Mechanism / Economics: ${d.mechanism} (${d.economicsLabel})\n   • Diligence Test: ${d.bdDiligenceQuestion}`
    )
    .join('\n\n');

  return `PHARMASIGNAL MONTHLY BD REVIEW · ${edition.monthLabel.toUpperCase()} (${edition.issueNumber.toUpperCase()})
Published ${edition.publishedDate}

${edition.title}

${edition.openingLead}

${edition.openingContext}

---

THREE CORE SHIFTS IN ${edition.monthLabel.toUpperCase()}

${edition.macroShifts.map((s) => `${s.index}. ${s.tag}: ${s.title}\n   ${s.summary}`).join('\n\n')}

---

${edition.monthLabel.toUpperCase()} TRACKED TRANSACTIONS

${dealLines}

---

TERM-SHEET DILIGENCE CHECKLIST

1. ${edition.checklist[0]}
2. ${edition.checklist[1]}
3. ${edition.checklist[2]}

PHARMASIGNAL PRINCIPLE
“${edition.principleQuote}”

Full Monthly BD Review & PDF archive: https://pharmasignal.com/newsletters?issue=${edition.urlSlug}
Get the PharmaSignal Decision Brief — every two weeks.`;
}

function buildMonthlyTeaserPost(edition: MonthlyReportEdition): string {
  if (edition.key === 'NOV_2026') {
    return buildLinkedInTeaserPostText();
  }
  const topThree = edition.deals
    .slice(0, 3)
    .map((d, i) => `${i + 1}. ${d.counterparties} — ${d.mechanism} (${d.economicsLabel})`)
    .join('\n');

  return `${edition.monthLabel} in Biopharma BD — PharmaSignal Monthly BD Review (${edition.issueNumber} · Published ${edition.publishedDate})

${edition.openingLead}

Key transactions & structural patterns in this Monthly BD Review:

${topThree}

Read the full ${edition.monthLabel} Monthly BD Review & download the PDF edition:
https://pharmasignal.com/newsletters?issue=${edition.urlSlug}

Get the PharmaSignal Decision Brief — every two weeks.

#PharmaBD #BiopharmaLicensing #BusinessDevelopment #PharmaSignal`;
}

export default function SampleBriefingModal({
  isOpen,
  onClose,
  darkMode,
  onSelectArticle,
  onOpenCarousel,
  initialIssue = 'NOV_2026'
}: SampleBriefingModalProps) {
  const [activeIssue, setActiveIssue] = useState<BriefingIssueKey>(initialIssue);
  const [viewTab, setViewTab] = useState<ModalViewTab>('REPORT');
  const [dealFilter, setDealFilter] = useState<string>('ALL');
  const [copyFormatTab, setCopyFormatTab] = useState<CopyFormatTab>('NEWSLETTER');
  const [copiedKit, setCopiedKit] = useState(false);
  const [pdfDownloaded, setPdfDownloaded] = useState(false);

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveIssue(initialIssue);
      setDealFilter('ALL');
      setViewTab('REPORT');
      setCopiedKit(false);
    }
  }, [isOpen, initialIssue]);

  const edition = MONTHLY_NEWSLETTER_EDITIONS[activeIssue];
  const upcomingSchedule = useMemo(() => getUpcomingMonthlySchedule(2), []);

  const filteredDeals = useMemo(() => {
    if (dealFilter === 'ALL') return edition.deals;
    return edition.deals.filter((d) => d.filterKey === dealFilter);
  }, [edition, dealFilter]);

  const newsletterArticleText = useMemo(() => buildMonthlyLinkedInArticle(edition), [edition]);
  const teaserPostText = useMemo(() => buildMonthlyTeaserPost(edition), [edition]);

  const handleSelectMonth = (issueKey: BriefingIssueKey) => {
    setActiveIssue(issueKey);
    setDealFilter('ALL');
    setCopiedKit(false);
  };

  const handleDownloadPdf = () => {
    downloadNewsletterPdf(activeIssue);
    setPdfDownloaded(true);
    setTimeout(() => setPdfDownloaded(false), 2400);
  };

  const handleOpenArticleById = (articleId: string, fallbackSlug?: string) => {
    const article = ALL_ARTICLES.find((a) => a.id === articleId);
    if (article && onSelectArticle) {
      onClose();
      onSelectArticle(article);
    } else if (fallbackSlug) {
      window.location.href = fallbackSlug;
    }
  };

  const handleOpenCarouselById = (articleId: string) => {
    const article = ALL_ARTICLES.find((a) => a.id === articleId);
    if (article && onOpenCarousel) {
      onClose();
      onOpenCarousel(article);
    } else if (article) {
      window.location.href = `/?carousel=${article.id}`;
    }
  };

  const copyTextSafely = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback for sandboxed iframes
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopyLink = async (e: MouseEvent, id: string, slug: string) => {
    e.stopPropagation();
    const fullUrl = `https://pharmasignal.com${slug}`;
    const ok = await copyTextSafely(fullUrl);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleCopyKit = async () => {
    const text = copyFormatTab === 'NEWSLETTER' ? newsletterArticleText : teaserPostText;
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedKit(true);
      setTimeout(() => setCopiedKit(false), 2200);
    }
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([newsletterArticleText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pharmasignal-linkedin-newsletter-${edition.urlSlug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadHtml = () => {
    const html =
      activeIssue === 'NOV_2026'
        ? buildLinkedInNewsletterHtml()
        : `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>${edition.title}</title></head><body style="font-family:Georgia,serif;max-width:740px;margin:40px auto;padding:0 20px;line-height:1.6;color:#061426;"><pre style="white-space:pre-wrap;font-family:inherit;">${newsletterArticleText.replace(/</g, '&lt;')}</pre></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pharmasignal-linkedin-newsletter-${edition.urlSlug}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const { subscriber, authLoading, authError, signInWithGoogle, signInAsIndividual } = useAuth();

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const emailToSubmit = email.trim();
    if (!emailToSubmit || !emailToSubmit.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const ok = await signInAsIndividual(emailToSubmit);
    if (ok) {
      setSubscribed(true);
      setEmail('');
    } else {
      setError('Could not process subscription. Please try again.');
    }
    setSubmitting(false);
  };

  const handleGoogleSubscribe = async () => {
    setError(null);
    const ok = await signInWithGoogle();
    if (ok) {
      setSubscribed(true);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        id="executive-briefing-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/80 backdrop-blur-xs"
      >
        <motion.div
          id="executive-briefing-modal-container"
          initial={{ opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 14 }}
          transition={{ duration: 0.2 }}
          className={`relative w-full max-w-5xl max-h-[92vh] flex flex-col border shadow-2xl overflow-hidden text-left ${
            darkMode
              ? 'bg-[#081524] border-[#1E3A55] text-[#F8FAFC]'
              : 'bg-[#F8F4EC] border-[#DDD3C0] text-[#061426]'
          }`}
        >
          {/* Modal Header + Clear Single-Row Month Tab Bar */}
          <div
            className={`px-5 sm:px-8 pt-5 pb-4 border-b shrink-0 flex flex-col gap-4 ${
              darkMode ? 'bg-[#06111D] border-[#1E3A55]' : 'bg-[#EFE9DC] border-[#DDD3C0]'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div
                  className={`flex flex-wrap items-center gap-2 text-[11px] font-mono tracking-[0.12em] uppercase font-bold mb-1.5 ${
                    darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                  }`}
                >
                  <span>PHARMASIGNAL MONTHLY BD REVIEW</span>
                  <span aria-hidden="true">·</span>
                  <span>{edition.issueNumber.toUpperCase()}</span>
                  <span aria-hidden="true">·</span>
                  <span className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
                    {edition.publishedLabel}
                  </span>
                </div>

                <h2
                  className={`font-serif text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight leading-[1.16] text-balance ${
                    darkMode ? 'text-white' : 'text-[#061426]'
                  }`}
                >
                  {edition.title}
                </h2>
              </div>

              <button
                id="close-executive-briefing-button"
                onClick={onClose}
                className={`p-2 transition-colors cursor-pointer shrink-0 border rounded-none ${
                  darkMode
                    ? 'border-[#1E3A55] text-slate-400 hover:text-white hover:bg-slate-800/60'
                    : 'border-[#CFC5B2] text-slate-700 hover:text-[#061426] hover:bg-white'
                }`}
                aria-label="Close Monthly BD Reviews"
              >
                <X size={20} />
              </button>
            </div>

            {/* Unified Month Tab Bar + Mode + PDF Download */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
              <div
                role="tablist"
                aria-label="Monthly BD Reviews selector"
                className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0"
              >
                {MONTHLY_EDITION_ORDER.map((issueKey) => {
                  const ed = MONTHLY_NEWSLETTER_EDITIONS[issueKey];
                  const active = activeIssue === issueKey;
                  return (
                    <button
                      key={issueKey}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => handleSelectMonth(issueKey)}
                      className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                        active
                          ? darkMode
                            ? 'bg-[#C5A059] text-[#061426] border-[#C5A059]'
                            : 'bg-[#142370] text-white border-[#142370]'
                          : darkMode
                            ? 'bg-[#081524] text-slate-300 border-[#1E3A55] hover:border-[#C5A059]/60'
                            : 'bg-white text-slate-700 border-[#CFC5B2] hover:border-[#142370]'
                      }`}
                    >
                      {ed.shortMonth} · {ed.issueNumber}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div
                  className={`inline-flex items-center p-0.5 border ${
                    darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-white border-[#CFC5B2]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setViewTab('REPORT')}
                    className={`px-3 py-1.5 text-[10.5px] font-mono uppercase tracking-wider font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                      viewTab === 'REPORT'
                        ? darkMode
                          ? 'bg-[#1E3A55] text-white'
                          : 'bg-[#061426] text-white'
                        : darkMode
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-700 hover:text-[#061426]'
                    }`}
                  >
                    <BookOpen size={12} />
                    <span>Monthly BD Review</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewTab('LINKEDIN_KIT')}
                    className={`px-3 py-1.5 text-[10.5px] font-mono uppercase tracking-wider font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                      viewTab === 'LINKEDIN_KIT'
                        ? darkMode
                          ? 'bg-[#1E3A55] text-white'
                          : 'bg-[#061426] text-white'
                        : darkMode
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-700 hover:text-[#061426]'
                    }`}
                  >
                    <Linkedin size={12} />
                    <span>LinkedIn Kit</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className={`px-3.5 py-2 text-[11px] font-mono uppercase tracking-wider font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                    pdfDownloaded
                      ? 'bg-emerald-700 text-white'
                      : 'bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]'
                  }`}
                >
                  {pdfDownloaded ? <Check size={12} /> : <FileDown size={12} />}
                  <span>{pdfDownloaded ? 'Downloaded PDF' : `Download ${edition.shortMonth} PDF`}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-7">
            {viewTab === 'REPORT' ? (
              <article
                className={`border ${
                  darkMode ? 'bg-[#0B1C30] border-[#1E3A55]' : 'bg-white border-[#D7CCB8]'
                }`}
              >
                {/* Sheet Header + KPI Strip */}
                <div className={`p-5 sm:p-7 border-b ${darkMode ? 'border-[#1E3A55]' : 'border-[#EAE2D3]'}`}>
                  <p
                    className={`font-serif italic text-sm sm:text-base leading-relaxed mb-4 ${
                      darkMode ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    {edition.subtitle}
                  </p>
                  <div
                    className={`grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t tabular-nums ${
                      darkMode ? 'border-[#1E3A55]' : 'border-[#EAE2D3]'
                    }`}
                  >
                    {edition.kpis.map((kpi, idx) => (
                      <div key={idx}>
                        <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#C5A059]">
                          {kpi.label}
                        </div>
                        <div className={`font-serif text-lg sm:text-xl font-bold mt-0.5 ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                          {kpi.value}
                        </div>
                        <div className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                          {kpi.note}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mobile-Friendly HTML Preview (3 Key Insights + View/Download Full PDF) */}
                <div
                  className={`p-5 sm:p-6 border-b ${
                    darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-[#FAF7F0] border-[#EAE2D3]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3.5">
                    <div
                      className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold ${
                        darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                      }`}
                    >
                      MOBILE HTML PREVIEW · 3 KEY INSIGHTS ({edition.monthLabel.toUpperCase()})
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      className={`px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto ${
                        pdfDownloaded
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]'
                      }`}
                    >
                      {pdfDownloaded ? <Check size={12} /> : <FileDown size={12} />}
                      <span>{pdfDownloaded ? 'PDF Downloaded' : 'View / Download Full PDF'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {edition.macroShifts.map((insight) => (
                      <div
                        key={insight.index}
                        className={`p-3.5 border ${
                          darkMode ? 'bg-[#0B1C30] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
                        }`}
                      >
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C5A059] mb-1">
                          INSIGHT {insight.index} · {insight.tag}
                        </div>
                        <div className={`font-serif text-sm font-bold leading-snug mb-1 ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                          {insight.title}
                        </div>
                        <p className={`text-xs leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                          {insight.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 01: Executive Synthesis & 3 Shifts */}
                <div className={`p-5 sm:p-7 border-b ${darkMode ? 'border-[#1E3A55]' : 'border-[#EAE2D3]'}`}>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6">
                      <div
                        className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold mb-2 ${
                          darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                        }`}
                      >
                        01 · EXECUTIVE SYNTHESIS
                      </div>
                      <p className={`font-serif text-base sm:text-lg font-semibold leading-snug mb-2.5 ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                        {edition.openingLead}
                      </p>
                      <p className={`text-xs sm:text-[13px] leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {edition.openingContext}
                      </p>
                    </div>

                    <div className="lg:col-span-6">
                      <div
                        className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold mb-2 ${
                          darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                        }`}
                      >
                        THREE STRUCTURAL SHIFTS
                      </div>
                      <div className={`divide-y border-t ${darkMode ? 'divide-[#1E3A55] border-[#1E3A55]' : 'divide-[#EAE2D3] border-[#EAE2D3]'}`}>
                        {edition.macroShifts.map((shift) => (
                          <div key={shift.index} className="py-2.5">
                            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C5A059]">
                              {shift.index} · {shift.tag}
                            </div>
                            <div className={`font-serif text-sm font-bold ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                              {shift.title}
                            </div>
                            <p className={`text-xs leading-snug mt-0.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                              {shift.summary}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 02: Comparative Table */}
                <div className={`p-5 sm:p-7 border-b ${darkMode ? 'border-[#1E3A55]' : 'border-[#EAE2D3]'}`}>
                  <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
                    <div>
                      <div
                        className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold mb-1 ${
                          darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                        }`}
                      >
                        02 · COMPARATIVE TRANSACTION MATRIX
                      </div>
                      <h3 className={`font-serif text-lg font-bold ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                        {edition.monthLabel} Verified BD Deal Table
                      </h3>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {edition.filterTabs.map((tab) => {
                        const active = dealFilter === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setDealFilter(tab.id)}
                            className={`px-2.5 py-1 text-[10.5px] font-mono font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                              active
                                ? darkMode
                                  ? 'bg-[#C5A059] text-[#061426] border-[#C5A059]'
                                  : 'bg-[#061426] text-white border-[#061426]'
                                : darkMode
                                  ? 'bg-[#061426] text-slate-300 border-[#1E3A55]'
                                  : 'bg-[#FAF8F4] text-slate-700 border-[#DDD3C0]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-[#DDD3C0]/80 dark:border-[#1E3A55]">
                    <table className="w-full min-w-[780px] text-left text-xs font-sans border-collapse tabular-nums">
                      <thead>
                        <tr
                          className={`border-b font-mono uppercase text-[10px] tracking-wider ${
                            darkMode
                              ? 'bg-[#061426] border-[#1E3A55] text-[#E5B94C]'
                              : 'bg-[#142370] border-[#142370] text-white'
                          }`}
                        >
                          <th className="py-2.5 px-3">Counterparties &amp; Date</th>
                          <th className="py-2.5 px-3">Structure &amp; Asset</th>
                          <th className="py-2.5 px-3">Territory</th>
                          <th className="py-2.5 px-3">Mechanism &amp; Economics</th>
                          <th className="py-2.5 px-3 text-right">Source / Brief</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DDD3C0]/70 dark:divide-[#1E3A55]">
                        {filteredDeals.map((deal) => (
                          <tr key={deal.id} className="hover:bg-[#FAF6EE] dark:hover:bg-white/[0.04] transition-colors align-top">
                            <td className="py-2.5 px-3">
                              <div className={`font-bold ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                                {deal.counterparties}
                              </div>
                              <div className="text-[10.5px] font-mono text-[#C5A059] mt-0.5">{deal.date}</div>
                            </td>
                            <td className="py-2.5 px-3 text-[11.5px]">{deal.structureAndAsset}</td>
                            <td className="py-2.5 px-3 text-[11.5px]">{deal.territoryScope}</td>
                            <td className="py-2.5 px-3">
                              <div className={`font-mono text-[10px] font-bold uppercase ${darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'}`}>
                                {deal.mechanism}
                              </div>
                              <div className="text-[11px] font-mono text-[#C5A059] mt-0.5">{deal.economicsLabel}</div>
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              <div className="flex flex-col items-end gap-1">
                                <a
                                  href={deal.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10.5px] font-mono font-semibold text-[#C5A059] hover:underline inline-flex items-center gap-1"
                                >
                                  <span>{deal.sourceLabel}</span>
                                  <ExternalLink size={10} />
                                </a>
                                {deal.articleId && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenArticleById(deal.articleId!, deal.articleSlug)}
                                    className="text-[10.5px] font-mono font-bold text-[#142370] dark:text-white hover:underline cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <span>Full Signal</span>
                                    <ArrowRight size={10} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Section 03: Deal-by-Deal Notes */}
                <div className={`p-5 sm:p-7 border-b ${darkMode ? 'border-[#1E3A55]' : 'border-[#EAE2D3]'}`}>
                  <div
                    className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold mb-1 ${
                      darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                    }`}
                  >
                    03 · DEAL-BY-DEAL ANALYTICAL NOTES
                  </div>
                  <div className={`divide-y mt-3 ${darkMode ? 'divide-[#1E3A55]' : 'divide-[#EAE2D3]'}`}>
                    {filteredDeals.map((deal, idx) => {
                      const isCopied = copiedId === deal.id;
                      return (
                        <div key={deal.id} className="py-4 first:pt-2 last:pb-2 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                          <div className="md:col-span-7 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono">
                              <span className="font-bold text-[#C5A059]">
                                {String(idx + 1).padStart(2, '0')} · {deal.date}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className={`font-bold uppercase ${darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'}`}>
                                {deal.mechanism}
                              </span>
                            </div>
                            <h4 className={`font-serif text-base font-bold ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                              {deal.counterparties}
                            </h4>
                            <p className={`text-xs leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                              {deal.executiveTake}
                            </p>
                          </div>

                          <div
                            className={`md:col-span-5 p-3 border ${
                              darkMode ? 'bg-[#061426] border-[#1E3A55]' : 'bg-[#FAF6EE] border-[#E4DDD0]'
                            }`}
                          >
                            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C5A059] mb-1">
                              BD DILIGENCE QUESTION
                            </div>
                            <p className={`text-xs leading-relaxed mb-2.5 ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                              {deal.bdDiligenceQuestion}
                            </p>
                            {deal.articleId && deal.articleSlug && (
                              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-300/40 dark:border-[#1E3A55]">
                                <button
                                  type="button"
                                  onClick={(e) => handleCopyLink(e, deal.id, deal.articleSlug!)}
                                  className={`px-2 py-1 text-[10px] font-mono border cursor-pointer inline-flex items-center gap-1 ${
                                    isCopied
                                      ? 'border-[#C5A059] text-[#C5A059]'
                                      : darkMode
                                        ? 'border-[#1E3A55] text-slate-300'
                                        : 'border-[#CFC5B2] text-slate-700'
                                  }`}
                                >
                                  {isCopied ? <Check size={10} /> : <Copy size={10} />}
                                  <span>{isCopied ? 'Copied' : 'Copy Link'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenArticleById(deal.articleId!, deal.articleSlug)}
                                  className="px-2.5 py-1 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-[10px] font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1"
                                >
                                  <span>Full Signal</span>
                                  <ArrowRight size={10} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 04: Sapphire Principle & Checklist */}
                <div className="bg-gradient-to-b from-[#142370] to-[#0B154A] text-white p-6 sm:p-7">
                  <div className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#E5B94C] font-bold mb-2">
                    04 · PHARMASIGNAL PRINCIPLE &amp; TERM-SHEET CHECKLIST
                  </div>
                  <blockquote className="font-serif italic text-lg sm:text-xl font-bold leading-snug text-white mb-5 max-w-3xl">
                    “{edition.principleQuote}”
                  </blockquote>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-white/20 pt-4">
                    {edition.checklist.map((item, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/15 p-3.5">
                        <div className="text-[10.5px] font-mono font-bold text-[#E5B94C] mb-1">
                          CHECKLIST 0{idx + 1}
                        </div>
                        <p className="text-xs font-sans text-slate-100 leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={12} className="text-[#E5B94C]" />
                      Publishes on the last day of every month · Next: {upcomingSchedule[0]?.scheduledDateLabel}
                    </span>
                    <span className="text-[#E5B94C]">{edition.verificationNote}</span>
                  </div>
                </div>
              </article>
            ) : (
              /* LinkedIn Copy & Export Kit (All 4 Months) */
              <div className="space-y-6">
                <div
                  className={`p-5 sm:p-6 border ${
                    darkMode ? 'bg-[#0A1A2E] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <div
                        className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold mb-1 ${
                          darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                        }`}
                      >
                        LINKEDIN MONTHLY BD REVIEW PACKAGE · {edition.monthLabel.toUpperCase()}
                      </div>
                      <h3 className={`font-serif text-lg sm:text-xl font-bold ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                        Copy or Export the {edition.monthLabel} LinkedIn Monthly BD Review
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]"
                      >
                        <FileDown size={12} />
                        <span>Download PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadMarkdown}
                        className={`px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 ${
                          darkMode
                            ? 'border-[#1E3A55] text-slate-200 hover:border-[#C5A059]'
                            : 'border-[#CFC5B2] text-[#061426] bg-[#FAF6EE]'
                        }`}
                      >
                        <Download size={12} />
                        <span>.MD</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadHtml}
                        className={`px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 ${
                          darkMode
                            ? 'border-[#1E3A55] text-slate-200 hover:border-[#C5A059]'
                            : 'border-[#CFC5B2] text-[#061426] bg-[#FAF6EE]'
                        }`}
                      >
                        <Download size={12} />
                        <span>.HTML</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-300/40 dark:border-[#1E3A55]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCopyFormatTab('NEWSLETTER');
                          setCopiedKit(false);
                        }}
                        className={`px-3 py-1.5 text-xs font-mono font-bold uppercase border cursor-pointer transition-colors ${
                          copyFormatTab === 'NEWSLETTER'
                            ? darkMode
                              ? 'bg-[#C5A059] text-[#061426] border-[#C5A059]'
                              : 'bg-[#142370] text-white border-[#142370]'
                            : darkMode
                              ? 'bg-[#061426] text-slate-300 border-[#1E3A55]'
                              : 'bg-[#F8F4EC] text-slate-700 border-[#DDD3C0]'
                        }`}
                      >
                        Full LinkedIn Newsletter
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCopyFormatTab('POST');
                          setCopiedKit(false);
                        }}
                        className={`px-3 py-1.5 text-xs font-mono font-bold uppercase border cursor-pointer transition-colors ${
                          copyFormatTab === 'POST'
                            ? darkMode
                              ? 'bg-[#C5A059] text-[#061426] border-[#C5A059]'
                              : 'bg-[#142370] text-white border-[#142370]'
                            : darkMode
                              ? 'bg-[#061426] text-slate-300 border-[#1E3A55]'
                              : 'bg-[#F8F4EC] text-slate-700 border-[#DDD3C0]'
                        }`}
                      >
                        Companion Feed Post
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyKit}
                      className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 ${
                        copiedKit
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]'
                      }`}
                    >
                      {copiedKit ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedKit ? 'Copied!' : 'Copy Text'}</span>
                    </button>
                  </div>

                  <pre
                    className={`p-4 border text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-[380px] overflow-y-auto ${
                      darkMode
                        ? 'bg-[#061426] border-[#1E3A55] text-slate-200'
                        : 'bg-[#FAF6EE] border-[#E4DDD0] text-slate-800'
                    }`}
                  >
                    {copyFormatTab === 'NEWSLETTER' ? newsletterArticleText : teaserPostText}
                  </pre>
                </div>

                {edition.featuredBriefings && edition.featuredBriefings.length > 0 && (
                  <div
                    className={`p-5 border ${
                      darkMode ? 'bg-[#0D2238]/60 border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
                    }`}
                  >
                    <div className="text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold text-[#C5A059] mb-1">
                      VISUAL CAROUSELS FOR THIS EDITION
                    </div>
                    <div className="flex flex-wrap gap-3 mt-3">
                      {edition.featuredBriefings.map((anchor) => (
                        <button
                          key={anchor.articleId}
                          type="button"
                          onClick={() => handleOpenCarouselById(anchor.articleId)}
                          className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-2 ${
                            darkMode
                              ? 'bg-[#061426] border-[#C5A059]/60 text-[#E5B94C] hover:bg-[#C5A059]/10'
                              : 'bg-[#142370] text-white border-[#142370] hover:bg-[#0B154A]'
                          }`}
                        >
                          <Linkedin size={13} />
                          <span>{anchor.carouselLabel}</span>
                          <ArrowRight size={12} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Inline Subscription Card inside Modal */}
            <div
              className={`p-5 sm:p-6 border ${
                darkMode ? 'bg-[#0D243A] border-[#1E3A55]' : 'bg-[#EFE9DC] border-[#DDD3C0]'
              }`}
            >
              <h3
                className={`font-serif text-lg sm:text-xl font-bold mb-1.5 ${
                  darkMode ? 'text-white' : 'text-[#061426]'
                }`}
              >
                Subscribe to PharmaSignal Decision Brief &amp; Monthly BD Review
              </h3>

              <p
                className={`text-xs font-sans mb-4 ${
                  darkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                Receive the fortnightly Decision Brief every two weeks plus our Monthly BD Review published on the last day of every month. Unsubscribe anytime.
              </p>

              {!subscribed && !subscriber ? (
                <form onSubmit={handleSubscribe} className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      required
                      value={email}
                      disabled={submitting || authLoading}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your corporate work email"
                      className={`w-full px-3 py-2 text-xs font-sans border outline-none rounded-none ${
                        darkMode
                          ? 'bg-[#061426] border-slate-700 text-white placeholder:text-slate-500 focus:border-[#C5A059]'
                          : 'bg-white border-slate-300 text-[#061426] placeholder:text-slate-400 focus:border-[#061426]'
                      } ${(submitting || authLoading) ? 'opacity-65 cursor-not-allowed' : ''}`}
                    />
                    <button
                      type="submit"
                      disabled={submitting || authLoading}
                      className={`px-5 py-2.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-xs tracking-widest font-bold uppercase transition-all duration-200 whitespace-nowrap cursor-pointer rounded-none flex items-center justify-center gap-1.5 ${
                        (submitting || authLoading) ? 'opacity-65 cursor-not-allowed' : ''
                      }`}
                    >
                      <span>{submitting ? 'Submitting...' : 'Subscribe Free'}</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      disabled={submitting || authLoading}
                      onClick={() => void handleGoogleSubscribe()}
                      className={`px-4 py-2 border text-xs font-sans font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-none ${
                        darkMode
                          ? 'bg-white text-[#061426] border-white hover:bg-slate-100'
                          : 'bg-white text-[#061426] border-slate-300 hover:border-[#061426]'
                      } ${(submitting || authLoading) ? 'opacity-65 cursor-not-allowed' : ''}`}
                    >
                      <GoogleLogoIcon size={14} />
                      <span>Or continue with Google</span>
                    </button>
                  </div>
                  {(error || authError) && <p className="text-xs text-red-500 font-sans mt-1">{error || authError}</p>}
                </form>
              ) : (
                <div className="flex items-center gap-2 p-3 border border-[#C5A059]/40 bg-[#C5A059]/10 text-xs font-sans text-[#C5A059]">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>
                    {subscriber
                      ? `Signed in as ${subscriber.email} (${subscriber.authProvider === 'google' ? 'Google' : 'Individual'}). You will receive the next PharmaSignal briefing.`
                      : 'Thank you for subscribing. You will receive the next PharmaSignal briefing.'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer Bar */}
          <div
            className={`p-4 border-t shrink-0 flex flex-wrap items-center justify-between gap-2 text-xs font-mono ${
              darkMode
                ? 'bg-[#06111D] border-[#1E3A55] text-slate-400'
                : 'bg-[#EFE9DC] border-[#DDD3C0] text-slate-600'
            }`}
          >
            <span>PharmaSignal Monthly BD Review Archive · Last Day of Every Month Publishing Standard</span>
            <button
              onClick={onClose}
              className="font-bold underline hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              Close Briefings
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
