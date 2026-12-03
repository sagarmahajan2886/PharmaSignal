import { useState, useMemo, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  Linkedin,
  Mail
} from 'lucide-react';
import { ALL_ARTICLES } from '../articlesData';
import { Article } from '../types';
import {
  buildLinkedInNewsletterArticleText,
  buildLinkedInNewsletterHtml,
  buildLinkedInTeaserPostText
} from '../utils/novemberNewsletterData';
import {
  BriefingIssueKey,
  MONTHLY_EDITION_ORDER,
  MONTHLY_NEWSLETTER_EDITIONS,
  MonthlyReportEdition,
  getUpcomingMonthlySchedule
} from '../utils/newslettersArchiveData';
import { downloadNewsletterPdf } from '../utils/newsletterPdfGenerator';

interface NewslettersPageProps {
  darkMode: boolean;
  initialIssue?: BriefingIssueKey;
  onSelectArticle: (article: Article) => void;
  onOpenCarousel: (article: Article) => void;
  onSubscribeClick: () => void;
}

type ReportViewMode = 'REPORT' | 'LINKEDIN_KIT';
type CopyFormatTab = 'NEWSLETTER' | 'POST';

function buildGenericMonthlyLinkedInArticle(edition: MonthlyReportEdition): string {
  const dealLines = edition.deals
    .map(
      (d, idx) =>
        `${idx + 1}. ${d.counterparties} (${d.date})\n   • Structure: ${d.structureAndAsset}\n   • Territory: ${d.territoryScope}\n   • Economics / Mechanism: ${d.mechanism} (${d.economicsLabel})\n   • Diligence Test: ${d.bdDiligenceQuestion}`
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

Explore all Monthly BD Reviews and Deal Signals at https://pharmasignal.com/newsletters?issue=${edition.urlSlug}
Get the PharmaSignal Decision Brief — every two weeks.`;
}

function buildGenericMonthlyTeaserPost(edition: MonthlyReportEdition): string {
  const topThree = edition.deals
    .slice(0, 3)
    .map((d, i) => `${i + 1}. ${d.counterparties} — ${d.mechanism} (${d.economicsLabel})`)
    .join('\n');

  return `${edition.monthLabel} in Biopharma BD — PharmaSignal Monthly BD Review (${edition.issueNumber} · Published ${edition.publishedDate})

${edition.openingLead}

Key deals & structural takeaways covered in this month’s Monthly BD Review:

${topThree}

Read the full ${edition.monthLabel} Monthly BD Review & download the PDF edition:
https://pharmasignal.com/newsletters?issue=${edition.urlSlug}

Get the PharmaSignal Decision Brief — every two weeks.

#PharmaBD #BiopharmaLicensing #BusinessDevelopment #PharmaSignal`;
}

export default function NewslettersPage({
  darkMode,
  initialIssue = 'NOV_2026',
  onSelectArticle,
  onOpenCarousel,
  onSubscribeClick
}: NewslettersPageProps) {
  const [selectedIssue, setSelectedIssue] = useState<BriefingIssueKey>(initialIssue);
  const [viewMode, setViewMode] = useState<ReportViewMode>('REPORT');
  const [dealFilter, setDealFilter] = useState<string>('ALL');
  const [copyFormatTab, setCopyFormatTab] = useState<CopyFormatTab>('NEWSLETTER');
  const [copiedKit, setCopiedKit] = useState(false);
  const [copiedDealId, setCopiedDealId] = useState<string | null>(null);
  const [pdfDownloadedFor, setPdfDownloadedFor] = useState<BriefingIssueKey | null>(null);

  useEffect(() => {
    setSelectedIssue(initialIssue);
    setDealFilter('ALL');
  }, [initialIssue]);

  const edition = MONTHLY_NEWSLETTER_EDITIONS[selectedIssue];
  const upcomingSchedule = useMemo(() => getUpcomingMonthlySchedule(3), []);

  const filteredDeals = useMemo(() => {
    if (dealFilter === 'ALL') return edition.deals;
    return edition.deals.filter((d) => d.filterKey === dealFilter);
  }, [edition, dealFilter]);

  const linkedInArticleText = useMemo(() => {
    if (selectedIssue === 'NOV_2026') {
      return buildLinkedInNewsletterArticleText();
    }
    return buildGenericMonthlyLinkedInArticle(edition);
  }, [selectedIssue, edition]);

  const linkedInPostText = useMemo(() => {
    if (selectedIssue === 'NOV_2026') {
      return buildLinkedInTeaserPostText();
    }
    return buildGenericMonthlyTeaserPost(edition);
  }, [selectedIssue, edition]);

  const copyTextSafely = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback for sandboxed iframes without clipboard permissions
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

  const handleSelectMonth = (issueKey: BriefingIssueKey) => {
    setSelectedIssue(issueKey);
    setDealFilter('ALL');
    setCopiedKit(false);
    const slug = MONTHLY_NEWSLETTER_EDITIONS[issueKey].urlSlug;
    window.history.pushState(null, '', `/newsletters?issue=${slug}`);
  };

  const handleDownloadPdf = () => {
    downloadNewsletterPdf(selectedIssue);
    setPdfDownloadedFor(selectedIssue);
    setTimeout(() => setPdfDownloadedFor(null), 2600);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([linkedInArticleText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pharmasignal-newsletter-${edition.urlSlug}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDownloadHtml = () => {
    if (selectedIssue !== 'NOV_2026') return;
    const html = buildLinkedInNewsletterHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pharmasignal-linkedin-newsletter-november-2026.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleCopyKit = async () => {
    const text = copyFormatTab === 'NEWSLETTER' ? linkedInArticleText : linkedInPostText;
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedKit(true);
      setTimeout(() => setCopiedKit(false), 2200);
    }
  };

  const handleCopyDealLink = async (id: string, slug: string) => {
    const ok = await copyTextSafely(`https://pharmasignal.com${slug}`);
    if (ok) {
      setCopiedDealId(id);
      setTimeout(() => setCopiedDealId(null), 2000);
    }
  };

  const handleOpenArticle = (articleId?: string, fallbackSlug?: string) => {
    if (articleId) {
      const found = ALL_ARTICLES.find((a) => a.id === articleId);
      if (found) {
        onSelectArticle(found);
        return;
      }
    }
    if (fallbackSlug) {
      window.location.href = fallbackSlug;
    }
  };

  const handleOpenCarousel = (articleId: string) => {
    const found = ALL_ARTICLES.find((a) => a.id === articleId);
    if (found) {
      onOpenCarousel(found);
    }
  };

  return (
    <section
      id="newsletters-page"
      className={`py-8 sm:py-12 transition-colors duration-300 border-b ${
        darkMode ? 'bg-[#050F1A] border-white/5 text-[#F8FAFC]' : 'bg-[#FAF7F0] border-[#E5DDD0] text-[#061426]'
      }`}
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Briefings Masthead & Two Distinct Publication Formats */}
        <div
          className={`pb-6 border-b ${
            darkMode ? 'border-[#1E3A55]' : 'border-[#DDD3C0]'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-3xl text-left">
              <div
                className={`flex flex-wrap items-center gap-2 text-[11px] font-mono tracking-[0.12em] uppercase font-bold mb-2 ${
                  darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                }`}
              >
                <span>PHARMASIGNAL BRIEFINGS</span>
                <span aria-hidden="true">·</span>
                <span>FORTNIGHTLY DECISION BRIEF &amp; MONTHLY BD REVIEW</span>
              </div>
              <h1
                className={`font-serif text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12] text-balance mb-2 ${
                  darkMode ? 'text-white' : 'text-[#061426]'
                }`}
              >
                PharmaSignal Briefings
              </h1>
              <p
                className={`font-serif text-sm sm:text-base italic leading-relaxed max-w-2xl ${
                  darkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                Two distinct biopharma BD publication formats—a fortnightly Decision Brief examining active deal architectures and a month-end Monthly BD Review synthesizing primary SEC/HKEX disclosures.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-2 whitespace-nowrap ${
                  pdfDownloadedFor === selectedIssue
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]'
                }`}
              >
                {pdfDownloadedFor === selectedIssue ? <Check size={14} /> : <FileDown size={14} />}
                <span>
                  {pdfDownloadedFor === selectedIssue
                    ? `Downloaded ${edition.shortMonth} PDF`
                    : `Download ${edition.shortMonth} PDF`}
                </span>
              </button>

              <button
                type="button"
                onClick={onSubscribeClick}
                className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  darkMode
                    ? 'border-[#1E3A55] bg-[#0B1B2D] text-white hover:border-[#C5A059] hover:text-[#C5A059]'
                    : 'border-[#CFC5B2] bg-white text-[#061426] hover:border-[#061426]'
                }`}
              >
                <Mail size={13} />
                <span>Subscribe Free</span>
              </button>
            </div>
          </div>

          {/* Two Clearly Separate Publication Format Cards */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5 text-left">
            {/* Format 1: PharmaSignal Decision Brief — Fortnightly */}
            <div
              className={`p-5 sm:p-6 border flex flex-col justify-between gap-4 ${
                darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[10.5px] font-mono tracking-[0.12em] uppercase font-bold ${
                      darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                    }`}
                  >
                    FORMAT 01 · FORTNIGHTLY (EVERY 2 WEEKS)
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-bold border ${
                      darkMode
                        ? 'border-[#1E3A55] bg-[#081524] text-slate-300'
                        : 'border-[#DDD3C0] bg-[#FAF7F0] text-[#061426]'
                    }`}
                  >
                    Fortnightly
                  </span>
                </div>
                <h2
                  className={`font-serif text-xl sm:text-2xl font-bold mb-1.5 ${
                    darkMode ? 'text-white' : 'text-[#061426]'
                  }`}
                >
                  PharmaSignal Decision Brief
                </h2>
                <p
                  className={`text-xs sm:text-sm font-sans leading-relaxed mb-4 ${
                    darkMode ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  Biweekly analytical dispatches dissecting single-deal structures, territorial boundaries, governance gates, and capability-to-obligation fit for BD decision-makers.
                </p>

                <div
                  className={`p-3.5 border ${
                    darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-[#FAF7F0] border-[#E4DDD0]'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C5A059] mb-1">
                    LATEST ISSUE · NOVEMBER 12, 2026
                  </div>
                  <div
                    className={`font-serif text-sm sm:text-[15px] font-bold leading-snug ${
                      darkMode ? 'text-white' : 'text-[#061426]'
                    }`}
                  >
                    RemeGen &amp; Vor Bio: ~$56M Ex-China RC298 Amendment Extends Portfolio Economics
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    handleOpenArticle(
                      'remegen-vor-bio-rc298-portfolio-amendment',
                      '/deal-signals/remegen-vor-bio-rc298-portfolio-amendment'
                    )
                  }
                  className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                    darkMode
                      ? 'bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]'
                      : 'bg-[#061426] hover:bg-[#142370] text-white'
                  }`}
                >
                  <span>Read Latest Brief</span>
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={onSubscribeClick}
                  className={`px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                    darkMode
                      ? 'border-[#1E3A55] text-slate-200 hover:border-[#C5A059] hover:text-[#C5A059]'
                      : 'border-[#CFC5B2] text-[#061426] hover:border-[#061426]'
                  }`}
                >
                  <Mail size={12} />
                  <span>Subscribe Fortnightly</span>
                </button>
              </div>
            </div>

            {/* Format 2: PharmaSignal Monthly BD Review — Monthly */}
            <div
              className={`p-5 sm:p-6 border flex flex-col justify-between gap-4 ${
                darkMode ? 'bg-[#0B1B2D] border-[#C5A059]/50' : 'bg-white border-[#C5A059]'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[10.5px] font-mono tracking-[0.12em] uppercase font-bold ${
                      darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                    }`}
                  >
                    FORMAT 02 · MONTHLY (LAST DAY OF MONTH)
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-bold bg-[#C5A059] text-[#061426]">
                    Monthly
                  </span>
                </div>
                <h2
                  className={`font-serif text-xl sm:text-2xl font-bold mb-1.5 ${
                    darkMode ? 'text-white' : 'text-[#061426]'
                  }`}
                >
                  PharmaSignal Monthly BD Review
                </h2>
                <p
                  className={`text-xs sm:text-sm font-sans leading-relaxed mb-4 ${
                    darkMode ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  Month-end synthesis of verified SEC/HKEX disclosures, comparative transaction matrices, 3-insight mobile HTML previews, and downloadable executive PDF editions.
                </p>

                <div
                  className={`p-3.5 border ${
                    darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-[#FAF7F0] border-[#E4DDD0]'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C5A059] mb-1">
                    LATEST ISSUE · ISSUE 11 · PUBLISHED NOVEMBER 30, 2026
                  </div>
                  <div
                    className={`font-serif text-sm sm:text-[15px] font-bold leading-snug ${
                      darkMode ? 'text-white' : 'text-[#061426]'
                    }`}
                  >
                    {MONTHLY_NEWSLETTER_EDITIONS.NOV_2026.title}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    handleSelectMonth('NOV_2026');
                    const el = document.getElementById('monthly-bd-review-archive');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors inline-flex items-center gap-1.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]"
                >
                  <span>Browse Monthly Reviews</span>
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadNewsletterPdf('NOV_2026');
                    setPdfDownloadedFor('NOV_2026');
                    setTimeout(() => setPdfDownloadedFor(null), 2600);
                  }}
                  className={`px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                    darkMode
                      ? 'border-[#1E3A55] text-slate-200 hover:border-[#C5A059] hover:text-[#C5A059]'
                      : 'border-[#CFC5B2] text-[#061426] hover:border-[#061426]'
                  }`}
                >
                  <FileDown size={13} />
                  <span>Download Nov PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* Primary Single-Row Month Navigation Tabs */}
          <div id="monthly-bd-review-archive" className="mt-8 pt-6 border-t border-slate-300/40 dark:border-[#1E3A55]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-left">
              <div
                className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold ${
                  darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                }`}
              >
                PHARMASIGNAL MONTHLY BD REVIEW ARCHIVE · PUBLISHED ON THE LAST DAY OF EVERY MONTH
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Monthly BD Review Archive"
                className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 max-w-full"
              >
                {MONTHLY_EDITION_ORDER.map((key) => {
                  const item = MONTHLY_NEWSLETTER_EDITIONS[key];
                  const isActive = selectedIssue === key;
                  return (
                    <button
                      key={key}
                      role="tab"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => handleSelectMonth(key)}
                      className={`px-3 py-2 text-[11px] font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                        isActive
                          ? darkMode
                            ? 'bg-[#C5A059] text-[#061426] border-[#C5A059]'
                            : 'bg-[#142370] text-white border-[#142370]'
                          : darkMode
                            ? 'bg-[#081524] text-slate-200 border-[#1E3A55] hover:border-[#C5A059] hover:text-white'
                            : 'bg-white text-[#061426] border-[#CFC5B2] hover:border-[#142370]'
                      }`}
                    >
                      <Calendar size={12} />
                      <span>{item.shortMonth}</span>
                      <span
                        className={`text-[10px] ${
                          isActive
                            ? darkMode
                              ? 'text-[#061426]/80'
                              : 'text-[#E5B94C]'
                            : darkMode
                              ? 'text-slate-400'
                              : 'text-slate-500'
                        }`}
                      >
                        · {item.issueNumber}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Clean View Switcher: Monthly BD Review vs LinkedIn Kit */}
              <div
                className={`inline-flex items-center p-1 border self-start lg:self-auto shrink-0 ${
                  darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setViewMode('REPORT')}
                  className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                    viewMode === 'REPORT'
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
                  onClick={() => setViewMode('LINKEDIN_KIT')}
                  className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                    viewMode === 'LINKEDIN_KIT'
                      ? darkMode
                        ? 'bg-[#1E3A55] text-white'
                        : 'bg-[#061426] text-white'
                      : darkMode
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-700 hover:text-[#061426]'
                  }`}
                >
                  <Linkedin size={12} />
                  <span>LinkedIn Copy Kit</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {viewMode === 'REPORT' ? (
          /* STRUCTURED MONTHLY BD REVIEW BODY */
          <article
            className={`border text-left ${
              darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
            }`}
          >
            {/* 1. Report Masthead Band */}
            <header
              className={`p-5 sm:p-10 border-b ${
                darkMode ? 'border-[#1E3A55]' : 'border-[#E4DDD0]'
              }`}
            >
              <div
                className={`flex flex-wrap items-center gap-2 text-[11px] font-mono tracking-[0.12em] uppercase font-bold mb-3 ${
                  darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                }`}
              >
                <span>PHARMASIGNAL MONTHLY BD REVIEW</span>
                <span aria-hidden="true">·</span>
                <span>{edition.issueNumber.toUpperCase()}</span>
                <span aria-hidden="true">·</span>
                <span>PUBLISHED {edition.publishedDate.toUpperCase()}</span>
                <span aria-hidden="true">·</span>
                <span>{edition.dealCountLabel.toUpperCase()}</span>
              </div>

              <h2
                className={`font-serif text-2xl sm:text-4xl font-bold tracking-tight leading-[1.15] text-balance max-w-4xl mb-3 ${
                  darkMode ? 'text-white' : 'text-[#061426]'
                }`}
              >
                {edition.title}
              </h2>

              <p
                className={`font-serif text-base sm:text-lg italic leading-relaxed max-w-3xl ${
                  darkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                {edition.subtitle}
              </p>

              {/* 3-Column KPI Strip */}
              <div
                className={`grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-6 border-t tabular-nums ${
                  darkMode ? 'border-[#1E3A55]' : 'border-[#E4DDD0]'
                }`}
              >
                {edition.kpis.map((kpi, idx) => (
                  <div
                    key={idx}
                    className={
                      idx > 0
                        ? `md:pl-6 md:border-l ${darkMode ? 'md:border-[#1E3A55]' : 'md:border-[#E4DDD0]'}`
                        : ''
                    }
                  >
                    <div className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#C5A059] font-bold">
                      {kpi.label}
                    </div>
                    <div
                      className={`font-serif text-2xl font-bold mt-1 ${
                        darkMode ? 'text-white' : 'text-[#061426]'
                      }`}
                    >
                      {kpi.value}
                    </div>
                    <div className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {kpi.note}
                    </div>
                  </div>
                ))}
              </div>
            </header>

            {/* Mobile-Friendly HTML Preview (3 Key Insights + View/Download Full PDF) Above Full Matrix/PDF */}
            <div
              id="monthly-mobile-html-preview"
              className={`p-5 sm:p-8 border-b ${
                darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-[#FAF7F0] border-[#E4DDD0]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <div
                    className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold mb-1 ${
                      darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                    }`}
                  >
                    MOBILE HTML PREVIEW · 3 KEY INSIGHTS ({edition.monthLabel.toUpperCase()})
                  </div>
                  <p className={`text-xs sm:text-sm font-sans ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    Executive 3-point snapshot ahead of the full comparative matrix and downloadable PDF edition.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className={`px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                      pdfDownloadedFor === selectedIssue
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]'
                    }`}
                  >
                    {pdfDownloadedFor === selectedIssue ? <Check size={13} /> : <FileDown size={13} />}
                    <span>
                      {pdfDownloadedFor === selectedIssue
                        ? `PDF Downloaded`
                        : 'View / Download Full PDF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('monthly-comparative-table');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
                      darkMode
                        ? 'border-[#1E3A55] bg-[#0B1B2D] text-slate-200 hover:border-[#C5A059]'
                        : 'border-[#CFC5B2] bg-white text-[#061426] hover:border-[#061426]'
                    }`}
                  >
                    Full Matrix ↓
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {edition.macroShifts.map((insight) => (
                  <div
                    key={insight.index}
                    className={`p-4 border ${
                      darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-wider text-[#C5A059] mb-1.5">
                      <span>INSIGHT {insight.index}</span>
                      <span aria-hidden="true">·</span>
                      <span className={darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'}>
                        {insight.tag}
                      </span>
                    </div>
                    <h3
                      className={`font-serif text-base font-bold leading-snug mb-1.5 ${
                        darkMode ? 'text-white' : 'text-[#061426]'
                      }`}
                    >
                      {insight.title}
                    </h3>
                    <p
                      className={`text-xs sm:text-[13px] font-sans leading-relaxed ${
                        darkMode ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {insight.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Section 01: Executive Synthesis & 3 Numbered Macro Shifts */}
            <div
              className={`p-6 sm:p-10 border-b ${
                darkMode ? 'border-[#1E3A55]' : 'border-[#E4DDD0]'
              }`}
            >
              <div className="mb-6">
                <div
                  className={`text-[10.5px] font-mono tracking-[0.12em] uppercase font-bold mb-1 ${
                    darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                  }`}
                >
                  SECTION 01 · EXECUTIVE SYNTHESIS
                </div>
                <h3
                  className={`font-serif text-xl sm:text-2xl font-bold ${
                    darkMode ? 'text-white' : 'text-[#061426]'
                  }`}
                >
                  {edition.monthLabel} Deal Flow &amp; Core Structural Shifts
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Editorial Lead Prose (Left 6 Cols) */}
                <div className="lg:col-span-6 space-y-4">
                  <p
                    className={`font-serif text-lg sm:text-[19px] font-medium leading-[1.6] ${
                      darkMode ? 'text-slate-100' : 'text-[#061426]'
                    }`}
                  >
                    {edition.openingLead}
                  </p>
                  <p
                    className={`font-sans text-sm sm:text-[15px] leading-[1.7] ${
                      darkMode ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    {edition.openingContext}
                  </p>
                </div>

                {/* Numbered Structural Shifts List (Right 6 Cols) */}
                <div
                  className={`lg:col-span-6 divide-y border-t border-b ${
                    darkMode ? 'divide-[#1E3A55] border-[#1E3A55]' : 'divide-[#E4DDD0] border-[#E4DDD0]'
                  }`}
                >
                  {edition.macroShifts.map((shift) => (
                    <div key={shift.index} className="py-4 first:pt-3 last:pb-3 flex items-start gap-4">
                      <span className="font-mono text-sm font-bold text-[#C5A059] pt-0.5 shrink-0 tabular-nums">
                        {shift.index}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span
                            className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                              darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                            }`}
                          >
                            {shift.tag}
                          </span>
                        </div>
                        <h4
                          className={`font-serif text-base font-bold leading-snug mb-1 ${
                            darkMode ? 'text-white' : 'text-[#061426]'
                          }`}
                        >
                          {shift.title}
                        </h4>
                        <p
                          className={`text-xs sm:text-[13px] font-sans leading-relaxed ${
                            darkMode ? 'text-slate-300' : 'text-slate-600'
                          }`}
                        >
                          {shift.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Section 02: Comparative Transaction Matrix Table */}
            <div
              id="monthly-comparative-table"
              className={`p-6 sm:p-10 border-b ${
                darkMode ? 'bg-[#081524]/70 border-[#1E3A55]' : 'bg-[#FCFBF8] border-[#E4DDD0]'
              }`}
            >
              <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
                <div>
                  <div
                    className={`text-[10.5px] font-mono tracking-[0.12em] uppercase font-bold mb-1 ${
                      darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                    }`}
                  >
                    SECTION 02 · COMPARATIVE TRANSACTION MATRIX
                  </div>
                  <h3
                    className={`font-serif text-xl sm:text-2xl font-bold ${
                      darkMode ? 'text-white' : 'text-[#061426]'
                    }`}
                  >
                    {edition.monthLabel} Comparative Deals Table
                  </h3>
                </div>

                {edition.filterTabs.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {edition.filterTabs.map((tab) => {
                      const active = dealFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setDealFilter(tab.id)}
                          className={`px-3 py-1.5 text-[11px] font-mono font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                            active
                              ? darkMode
                                ? 'bg-[#C5A059] text-[#061426] border-[#C5A059]'
                                : 'bg-[#061426] text-white border-[#061426]'
                              : darkMode
                                ? 'bg-[#0B1B2D] text-slate-300 border-[#1E3A55] hover:border-slate-500'
                                : 'bg-white text-slate-700 border-[#DDD3C0] hover:border-[#061426]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[880px] text-left text-xs font-sans border-collapse tabular-nums">
                  <thead>
                    <tr
                      className={`border-b font-mono uppercase text-[10px] tracking-wider ${
                        darkMode
                          ? 'bg-[#0D243A] border-[#1E3A55] text-[#E5B94C]'
                          : 'bg-[#142370] border-[#142370] text-white'
                      }`}
                    >
                      <th className="py-3 px-3 w-[16%]">Counterparties &amp; Date</th>
                      <th className="py-3 px-3 w-[18%]">Structure &amp; Asset</th>
                      <th className="py-3 px-3 w-[14%]">Territory Scope</th>
                      <th className="py-3 px-3 w-[18%]">Mechanism &amp; Terms</th>
                      <th className="py-3 px-3 w-[23%]">Core BD Diligence Question</th>
                      <th className="py-3 px-3 w-[11%] text-right">Source / Signal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD3C0]/70 dark:divide-[#1E3A55]">
                    {filteredDeals.map((deal) => (
                      <tr
                        key={deal.id}
                        className="hover:bg-[#FAF6EE] dark:hover:bg-white/[0.04] transition-colors align-top"
                      >
                        <td className="py-3.5 px-3">
                          <div className={`font-bold text-[12.5px] leading-snug ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                            {deal.counterparties}
                          </div>
                          <div className="text-[11px] font-mono text-[#C5A059] mt-0.5">{deal.date}</div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className={`font-medium leading-snug ${darkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                            {deal.structureAndAsset}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className={`leading-snug ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            {deal.territoryScope}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <div
                            className={`text-[10.5px] font-mono font-bold uppercase leading-snug ${
                              darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                            }`}
                          >
                            {deal.mechanism}
                          </div>
                          <div className={`text-[11.5px] mt-0.5 leading-snug ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                            {deal.economicsLabel}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className={`text-[11.5px] leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            {deal.bdDiligenceQuestion}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right whitespace-nowrap">
                          <div className="flex flex-col items-end gap-1.5">
                            {deal.articleId ? (
                              <button
                                type="button"
                                onClick={() => handleOpenArticle(deal.articleId, deal.articleSlug)}
                                className="px-2.5 py-1 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-[10.5px] font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1"
                              >
                                <span>Full Signal</span>
                                <ArrowRight size={10} />
                              </button>
                            ) : (
                              <span className={`text-[10px] font-mono ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                Tracked Filing
                              </span>
                            )}
                            <a
                              href={deal.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-mono font-semibold text-[#C5A059] hover:underline inline-flex items-center gap-1"
                            >
                              <span>Source</span>
                              <ExternalLink size={10} />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. Section 03 (Optional Featured Anchors for Nov & Oct) */}
            {edition.featuredBriefings && edition.featuredBriefings.length > 0 && (
              <div
                className={`p-6 sm:p-10 border-b ${
                  darkMode ? 'border-[#1E3A55]' : 'border-[#E4DDD0]'
                }`}
              >
                <div className="mb-6">
                  <div
                    className={`text-[10.5px] font-mono tracking-[0.12em] uppercase font-bold mb-1 ${
                      darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                    }`}
                  >
                    SECTION 03 · FEATURED ANALYSES &amp; BENCHMARKS
                  </div>
                  <h3
                    className={`font-serif text-xl sm:text-2xl font-bold ${
                      darkMode ? 'text-white' : 'text-[#061426]'
                    }`}
                  >
                    Anchor Briefings Published in {edition.monthLabel}
                  </h3>
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    edition.featuredBriefings.length > 1 ? 'lg:grid-cols-2' : ''
                  } gap-8 items-stretch`}
                >
                  {edition.featuredBriefings.map((anchor) => (
                    <div
                      key={anchor.articleId}
                      className={`pt-4 border-t flex flex-col justify-between ${
                        darkMode ? 'border-[#1E3A55]' : 'border-[#E4DDD0]'
                      }`}
                    >
                      <div>
                        <div
                          className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold mb-2 ${
                            darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                          }`}
                        >
                          {anchor.badge} · {anchor.readTime.toUpperCase()}
                        </div>
                        <h4
                          onClick={() => handleOpenArticle(anchor.articleId, anchor.canonicalUrl)}
                          className={`font-serif text-xl sm:text-2xl font-bold leading-snug mb-2 cursor-pointer transition-colors ${
                            darkMode ? 'text-white hover:text-[#C5A059]' : 'text-[#061426] hover:text-[#142370]'
                          }`}
                        >
                          {anchor.title}
                        </h4>
                        <p
                          className={`font-sans text-xs sm:text-sm leading-relaxed mb-4 ${
                            darkMode ? 'text-slate-300' : 'text-slate-600'
                          }`}
                        >
                          {anchor.subtitle}
                        </p>

                        <ul
                          className={`space-y-2.5 mb-5 text-xs sm:text-[13.5px] leading-relaxed ${
                            darkMode ? 'text-slate-200' : 'text-slate-800'
                          }`}
                        >
                          {anchor.keyFacts.map((fact, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-2.5">
                              <span className="font-mono text-[#C5A059] font-bold shrink-0">0{fIdx + 1}.</span>
                              <span>{fact}</span>
                            </li>
                          ))}
                        </ul>

                        <p
                          className={`py-3 px-4 mb-5 font-serif italic text-sm border-y ${
                            darkMode
                              ? 'border-[#1E3A55] text-slate-200 bg-[#081524]/60'
                              : 'border-[#E4DDD0] text-[#061426] bg-[#FAF7F0]'
                          }`}
                        >
                          “{anchor.principle}”
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleOpenArticle(anchor.articleId, anchor.canonicalUrl)}
                          className={`px-4 py-2 text-xs font-sans font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 ${
                            darkMode
                              ? 'bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]'
                              : 'bg-[#061426] hover:bg-[#142370] text-white'
                          }`}
                        >
                          <span>{anchor.ctaLabel}</span>
                          <ArrowRight size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenCarousel(anchor.articleId)}
                          className={`px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 ${
                            darkMode
                              ? 'border-[#1E3A55] text-slate-200 hover:border-[#C5A059] hover:text-[#C5A059]'
                              : 'border-[#CFC5B2] text-[#142370] hover:border-[#142370] bg-[#FAF6EE]'
                          }`}
                        >
                          <Linkedin size={12} />
                          <span>{anchor.carouselLabel}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Section 04: Clean Hairline-Divided Deal Notes */}
            <div
              className={`p-6 sm:p-10 border-b ${
                darkMode ? 'border-[#1E3A55]' : 'border-[#E4DDD0]'
              }`}
            >
              <div className="mb-6">
                <div
                  className={`text-[10.5px] font-mono tracking-[0.12em] uppercase font-bold mb-1 ${
                    darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                  }`}
                >
                  {edition.featuredBriefings && edition.featuredBriefings.length > 0
                    ? 'SECTION 04'
                    : 'SECTION 03'}{' '}
                  · DEAL-BY-DEAL EXECUTION NOTES
                </div>
                <h3
                  className={`font-serif text-xl sm:text-2xl font-bold ${
                    darkMode ? 'text-white' : 'text-[#061426]'
                  }`}
                >
                  Transaction Mechanics &amp; Diligence Notes
                </h3>
              </div>

              <div
                className={`divide-y border-t ${
                  darkMode ? 'divide-[#1E3A55] border-[#1E3A55]' : 'divide-[#E4DDD0] border-[#E4DDD0]'
                }`}
              >
                {filteredDeals.map((deal, idx) => {
                  const isCopied = copiedDealId === deal.id;
                  return (
                    <div key={deal.id} className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      {/* Left 7 Columns: Core Facts */}
                      <div className="lg:col-span-7 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span className="font-bold text-[#C5A059] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="font-bold uppercase text-[#C5A059]">{deal.counterparties}</span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>{deal.date}</span>
                        </div>

                        <h4
                          className={`font-serif text-lg sm:text-xl font-bold leading-snug ${
                            darkMode ? 'text-white' : 'text-[#061426]'
                          }`}
                        >
                          {deal.structureAndAsset}
                        </h4>

                        <div
                          className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono ${
                            darkMode ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          <span>Territory: {deal.territoryScope}</span>
                          <span aria-hidden="true">·</span>
                          <span className={darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'}>
                            {deal.economicsLabel}
                          </span>
                        </div>

                        <p
                          className={`font-sans text-xs sm:text-[14px] leading-relaxed pt-1 ${
                            darkMode ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          {deal.executiveTake}
                        </p>
                      </div>

                      {/* Right 5 Columns: Diligence Question + Direct Actions */}
                      <div
                        className={`lg:col-span-5 p-4 border ${
                          darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-[#FAF7F0] border-[#E4DDD0]'
                        }`}
                      >
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C5A059] mb-1.5">
                          BD DILIGENCE QUESTION · {deal.mechanism}
                        </div>
                        <p
                          className={`text-xs sm:text-[13px] font-sans leading-relaxed mb-3.5 ${
                            darkMode ? 'text-slate-200' : 'text-slate-800'
                          }`}
                        >
                          {deal.bdDiligenceQuestion}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-300/40 dark:border-[#1E3A55]">
                          <a
                            href={deal.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-mono font-semibold text-[#C5A059] hover:underline inline-flex items-center gap-1"
                          >
                            <span>{deal.sourceLabel}</span>
                            <ExternalLink size={10} />
                          </a>

                          {deal.articleId && deal.articleSlug && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyDealLink(deal.id, deal.articleSlug!)}
                                className={`px-2 py-1 text-[10px] font-mono border cursor-pointer inline-flex items-center gap-1 ${
                                  isCopied
                                    ? 'border-[#C5A059] text-[#C5A059]'
                                    : darkMode
                                      ? 'border-[#1E3A55] text-slate-300 hover:border-slate-500'
                                      : 'border-[#CFC5B2] text-slate-700 hover:border-[#061426]'
                                }`}
                              >
                                {isCopied ? <Check size={10} /> : <Copy size={10} />}
                                <span>{isCopied ? 'Copied' : 'Link'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenArticle(deal.articleId, deal.articleSlug)}
                                className="px-2.5 py-1 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] font-sans text-[10px] font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1"
                              >
                                <span>Full Signal</span>
                                <ArrowRight size={10} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 6. Sapphire Principle, Checklist & Upcoming Month-End Schedule */}
            <div className="p-6 sm:p-10 space-y-6">
              <div className="bg-gradient-to-b from-[#142370] to-[#0B154A] text-white p-6 sm:p-8 border border-[#E5B94C]/40">
                <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#E5B94C] font-bold mb-2">
                  PHARMASIGNAL PRINCIPLE &amp; TERM-SHEET CHECKLIST ({edition.monthLabel.toUpperCase()})
                </div>
                <blockquote className="font-serif italic text-xl sm:text-2xl font-bold leading-snug text-white mb-6 max-w-3xl">
                  “{edition.principleQuote}”
                </blockquote>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-white/20 pt-5">
                  {edition.checklist.map((item, idx) => (
                    <div key={idx} className="bg-white/5 border border-white/15 p-4">
                      <div className="text-[11px] font-mono font-bold text-[#E5B94C] mb-1.5">
                        CHECKLIST 0{idx + 1}
                      </div>
                      <p className="text-xs sm:text-[13px] font-sans text-slate-100 leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Monthly Publication Cadence & Upcoming Schedule Strip */}
              <div
                className={`p-5 sm:p-6 border ${
                  darkMode ? 'bg-[#081524] border-[#1E3A55]' : 'bg-[#FAF7F0] border-[#E4DDD0]'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-300/40 dark:border-[#1E3A55]">
                  <div>
                    <div className="text-[10.5px] font-mono font-bold uppercase tracking-[0.12em] text-[#C5A059]">
                      UPCOMING MONTHLY PUBLICATION SCHEDULE · LAST DAY OF EVERY MONTH
                    </div>
                    <p className={`text-xs sm:text-sm font-sans mt-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      New Monthly BD Review editions publish automatically on the last day of each calendar month. {edition.verificationNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSubscribeClick}
                    className="px-4 py-2 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426] text-xs font-mono font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Get Next Edition Free
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {upcomingSchedule.map((sched) => (
                    <div
                      key={sched.issueNumber}
                      className={`p-3.5 border ${
                        darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10.5px] font-mono font-bold text-[#C5A059] mb-1">
                        <span>{sched.monthLabel.toUpperCase()}</span>
                        <span>{sched.issueNumber.toUpperCase()}</span>
                      </div>
                      <div className={`font-serif text-sm font-bold ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                        Publishes {sched.scheduledDateLabel}
                      </div>
                      <p className={`text-[11.5px] mt-1 leading-snug ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        {sched.scopeNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ) : (
          /* LINKEDIN COPY & EXPORT KIT FOR SELECTED MONTH */
          <div
            className={`p-6 sm:p-8 border text-left space-y-5 ${
              darkMode ? 'bg-[#0B1B2D] border-[#1E3A55]' : 'bg-white border-[#DDD3C0]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div
                  className={`text-[10.5px] font-mono uppercase tracking-[0.12em] font-bold mb-1 ${
                    darkMode ? 'text-[#E5B94C]' : 'text-[#A34E2D]'
                  }`}
                >
                  READY-TO-PUBLISH LINKEDIN EDITION PACKAGE · {edition.monthLabel.toUpperCase()}
                </div>
                <h2 className={`font-serif text-xl sm:text-2xl font-bold ${darkMode ? 'text-white' : 'text-[#061426]'}`}>
                  Copy or Export the {edition.monthLabel} LinkedIn Monthly BD Review
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 bg-[#C5A059] hover:bg-[#D8B869] text-[#061426]"
                >
                  <FileDown size={13} />
                  <span>Download {edition.shortMonth} PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className={`px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 ${
                    darkMode
                      ? 'border-[#1E3A55] text-slate-200 hover:border-[#C5A059]'
                      : 'border-[#CFC5B2] text-[#061426] hover:border-[#061426] bg-[#FAF6EE]'
                  }`}
                >
                  <Download size={12} />
                  <span>Download .MD</span>
                </button>
                {selectedIssue === 'NOV_2026' && (
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className={`px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 ${
                      darkMode
                        ? 'border-[#1E3A55] text-slate-200 hover:border-[#C5A059]'
                        : 'border-[#CFC5B2] text-[#061426] hover:border-[#061426] bg-[#FAF6EE]'
                    }`}
                  >
                    <Download size={12} />
                    <span>Download .HTML</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-300/40 dark:border-[#1E3A55]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCopyFormatTab('NEWSLETTER');
                    setCopiedKit(false);
                  }}
                  className={`px-3.5 py-2 text-xs font-mono font-bold uppercase border cursor-pointer transition-colors ${
                    copyFormatTab === 'NEWSLETTER'
                      ? darkMode
                        ? 'bg-[#C5A059] text-[#061426] border-[#C5A059]'
                        : 'bg-[#142370] text-white border-[#142370]'
                      : darkMode
                        ? 'bg-[#061426] text-slate-300 border-[#1E3A55]'
                        : 'bg-[#F8F4EC] text-slate-700 border-[#DDD3C0]'
                  }`}
                >
                  Full LinkedIn Edition
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCopyFormatTab('POST');
                    setCopiedKit(false);
                  }}
                  className={`px-3.5 py-2 text-xs font-mono font-bold uppercase border cursor-pointer transition-colors ${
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
                  copiedKit ? 'bg-emerald-700 text-white' : 'bg-[#061426] hover:bg-[#142370] text-white dark:bg-[#C5A059] dark:text-[#061426]'
                }`}
              >
                {copiedKit ? <Check size={14} /> : <Copy size={14} />}
                <span>
                  {copiedKit
                    ? 'Copied to Clipboard!'
                    : copyFormatTab === 'NEWSLETTER'
                      ? 'Copy Full Edition'
                      : 'Copy Companion Post'}
                </span>
              </button>
            </div>

            <pre
              className={`p-5 border text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-[520px] overflow-y-auto ${
                darkMode
                  ? 'bg-[#061426] border-[#1E3A55] text-slate-200'
                  : 'bg-[#FAF6EE] border-[#E4DDD0] text-slate-800'
              }`}
            >
              {copyFormatTab === 'NEWSLETTER' ? linkedInArticleText : linkedInPostText}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
