import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { jsPDF } from 'jspdf';

const OUTPUT_IMAGES_DIR = path.join(process.cwd(), 'public', 'images');
const OUTPUT_DOWNLOADS_DIR = path.join(process.cwd(), 'public', 'downloads');
const LOGOS_DIR = path.join(process.cwd(), 'public', 'images', 'logos');

// Pre-render official SVGs to base64 PNGs for bulletproof SVG embedding
async function getLogoBase64(filename: string, width: number, isDarkLogo: boolean = false): Promise<string> {
  const filePath = path.join(LOGOS_DIR, filename);
  const svgBuf = fs.readFileSync(filePath);
  const pngBuf = await sharp(svgBuf).resize(width).png().toBuffer();
  return `data:image/png;base64,${pngBuf.toString('base64')}`;
}

// ============================================================================
// 1. DETERMINISTIC WEBSITE HERO SVG (1600 × 900 landscape)
// Headline: GLOBAL PRODUCT CONTROL. LOCAL MENA EXECUTION.
// Left: Ocugen / SUPPLY + GLOBAL SAFETY DATABASE
// Centre: OCU400 / EXCLUSIVE LICENCE →
// Right: Roots Pharmaceutical / REGULATORY + COMMERCIAL EXECUTION
// Metric: 22% ROYALTY ON ROOTS’ TERRITORIAL NET SALES
// ============================================================================

function buildHeroSvg(
  isLight: boolean = false, 
  ocugenLogoData: string, 
  rootsLogoData: string
): string {
  const bg = isLight ? '#F8F9FA' : '#061426';
  const cardBg = isLight ? '#FFFFFF' : '#0B1C31';
  const cardBorder = isLight ? '#D9C8A4' : '#1E3553';
  const textPrimary = isLight ? '#0B121E' : '#FFFFFF';
  const textMuted = isLight ? '#64748B' : '#94A3B8';
  const gold = isLight ? '#9A7426' : '#C5A059';
  const goldBg = isLight ? 'rgba(154, 116, 38, 0.08)' : 'rgba(197, 160, 89, 0.12)';
  const goldBorder = isLight ? '#9A7426' : '#C5A059';
  const greenAccent = isLight ? '#15803D' : '#34D399';
  const outerBorder = isLight ? '#9A7426' : '#C5A059';
  const outerOpacity = isLight ? '0.35' : '0.3';

  return `
<svg width="1600" height="900" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg" style="background:${bg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <defs>
    <filter id="anchorShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="8" stdDeviation="14" flood-color="#000000" flood-opacity="${isLight ? '0.08' : '0.55'}"/>
    </filter>
    <filter id="centerShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000000" flood-opacity="${isLight ? '0.06' : '0.45'}"/>
    </filter>
  </defs>

  <!-- Background Canvas -->
  <rect width="1600" height="900" fill="${bg}"/>

  <!-- Outer Architectural Framing -->
  <rect x="50" y="45" width="1500" height="810" fill="none" stroke="${outerBorder}" stroke-opacity="${outerOpacity}" stroke-width="1.5"/>

  <!-- Minimal Header Bar -->
  <g transform="translate(90, 85)">
    <text x="0" y="22" font-family="Georgia, serif" font-weight="700" font-size="24" letter-spacing="1.3" fill="${textPrimary}">PHARMA<tspan fill="${gold}">SIGNAL</tspan></text>
    <text x="710" y="22" font-family="'JetBrains Mono', 'Courier New', monospace" font-weight="700" font-size="14" letter-spacing="3" fill="${gold}" text-anchor="middle">DEAL SIGNAL · REGIONAL LICENSING</text>
    <text x="1420" y="22" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="2" fill="${textMuted}" text-anchor="end">14 OCT 2026</text>
  </g>

  <!-- Divider Line -->
  <line x1="50" y1="125" x2="1550" y2="125" stroke="${isLight ? '#E2E8F0' : '#1E2C3F'}" stroke-width="1"/>

  <!-- Main Editorial Headline -->
  <g transform="translate(800, 185)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="38" letter-spacing="0.5" fill="${textPrimary}" text-anchor="middle">GLOBAL PRODUCT CONTROL. LOCAL MENA EXECUTION.</text>
    <text x="0" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" fill="${textMuted}" text-anchor="middle">Roots controls MENA regulatory and commercial execution. Ocugen retains the global safety database and commercial supply.</text>
  </g>

  <!-- =============================================================== -->
  <!-- TRANSACTION ANCHORS & LICENCE FLOW                             -->
  <!-- =============================================================== -->

  <!-- LEFT NAME BLOCK: Ocugen -->
  <g transform="translate(90, 265)" filter="url(#anchorShadow)">
    <rect width="440" height="315" rx="4" fill="${cardBg}" stroke="${cardBorder}" stroke-width="2"/>
    <rect x="0" y="0" width="440" height="6" fill="${gold}"/>

    <g transform="translate(30, 28)">
      <!-- Official Ocugen Logo & Badge -->
      <g transform="translate(0, 0)">
        <rect x="0" y="0" width="165" height="24" fill="${goldBg}" stroke="${goldBorder}" stroke-width="1"/>
        <text x="82" y="16" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" letter-spacing="1.5" fill="${gold}" text-anchor="middle">ORIGINATOR / LICENSOR</text>
        <image href="${ocugenLogoData}" x="220" y="-8" width="160" height="42" preserveAspectRatio="xMidYMid meet"/>
      </g>

      <text x="0" y="58" font-family="Georgia, serif" font-weight="700" font-size="28" letter-spacing="0.5" fill="${textPrimary}">Ocugen, Inc.</text>
      <text x="0" y="80" font-family="'JetBrains Mono', monospace" font-size="11.5" fill="${textMuted}">NASDAQ: OCGN · Malvern, PA (USA)</text>

      <line x1="0" y1="96" x2="380" y2="96" stroke="${isLight ? '#E2E8F0' : '#2A3A4E'}" stroke-width="1"/>

      <text x="0" y="122" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="${gold}">RETAINED GLOBAL PRODUCT CONTROLS:</text>
      
      <g transform="translate(0, 142)">
        <circle cx="6" cy="6" r="3.5" fill="${gold}"/>
        <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="${textPrimary}">Global Safety Database:</text>
        <text x="18" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Ocugen retains sole global ownership of safety data</text>
      </g>

      <g transform="translate(0, 184)">
        <circle cx="6" cy="6" r="3.5" fill="${gold}"/>
        <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="${textPrimary}">Commercial Product Supply:</text>
        <text x="18" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Manufactures &amp; supplies OCU400 under supply pact</text>
      </g>

      <g transform="translate(0, 226)">
        <circle cx="6" cy="6" r="3.5" fill="${greenAccent}"/>
        <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12.5" font-weight="600" fill="${greenAccent}">Asset: OCU400 modifier gene therapy (Phase 3)</text>
      </g>
    </g>
  </g>

  <!-- CENTRAL VALUE NODE: Deal Terms & Directional Arrow -->
  <g transform="translate(570, 265)" filter="url(#centerShadow)">
    <rect width="460" height="315" rx="4" fill="${cardBg}" stroke="${goldBorder}" stroke-width="2"/>
    <rect x="0" y="0" width="460" height="6" fill="${gold}"/>

    <g transform="translate(24, 26)">
      <!-- Centre Header Tag -->
      <rect x="0" y="0" width="412" height="30" fill="${goldBg}" stroke="${goldBorder}" stroke-width="1"/>
      <text x="206" y="20" font-family="'JetBrains Mono', monospace" font-weight="800" font-size="11.5" letter-spacing="1.5" fill="${gold}" text-anchor="middle">OCU400 · EXCLUSIVE MENA LICENCE →</text>

      <!-- Headline Metric -->
      <g transform="translate(0, 48)">
        <text x="206" y="32" font-family="'JetBrains Mono', monospace" font-weight="900" font-size="28" letter-spacing="1" fill="${gold}" text-anchor="middle">22% ROYALTY</text>
        <text x="206" y="52" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${textMuted}" text-anchor="middle">ON ROOTS’ TERRITORIAL NET SALES</text>
      </g>

      <line x1="20" y1="112" x2="392" y2="112" stroke="${isLight ? '#E2E8F0' : '#2A3A4E'}" stroke-width="1"/>

      <!-- Economic Breakdown -->
      <g transform="translate(10, 128)">
        <g transform="translate(0, 0)">
          <circle cx="6" cy="6" r="4" fill="${gold}"/>
          <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="${textPrimary}">Upfront &amp; Reg. Milestones:</text>
          <text x="18" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Up to USD 4M (upfront fee + dev/regulatory goals)</text>
        </g>
        <g transform="translate(0, 42)">
          <circle cx="6" cy="6" r="4" fill="${gold}"/>
          <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="${textPrimary}">Commercial Sales Milestones:</text>
          <text x="18" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Up to USD 255M (contingent on regional sales tiers)</text>
        </g>
        <g transform="translate(0, 84)">
          <circle cx="6" cy="6" r="4" fill="${gold}"/>
          <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="${textPrimary}">Territorial Scope:</text>
          <text x="18" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Certain countries in Middle East &amp; North Africa (MENA)</text>
        </g>
      </g>
    </g>
  </g>

  <!-- RIGHT NAME BLOCK: Roots Pharmaceutical -->
  <g transform="translate(1070, 265)" filter="url(#anchorShadow)">
    <rect width="440" height="315" rx="4" fill="${cardBg}" stroke="${cardBorder}" stroke-width="2"/>
    <rect x="0" y="0" width="440" height="6" fill="${gold}"/>

    <g transform="translate(30, 28)">
      <!-- Official Roots Logo & Badge -->
      <g transform="translate(0, 0)">
        <rect x="0" y="0" width="155" height="24" fill="${goldBg}" stroke="${goldBorder}" stroke-width="1"/>
        <text x="77" y="16" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" letter-spacing="1.5" fill="${gold}" text-anchor="middle">REGIONAL LICENSEE</text>
        <image href="${rootsLogoData}" x="220" y="-8" width="160" height="42" preserveAspectRatio="xMidYMid meet"/>
      </g>

      <text x="0" y="58" font-family="Georgia, serif" font-weight="700" font-size="28" letter-spacing="0.5" fill="${textPrimary}">Roots Pharma</text>
      <text x="0" y="80" font-family="'JetBrains Mono', monospace" font-size="11.5" fill="${textMuted}">Roots Pharmaceutical Company W.L.L. · Kuwait</text>

      <line x1="0" y1="96" x2="380" y2="96" stroke="${isLight ? '#E2E8F0' : '#2A3A4E'}" stroke-width="1"/>

      <text x="0" y="122" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="${gold}">LOCAL MENA EXECUTION RESPONSIBILITIES:</text>
      
      <g transform="translate(0, 142)">
        <circle cx="6" cy="6" r="3.5" fill="${gold}"/>
        <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="${textPrimary}">Sole Regulatory Control:</text>
        <text x="18" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Manages territorial submissions &amp; authority dialogue</text>
      </g>

      <g transform="translate(0, 184)">
        <circle cx="6" cy="6" r="3.5" fill="${gold}"/>
        <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="${textPrimary}">Commercially Reasonable Efforts:</text>
        <text x="18" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Develop, register, secure approval &amp; commercialize</text>
      </g>

      <g transform="translate(0, 226)">
        <circle cx="6" cy="6" r="3.5" fill="${greenAccent}"/>
        <text x="18" y="10" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12.5" font-weight="600" fill="${greenAccent}">Exclusivity: Exclusive, non-sublicensable regional rights</text>
      </g>
    </g>
  </g>

  <!-- =============================================================== -->
  <!-- BOTTOM STRATEGIC SYNTHESIS TIER                                 -->
  <!-- =============================================================== -->
  <g transform="translate(90, 615)">
    <rect width="1420" height="205" fill="${isLight ? '#FFFFFF' : '#0B1C31'}" stroke="${cardBorder}" stroke-width="1.5"/>

    <g transform="translate(36, 24)">
      <text x="0" y="16" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="800" letter-spacing="2" fill="${gold}">PHARMASIGNAL DEAL READ · 3 CRITICAL ALLIANCE INTERFACES</text>

      <g transform="translate(0, 42)">
        <!-- Point 1 -->
        <g transform="translate(0, 0)">
          <rect width="425" height="110" fill="${isLight ? '#F8F9FA' : '#061426'}" stroke="${isLight ? '#E2E8F0' : '#1E2C3F'}" stroke-width="1"/>
          <text x="18" y="24" font-family="Georgia, serif" font-weight="700" font-size="14.5" fill="${textPrimary}">1. Explicit Local Accountability</text>
          <text x="18" y="48" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Roots accepts sole control over regulatory submissions and</text>
          <text x="18" y="68" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">authority communications with binding efforts obligations.</text>
          <text x="18" y="90" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${gold}">NO VAGUE SUPPORT MANDATES</text>
        </g>

        <!-- Point 2 -->
        <g transform="translate(460, 0)">
          <rect width="425" height="110" fill="${isLight ? '#F8F9FA' : '#061426'}" stroke="${isLight ? '#E2E8F0' : '#1E2C3F'}" stroke-width="1"/>
          <text x="18" y="24" font-family="Georgia, serif" font-weight="700" font-size="14.5" fill="${textPrimary}">2. Originator Global Product Controls</text>
          <text x="18" y="48" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Ocugen keeps the global safety database and commercial supply,</text>
          <text x="18" y="68" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">preserving global consistency and manufacturing oversight.</text>
          <text x="18" y="90" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${gold}">SUPPLY AS STRATEGIC ANCHOR</text>
        </g>

        <!-- Point 3 -->
        <g transform="translate(920, 0)">
          <rect width="425" height="110" fill="${isLight ? '#F8F9FA' : '#061426'}" stroke="${isLight ? '#E2E8F0' : '#1E2C3F'}" stroke-width="1"/>
          <text x="18" y="24" font-family="Georgia, serif" font-weight="700" font-size="14.5" fill="${textPrimary}">3. Economics Follow Territorial Performance</text>
          <text x="18" y="48" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">A 22% net sales royalty and $255M in sales milestones tie</text>
          <text x="18" y="68" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${textMuted}">Ocugen's upside directly to Roots' regional execution quality.</text>
          <text x="18" y="90" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${gold}">ALIGNED VALUE CAPTURE</text>
        </g>
      </g>
    </g>
  </g>
</svg>
`;
}

// ============================================================================
// 2. FOUR EXACT LINKEDIN CAROUSEL SLIDES (1080 × 1350 portrait)
// Visible copy: 25–35 words per slide
// ============================================================================

function buildSlide1Svg(ocugenLogoData: string, rootsLogoData: string): string {
  return `
<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg" style="background:#061426; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <!-- Canvas & Border -->
  <rect width="1080" height="1350" fill="#061426"/>
  <rect x="40" y="40" width="1000" height="1270" fill="none" stroke="#C5A059" stroke-opacity="0.3" stroke-width="2"/>

  <!-- Top Header Bar -->
  <g transform="translate(80, 110)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="28" letter-spacing="1.5" fill="#FFFFFF">PHARMA<tspan fill="#C5A059">SIGNAL</tspan></text>
    <text x="920" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059" text-anchor="end">DEAL SIGNAL · 14 OCT 2026</text>
    <line x1="0" y1="28" x2="920" y2="28" stroke="#1E3553" stroke-width="1.5"/>
  </g>

  <!-- Slide Number -->
  <g transform="translate(80, 200)">
    <rect x="0" y="0" width="100" height="28" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1"/>
    <text x="50" y="19" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059" text-anchor="middle">SLIDE 01 / 04</text>
  </g>

  <!-- Slide Headline & Golden Rule -->
  <g transform="translate(80, 310)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="52" fill="#FFFFFF" leading="1.15">
      <tspan x="0" dy="0">Regional licences need</tspan>
      <tspan x="0" dy="68">operating boundaries,</tspan>
      <tspan x="0" dy="68" fill="#C5A059">not only territory.</tspan>
    </text>
    <rect x="0" y="175" width="80" height="4" fill="#C5A059"/>
  </g>

  <!-- Middle Graphic Card -->
  <g transform="translate(80, 560)">
    <rect width="920" height="420" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="6" fill="#C5A059"/>

    <g transform="translate(60, 60)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059">OCU400 · DEFINITIVE MENA LICENCE</text>
      
      <text x="0" y="55" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#FFFFFF">
        <tspan x="0" dy="0">For OCU400, Roots controls</tspan>
        <tspan x="0" dy="48">MENA regulatory and commercial</tspan>
        <tspan x="0" dy="48">execution.</tspan>
      </text>

      <text x="0" y="240" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#C5A059">
        <tspan x="0" dy="0">Ocugen keeps product supply</tspan>
        <tspan x="0" dy="48">and the global safety database.</tspan>
      </text>
    </g>
  </g>

  <!-- Counterparty Badges -->
  <g transform="translate(80, 1050)">
    <g transform="translate(0, 0)">
      <rect width="440" height="120" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
      <image href="${ocugenLogoData}" x="40" y="25" width="160" height="45" preserveAspectRatio="xMidYMid meet"/>
      <text x="40" y="95" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#94A3B8">Originator · Malvern, PA</text>
    </g>

    <g transform="translate(480, 0)">
      <rect width="440" height="120" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
      <image href="${rootsLogoData}" x="40" y="25" width="160" height="45" preserveAspectRatio="xMidYMid meet"/>
      <text x="40" y="95" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#94A3B8">Licensee · Kuwait</text>
    </g>
  </g>

  <!-- Bottom Swipe Indicator -->
  <g transform="translate(540, 1245)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="3" fill="#C5A059" text-anchor="middle">SWIPE FOR DEAL MAP →</text>
  </g>
</svg>
`;
}

function buildSlide2Svg(ocugenLogoData: string, rootsLogoData: string): string {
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
    <rect x="0" y="0" width="100" height="28" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1"/>
    <text x="50" y="19" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059" text-anchor="middle">SLIDE 02 / 04</text>
  </g>

  <!-- Slide Headline -->
  <g transform="translate(80, 280)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="44" fill="#FFFFFF">
      <tspan x="0" dy="0">Ocugen</tspan>
      <tspan x="0" dy="54" font-size="34" fill="#C5A059">OCU400 + SUPPLY</tspan>
      <tspan x="0" dy="54" font-size="28" fill="#94A3B8">→ EXCLUSIVE MENA LICENCE →</tspan>
      <tspan x="0" dy="54">Roots Pharmaceutical</tspan>
    </text>
  </g>

  <!-- Flow Visual Box -->
  <g transform="translate(80, 560)">
    <rect width="920" height="520" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="6" fill="#C5A059"/>

    <g transform="translate(60, 50)">
      <!-- Left Duty Box -->
      <g transform="translate(0, 0)">
        <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="2" fill="#C5A059">ROOTS PHARMACEUTICAL:</text>
        <text x="0" y="36" font-family="Georgia, serif" font-weight="700" font-size="28" fill="#FFFFFF">Regulatory submissions</text>
        <text x="0" y="72" font-family="Georgia, serif" font-weight="700" font-size="28" fill="#FFFFFF">&amp; commercialization.</text>
      </g>

      <line x1="0" y1="130" x2="800" y2="130" stroke="#1E3553" stroke-width="1.5"/>

      <!-- Right Duty Box -->
      <g transform="translate(0, 160)">
        <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="2" fill="#C5A059">OCUGEN, INC.:</text>
        <text x="0" y="36" font-family="Georgia, serif" font-weight="700" font-size="28" fill="#FFFFFF">Manufacture</text>
        <text x="0" y="72" font-family="Georgia, serif" font-weight="700" font-size="28" fill="#FFFFFF">&amp; commercial product supply.</text>
      </g>

      <line x1="0" y1="290" x2="800" y2="290" stroke="#1E3553" stroke-width="1.5"/>

      <!-- Key Royalty Metric Box -->
      <g transform="translate(0, 320)">
        <rect width="800" height="110" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1.5"/>
        <text x="400" y="42" font-family="'JetBrains Mono', monospace" font-size="32" font-weight="900" letter-spacing="1" fill="#C5A059" text-anchor="middle">22% ROYALTY</text>
        <text x="400" y="80" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="700" letter-spacing="1" fill="#FFFFFF" text-anchor="middle">ON ROOTS’ TERRITORIAL NET SALES</text>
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
    <text x="920" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059" text-anchor="end">WHY THE STRUCTURE MATTERS</text>
    <line x1="0" y1="28" x2="920" y2="28" stroke="#1E3553" stroke-width="1.5"/>
  </g>

  <!-- Slide Number -->
  <g transform="translate(80, 200)">
    <rect x="0" y="0" width="100" height="28" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1"/>
    <text x="50" y="19" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059" text-anchor="middle">SLIDE 03 / 04</text>
  </g>

  <!-- Two Main Structural Columns -->
  <g transform="translate(80, 280)">
    <!-- Column 1: Local Accountability -->
    <rect width="920" height="260" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="6" fill="#C5A059"/>
    <g transform="translate(50, 45)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059">LOCAL ACCOUNTABILITY</text>
      <text x="0" y="55" font-family="Georgia, serif" font-weight="700" font-size="40" fill="#FFFFFF">Roots manages regulators.</text>
      <text x="0" y="115" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="20" fill="#94A3B8">
        <tspan x="0" dy="0">Controls local submissions, filings, and health authority dialogue</tspan>
        <tspan x="0" dy="32">with binding efforts commitments across the licensed territory.</tspan>
      </text>
    </g>
  </g>

  <g transform="translate(80, 580)">
    <!-- Column 2: Global Control -->
    <rect width="920" height="260" fill="#0B1C31" stroke="#1E3553" stroke-width="2"/>
    <rect x="0" y="0" width="920" height="6" fill="#C5A059"/>
    <g transform="translate(50, 45)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="#C5A059">GLOBAL CONTROL</text>
      <text x="0" y="55" font-family="Georgia, serif" font-weight="700" font-size="40" fill="#FFFFFF">Ocugen retains safety data and supply.</text>
      <text x="0" y="115" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="20" fill="#94A3B8">
        <tspan x="0" dy="0">Maintains the single global safety database and commercial product</tspan>
        <tspan x="0" dy="32">supply, preserving cross-territorial quality and dossier consistency.</tspan>
      </text>
    </g>
  </g>

  <!-- Lower Highlights -->
  <g transform="translate(80, 880)">
    <g transform="translate(0, 0)">
      <rect width="440" height="180" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
      <g transform="translate(30, 35)">
        <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059">ECONOMICS</text>
        <text x="0" y="32" font-family="Georgia, serif" font-weight="700" font-size="22" fill="#FFFFFF">Sales milestones &amp; royalties</text>
        <text x="0" y="60" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" fill="#94A3B8">follow regional performance.</text>
      </g>
    </g>

    <g transform="translate(480, 0)">
      <rect width="440" height="180" fill="#0B1C31" stroke="#1E3553" stroke-width="1.5"/>
      <g transform="translate(30, 35)">
        <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059">UNDISCLOSED</text>
        <text x="0" y="32" font-family="Georgia, serif" font-weight="700" font-size="22" fill="#FFFFFF">Exact country schedule</text>
        <text x="0" y="60" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" fill="#94A3B8">&amp; detailed supply governance.</text>
      </g>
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
    <rect x="0" y="0" width="100" height="28" fill="rgba(197, 160, 89, 0.12)" stroke="#C5A059" stroke-width="1"/>
    <text x="50" y="19" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.5" fill="#C5A059" text-anchor="middle">SLIDE 04 / 04</text>
  </g>

  <!-- Big Decision Principle Box -->
  <g transform="translate(80, 310)">
    <rect width="920" height="520" fill="#0B1C31" stroke="#C5A059" stroke-width="2.5"/>
    <rect x="0" y="0" width="920" height="8" fill="#C5A059"/>

    <g transform="translate(60, 70)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="800" letter-spacing="3" fill="#C5A059">THE OPERATING PRINCIPLE</text>

      <text x="0" y="60" font-family="Georgia, serif" font-weight="700" font-size="46" fill="#FFFFFF" leading="1.3">
        <tspan x="0" dy="0">"Good regional licences</tspan>
        <tspan x="0" dy="68">separate local execution</tspan>
        <tspan x="0" dy="68">from global product control—</tspan>
        <tspan x="0" dy="68" fill="#C5A059">and make the handoffs</tspan>
        <tspan x="0" dy="68" fill="#C5A059">between them workable."</tspan>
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
        <text x="400" y="30" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" letter-spacing="1" fill="#C5A059" text-anchor="middle">https://pharmasignal.com/deal-signals/ocugen-roots-ocu400-mena-execution</text>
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

  console.log('Rendering official logos for SVG composition...');
  const ocugenLogoData = await getLogoBase64('ocugen_logo.svg', 360, false);
  const rootsLogoData = await getLogoBase64('roots_logo.svg', 360, false);

  console.log('Generating Ocugen-Roots hero graphics...');

  // 1. Dark Hero (1600x900)
  const darkSvg = buildHeroSvg(false, ocugenLogoData, rootsLogoData);
  const darkHeroPath = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal_ocugen_roots_hero_1600x900.png');
  await sharp(Buffer.from(darkSvg)).png().toFile(darkHeroPath);
  console.log(`Saved: ${darkHeroPath}`);

  // 1b. Social Card / RSS Enclosure (1200x675)
  const socialCardPath = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal_ocugen_roots_hero_1200x675.png');
  await sharp(darkHeroPath).resize(1200, 675).toFile(socialCardPath);
  console.log(`Saved: ${socialCardPath}`);

  // 2. Light Hero (1600x900)
  const lightSvg = buildHeroSvg(true, ocugenLogoData, rootsLogoData);
  const lightHeroPath = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal_ocugen_roots_hero_1600x900_light.png');
  await sharp(Buffer.from(lightSvg)).png().toFile(lightHeroPath);
  console.log(`Saved: ${lightHeroPath}`);

  // 3. Four Portrait Slides (1080x1350)
  console.log('Generating 4 portrait slides (1080x1350)...');
  const slide1Svg = buildSlide1Svg(ocugenLogoData, rootsLogoData);
  const slide1PathDownloads = path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-slide-1.png');
  const slide1PathImages = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-slide-1.png');
  const s1Buf = await sharp(Buffer.from(slide1Svg)).png().toBuffer();
  fs.writeFileSync(slide1PathDownloads, s1Buf);
  fs.writeFileSync(slide1PathImages, s1Buf);
  console.log(`Saved: Slide 1`);

  const slide2Svg = buildSlide2Svg(ocugenLogoData, rootsLogoData);
  const slide2PathDownloads = path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-slide-2.png');
  const slide2PathImages = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-slide-2.png');
  const s2Buf = await sharp(Buffer.from(slide2Svg)).png().toBuffer();
  fs.writeFileSync(slide2PathDownloads, s2Buf);
  fs.writeFileSync(slide2PathImages, s2Buf);
  console.log(`Saved: Slide 2`);

  const slide3Svg = buildSlide3Svg();
  const slide3PathDownloads = path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-slide-3.png');
  const slide3PathImages = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-slide-3.png');
  const s3Buf = await sharp(Buffer.from(slide3Svg)).png().toBuffer();
  fs.writeFileSync(slide3PathDownloads, s3Buf);
  fs.writeFileSync(slide3PathImages, s3Buf);
  console.log(`Saved: Slide 3`);

  const slide4Svg = buildSlide4Svg();
  const slide4PathDownloads = path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-slide-4.png');
  const slide4PathImages = path.join(OUTPUT_IMAGES_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-slide-4.png');
  const s4Buf = await sharp(Buffer.from(slide4Svg)).png().toBuffer();
  fs.writeFileSync(slide4PathDownloads, s4Buf);
  fs.writeFileSync(slide4PathImages, s4Buf);
  console.log(`Saved: Slide 4`);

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

  const pdfPath = path.join(OUTPUT_DOWNLOADS_DIR, 'pharmasignal-ocugen-roots-ocu400-mena-execution-linkedin-carousel.pdf');
  fs.writeFileSync(pdfPath, Buffer.from(pdf.output('arraybuffer')));
  console.log(`Saved: ${pdfPath}`);

  console.log('All Ocugen-Roots visual assets successfully created!');
}

run().catch((err) => {
  console.error('Error generating Ocugen-Roots graphics:', err);
  process.exit(1);
});
