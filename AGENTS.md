# PharmaSignal Editorial & Visual Content Operating Guidelines

## Core Identity
PharmaSignal is a biopharma BD decision-intelligence platform focused on how licensing, partnerships, commercialization, market access, and execution create or destroy value.

---

## 1. Article Structure & Standards (Mechanism-First + Deal-Linked Headlines)
Every Deal Signal article must adhere to this structured, executive-grade format:

1. **Title (`title`) — Deal-Linked Mandatory Format**: Every article title must explicitly connect the counterparties, asset/modality, value or territory, and structural mechanism. Never publish vague or purely abstract headlines without naming the deal context.
   - **Standard Formula**: `<Counterparty A> & <Counterparty B>: <Value / Territory / Asset> <Structure> [+ Key Hook]`
   - *Examples*:
     - `"SynAct & Hipolabor: 50/50 Brazil Dengue Co-Dev in One Defined Boundary"`
     - `"Haisco & Sentivera: $75.9M Ex-China NewCo Deal for HSK42360"`
     - `"HUTCHMED & GSK: $110M Upfront Ex-China ATTC Deal + 1-Asset ROFN"`
2. **Card Short Title (`shortTitle`)**: Concise 8–14 word summary rendered on homepage tiles and Deal Signals archive cards. Must name counterparties + asset/territory/value + structural takeaway (e.g., *"SynAct & Hipolabor Split Brazil Dengue 50/50 Inside One Defined Boundary"*).
3. **Meta Info**: Category (`DEAL SIGNAL` / `OPPORTUNITY CREATION` / `LICENSING`), Read time (e.g. `3–4 MIN READ`), Date, and Author (`PharmaSignal Deal Desk`).
4. **Deal signal**: Factual, clean breakdown of the counterparties, rights partition, territories, and economics (upfronts, milestones, royalties, equity, supply).
5. **Why it matters**: Structural comparison between conventional licensing pathways and the actual transaction architecture.
6. **PharmaSignal read**:
   - **Primary Mechanism**: (e.g., *Selective Commercial Ownership*, *Opportunity Creation through Newco Architecture*, *Commercial Infrastructure Arbitrage*).
   - **Analytical Value Drivers**: Concrete breakdown of value capture layers.
   - **Structural Risk / Friction**: (e.g., *Governance Debt*, *Partner Capability Gap*, *Scale Validation*).
7. **Linked lens / explainer**: Direct references to foundational PharmaSignal frameworks.
8. **Decision use case**: Actionable BD criteria on when biopharma dealmakers should deploy this structure.
9. **What to watch next**: 4–6 measurable operational/clinical execution indicators.
10. **PharmaSignal principle**: One crisp, memorable rule of thumb in a blockquote.
11. **Source note**: Announcement date and official disclosure sources.

**Tone & Style Constraints:**
- Senior pharma executive and BD&L register.
- Strictly avoid hype, generic licensing primers, fluff adjectives, or banking clichés.

---

## 2. Visual Architecture & Minimal Official-Logo Standard
Every future Deal Signal must generate a **minimal-text, official-logo 16:9 hero diagram pair (`1600×900` dark `#061426` + light `#F8F9FA`)** using the standardized 3-column engine in `scripts/generate_all_deal_signals_minimal.ts`:

- **Top Bar**: `PHARMASIGNAL` wordmark (left), `DEAL SIGNAL · <SECTOR / MECHANISM>` in monospace caps (center), `<DD MMM YYYY>` (right).
- **Diagram Headline & Subtitle**:
  - **Headline**: Uppercase deal-linked banner (`<PARTY A> & <PARTY B>: <VALUE / TERRITORY / ASSET> DEAL`), targeted ≤ 48 characters so auto-scaling (`31–40px` Georgia serif) never clips.
  - **Subtitle**: 1 crisp factual sentence explaining the partition or boundary (≤ 92 characters).
- **3-Column Structure (`430×360` cards)**:
  - **Left Card (Originator / Licensor)**: Gold role badge (`ORIGINATOR`), **authentic official company logo** from `/public/images/logos/`, single asset/program field (`ASSET`), and 1 concise retention/role bullet.
  - **Center Card (Deal Core)**: Transaction scope/status badge, **1 prominent Hero Metric** (`50/50`, `$110M`, `$2.6B`, `22%`, etc.) + sub-label, and 1 key boundary/consideration line (`DETAIL`).
  - **Right Card (Partner / Licensee)**: Role badge (`LICENSEE` / `COMMERCIAL PARTNER` / `GLOBAL PARTNER`), **authentic official company logo** from `/public/images/logos/`, single scope/territory field (`SCOPE` / `TERRITORY`), and 1 concise execution bullet.
- **Bottom Qualifier Bar (`1420×74`)**: `<MECHANISM TAG> · <1-line structural insight>`.
- **Logo & Contrast Rules**:
  - Always source genuine official company logos (SVG/PNG) into `/public/images/logos/` and configure dark vs. light `stage` (`none` | `white` | `navy`) only when ink contrast requires a backing plate.
  - Never invent, approximate, or hand-draw geometric approximations of company logos; use a neutral typographic badge only when no public brand logo exists (e.g., an undisclosed counterparty).
- **Strict Banned Elements**: No stock photos, AI illustrations, scientists, DNA strands, pills, lab beakers, or decorative 3D shapes.
- **Generator Workflow**:
  1. Add official counterparty logos to `/public/images/logos/`.
  2. Append the new `DealGraphicSpec` entry to `DEAL_SPECS` in `scripts/generate_all_deal_signals_minimal.ts`.
  3. Run `npm run generate:deal-hero -- --slug <slug>` to output `/public/images/pharmasignal_<slug>_hero_1600x900.png` and `/public/images/pharmasignal_<slug>_hero_1600x900_light.png`.
  4. Visually inspect both dark and light PNGs to verify crisp logo contrast and zero text clipping.

---

## 3. Data Model & Homepage Integration (`src/articlesData.ts`)
- Add new items at the top of `DEAL_SIGNALS_DATA` in `/src/articlesData.ts` with `isDealSignal: true`.
- Set both deal-linked `title` and deal-linked `shortTitle`, plus `imageUrl` (`/images/pharmasignal_<slug>_hero_1600x900.png`), `pharmaSignalRead`, `useThisWhen`, `linkedExplainers`, `tags`, and full HTML-formatted `content`.
- Add matching entry/intelligence in `src/utils/dealSharingData.ts` (keeping `slide1.headline` aligned if custom-defined) and `src/components/SampleBriefingModal.tsx` if featured in archive briefs.
- Ensure homepage cards display the 35–50 word executive summary, read time, and direct modal trigger (`?deal=<id>`).

---

## 4. RSS Feed Synchronization (`public/rss.xml`)
Every new Deal Signal must be inserted at the top of `/public/rss.xml` for automated distribution (e.g., Publer $\rightarrow$ LinkedIn):
- Include `<item>` with `<title>` matching the deal-linked `title`, `<link>`, `<guid>`, `<pubDate>`, `<author>`, and `<category>`.
- Include `<enclosure length="...">` (exact byte count of the generated dark PNG on disk) and `<media:content>` pointing to `/images/pharmasignal_<slug>_hero_1600x900.png`.
- Include rich HTML formatted `<description>` and `<content:encoded>` blocks with the embedded diagram image and mechanism summary.

---

## 5. Monthly Reports & Last-Day-of-Month Publishing Cadence
PharmaSignal publishes a structured monthly BD intelligence report on the **exact last calendar day of every month** (e.g., Aug 31, Sep 30, Oct 31, Nov 30, Dec 31, Jan 31, Feb 28/29):

1. **Edition Registry (`src/utils/newslettersArchiveData.ts`)**:
   - Add each completed month as a `MonthlyReportEdition` entry in `MONTHLY_NEWSLETTER_EDITIONS` and prepend its `BriefingIssueKey` to `MONTHLY_EDITION_ORDER`.
   - Set `publishedDate` and `publishedIso` strictly to the last calendar day of that month (use `getLastDayOfMonth(year, monthZeroIndexed)` as the canonical helper).
   - Advance the start month in `getUpcomingMonthlySchedule()` so the upcoming schedule bar automatically displays the next upcoming month-end publication dates.
2. **Structured Website Report & PDF Parity (`src/components/NewslettersPage.tsx`, `src/utils/newsletterPdfGenerator.ts`)**:
   - Every monthly edition automatically renders inside the unified broadsheet sheet (Masthead + 3-column KPI strip -> `01 Executive Synthesis & 3 Structural Shifts` -> `02 Comparative Transaction Matrix` -> `03 Featured Published Briefings` [optional] -> `04 Deal-by-Deal Analytical Notes & BD Diligence Questions` -> `05 PharmaSignal Principle & Term-Sheet Checklist` -> Source Verification & Upcoming Schedule).
   - Every monthly edition also automatically supports direct A4 vector PDF export via `downloadNewsletterPdf(issueKey)` and LinkedIn Copy Kit generation.
3. **100% Verified Disclosures Only**:
   - Include only verified deals, dates, financial terms, and primary filing / press release URLs from `src/articlesData.ts` or documented regulatory filings; mark undisclosed terms explicitly rather than estimating.


