import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { jsPDF } from 'jspdf';

const OUTPUT_IMAGES_DIR = path.join(process.cwd(), 'public', 'images');
const OUTPUT_DOWNLOADS_DIR = path.join(process.cwd(), 'public', 'downloads');
const LOGOS_DIR = path.join(process.cwd(), 'public', 'images', 'logos');

async function getLogoBase64(filename: string, width: number): Promise<string> {
  const filePath = path.join(LOGOS_DIR, filename);
  const buf = fs.readFileSync(filePath);
  const pngBuf = await sharp(buf).resize(width).png().toBuffer();
  return `data:image/png;base64,${pngBuf.toString('base64')}`;
}

// ============================================================================
// 1. MINIMAL-TEXT WEBSITE HERO SVG (1600 × 900 landscape)
// Official company logos (SynAct Pharma + Hipolabor) + clean visual structure
// ============================================================================

function buildHeroSvg(
  isLight: boolean = false,
  synactLogoData: string,
  hipolaborLogoData: string
): string {
  const bg = isLight ? '#F8F9FA' : '#061426';
  const cardBg = isLight ? '#FFFFFF' : '#0B1C31';
  const cardBorder = isLight ? '#D9C8A4' : '#1E3553';
  const textPrimary = isLight ? '#0B121E' : '#FFFFFF';
  const textMuted = isLight ? '#475569' : '#CBD5E1';
  const gold = isLight ? '#9A7426' : '#C5A059';
  const goldBg = isLight ? 'rgba(154, 116, 38, 0.08)' : 'rgba(197, 160, 89, 0.12)';
  const goldBorder = isLight ? '#9A7426' : '#C5A059';
  const greenAccent = isLight ? '#15803D' : '#34D399';
  const orangeAccent = isLight ? '#B45309' : '#FB923C';
  const orangeBg = isLight ? 'rgba(180, 83, 9, 0.07)' : 'rgba(251, 146, 60, 0.09)';
  const outerBorder = isLight ? '#9A7426' : '#C5A059';
  const outerOpacity = isLight ? '0.35' : '0.3';

  return `
<svg width="1600" height="900" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg" style="background:${bg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <defs>
    <filter id="anchorShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="8" stdDeviation="14" flood-color="#000000" flood-opacity="${isLight ? '0.07' : '0.5'}"/>
    </filter>
    <filter id="centerShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-color="#000000" flood-opacity="${isLight ? '0.06' : '0.45'}"/>
    </filter>
  </defs>

  <!-- Background Canvas -->
  <rect width="1600" height="900" fill="${bg}"/>

  <!-- Outer Architectural Framing -->
  <rect x="50" y="45" width="1500" height="810" fill="none" stroke="${outerBorder}" stroke-opacity="${outerOpacity}" stroke-width="1.5"/>

  <!-- Minimal Header Bar -->
  <g transform="translate(90, 82)">
    <text x="0" y="22" font-family="Georgia, serif" font-weight="700" font-size="24" letter-spacing="1.3" fill="${textPrimary}">PHARMA<tspan fill="${gold}">SIGNAL</tspan></text>
    <text x="710" y="22" font-family="'JetBrains Mono', 'Courier New', monospace" font-weight="700" font-size="14" letter-spacing="3" fill="${gold}" text-anchor="middle">DEAL SIGNAL · BRAZIL DENGUE</text>
    <text x="1420" y="22" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="2" fill="${textMuted}" text-anchor="end">27 OCT 2026</text>
  </g>

  <!-- Divider Line -->
  <line x1="50" y1="125" x2="1550" y2="125" stroke="${isLight ? '#E2E8F0' : '#1E2C3F'}" stroke-width="1"/>

  <!-- Main Editorial Headline -->
  <g transform="translate(800, 192)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="34" letter-spacing="0.4" fill="${textPrimary}" text-anchor="middle">SYNACT &amp; HIPOLABOR: 50/50 BRAZIL DENGUE DEAL</text>
    <text x="0" y="40" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" fill="${textMuted}" text-anchor="middle">Brazil dengue cost and profit are shared; other resomelagon rights stay with SynAct.</text>
  </g>

  <!-- Connectors between Left / Center / Right -->
  <g stroke="${gold}" stroke-width="2.5" stroke-dasharray="6,5" opacity="0.65">
    <line x1="520" y1="470" x2="585" y2="470"/>
    <line x1="1015" y1="470" x2="1080" y2="470"/>
  </g>
  <polygon points="582,464 594,470 582,476" fill="${gold}"/>
  <polygon points="1018,464 1006,470 1018,476" fill="${gold}"/>

  <!-- LEFT CARD: SynAct Pharma (with Official Logo) -->
  <g transform="translate(90, 290)" filter="url(#anchorShadow)">
    <rect width="430" height="360" rx="4" fill="${cardBg}" stroke="${cardBorder}" stroke-width="2"/>
    <rect x="0" y="0" width="430" height="6" fill="${gold}"/>

    <!-- Top Role Badge -->
    <g transform="translate(36, 36)">
      <rect x="0" y="0" width="124" height="26" fill="${goldBg}" stroke="${goldBorder}" stroke-width="1"/>
      <text x="62" y="17" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="${gold}" text-anchor="middle">ORIGINATOR</text>
    </g>

    <!-- Official SynAct Pharma Logo Stage -->
    <g transform="translate(36, 92)">
      <image href="${synactLogoData}" x="0" y="0" width="320" height="44" preserveAspectRatio="xMinYMid meet"/>
    </g>

    <line x1="36" y1="168" x2="394" y2="168" stroke="${isLight ? '#E2E8F0' : '#2A3A4E'}" stroke-width="1.5"/>

    <!-- Minimal Facts -->
    <g transform="translate(36, 206)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.5" fill="${gold}">ASSET</text>
      <text x="0" y="28" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${textPrimary}">Resomelagon (AP1189)</text>

      <g transform="translate(0, 68)">
        <circle cx="7" cy="7" r="4.5" fill="${greenAccent}"/>
        <text x="22" y="12" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="600" fill="${greenAccent}">Retains other indications &amp; markets</text>
      </g>
    </g>
  </g>

  <!-- CENTER CARD: 50/50 Defined Perimeter -->
  <g transform="translate(585, 290)" filter="url(#centerShadow)">
    <rect width="430" height="360" rx="4" fill="${cardBg}" stroke="${goldBorder}" stroke-width="2.5"/>
    <rect x="0" y="0" width="430" height="6" fill="${gold}"/>

    <!-- Perimeter Header Tag -->
    <g transform="translate(45, 36)">
      <rect x="0" y="0" width="340" height="32" fill="${goldBg}" stroke="${goldBorder}" stroke-width="1"/>
      <text x="170" y="21" font-family="'JetBrains Mono', monospace" font-weight="800" font-size="12.5" letter-spacing="2" fill="${gold}" text-anchor="middle">BRAZIL · DENGUE ONLY</text>
    </g>

    <!-- Big Hero Split Metric -->
    <g transform="translate(215, 168)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-weight="900" font-size="76" letter-spacing="2" fill="${gold}" text-anchor="middle">50/50</text>
      <text x="0" y="38" font-family="Georgia, serif" font-weight="700" font-size="21" fill="${textPrimary}" text-anchor="middle">Dev Cost &amp; Commercial Profit</text>
    </g>

    <line x1="45" y1="240" x2="385" y2="240" stroke="${isLight ? '#E2E8F0' : '#2A3A4E'}" stroke-width="1.5"/>

    <!-- Single Milestone Line -->
    <g transform="translate(215, 286)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="${orangeAccent}" text-anchor="middle">SALES MILESTONES</text>
      <text x="0" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="600" fill="${textMuted}" text-anchor="middle">Linked to US$200M cumulative net sales</text>
    </g>
  </g>

  <!-- RIGHT CARD: Hipolabor (with Official Logo) -->
  <g transform="translate(1080, 290)" filter="url(#anchorShadow)">
    <rect width="430" height="360" rx="4" fill="${cardBg}" stroke="${cardBorder}" stroke-width="2"/>
    <rect x="0" y="0" width="430" height="6" fill="${gold}"/>

    <!-- Top Role Badge -->
    <g transform="translate(36, 36)">
      <rect x="0" y="0" width="160" height="26" fill="${goldBg}" stroke="${goldBorder}" stroke-width="1"/>
      <text x="80" y="17" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="${gold}" text-anchor="middle">BRAZIL PARTNER</text>
    </g>

    <!-- Official Hipolabor Logo Stage -->
    <g transform="translate(36, 84)">
      <image href="${hipolaborLogoData}" x="0" y="0" width="270" height="62" preserveAspectRatio="xMinYMid meet"/>
    </g>

    <line x1="36" y1="168" x2="394" y2="168" stroke="${isLight ? '#E2E8F0' : '#2A3A4E'}" stroke-width="1.5"/>

    <!-- Minimal Facts -->
    <g transform="translate(36, 206)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.5" fill="${gold}">SCOPE</text>
      <text x="0" y="28" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${textPrimary}">Brazil Dengue Execution</text>

      <g transform="translate(0, 68)">
        <circle cx="7" cy="7" r="4.5" fill="${gold}"/>
        <text x="22" y="12" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="600" fill="${textMuted}">Local regulatory &amp; commercial reach</text>
      </g>
    </g>
  </g>

  <!-- BOTTOM SINGLE QUALIFIER BAR -->
  <g transform="translate(90, 710)">
    <rect width="1420" height="74" rx="3" fill="${orangeBg}" stroke="${orangeAccent}" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="710" y="44" font-family="'JetBrains Mono', monospace" font-size="15.5" font-weight="700" letter-spacing="1.2" fill="${orangeAccent}" text-anchor="middle">SUPPLY AGREEMENT: STILL TO BE NEGOTIATED  ·  <tspan fill="${textPrimary}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="600" letter-spacing="0.2">Manufacturing &amp; packaging remain outside the signed deal</tspan></text>
  </g>
</svg>
`;
}

// ============================================================================
// 2. FOUR LINKEDIN CAROUSEL SLIDES (1080 × 1350 portrait) with Official Logos
// ============================================================================

function buildSlide1Svg(synactLogoData: string, hipolaborLogoData: string): string {
  return `
<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg" style="background:#061426; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <rect width="1080" height="1350" fill="#061426"/>
  <rect x="40" y="40" width="1000" height="1270" fill="none" stroke="#C5A059" stroke-opacity="0.3" stroke-width="2"/>

  <!-- Top Header Bar -->
  <g transform="translate(80, 110)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="28" letter-spacing="1.5" fill="#FFFFFF">PHARMA<tspan fill="#C5A059">SIGNAL</tspan></text>
    <text x="920" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059" text-anchor="end">DEAL SIGNAL · 27 OCT 2026</text>
    <line x1="0" y1="28" x2="920" y2="28" stroke="#1E3553" stroke-width="1.5"/>
  </g>

  <!-- Slide Number -->
  <g transform="translate(80, 200)">
    <rect x="0" y="0" width="124" height="28" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1"/>
    <text x="62" y="19" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059" text-anchor="middle">SLIDE 01 / 04</text>
  </g>

  <!-- Slide Headline & Golden Rule -->
  <g transform="translate(80, 310)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="50" fill="#FFFFFF" leading="1.15">
      <tspan x="0" dy="0">50/50 does not mean</tspan>
      <tspan x="0" dy="68">the whole asset</tspan>
      <tspan x="0" dy="68" fill="#C5A059">is shared.</tspan>
    </text>
    <rect x="0" y="175" width="80" height="4" fill="#C5A059"/>
  </g>

  <!-- Middle Graphic Card -->
  <g transform="translate(80, 560)">
    <rect width="920" height="400" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="6" fill="#C5A059"/>

    <g transform="translate(60, 60)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059">RESOMELAGON · BRAZIL DENGUE</text>
      
      <text x="0" y="55" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#FFFFFF">
        <tspan x="0" dy="0">SynAct and Hipolabor split</tspan>
        <tspan x="0" dy="48">Brazil dengue development cost</tspan>
        <tspan x="0" dy="48">and potential profit.</tspan>
      </text>

      <text x="0" y="235" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#C5A059">
        <tspan x="0" dy="0">Other resomelagon rights</tspan>
        <tspan x="0" dy="48">stay with SynAct.</tspan>
      </text>
    </g>
  </g>

  <!-- Official Counterparty Logo Badges -->
  <g transform="translate(80, 1020)">
    <g transform="translate(0, 0)">
      <rect width="440" height="150" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
      <image href="${synactLogoData}" x="36" y="34" width="280" height="42" preserveAspectRatio="xMinYMid meet"/>
      <text x="36" y="114" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#94A3B8">Originator · Sweden</text>
    </g>

    <g transform="translate(480, 0)">
      <rect width="440" height="150" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
      <image href="${hipolaborLogoData}" x="36" y="28" width="230" height="52" preserveAspectRatio="xMinYMid meet"/>
      <text x="36" y="114" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#94A3B8">Partner · Brazil</text>
    </g>
  </g>

  <!-- Bottom Swipe Indicator -->
  <g transform="translate(540, 1245)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="3" fill="#C5A059" text-anchor="middle">SWIPE FOR DEAL MAP →</text>
  </g>
</svg>
`;
}

function buildSlide2Svg(synactLogoData: string, hipolaborLogoData: string): string {
  return `
<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg" style="background:#061426; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <rect width="1080" height="1350" fill="#061426"/>
  <rect x="40" y="40" width="1000" height="1270" fill="none" stroke="#C5A059" stroke-opacity="0.3" stroke-width="2"/>

  <!-- Top Header Bar -->
  <g transform="translate(80, 110)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="28" letter-spacing="1.5" fill="#FFFFFF">PHARMA<tspan fill="#C5A059">SIGNAL</tspan></text>
    <text x="920" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059" text-anchor="end">THE DEAL MAP</text>
    <line x1="0" y1="28" x2="920" y2="28" stroke="#1E3553" stroke-width="1.5"/>
  </g>

  <!-- Slide Number -->
  <g transform="translate(80, 200)">
    <rect x="0" y="0" width="124" height="28" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1"/>
    <text x="62" y="19" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059" text-anchor="middle">SLIDE 02 / 04</text>
  </g>

  <!-- Official Counterparty Logos Header -->
  <g transform="translate(80, 295)">
    <rect x="0" y="0" width="400" height="110" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
    <image href="${synactLogoData}" x="35" y="34" width="330" height="42" preserveAspectRatio="xMidYMid meet"/>

    <text x="460" y="64" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#C5A059" text-anchor="middle">↔</text>

    <rect x="520" y="0" width="400" height="110" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
    <image href="${hipolaborLogoData}" x="70" y="25" width="260" height="60" preserveAspectRatio="xMidYMid meet" transform="translate(520, 0)"/>
  </g>

  <!-- Flow Visual Box -->
  <g transform="translate(80, 470)">
    <rect width="920" height="590" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="6" fill="#C5A059"/>

    <g transform="translate(60, 55)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059">BRAZIL · DENGUE PERIMETER</text>

      <!-- 50/50 Item 1 -->
      <g transform="translate(0, 40)">
        <rect width="800" height="92" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1.5"/>
        <text x="40" y="44" font-family="'JetBrains Mono', monospace" font-size="24" font-weight="900" fill="#C5A059">50/50</text>
        <text x="145" y="42" font-family="Georgia, serif" font-size="24" font-weight="700" fill="#FFFFFF">Development Cost</text>
        <text x="145" y="68" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" fill="#94A3B8">Shared equally toward Brazilian regulatory approval</text>
      </g>

      <!-- 50/50 Item 2 -->
      <g transform="translate(0, 152)">
        <rect width="800" height="92" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1.5"/>
        <text x="40" y="44" font-family="'JetBrains Mono', monospace" font-size="24" font-weight="900" fill="#C5A059">50/50</text>
        <text x="145" y="42" font-family="Georgia, serif" font-size="24" font-weight="700" fill="#FFFFFF">Potential Commercial Profit</text>
        <text x="145" y="68" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" fill="#94A3B8">Equal profit sharing on net commercial sales</text>
      </g>

      <line x1="0" y1="286" x2="800" y2="286" stroke="#1E3553" stroke-width="1.5"/>

      <!-- Retained Scope -->
      <g transform="translate(0, 322)">
        <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#34D399">RETAINED OUTSIDE BOUNDARY:</text>
        <text x="0" y="34" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#FFFFFF">Other indications &amp; territories</text>
        <text x="0" y="68" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#FFFFFF">remain fully retained by SynAct.</text>
      </g>

      <line x1="0" y1="422" x2="800" y2="422" stroke="#1E3553" stroke-width="1.5"/>

      <!-- Qualifier -->
      <g transform="translate(0, 456)">
        <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="#FB923C">NOTE ON SUPPLY:</text>
        <text x="0" y="26" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" fill="#94A3B8">Manufacturing &amp; packaging still require a separate agreement.</text>
      </g>
    </g>
  </g>

  <!-- Bottom Swipe Indicator -->
  <g transform="translate(540, 1245)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="3" fill="#C5A059" text-anchor="middle">SWIPE FOR STRUCTURAL READ →</text>
  </g>
</svg>
`;
}

function buildSlide3Svg(): string {
  return `
<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg" style="background:#061426; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <rect width="1080" height="1350" fill="#061426"/>
  <rect x="40" y="40" width="1000" height="1270" fill="none" stroke="#C5A059" stroke-opacity="0.3" stroke-width="2"/>

  <!-- Top Header Bar -->
  <g transform="translate(80, 110)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="28" letter-spacing="1.5" fill="#FFFFFF">PHARMA<tspan fill="#C5A059">SIGNAL</tspan></text>
    <text x="920" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059" text-anchor="end">PHARMASIGNAL READ</text>
    <line x1="0" y1="28" x2="920" y2="28" stroke="#1E3553" stroke-width="1.5"/>
  </g>

  <!-- Slide Number -->
  <g transform="translate(80, 200)">
    <rect x="0" y="0" width="124" height="28" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1"/>
    <text x="62" y="19" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059" text-anchor="middle">SLIDE 03 / 04</text>
  </g>

  <!-- Headline -->
  <g transform="translate(80, 280)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="44" fill="#FFFFFF">
      <tspan x="0" dy="0">ONE BOUNDARY.</tspan>
      <tspan x="0" dy="54" fill="#C5A059">THREE QUESTIONS.</tspan>
    </text>
  </g>

  <!-- Three Question Cards -->
  <g transform="translate(80, 440)">
    <rect width="920" height="175" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="4" fill="#C5A059"/>
    <g transform="translate(45, 35)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059">QUESTION 01</text>
      <text x="0" y="38" font-family="Georgia, serif" font-weight="700" font-size="30" fill="#FFFFFF">What defines profit?</text>
      <text x="0" y="78" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="17" fill="#94A3B8">Which costs sit above or below the 50/50 profit calculation?</text>
    </g>
  </g>

  <g transform="translate(80, 640)">
    <rect width="920" height="175" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="4" fill="#C5A059"/>
    <g transform="translate(45, 35)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059">QUESTION 02</text>
      <text x="0" y="38" font-family="Georgia, serif" font-weight="700" font-size="30" fill="#FFFFFF">Who owns regulatory accountability?</text>
      <text x="0" y="78" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="17" fill="#94A3B8">Who holds final accountability for filings, approvals &amp; access?</text>
    </g>
  </g>

  <g transform="translate(80, 840)">
    <rect width="920" height="175" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="4" fill="#C5A059"/>
    <g transform="translate(45, 35)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059">QUESTION 03</text>
      <text x="0" y="38" font-family="Georgia, serif" font-weight="700" font-size="30" fill="#FFFFFF">How will supply affect the economics?</text>
      <text x="0" y="78" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="17" fill="#94A3B8">How will a future supply agreement interact with the shared profit?</text>
    </g>
  </g>

  <!-- Undisclosed Box -->
  <g transform="translate(80, 1050)">
    <rect width="920" height="110" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
    <g transform="translate(40, 32)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#FB923C">UNDISCLOSED / OPEN GATES</text>
      <text x="0" y="32" font-family="Georgia, serif" font-weight="700" font-size="20" fill="#FFFFFF">Governance, budget approval and profit definition remain undisclosed.</text>
    </g>
  </g>

  <!-- Bottom Swipe Indicator -->
  <g transform="translate(540, 1245)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="3" fill="#C5A059" text-anchor="middle">SWIPE FOR DECISION PRINCIPLE →</text>
  </g>
</svg>
`;
}

function buildSlide4Svg(): string {
  return `
<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg" style="background:#061426; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <rect width="1080" height="1350" fill="#061426"/>
  <rect x="40" y="40" width="1000" height="1270" fill="none" stroke="#C5A059" stroke-opacity="0.3" stroke-width="2"/>

  <!-- Top Header Bar -->
  <g transform="translate(80, 110)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="28" letter-spacing="1.5" fill="#FFFFFF">PHARMA<tspan fill="#C5A059">SIGNAL</tspan></text>
    <text x="920" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059" text-anchor="end">PHARMASIGNAL PRINCIPLE</text>
    <line x1="0" y1="28" x2="920" y2="28" stroke="#1E3553" stroke-width="1.5"/>
  </g>

  <!-- Slide Number -->
  <g transform="translate(80, 200)">
    <rect x="0" y="0" width="124" height="28" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1"/>
    <text x="62" y="19" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059" text-anchor="middle">SLIDE 04 / 04</text>
  </g>

  <!-- Big Decision Principle Box -->
  <g transform="translate(80, 310)">
    <rect width="920" height="520" fill="#0B1C31" stroke="#C5A059" stroke-width="2.5"/>
    <rect x="0" y="0" width="920" height="8" fill="#C5A059"/>

    <g transform="translate(60, 70)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="800" letter-spacing="3" fill="#C5A059">THE OPERATING PRINCIPLE</text>

      <text x="0" y="60" font-family="Georgia, serif" font-weight="700" font-size="44" fill="#FFFFFF" leading="1.3">
        <tspan x="0" dy="0">"Shared economics</tspan>
        <tspan x="0" dy="68">are credible only when</tspan>
        <tspan x="0" dy="68" fill="#C5A059">their scope, cost base</tspan>
        <tspan x="0" dy="68" fill="#C5A059">and delivery accountability</tspan>
        <tspan x="0" dy="68">are defined together."</tspan>
      </text>
    </g>
  </g>

  <!-- Call to Action Box -->
  <g transform="translate(80, 910)">
    <rect width="920" height="240" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
    <g transform="translate(60, 45)">
      <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="28" fill="#FFFFFF">Read the full Deal Signal.</text>
      <text x="0" y="40" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="19" fill="#94A3B8">Subscribe for weekly evidence-based biopharma BD decision intelligence.</text>
      
      <!-- Canonical URL -->
      <g transform="translate(0, 90)">
        <rect width="800" height="48" fill="#061426" stroke="#C5A059" stroke-width="1"/>
        <text x="400" y="29" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="0.2" fill="#C5A059" text-anchor="middle">https://pharmasignal.com/deal-signals/synact-hipolabor-brazil-dengue-shared-economics</text>
      </g>
    </g>
  </g>

  <!-- Bottom Tag -->
  <g transform="translate(540, 1245)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="2" fill="#94A3B8" text-anchor="middle">PHARMASIGNAL · BIOPHARMA BD DECISION INTELLIGENCE</text>
  </g>
</svg>
`;
}

// ============================================================================
// MAIN RUNNER
// ============================================================================

async function run() {
  if (!fs.existsSync(OUTPUT_IMAGES_DIR)) {
    fs.mkdirSync(OUTPUT_IMAGES_DIR, { recursive: true });
  }
  if (!fs.existsSync(OUTPUT_DOWNLOADS_DIR)) {
    fs.mkdirSync(OUTPUT_DOWNLOADS_DIR, { recursive: true });
  }

  console.log('Loading official SynAct Pharma and Hipolabor logos...');
  const synactDarkBgLogo = await getLogoBase64('synact_logo_white.svg', 640);
  const synactLightBgLogo = await getLogoBase64('synact_logo.svg', 640);
  const hipolaborDarkBgLogo = await getLogoBase64('hipolabor_logo_whitetext.png', 540);
  const hipolaborLightBgLogo = await getLogoBase64('hipolabor_logo_darktext.png', 540);

  console.log('Generating minimal-text SynAct-Hipolabor hero graphics with official logos...');

  // 1. Dark Hero (1600x900)
  const darkSvg = buildHeroSvg(false, synactDarkBgLogo, hipolaborDarkBgLogo);
  const darkHeroPath = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal_synact_hipolabor_hero_1600x900.png');
  await sharp(Buffer.from(darkSvg)).png().toFile(darkHeroPath);
  console.log(`Saved: ${darkHeroPath}`);

  // 1b. Social Card / RSS Enclosure (1200x675)
  const socialCardPath = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal_synact_hipolabor_hero_1200x675.png');
  await sharp(darkHeroPath).resize(1200, 675).toFile(socialCardPath);
  console.log(`Saved: ${socialCardPath}`);

  // 2. Light Hero (1600x900)
  const lightSvg = buildHeroSvg(true, synactLightBgLogo, hipolaborLightBgLogo);
  const lightHeroPath = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal_synact_hipolabor_hero_1600x900_light.png');
  await sharp(Buffer.from(lightSvg)).png().toFile(lightHeroPath);
  console.log(`Saved: ${lightHeroPath}`);

  // 3. Four Portrait Slides (1080x1350)
  console.log('Generating 4 portrait slides (1080x1350) with official logos...');
  const slide1Svg = buildSlide1Svg(synactDarkBgLogo, hipolaborDarkBgLogo);
  const s1Buf = await sharp(Buffer.from(slide1Svg)).png().toBuffer();
  fs.writeFileSync(path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-slide-1.png'), s1Buf);
  fs.writeFileSync(path.join(OUTPUT_IMAGES_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-slide-1.png'), s1Buf);

  const slide2Svg = buildSlide2Svg(synactDarkBgLogo, hipolaborDarkBgLogo);
  const s2Buf = await sharp(Buffer.from(slide2Svg)).png().toBuffer();
  fs.writeFileSync(path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-slide-2.png'), s2Buf);
  fs.writeFileSync(path.join(OUTPUT_IMAGES_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-slide-2.png'), s2Buf);

  const slide3Svg = buildSlide3Svg();
  const s3Buf = await sharp(Buffer.from(slide3Svg)).png().toBuffer();
  fs.writeFileSync(path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-slide-3.png'), s3Buf);
  fs.writeFileSync(path.join(OUTPUT_IMAGES_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-slide-3.png'), s3Buf);

  const slide4Svg = buildSlide4Svg();
  const s4Buf = await sharp(Buffer.from(slide4Svg)).png().toBuffer();
  fs.writeFileSync(path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-slide-4.png'), s4Buf);
  fs.writeFileSync(path.join(OUTPUT_IMAGES_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-slide-4.png'), s4Buf);

  // 4. Generate 4-Page PDF Carousel
  console.log('Generating 4-page LinkedIn Carousel PDF...');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: [1080, 1350]
  });

  const slideBuffers = [s1Buf, s2Buf, s3Buf, s4Buf];
  for (let i = 0; i < slideBuffers.length; i++) {
    if (i > 0) pdf.addPage([1080, 1350], 'portrait');
    const base64 = `data:image/png;base64,${slideBuffers[i].toString('base64')}`;
    pdf.addImage(base64, 'PNG', 0, 0, 1080, 1350);
  }

  const pdfPath = path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-synact-hipolabor-brazil-dengue-linkedin-carousel.pdf');
  fs.writeFileSync(pdfPath, Buffer.from(pdf.output('arraybuffer')));
  console.log(`Saved: ${pdfPath}`);
  console.log('All SynAct-Hipolabor minimal-text assets with official logos created!');
}

run().catch((err) => {
  console.error('Error generating SynAct-Hipolabor graphics:', err);
  process.exit(1);
});
