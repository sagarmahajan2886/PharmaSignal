import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const OUTPUT_IMAGES_DIR = path.join(process.cwd(), 'public', 'images');

interface Palette {
  bg: string;
  cardBg: string;
  subBg: string;
  cardBorder: string;
  divider: string;
  textPrimary: string;
  textMuted: string;
  gold: string;
  goldBg: string;
  goldSoft: string;
  goldBorder: string;
  alert: string;
  alertBg: string;
  green: string;
  greenBg: string;
  outerOpacity: string;
  shadowOpacity: string;
}

function getPalette(isLight: boolean): Palette {
  return isLight
    ? {
        bg: '#F8F9FA',
        cardBg: '#FFFFFF',
        subBg: '#F1F5F9',
        cardBorder: '#CBD5E1',
        divider: '#E2E8F0',
        textPrimary: '#0B121E',
        textMuted: '#64748B',
        gold: '#9A7426',
        goldBg: 'rgba(154, 116, 38, 0.10)',
        goldSoft: 'rgba(154, 116, 38, 0.22)',
        goldBorder: '#9A7426',
        alert: '#B45309',
        alertBg: 'rgba(180, 83, 9, 0.08)',
        green: '#047857',
        greenBg: 'rgba(4, 120, 87, 0.10)',
        outerOpacity: '0.35',
        shadowOpacity: '0.06',
      }
    : {
        bg: '#061426',
        cardBg: '#0D1E33',
        subBg: '#091829',
        cardBorder: '#1E3553',
        divider: '#1E2C3F',
        textPrimary: '#FFFFFF',
        textMuted: '#94A3B8',
        gold: '#C5A059',
        goldBg: 'rgba(197, 160, 89, 0.12)',
        goldSoft: 'rgba(197, 160, 89, 0.26)',
        goldBorder: '#C5A059',
        alert: '#E08B55',
        alertBg: 'rgba(224, 139, 85, 0.10)',
        green: '#34D399',
        greenBg: 'rgba(52, 211, 153, 0.12)',
        outerOpacity: '0.3',
        shadowOpacity: '0.45',
      };
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapVisualShell(opts: {
  isLight: boolean;
  headerCenter: string;
  headerRight: string;
  headline: string;
  subtitle: string;
  diagramSvg: string;
  bottomTag: string;
  bottomText: string;
}): string {
  const p = getPalette(opts.isLight);

  return `
<svg width="1600" height="900" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg" style="background:${p.bg}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <defs>
    <filter id="boxShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-color="#000000" flood-opacity="${p.shadowOpacity}"/>
    </filter>
    <marker id="arrowGold" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
      <path d="M1,1 L9,5 L1,9" fill="none" stroke="${p.gold}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowMuted" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
      <path d="M1,1 L9,5 L1,9" fill="none" stroke="${p.textMuted}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowAlert" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
      <path d="M1,1 L9,5 L1,9" fill="none" stroke="${p.alert}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>

  <!-- Canvas Background -->
  <rect width="1600" height="900" fill="${p.bg}"/>

  <!-- Outer Architectural Border -->
  <rect x="50" y="45" width="1500" height="810" fill="none" stroke="${p.goldBorder}" stroke-opacity="${p.outerOpacity}" stroke-width="1.5"/>

  <!-- Top Header Bar -->
  <g transform="translate(90, 82)">
    <text x="0" y="22" font-family="Georgia, serif" font-weight="700" font-size="24" letter-spacing="1.3" fill="${p.textPrimary}">PHARMA<tspan fill="${p.gold}">SIGNAL</tspan></text>
    <text x="710" y="22" font-family="'JetBrains Mono', 'Courier New', monospace" font-weight="700" font-size="13.5" letter-spacing="3" fill="${p.gold}" text-anchor="middle">${esc(opts.headerCenter)}</text>
    <text x="1420" y="22" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="2" fill="${p.textMuted}" text-anchor="end">${esc(opts.headerRight)}</text>
  </g>

  <line x1="50" y1="122" x2="1550" y2="122" stroke="${p.divider}" stroke-width="1"/>

  <!-- Editorial Headline & Short Subtitle -->
  <g transform="translate(800, 178)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="38" letter-spacing="0.4" fill="${p.textPrimary}" text-anchor="middle">${esc(opts.headline)}</text>
    <text x="0" y="34" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" fill="${p.textMuted}" text-anchor="middle">${esc(opts.subtitle)}</text>
  </g>

  <!-- Main Conceptual Illustration / Diagram Area -->
  ${opts.diagramSvg}

  <!-- Clean Minimal Bottom Qualifier Strip -->
  <g transform="translate(90, 766)">
    <rect width="1420" height="62" rx="4" fill="${p.goldBg}" stroke="${p.goldBorder}" stroke-opacity="0.55" stroke-width="1.2"/>
    <text x="710" y="37" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="600" fill="${p.textPrimary}" text-anchor="middle">
      <tspan font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="1.8" fill="${p.gold}">${esc(opts.bottomTag)}&#160;&#160;·&#160;&#160;</tspan>${esc(opts.bottomText)}
    </text>
  </g>
</svg>`;
}

// ============================================================================
// 1. THE APPROVAL GAP — Two Plateaus + Ravine Chasm + Bridge Illustration
// ============================================================================
function buildApprovalGapSvg(isLight: boolean): string {
  const p = getPalette(isLight);
  const chasmFill = isLight ? '#E2E8F0' : '#0B1D31';

  const diagramSvg = `
  <!-- Main Visual Stage -->
  <g transform="translate(90, 245)">
    <rect width="1420" height="495" rx="6" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5" filter="url(#boxShadow)"/>

    <!-- Early Alignment Overhead Bridge Arc -->
    <path d="M 335 160 Q 710 42 1085 160" fill="none" stroke="${p.gold}" stroke-width="2.5" stroke-dasharray="8 6" marker-end="url(#arrowGold)"/>
    <rect x="520" y="54" width="380" height="32" rx="3" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="1.2"/>
    <text x="710" y="75" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.6" fill="${p.gold}" text-anchor="middle">EARLY CROSS-FUNCTIONAL ALIGNMENT</text>

    <!-- LEFT PLATEAU: COMMERCIAL APPEAL -->
    <g transform="translate(65, 115)">
      <!-- Bullseye Target Illustration -->
      <g transform="translate(175, 55)">
        <circle cx="0" cy="0" r="44" fill="${p.subBg}" stroke="${p.textPrimary}" stroke-width="2.2"/>
        <circle cx="0" cy="0" r="28" fill="none" stroke="${p.textPrimary}" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="13" fill="none" stroke="${p.gold}" stroke-width="2"/>
        <circle cx="0" cy="0" r="4.5" fill="${p.gold}"/>
        <!-- Arrow into center -->
        <line x1="48" y1="-48" x2="9" y2="-9" stroke="${p.gold}" stroke-width="3" stroke-linecap="round"/>
        <polygon points="4,-4 15,-6 6,-15" fill="${p.gold}"/>
        <line x1="42" y1="-52" x2="52" y2="-42" stroke="${p.gold}" stroke-width="2"/>
      </g>
      <text x="175" y="132" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Commercial Appeal</text>
      <text x="175" y="158" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.gold}" text-anchor="middle">BD &amp; MARKET PULL</text>
    </g>

    <!-- RIGHT PLATEAU: ORG READINESS -->
    <g transform="translate(1005, 115)">
      <!-- Checklist Clipboard Illustration -->
      <g transform="translate(175, 55)">
        <rect x="-32" y="-42" width="64" height="84" rx="5" fill="${p.subBg}" stroke="${p.textPrimary}" stroke-width="2.2"/>
        <rect x="-14" y="-50" width="28" height="14" rx="3" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="2"/>
        <path d="M -18 -14 l 5 5 l 10 -10" fill="none" stroke="${p.gold}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="3" y1="-14" x2="20" y2="-14" stroke="${p.textPrimary}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M -18 6 l 5 5 l 10 -10" fill="none" stroke="${p.gold}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="3" y1="6" x2="20" y2="6" stroke="${p.textPrimary}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M -18 26 l 5 5 l 10 -10" fill="none" stroke="${p.gold}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="3" y1="26" x2="20" y2="26" stroke="${p.textPrimary}" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <text x="175" y="132" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Execution Readiness</text>
      <text x="175" y="158" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.gold}" text-anchor="middle">FUNCTIONAL SIGN-OFF</text>
    </g>

    <!-- CLIFFS & CENTRAL CHASM -->
    <path d="M 60 305 L 430 305 L 408 350 L 420 400 L 395 462 L 60 462 Z" fill="${chasmFill}" stroke="${p.cardBorder}" stroke-width="1.5"/>
    <path d="M 990 305 L 1360 305 L 1360 462 L 1025 462 L 1002 400 L 1012 350 Z" fill="${chasmFill}" stroke="${p.cardBorder}" stroke-width="1.5"/>

    <!-- Plateau Top Edge Highlight -->
    <line x1="60" y1="305" x2="430" y2="305" stroke="${p.textPrimary}" stroke-width="3"/>
    <line x1="990" y1="305" x2="1360" y2="305" stroke="${p.textPrimary}" stroke-width="3"/>

    <!-- Gap Tension Line -->
    <line x1="448" y1="305" x2="972" y2="305" stroke="${p.gold}" stroke-width="2.5" stroke-dasharray="7 5"/>
    <path d="M 462 297 L 444 305 L 462 313" fill="none" stroke="${p.gold}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 958 297 L 976 305 L 958 313" fill="none" stroke="${p.gold}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="615" y="287" width="190" height="34" rx="3" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="1.5"/>
    <text x="710" y="309" font-family="'JetBrains Mono', monospace" font-size="12.5" font-weight="700" letter-spacing="1.8" fill="${p.gold}" text-anchor="middle">THE APPROVAL GAP</text>

    <!-- 4 Friction Icons Inside the Chasm (2x2 clean icon + 2-word label) -->
    <!-- 1. Quality / GMP -->
    <g transform="translate(555, 368)">
      <circle cx="0" cy="0" r="20" fill="${p.subBg}" stroke="${p.gold}" stroke-width="1.5"/>
      <path d="M -8 -7 L 0 -10 L 8 -7 V 1 C 8 6 0 10 0 10 C 0 10 -8 6 -8 1 Z" fill="none" stroke="${p.gold}" stroke-width="1.8"/>
      <text x="32" y="5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="${p.textPrimary}">Quality &amp; GMP</text>
    </g>

    <!-- 2. Regulatory -->
    <g transform="translate(765, 368)">
      <circle cx="0" cy="0" r="20" fill="${p.subBg}" stroke="${p.gold}" stroke-width="1.5"/>
      <rect x="-7" y="-9" width="14" height="18" rx="1.5" fill="none" stroke="${p.gold}" stroke-width="1.8"/>
      <line x1="-3" y1="-3" x2="4" y2="-3" stroke="${p.gold}" stroke-width="1.6"/>
      <line x1="-3" y1="3" x2="4" y2="3" stroke="${p.gold}" stroke-width="1.6"/>
      <text x="32" y="5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="${p.textPrimary}">Regulatory Path</text>
    </g>

    <!-- 3. Finance -->
    <g transform="translate(555, 428)">
      <circle cx="0" cy="0" r="20" fill="${p.subBg}" stroke="${p.gold}" stroke-width="1.5"/>
      <path d="M -8 6 L -2 0 L 3 4 L 9 -6" fill="none" stroke="${p.gold}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="32" y="5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="${p.textPrimary}">Finance Hurdles</text>
    </g>

    <!-- 4. Portfolio Fit -->
    <g transform="translate(765, 428)">
      <circle cx="0" cy="0" r="20" fill="${p.subBg}" stroke="${p.gold}" stroke-width="1.5"/>
      <circle cx="0" cy="0" r="8" fill="none" stroke="${p.gold}" stroke-width="1.8"/>
      <circle cx="0" cy="0" r="2.5" fill="${p.gold}"/>
      <text x="32" y="5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="${p.textPrimary}">Portfolio Focus</text>
    </g>

    <!-- Plateau Labels inside Cliff Solids -->
    <text x="245" y="385" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.4" fill="${p.textMuted}" text-anchor="middle">HIGH COMMERCIAL CASE</text>
    <text x="1175" y="385" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.4" fill="${p.textMuted}" text-anchor="middle">OPERATIONAL ALIGNMENT</text>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'DECISION LENS · INTERNAL GOVERNANCE',
    headerRight: 'THE APPROVAL GAP',
    headline: 'Closing the Approval Gap',
    subtitle: 'Momentum dies between commercial appeal and functional readiness—unless alignment happens upstream.',
    diagramSvg,
    bottomTag: 'GOVERNANCE PRINCIPLE',
    bottomText: 'Reconcile Quality, Regulatory, and Finance criteria before formal executive review',
  });
}

// ============================================================================
// 2. EXECUTION DEFICIT — Value Trajectory + Signature Handover Fault Line
// ============================================================================
function buildExecutionDeficitSvg(isLight: boolean): string {
  const p = getPalette(isLight);

  const diagramSvg = `
  <g transform="translate(90, 245)">
    <rect width="1420" height="495" rx="6" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5" filter="url(#boxShadow)"/>

    <!-- Subtle Chart Grid Lines -->
    <line x1="90" y1="100" x2="1330" y2="100" stroke="${p.divider}" stroke-width="1"/>
    <line x1="90" y1="220" x2="1330" y2="220" stroke="${p.divider}" stroke-width="1"/>
    <line x1="90" y1="340" x2="1330" y2="340" stroke="${p.divider}" stroke-width="1"/>
    <line x1="90" y1="430" x2="1330" y2="430" stroke="${p.cardBorder}" stroke-width="1.5"/>

    <!-- Shaded Leakage Wedge (Execution Deficit Zone) -->
    <path d="M 590 200 C 810 175, 1020 115, 1270 100 L 1270 390 C 1020 385, 810 345, 590 200 Z" fill="${p.alertBg}"/>
    <text x="975" y="252" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2" fill="${p.alert}" text-anchor="middle">EXECUTION DEFICIT</text>
    <text x="975" y="276" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}" text-anchor="middle">Post-signing value leakage</text>

    <!-- Vertical Signature Handover Line -->
    <line x1="590" y1="64" x2="590" y2="430" stroke="${p.gold}" stroke-width="2" stroke-dasharray="6 5"/>
    <rect x="495" y="34" width="190" height="30" rx="3" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.2"/>
    <text x="590" y="54" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.5" fill="${p.gold}" text-anchor="middle">DEAL SIGNED (DAY 0)</text>

    <!-- LEFT: DEAL SYSTEM & CONTRACT ICON -->
    <g transform="translate(155, 88)">
      <!-- Contract + Pen Nib Icon -->
      <rect x="0" y="0" width="70" height="86" rx="4" fill="${p.subBg}" stroke="${p.textPrimary}" stroke-width="2"/>
      <line x1="14" y1="22" x2="56" y2="22" stroke="${p.textMuted}" stroke-width="2"/>
      <line x1="14" y1="38" x2="56" y2="38" stroke="${p.textMuted}" stroke-width="2"/>
      <line x1="14" y1="54" x2="40" y2="54" stroke="${p.textMuted}" stroke-width="2"/>
      <circle cx="52" cy="68" r="13" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2"/>
      <path d="M 47 68 L 51 72 L 58 64" fill="none" stroke="${p.gold}" stroke-width="2" stroke-linecap="round"/>

      <text x="92" y="34" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${p.textPrimary}">Deal System</text>
      <text x="92" y="58" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" fill="${p.textMuted}">Case, Forecast &amp; Contract</text>
    </g>

    <!-- Pre-Signing Trajectory -->
    <path d="M 150 385 Q 370 305 590 200" fill="none" stroke="${p.textPrimary}" stroke-width="4" stroke-linecap="round"/>

    <!-- UPPER PATH: 90-DAY TRANSITION (GOLD) -->
    <path d="M 590 200 C 810 175, 1020 115, 1270 100" fill="none" stroke="${p.gold}" stroke-width="4.5" stroke-linecap="round" marker-end="url(#arrowGold)"/>
    <circle cx="590" cy="200" r="8" fill="${p.gold}" stroke="${p.cardBg}" stroke-width="3"/>

    <!-- Handover Nodes on Upper Path -->
    <g transform="translate(825, 152)">
      <circle cx="0" cy="0" r="7" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="3"/>
      <text x="0" y="-20" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.2" fill="${p.gold}" text-anchor="middle">90-DAY OWNER</text>
    </g>
    <g transform="translate(1055, 118)">
      <circle cx="0" cy="0" r="7" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="3"/>
      <text x="0" y="-20" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.2" fill="${p.gold}" text-anchor="middle">ASSUMPTION LOCK</text>
    </g>

    <!-- Upper End Badge -->
    <g transform="translate(1285, 78)">
      <text x="0" y="16" font-family="Georgia, serif" font-size="20" font-weight="700" fill="${p.gold}">100%</text>
      <text x="0" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="600" fill="${p.textPrimary}">Executed Value</text>
    </g>

    <!-- LOWER PATH: UNMANAGED HANDOFF (DROP) -->
    <path d="M 590 200 C 760 325, 990 385, 1268 390" fill="none" stroke="${p.alert}" stroke-width="3.5" stroke-dasharray="8 6" stroke-linecap="round" marker-end="url(#arrowAlert)"/>
    <g transform="translate(1285, 370)">
      <text x="0" y="16" font-family="Georgia, serif" font-size="20" font-weight="700" fill="${p.alert}">&lt;10%</text>
      <text x="0" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="600" fill="${p.textMuted}">Context Lost</text>
    </g>

    <!-- X-Axis Labels -->
    <text x="150" y="460" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.textMuted}">NEGOTIATION</text>
    <text x="590" y="460" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.gold}" text-anchor="middle">HANDOVER BRIDGE</text>
    <text x="1270" y="460" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.textMuted}" text-anchor="end">COMMERCIAL LAUNCH</text>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'DECISION LENS · POST-SIGNATURE TRANSITION',
    headerRight: 'EXECUTION DEFICIT',
    headline: 'A Signed Deal Is Not an Executed Deal',
    subtitle: 'Forecast value erodes when obligations transfer at signing without the underlying decision logic.',
    diagramSvg,
    bottomTag: 'HANDOVER PROTOCOL',
    bottomText: 'Assign a 90-day transition owner and carry diligence assumptions directly into execution',
  });
}

// ============================================================================
// 3. OPPORTUNITY CREATION VS PROCESSING — Timing & Compression Funnel Diagram
// ============================================================================
function buildOpportunityCreationSvg(isLight: boolean): string {
  const p = getPalette(isLight);

  const diagramSvg = `
  <g transform="translate(90, 245)">
    <rect width="1420" height="495" rx="6" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5" filter="url(#boxShadow)"/>

    <!-- Vertical Line: Market Visibility Boundary -->
    <line x1="775" y1="50" x2="775" y2="465" stroke="${p.gold}" stroke-width="2" stroke-dasharray="6 5"/>
    <rect x="655" y="22" width="240" height="30" rx="3" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.2"/>
    <text x="775" y="42" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.5" fill="${p.gold}" text-anchor="middle">ASSET ENTERS MARKET</text>

    <!-- ========================================== -->
    <!-- TOP TRACK: OPPORTUNITY PROCESSING (REACTIVE) -->
    <!-- ========================================== -->
    <g transform="translate(45, 76)">
      <rect width="1330" height="165" rx="4" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.2"/>

      <!-- Left Label -->
      <text x="34" y="56" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.4" fill="${p.textMuted}">REACTIVE MODEL</text>
      <text x="34" y="90" font-family="Georgia, serif" font-size="23" font-weight="700" fill="${p.textPrimary}">Opportunity Processing</text>
      <text x="34" y="118" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" fill="${p.textMuted}">Starts only after dossier circulation</text>

      <!-- Dormant pre-market dashed line -->
      <line x1="365" y1="84" x2="710" y2="84" stroke="${p.divider}" stroke-width="2.5" stroke-dasharray="5 6"/>
      <text x="538" y="72" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.2" fill="${p.textMuted}" text-anchor="middle">NO PROPRIETARY ACCESS</text>

      <!-- At Market Line (x=730 inside track): Dossier Icon + 4 Rival Arrows converging into Funnel -->
      <g transform="translate(730, 84)">
        <rect x="-20" y="-24" width="40" height="48" rx="3" fill="${p.cardBg}" stroke="${p.textPrimary}" stroke-width="2"/>
        <line x1="-10" y1="-8" x2="10" y2="-8" stroke="${p.gold}" stroke-width="2"/>
        <line x1="-10" y1="4" x2="10" y2="4" stroke="${p.textMuted}" stroke-width="2"/>
        <line x1="-10" y1="14" x2="4" y2="14" stroke="${p.textMuted}" stroke-width="2"/>
      </g>

      <!-- Competing Bidder Arrows -->
      <path d="M 762 48 L 835 72" fill="none" stroke="${p.alert}" stroke-width="2.2" marker-end="url(#arrowAlert)"/>
      <path d="M 762 84 L 835 84" fill="none" stroke="${p.alert}" stroke-width="2.2" marker-end="url(#arrowAlert)"/>
      <path d="M 762 120 L 835 96" fill="none" stroke="${p.alert}" stroke-width="2.2" marker-end="url(#arrowAlert)"/>

      <!-- Compression Funnel Trapezoid -->
      <polygon points="852,44 1045,68 1045,100 852,124" fill="${p.alertBg}" stroke="${p.alert}" stroke-width="1.8"/>
      <text x="948" y="89" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="${p.alert}" text-anchor="middle">AUCTION SQUEEZE</text>

      <!-- Result Box -->
      <line x1="1050" y1="84" x2="1095" y2="84" stroke="${p.alert}" stroke-width="2" marker-end="url(#arrowAlert)"/>
      <rect x="1105" y="42" width="195" height="84" rx="4" fill="${p.cardBg}" stroke="${p.alert}" stroke-width="1.5"/>
      <text x="1202" y="76" font-family="Georgia, serif" font-size="17" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Compressed Terms</text>
      <text x="1202" y="102" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${p.alert}" text-anchor="middle">PRICE &amp; SPEED WAR</text>
    </g>

    <!-- ============================================ -->
    <!-- BOTTOM TRACK: OPPORTUNITY CREATION (GOLD)    -->
    <!-- ============================================ -->
    <g transform="translate(45, 278)">
      <rect width="1330" height="175" rx="4" fill="${p.subBg}" stroke="${p.gold}" stroke-width="2"/>

      <!-- Left Label -->
      <text x="34" y="56" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.4" fill="${p.gold}">THESIS-LED MODEL</text>
      <text x="34" y="90" font-family="Georgia, serif" font-size="23" font-weight="700" fill="${p.textPrimary}">Opportunity Creation</text>
      <text x="34" y="118" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" fill="${p.textMuted}">Builds advantage pre-pipeline</text>

      <!-- Early Gold Vector Line Connecting 3 Icon Nodes BEFORE x=730 -->
      <line x1="395" y1="80" x2="840" y2="80" stroke="${p.gold}" stroke-width="3" marker-end="url(#arrowGold)"/>

      <!-- Node 1: Market Gap Radar -->
      <g transform="translate(415, 80)">
        <circle cx="0" cy="0" r="28" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="2"/>
        <circle cx="0" cy="0" r="14" fill="none" stroke="${p.gold}" stroke-width="1.5"/>
        <circle cx="0" cy="0" r="4" fill="${p.gold}"/>
        <line x1="0" y1="0" x2="14" y2="-14" stroke="${p.gold}" stroke-width="2"/>
        <text x="0" y="52" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Market Gap</text>
      </g>

      <!-- Node 2: Portfolio Fit -->
      <g transform="translate(555, 80)">
        <circle cx="0" cy="0" r="28" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="2"/>
        <rect x="-11" y="-11" width="10" height="10" fill="none" stroke="${p.gold}" stroke-width="1.8"/>
        <rect x="1" y="1" width="10" height="10" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.8"/>
        <text x="0" y="52" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Portfolio Fit</text>
      </g>

      <!-- Node 3: Partner Motivation -->
      <g transform="translate(690, 80)">
        <circle cx="0" cy="0" r="28" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="2"/>
        <circle cx="-6" cy="0" r="8" fill="none" stroke="${p.gold}" stroke-width="1.8"/>
        <circle cx="6" cy="0" r="8" fill="none" stroke="${p.gold}" stroke-width="1.8"/>
        <text x="0" y="52" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Partner Need</text>
      </g>

      <!-- Expanding Proprietary Corridor (Right of Market Line) -->
      <polygon points="852,62 1045,38 1045,122 852,98" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2"/>
      <text x="948" y="85" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}" text-anchor="middle">BILATERAL SHAPE</text>

      <!-- Result Box -->
      <line x1="1050" y1="80" x2="1095" y2="80" stroke="${p.gold}" stroke-width="2.5" marker-end="url(#arrowGold)"/>
      <rect x="1105" y="38" width="195" height="84" rx="4" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2"/>
      <text x="1202" y="72" font-family="Georgia, serif" font-size="17" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Proprietary Access</text>
      <text x="1202" y="98" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${p.gold}" text-anchor="middle">FIRST-MOVER EDGE</text>
    </g>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'DECISION LENS · UPSTREAM ORIGINATION',
    headerRight: 'CREATION VS PROCESSING',
    headline: 'Opportunity Creation vs. Opportunity Processing',
    subtitle: 'Competitive advantage erodes the moment an asset enters wide market circulation.',
    diagramSvg,
    bottomTag: 'BD STRATEGY',
    bottomText: 'Convert internal market theses into bilateral partner alignment before auctions begin',
  });
}

// ============================================================================
// 4. WHY PHARMA DEALS STALL — LOI-to-Signature 3-Gate Gauntlet Diagram
// ============================================================================
function buildDealFailuresSvg(isLight: boolean): string {
  const p = getPalette(isLight);

  const diagramSvg = `
  <g transform="translate(90, 245)">
    <rect width="1420" height="495" rx="6" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5" filter="url(#boxShadow)"/>

    <!-- Bypass Salvage Arc Over Gates -->
    <path d="M 155 235 Q 710 38 1265 235" fill="none" stroke="${p.gold}" stroke-width="2.8" stroke-dasharray="8 6" marker-end="url(#arrowGold)"/>
    <rect x="485" y="54" width="450" height="34" rx="3" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="1.4"/>
    <text x="710" y="76" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.4" fill="${p.gold}" text-anchor="middle">RED-TEAM CMC + 12-MONTH REVERSION SAFE HARBOR</text>

    <!-- Main Blocked Track Line -->
    <line x1="175" y1="275" x2="1245" y2="275" stroke="${p.cardBorder}" stroke-width="4"/>

    <!-- LEFT START: SIGNED LOI -->
    <g transform="translate(115, 275)">
      <circle cx="0" cy="0" r="46" fill="${p.subBg}" stroke="${p.textPrimary}" stroke-width="2.2"/>
      <text x="0" y="-4" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">LOI</text>
      <text x="0" y="18" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${p.gold}" text-anchor="middle">SIGNED</text>
      <text x="0" y="96" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.2" fill="${p.textMuted}" text-anchor="middle">START</text>
    </g>

    <!-- GATE 1: DATA ROOM DISCONNECT (CMC & SAFETY) -->
    <g transform="translate(410, 275)">
      <rect x="-18" y="-92" width="36" height="148" rx="4" fill="${p.alertBg}" stroke="${p.alert}" stroke-width="2"/>
      <circle cx="0" cy="0" r="44" fill="${p.cardBg}" stroke="${p.alert}" stroke-width="2.2"/>
      <!-- Minimal Flask / Magnifier Icon -->
      <path d="M -8 -16 H 8 M -5 -16 V -4 L -15 14 H 15 L 5 -4 V -16" fill="none" stroke="${p.alert}" stroke-width="2.2" stroke-linejoin="round"/>
      <text x="0" y="92" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">1. Data Room Gap</text>
      <text x="0" y="116" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textMuted}" text-anchor="middle">CMC scale-up &amp; safety logs</text>
    </g>

    <!-- GATE 2: VALUATION ASYMMETRY (TILTED SCALE) -->
    <g transform="translate(710, 275)">
      <rect x="-18" y="-92" width="36" height="148" rx="4" fill="${p.alertBg}" stroke="${p.alert}" stroke-width="2"/>
      <circle cx="0" cy="0" r="44" fill="${p.cardBg}" stroke="${p.alert}" stroke-width="2.2"/>
      <!-- Tilted Balance Scale Icon -->
      <line x1="0" y1="-16" x2="0" y2="16" stroke="${p.alert}" stroke-width="2.2"/>
      <line x1="-18" y1="-4" x2="18" y2="-14" stroke="${p.alert}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="-16" cy="4" r="5" fill="none" stroke="${p.alert}" stroke-width="1.8"/>
      <circle cx="16" cy="-6" r="5" fill="none" stroke="${p.alert}" stroke-width="1.8"/>
      <text x="0" y="92" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">2. Valuation Split</text>
      <text x="0" y="116" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textMuted}" text-anchor="middle">90% bio-bucks &amp; control</text>
    </g>

    <!-- GATE 3: VETO PARALYSIS (PADLOCK) -->
    <g transform="translate(1010, 275)">
      <rect x="-18" y="-92" width="36" height="148" rx="4" fill="${p.alertBg}" stroke="${p.alert}" stroke-width="2"/>
      <circle cx="0" cy="0" r="44" fill="${p.cardBg}" stroke="${p.alert}" stroke-width="2.2"/>
      <!-- Padlock Icon -->
      <rect x="-12" y="-3" width="24" height="19" rx="2.5" fill="none" stroke="${p.alert}" stroke-width="2.2"/>
      <path d="M -7 -3 V -10 A 7 7 0 0 1 7 -10 V -3" fill="none" stroke="${p.alert}" stroke-width="2.2"/>
      <text x="0" y="92" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">3. Veto Paralysis</text>
      <text x="0" y="116" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textMuted}" text-anchor="middle">Multi-committee deal fatigue</text>
    </g>

    <!-- RIGHT END: DEFINITIVE AGREEMENT -->
    <g transform="translate(1305, 275)">
      <circle cx="0" cy="0" r="46" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2.5"/>
      <path d="M -14 2 L -4 12 L 16 -10" fill="none" stroke="${p.gold}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="0" y="96" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.2" fill="${p.gold}" text-anchor="middle">DEFINITIVE DEAL</text>
    </g>

    <!-- Bottom Stall Indicators -->
    <text x="710" y="456" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="1.6" fill="${p.alert}" text-anchor="middle">STRUCTURAL STALL GATES BETWEEN LOI AND SIGNATURE</text>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'DECISION LENS · PRE-SIGNING DILIGENCE',
    headerRight: 'DEAL MORTALITY',
    headline: 'Why Pharma Deals Stall Before Signing',
    subtitle: 'Transactions collapse between LOI and definitive contract across three structural risk gates.',
    diagramSvg,
    bottomTag: 'PRE-SIGNING SAFEGUARD',
    bottomText: 'Run commercial CMC red-team diligence and agree reversion clauses before drafting definitive terms',
  });
}

// ============================================================================
// 5. EVIDENCE MATURITY GAP — Regulator vs. Payer Two-Hurdle Threshold Chart
// ============================================================================
function buildEvidenceMaturitySvg(isLight: boolean): string {
  const p = getPalette(isLight);

  const diagramSvg = `
  <g transform="translate(90, 245)">
    <rect width="1420" height="495" rx="6" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5" filter="url(#boxShadow)"/>

    <!-- Ground Horizon Baseline -->
    <line x1="90" y1="415" x2="1330" y2="415" stroke="${p.cardBorder}" stroke-width="2"/>

    <!-- HURDLE 1: REGULATOR GATE (MEDIUM HEIGHT) -->
    <g transform="translate(360, 255)">
      <rect width="170" height="160" rx="3" fill="${p.subBg}" stroke="${p.textPrimary}" stroke-width="2"/>
      <rect width="170" height="6" fill="${p.gold}"/>
      <text x="85" y="42" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.2" fill="${p.gold}" text-anchor="middle">GATE 01</text>
      <text x="85" y="70" font-family="Georgia, serif" font-size="19" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Regulator</text>
      <text x="85" y="96" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}" text-anchor="middle">Safety &amp; Placebo</text>
      <text x="85" y="136" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${p.green}" text-anchor="middle">APPROVED TO SELL</text>
    </g>

    <!-- HURDLE 2: PAYER WALL (TALL HEIGHT) -->
    <g transform="translate(860, 125)">
      <rect width="190" height="290" rx="3" fill="${p.subBg}" stroke="${p.gold}" stroke-width="2.2"/>
      <rect width="190" height="7" fill="${p.gold}"/>
      <text x="95" y="42" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.2" fill="${p.gold}" text-anchor="middle">GATE 02</text>
      <text x="95" y="72" font-family="Georgia, serif" font-size="20" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Payer Wall</text>
      <text x="95" y="100" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textMuted}" text-anchor="middle">HTA &amp; SoC Value</text>

      <!-- Shield / Scale Icon Inside Tall Payer Wall -->
      <g transform="translate(95, 175)">
        <circle cx="0" cy="0" r="34" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.8"/>
        <path d="M -12 -10 L 0 -14 L 12 -10 V 2 C 12 10 0 16 0 16 C 0 16 -12 10 -12 2 Z" fill="none" stroke="${p.gold}" stroke-width="2"/>
      </g>
      <text x="95" y="256" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${p.gold}" text-anchor="middle">FUNDING DECISION</text>
    </g>

    <!-- TRAJECTORY A: CLEARS REGULATOR, HITS PAYER WALL (STALLS) -->
    <path d="M 130 375 Q 250 185 445 185 Q 640 185 730 275 L 842 275" fill="none" stroke="${p.alert}" stroke-width="3.8" stroke-dasharray="8 6" marker-end="url(#arrowAlert)"/>
    <!-- Rebound / Blocked Badge in Valley -->
    <g transform="translate(695, 318)">
      <rect x="-115" y="0" width="230" height="62" rx="4" fill="${p.alertBg}" stroke="${p.alert}" stroke-width="1.5"/>
      <text x="0" y="26" font-family="Georgia, serif" font-size="17" font-weight="700" fill="${p.alert}" text-anchor="middle">&lt;20% Peak Sales</text>
      <text x="0" y="48" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${p.textMuted}" text-anchor="middle">APPROVED · UNREIMBURSED</text>
    </g>

    <!-- TRAJECTORY B: PAID EVIDENCE MILESTONES CLEARS PAYER WALL (GOLD) -->
    <path d="M 445 185 C 585 185, 650 82, 955 82 C 1100 82, 1175 90, 1265 98" fill="none" stroke="${p.gold}" stroke-width="4.5" stroke-linecap="round" marker-end="url(#arrowGold)"/>
    <circle cx="445" cy="185" r="8" fill="${p.gold}" stroke="${p.cardBg}" stroke-width="3"/>

    <!-- Bridge Label cleanly above the Gold Curve -->
    <rect x="615" y="26" width="275" height="32" rx="3" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.4"/>
    <text x="752" y="47" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}" text-anchor="middle">PAID HTA + RWE MILESTONES</text>

    <!-- Right Outcome Box -->
    <g transform="translate(1155, 145)">
      <rect width="205" height="92" rx="4" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2"/>
      <text x="102" y="38" font-family="Georgia, serif" font-size="19" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Funded Launch</text>
      <text x="102" y="66" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${p.gold}" text-anchor="middle">FORMULARY ACCESS</text>
    </g>

    <!-- Start Node Label -->
    <text x="135" y="452" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.textMuted}">PHASE III TRIAL</text>
    <text x="445" y="452" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.textMuted}" text-anchor="middle">AUTHORIZATION</text>
    <text x="955" y="452" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${p.gold}" text-anchor="middle">REIMBURSEMENT</text>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'DECISION LENS · EVIDENCE & ACCESS',
    headerRight: 'EVIDENCE MATURITY',
    headline: 'The Evidence Maturity Gap in Execution',
    subtitle: 'Regulatory approval clears the lower bar; payer reimbursement requires comparative outcomes.',
    diagramSvg,
    bottomTag: 'EVIDENCE STRATEGY',
    bottomText: 'Tie pre-launch milestones to HTA submissions and post-market RWE registries alongside FDA/EMA filings',
  });
}

// ============================================================================
// 6. TERRITORY STRUCTURE — Uniform Postal Grid vs. Institutional Hub Map
// ============================================================================
function buildTerritoryStructureSvg(isLight: boolean): string {
  const p = getPalette(isLight);

  // Build 4x4 uniform grid for Left Map
  const gridCells: string[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const gx = col * 72;
      const gy = row * 64;
      const isHotCell = row === 0 && col === 3;
      gridCells.push(
        `<rect x="${gx}" y="${gy}" width="72" height="64" fill="${isHotCell ? p.goldBg : p.subBg}" stroke="${p.cardBorder}" stroke-width="1.2"/>`
      );
      // One uniform small grey rep dot per cell
      gridCells.push(
        `<circle cx="${gx + 36}" cy="${gy + 32}" r="4.5" fill="${p.textMuted}" opacity="0.65"/>`
      );
    }
  }

  const diagramSvg = `
  <g transform="translate(90, 245)">
    <!-- LEFT PANEL: FLAWED EQUAL-SHARE GEO ZONING -->
    <g filter="url(#boxShadow)">
      <rect width="635" height="495" rx="6" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5"/>
      <rect width="635" height="5" fill="${p.textMuted}"/>

      <rect x="36" y="28" width="180" height="24" fill="${p.alertBg}" stroke="${p.alert}" stroke-width="1"/>
      <text x="126" y="44" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.4" fill="${p.alert}" text-anchor="middle">LEGACY MODEL</text>
      <text x="36" y="84" font-family="Georgia, serif" font-size="24" font-weight="700" fill="${p.textPrimary}">Equal-Share Geo Grid</text>
      <text x="36" y="109" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" fill="${p.textMuted}">Uniform rep split ignores Rx concentration</text>

      <!-- 4x4 Grid Visual -->
      <g transform="translate(173, 140)">
        ${gridCells.join('\n        ')}
        <!-- 3 Clustered Academic Hubs crammed in top-right square -->
        <circle cx="242" cy="22" r="7" fill="${p.gold}"/>
        <circle cx="264" cy="22" r="7" fill="${p.gold}"/>
        <circle cx="253" cy="44" r="7" fill="${p.gold}"/>
      </g>

      <text x="317" y="438" font-family="'JetBrains Mono', monospace" font-size="12.5" font-weight="700" letter-spacing="1.3" fill="${p.alert}" text-anchor="middle">80% OF RX SIT IN &lt;5% OF CLINICS</text>
      <text x="317" y="464" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textMuted}" text-anchor="middle">High-volume academic hubs left under-covered</text>
    </g>

    <!-- CENTER CONNECTOR -->
    <g transform="translate(710, 245)">
      <circle cx="0" cy="0" r="36" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2"/>
      <text x="0" y="-2" font-family="Georgia, serif" font-size="20" font-weight="700" fill="${p.gold}" text-anchor="middle">+15%</text>
      <text x="0" y="15" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">VELOCITY</text>
    </g>

    <!-- RIGHT PANEL: OPTIMIZED INSTITUTIONAL KAM MAP -->
    <g transform="translate(785, 0)" filter="url(#boxShadow)">
      <rect width="635" height="495" rx="6" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="2"/>
      <rect width="635" height="6" fill="${p.gold}"/>

      <rect x="36" y="28" width="195" height="24" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1"/>
      <text x="133" y="44" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.4" fill="${p.gold}" text-anchor="middle">OPTIMIZED DESIGN</text>
      <text x="36" y="84" font-family="Georgia, serif" font-size="24" font-weight="700" fill="${p.textPrimary}">Institutional Hub Map</text>
      <text x="36" y="109" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" fill="${p.textMuted}">KAMs mapped directly to IDNs &amp; live claims</text>

      <!-- Hub & Spoke Network Illustration -->
      <g transform="translate(317, 272)">
        <!-- Outer IDN Network Boundary -->
        <ellipse cx="0" cy="0" rx="225" ry="122" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.2" stroke-dasharray="5 5"/>

        <!-- Connecting Spoke Lines -->
        <line x1="-115" y1="-40" x2="15" y2="25" stroke="${p.gold}" stroke-width="2" stroke-opacity="0.6"/>
        <line x1="-115" y1="-40" x2="-170" y2="35" stroke="${p.gold}" stroke-width="1.5" stroke-opacity="0.5"/>
        <line x1="-115" y1="-40" x2="-60" y2="-92" stroke="${p.gold}" stroke-width="1.5" stroke-opacity="0.5"/>

        <line x1="15" y1="25" x2="125" y2="-38" stroke="${p.gold}" stroke-width="2" stroke-opacity="0.6"/>
        <line x1="15" y1="25" x2="-35" y2="85" stroke="${p.gold}" stroke-width="1.5" stroke-opacity="0.5"/>
        <line x1="15" y1="25" x2="95" y2="78" stroke="${p.gold}" stroke-width="1.5" stroke-opacity="0.5"/>

        <line x1="125" y1="-38" x2="178" y2="28" stroke="${p.gold}" stroke-width="1.5" stroke-opacity="0.5"/>
        <line x1="125" y1="-38" x2="72" y2="-88" stroke="${p.gold}" stroke-width="1.5" stroke-opacity="0.5"/>

        <!-- Satellite Clinic Nodes -->
        <circle cx="-170" cy="35" r="8" fill="${p.cardBg}" stroke="${p.textMuted}" stroke-width="2"/>
        <circle cx="-60" cy="-92" r="8" fill="${p.cardBg}" stroke="${p.textMuted}" stroke-width="2"/>
        <circle cx="-35" cy="85" r="8" fill="${p.cardBg}" stroke="${p.textMuted}" stroke-width="2"/>
        <circle cx="95" cy="78" r="8" fill="${p.cardBg}" stroke="${p.textMuted}" stroke-width="2"/>
        <circle cx="178" cy="28" r="8" fill="${p.cardBg}" stroke="${p.textMuted}" stroke-width="2"/>
        <circle cx="72" cy="-88" r="8" fill="${p.cardBg}" stroke="${p.textMuted}" stroke-width="2"/>

        <!-- 3 Prominent Academic / IDN Hubs -->
        <g transform="translate(-115, -40)">
          <circle cx="0" cy="0" r="28" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2.5"/>
          <circle cx="0" cy="0" r="10" fill="${p.gold}"/>
          <text x="0" y="-36" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${p.gold}" text-anchor="middle">IDN HUB A</text>
        </g>

        <g transform="translate(15, 25)">
          <circle cx="0" cy="0" r="32" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2.5"/>
          <circle cx="0" cy="0" r="12" fill="${p.gold}"/>
          <text x="0" y="48" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${p.gold}" text-anchor="middle">ACADEMIC CENTER</text>
        </g>

        <g transform="translate(125, -38)">
          <circle cx="0" cy="0" r="26" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2.5"/>
          <circle cx="0" cy="0" r="9" fill="${p.gold}"/>
          <text x="0" y="-34" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${p.gold}" text-anchor="middle">IDN HUB B</text>
        </g>
      </g>

      <text x="317" y="438" font-family="'JetBrains Mono', monospace" font-size="12.5" font-weight="700" letter-spacing="1.3" fill="${p.gold}" text-anchor="middle">ACCOUNTS + DYNAMIC CLAIMS RE-ZONING</text>
      <text x="317" y="464" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textMuted}" text-anchor="middle">Field teams follow institutional access &amp; patient flow</text>
    </g>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'DECISION LENS · COMMERCIAL ARCHITECTURE',
    headerRight: 'TERRITORIAL DESIGN',
    headline: 'Territory Structure Drives Launch Value',
    subtitle: 'Mapping teams to institutional hubs outperforms uniform geographic zoning.',
    diagramSvg,
    bottomTag: 'FIELD DESIGN',
    bottomText: 'Organize specialty sales forces around IDN accounts and quarterly patient claims data',
  });
}

// ============================================================================
// 7. CAPABILITY-TO-OBLIGATION — Enterprise Scale Proxy vs. Precision Fit Map
// ============================================================================
function buildCapabilityToObligationSvg(isLight: boolean): string {
  const p = getPalette(isLight);

  const diagramSvg = `
  <g transform="translate(90, 245)">
    <!-- LEFT PANEL: SCALE PROXY (OVERSIZED SHAPE VS. SLOTTED OBLIGATIONS) -->
    <g filter="url(#boxShadow)">
      <rect width="635" height="495" rx="6" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5"/>
      <rect width="635" height="5" fill="${p.textMuted}"/>

      <rect x="36" y="28" width="170" height="24" fill="${p.alertBg}" stroke="${p.alert}" stroke-width="1"/>
      <text x="121" y="44" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.4" fill="${p.alert}" text-anchor="middle">SCALE PROXY</text>
      <text x="36" y="84" font-family="Georgia, serif" font-size="24" font-weight="700" fill="${p.textPrimary}">Biggest Partner</text>
      <text x="36" y="109" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" fill="${p.textMuted}">Size reassures, yet misses specific duties</text>

      <!-- Oversized Scale Circle failing to interlock with 3 Obligation Slots -->
      <g transform="translate(317, 272)">
        <!-- Left oversized generic sphere -->
        <circle cx="-110" cy="0" r="88" fill="${p.subBg}" stroke="${p.textMuted}" stroke-width="2" stroke-dasharray="6 4"/>
        <circle cx="-110" cy="0" r="56" fill="none" stroke="${p.textMuted}" stroke-opacity="0.4" stroke-width="1.5"/>
        <text x="-110" y="-4" font-family="Georgia, serif" font-size="19" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Scale</text>
        <text x="-110" y="18" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="${p.textMuted}" text-anchor="middle">REVENUE · SIZE</text>

        <!-- Mismatch Friction Gap -->
        <line x1="-14" y1="-55" x2="48" y2="-55" stroke="${p.alert}" stroke-width="2" stroke-dasharray="4 4"/>
        <line x1="-14" y1="0" x2="48" y2="0" stroke="${p.alert}" stroke-width="2" stroke-dasharray="4 4"/>
        <line x1="-14" y1="55" x2="48" y2="55" stroke="${p.alert}" stroke-width="2" stroke-dasharray="4 4"/>
        <!-- X markers showing friction/gap -->
        <text x="17" y="-62" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" fill="${p.alert}" text-anchor="middle">×</text>
        <text x="17" y="-7" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" fill="${p.alert}" text-anchor="middle">×</text>
        <text x="17" y="48" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" fill="${p.alert}" text-anchor="middle">×</text>

        <!-- 3 Unfilled Deal Obligation Targets on right -->
        <rect x="54" y="-74" width="155" height="38" rx="4" fill="${p.subBg}" stroke="${p.alert}" stroke-width="1.4"/>
        <text x="131" y="-50" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Regulatory Path</text>

        <rect x="54" y="-19" width="155" height="38" rx="4" fill="${p.subBg}" stroke="${p.alert}" stroke-width="1.4"/>
        <text x="131" y="5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Payer Access</text>

        <rect x="54" y="36" width="155" height="38" rx="4" fill="${p.subBg}" stroke="${p.alert}" stroke-width="1.4"/>
        <text x="131" y="60" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Specialist Reach</text>
      </g>

      <text x="317" y="438" font-family="'JetBrains Mono', monospace" font-size="12.5" font-weight="700" letter-spacing="1.3" fill="${p.alert}" text-anchor="middle">CAPABILITY GAP · VALUE LEAKAGE</text>
      <text x="317" y="464" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textMuted}" text-anchor="middle">Slow launches, deprioritization &amp; governance drag</text>
    </g>

    <!-- CENTER CONNECTOR -->
    <g transform="translate(710, 245)">
      <circle cx="0" cy="0" r="36" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2"/>
      <text x="0" y="-2" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.gold}" text-anchor="middle">FIT &gt;</text>
      <text x="0" y="16" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">SCALE</text>
    </g>

    <!-- RIGHT PANEL: CAPABILITY-TO-OBLIGATION PRECISION FIT -->
    <g transform="translate(785, 0)" filter="url(#boxShadow)">
      <rect width="635" height="495" rx="6" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="2"/>
      <rect width="635" height="6" fill="${p.gold}"/>

      <rect x="36" y="28" width="195" height="24" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1"/>
      <text x="133" y="44" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.4" fill="${p.gold}" text-anchor="middle">TRANSACTION FIT</text>
      <text x="36" y="84" font-family="Georgia, serif" font-size="24" font-weight="700" fill="${p.textPrimary}">Matched Partner</text>
      <text x="36" y="109" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" fill="${p.textMuted}">Proven capabilities lock 1-to-1 to obligations</text>

      <!-- Matched Partner Core Locking Directly to 3 Obligations -->
      <g transform="translate(317, 272)">
        <!-- Focused Partner Node -->
        <rect x="-210" y="-56" width="150" height="112" rx="6" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="2.2"/>
        <text x="-135" y="-6" font-family="Georgia, serif" font-size="19" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Verified</text>
        <text x="-135" y="18" font-family="Georgia, serif" font-size="19" font-weight="700" fill="${p.gold}" text-anchor="middle">Capability</text>
        <text x="-135" y="40" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" fill="${p.textMuted}" text-anchor="middle">EVIDENCE-BACKED</text>

        <!-- Clean Gold Locking Vectors -->
        <line x1="-60" y1="-34" x2="46" y2="-55" stroke="${p.gold}" stroke-width="2.5" marker-end="url(#arrowGold)"/>
        <line x1="-60" y1="0" x2="46" y2="0" stroke="${p.gold}" stroke-width="2.5" marker-end="url(#arrowGold)"/>
        <line x1="-60" y1="34" x2="46" y2="55" stroke="${p.gold}" stroke-width="2.5" marker-end="url(#arrowGold)"/>

        <!-- 3 Matched Deal Obligations -->
        <rect x="54" y="-74" width="160" height="38" rx="4" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.8"/>
        <circle cx="72" cy="-55" r="7" fill="${p.gold}"/>
        <path d="M 68.5 -55 L 71 -52.5 L 75.5 -57.5" fill="none" stroke="${p.cardBg}" stroke-width="1.8" stroke-linecap="round"/>
        <text x="142" y="-50" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Regulatory Path</text>

        <rect x="54" y="-19" width="160" height="38" rx="4" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.8"/>
        <circle cx="72" cy="0" r="7" fill="${p.gold}"/>
        <path d="M 68.5 0 L 71 2.5 L 75.5 -2.5" fill="none" stroke="${p.cardBg}" stroke-width="1.8" stroke-linecap="round"/>
        <text x="142" y="5" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Payer Access</text>

        <rect x="54" y="36" width="160" height="38" rx="4" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.8"/>
        <circle cx="72" cy="55" r="7" fill="${p.gold}"/>
        <path d="M 68.5 55 L 71 57.5 L 75.5 52.5" fill="none" stroke="${p.cardBg}" stroke-width="1.8" stroke-linecap="round"/>
        <text x="142" y="60" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Specialist Reach</text>
      </g>

      <text x="317" y="438" font-family="'JetBrains Mono', monospace" font-size="12.5" font-weight="700" letter-spacing="1.3" fill="${p.gold}" text-anchor="middle">OBLIGATION MATCHED · RISK MITIGATED</text>
      <text x="317" y="464" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textMuted}" text-anchor="middle">Any residual gaps priced cleanly into deal terms</text>
    </g>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'DECISION LENS · PARTNER STRATEGY',
    headerRight: 'CAPABILITY-TO-OBLIGATION',
    headline: 'The Capability-to-Obligation Lens',
    subtitle: 'Licensing value depends on matching proven capabilities to transferred obligations—not scale.',
    diagramSvg,
    bottomTag: 'PARTNER SELECTION',
    bottomText: 'Do not select the strongest partner overall; select the partner proven for the work that drives value',
  });
}

// ============================================================================
// 8. 7 PHARMA BD TRENDS 2026 — Architectural Blueprint / Control Room Diagram
// ============================================================================
function buildBdTrends2026Svg(isLight: boolean): string {
  const p = getPalette(isLight);
  const gridColor = isLight ? 'rgba(15, 23, 42, 0.045)' : 'rgba(197, 160, 89, 0.055)';

  // Subtle blueprint grid lines inside main stage (1420x495)
  const gridLines: string[] = [];
  for (let gx = 40; gx < 1420; gx += 40) {
    gridLines.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="495" stroke="${gridColor}" stroke-width="1"/>`);
  }
  for (let gy = 40; gy < 495; gy += 40) {
    gridLines.push(`<line x1="0" y1="${gy}" x2="1420" y2="${gy}" stroke="${gridColor}" stroke-width="1"/>`);
  }

  const diagramSvg = `
  <g transform="translate(90, 245)">
    <rect width="1420" height="495" rx="6" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5" filter="url(#boxShadow)"/>
    <g>${gridLines.join('')}</g>

    <!-- Blueprint Alignment Axes -->
    <line x1="710" y1="22" x2="710" y2="473" stroke="${p.gold}" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="4 4"/>
    <line x1="404" y1="248" x2="1016" y2="248" stroke="${p.gold}" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="4 4"/>

    <!-- Orthogonal Blueprint Connectors (Left 01-04 -> Core) -->
    <path d="M 404 79 L 472 79 L 472 178 L 530 178" fill="none" stroke="${p.gold}" stroke-width="2" marker-end="url(#arrowGold)"/>
    <path d="M 404 189 L 448 189 L 448 225 L 530 225" fill="none" stroke="${p.gold}" stroke-width="2" marker-end="url(#arrowGold)"/>
    <path d="M 404 299 L 448 299 L 448 272 L 530 272" fill="none" stroke="${p.gold}" stroke-width="2" marker-end="url(#arrowGold)"/>
    <path d="M 404 409 L 472 409 L 472 320 L 530 320" fill="none" stroke="${p.gold}" stroke-width="2" marker-end="url(#arrowGold)"/>

    <!-- Orthogonal Blueprint Connectors (Right 05-07 -> Core) -->
    <path d="M 1016 116 L 948 116 L 948 186 L 890 186" fill="none" stroke="${p.gold}" stroke-width="2" marker-end="url(#arrowGold)"/>
    <path d="M 1016 248 L 890 248" fill="none" stroke="${p.gold}" stroke-width="2" marker-end="url(#arrowGold)"/>
    <path d="M 1016 380 L 948 380 L 948 310 L 890 310" fill="none" stroke="${p.gold}" stroke-width="2" marker-end="url(#arrowGold)"/>

    <!-- CENTER CONTROL CORE: 2026 DEAL ARCHITECTURE -->
    <g transform="translate(536, 98)">
      <!-- Reticle Outer Rings -->
      <circle cx="174" cy="150" r="158" fill="none" stroke="${p.gold}" stroke-opacity="0.18" stroke-width="1.2" stroke-dasharray="6 4"/>
      <rect width="348" height="300" rx="6" fill="${p.subBg}" stroke="${p.gold}" stroke-width="2.2"/>
      <rect x="8" y="8" width="332" height="284" rx="4" fill="none" stroke="${p.gold}" stroke-opacity="0.35" stroke-width="1"/>

      <!-- Control Core Tag -->
      <rect x="74" y="24" width="200" height="24" rx="2" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1"/>
      <text x="174" y="40" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.5" fill="${p.gold}" text-anchor="middle">2026 CONTROL BLUEPRINT</text>

      <!-- Architectural Emblem -->
      <g transform="translate(174, 86)">
        <polygon points="0,-24 22,-11 22,11 0,24 -22,11 -22,-11" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="2"/>
        <circle cx="0" cy="0" r="8" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="3" fill="${p.gold}"/>
      </g>

      <text x="174" y="138" font-family="Georgia, serif" font-size="24" font-weight="700" fill="${p.textPrimary}" text-anchor="middle">Deal Architecture</text>
      <text x="174" y="160" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}" text-anchor="middle">Where value creation moved in 2026</text>

      <!-- Three Core Pillars Inside Control Core -->
      <rect x="28" y="178" width="292" height="28" rx="3" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1"/>
      <circle cx="44" cy="192" r="4" fill="${p.gold}"/>
      <text x="58" y="197" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="0.9" fill="${p.textPrimary}">RISK &amp; CAPITAL CONTINGENCY</text>

      <rect x="28" y="214" width="292" height="28" rx="3" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1"/>
      <circle cx="44" cy="228" r="4" fill="${p.gold}"/>
      <text x="58" y="233" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="0.9" fill="${p.textPrimary}">STAGED RIGHTS &amp; TERRITORY</text>

      <rect x="28" y="250" width="292" height="28" rx="3" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1"/>
      <circle cx="44" cy="264" r="4" fill="${p.gold}"/>
      <text x="58" y="269" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="0.9" fill="${p.textPrimary}">EXECUTION ACCOUNTABILITY</text>
    </g>

    <!-- LEFT COLUMN: PATHWAYS 01 - 04 -->
    <!-- 01. China Pipeline Innovation -->
    <g transform="translate(44, 34)">
      <rect width="360" height="90" rx="4" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.4"/>
      <rect width="5" height="90" rx="2" fill="${p.gold}"/>
      <g transform="translate(44, 45)">
        <circle cx="0" cy="0" r="22" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.6"/>
        <circle cx="-5" cy="0" r="8" fill="none" stroke="${p.gold}" stroke-width="1.6"/>
        <path d="M 3 0 H 12 M 8 -4 L 12 0 L 8 4" fill="none" stroke="${p.gold}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <text x="80" y="26" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}">01 · CROSS-BORDER SOURCING</text>
      <text x="80" y="50" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}">China Pipeline Core</text>
      <text x="80" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}">51% of $50M+ upfront deals (Q3)</text>
    </g>

    <!-- 02. Selective Concentration -->
    <g transform="translate(44, 144)">
      <rect width="360" height="90" rx="4" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.4"/>
      <rect width="5" height="90" rx="2" fill="${p.gold}"/>
      <g transform="translate(44, 45)">
        <circle cx="0" cy="0" r="22" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.6"/>
        <polygon points="-11,-10 11,-10 4,2 4,11 -4,11 -4,2" fill="none" stroke="${p.gold}" stroke-width="1.7" stroke-linejoin="round"/>
      </g>
      <text x="80" y="26" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}">02 · CONCENTRATED CAPITAL</text>
      <text x="80" y="50" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}">Fewer, Larger Bets</text>
      <text x="80" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}">$221.1B value across fewer deals</text>
    </g>

    <!-- 03. Upfront vs Headline Gap -->
    <g transform="translate(44, 254)">
      <rect width="360" height="90" rx="4" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.4"/>
      <rect width="5" height="90" rx="2" fill="${p.gold}"/>
      <g transform="translate(44, 45)">
        <circle cx="0" cy="0" r="22" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.6"/>
        <rect x="-12" y="4" width="6" height="8" fill="${p.gold}"/>
        <rect x="-3" y="-3" width="6" height="15" fill="none" stroke="${p.gold}" stroke-width="1.5"/>
        <rect x="6" y="-11" width="6" height="23" fill="none" stroke="${p.gold}" stroke-width="1.5" stroke-dasharray="2 2"/>
      </g>
      <text x="80" y="26" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}">03 · COMMITTED VS HEADLINE</text>
      <text x="80" y="50" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}">~6% Upfront Ratio</text>
      <text x="80" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}">Biobucks defer technical exposure</text>
    </g>

    <!-- 04. Earlier-Stage Risk Gates -->
    <g transform="translate(44, 364)">
      <rect width="360" height="90" rx="4" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.4"/>
      <rect width="5" height="90" rx="2" fill="${p.gold}"/>
      <g transform="translate(44, 45)">
        <circle cx="0" cy="0" r="22" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.6"/>
        <line x1="-11" y1="-6" x2="11" y2="-6" stroke="${p.gold}" stroke-width="1.8"/>
        <circle cx="-3" cy="-6" r="3.5" fill="${p.gold}"/>
        <line x1="-11" y1="6" x2="11" y2="6" stroke="${p.gold}" stroke-width="1.8"/>
        <circle cx="4" cy="6" r="3.5" fill="${p.cardBg}" stroke="${p.gold}" stroke-width="1.8"/>
      </g>
      <text x="80" y="26" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}">04 · CONTRACTUAL OPTIONS</text>
      <text x="80" y="50" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}">Earlier Risk Gates</text>
      <text x="80" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}">17% opt-in &amp; staged handoffs</text>
    </g>

    <!-- RIGHT COLUMN: PATHWAYS 05 - 07 -->
    <!-- 05. Portfolio & Platform Relationships -->
    <g transform="translate(1016, 66)">
      <rect width="360" height="100" rx="4" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.4"/>
      <rect x="355" width="5" height="100" rx="2" fill="${p.gold}"/>
      <g transform="translate(44, 50)">
        <circle cx="0" cy="0" r="22" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.6"/>
        <circle cx="-7" cy="-5" r="4" fill="${p.gold}"/>
        <circle cx="7" cy="-5" r="4" fill="none" stroke="${p.gold}" stroke-width="1.7"/>
        <circle cx="0" cy="7" r="4" fill="none" stroke="${p.gold}" stroke-width="1.7"/>
        <line x1="-4" y1="-3" x2="4" y2="-3" stroke="${p.gold}" stroke-width="1.3"/>
        <line x1="-5" y1="-1" x2="-1" y2="4" stroke="${p.gold}" stroke-width="1.3"/>
        <line x1="5" y1="-1" x2="1" y2="4" stroke="${p.gold}" stroke-width="1.3"/>
      </g>
      <text x="80" y="30" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}">05 · MULTI-ASSET SCOPE</text>
      <text x="80" y="55" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}">Portfolio Alliances</text>
      <text x="80" y="78" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}">8–13 asset platform deals</text>
    </g>

    <!-- 06. Territory Operating Architecture -->
    <g transform="translate(1016, 198)">
      <rect width="360" height="100" rx="4" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.4"/>
      <rect x="355" width="5" height="100" rx="2" fill="${p.gold}"/>
      <g transform="translate(44, 50)">
        <circle cx="0" cy="0" r="22" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.6"/>
        <rect x="-11" y="-9" width="22" height="18" rx="2" fill="none" stroke="${p.gold}" stroke-width="1.6"/>
        <line x1="0" y1="-9" x2="0" y2="9" stroke="${p.gold}" stroke-width="1.6" stroke-dasharray="2 2"/>
        <circle cx="-5.5" cy="0" r="2.5" fill="${p.gold}"/>
        <circle cx="5.5" cy="0" r="2.5" fill="none" stroke="${p.gold}" stroke-width="1.5"/>
      </g>
      <text x="80" y="30" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}">06 · RESPONSIBILITY MAP</text>
      <text x="80" y="55" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}">Territory Architecture</text>
      <text x="80" y="78" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}">Reg, CMC &amp; supply handoffs</text>
    </g>

    <!-- 07. Execution Capability -->
    <g transform="translate(1016, 330)">
      <rect width="360" height="100" rx="4" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.4"/>
      <rect x="355" width="5" height="100" rx="2" fill="${p.gold}"/>
      <g transform="translate(44, 50)">
        <circle cx="0" cy="0" r="22" fill="${p.goldBg}" stroke="${p.gold}" stroke-width="1.6"/>
        <path d="M -9 -8 L 0 -11 L 9 -8 V 1 C 9 7 0 11 0 11 C 0 11 -9 7 -9 1 Z" fill="none" stroke="${p.gold}" stroke-width="1.7"/>
        <path d="M -4 0 L -1 3 L 5 -3" fill="none" stroke="${p.gold}" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <text x="80" y="30" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${p.gold}">07 · PROVEN PARTNER FIT</text>
      <text x="80" y="55" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${p.textPrimary}">Execution Capability</text>
      <text x="80" y="78" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" fill="${p.textMuted}">Capability matched to duties</text>
    </g>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'ANNUAL REVIEW · 2026',
    headerRight: 'DECISION INTELLIGENCE',
    headline: '7 Pharma BD Trends That Defined 2026',
    subtitle: 'Risk, rights and execution moved into the deal structure.',
    diagramSvg,
    bottomTag: 'ANNUAL PRINCIPLE',
    bottomText: 'The more flexible the deal becomes, the more explicit its operating architecture must become',
  });
}

// ============================================================================
// 9. THE HIDDEN COST OF WAITING FOR CERTAINTY — Risk Migration Conceptual Model
// ============================================================================
function buildRiskMigrationSvg(isLight: boolean): string {
  const p = getPalette(isLight);
  const teal = isLight ? '#0F766E' : '#79C5BD';
  const tealSoft = isLight ? 'rgba(15, 118, 110, 0.10)' : 'rgba(121, 197, 189, 0.10)';
  const axisColor = isLight ? '#94A3B8' : '#64748B';
  const gridColor = isLight ? '#E2E8F0' : '#162A42';

  const diagramSvg = `
  <!-- Main Visual Stage -->
  <g transform="translate(90, 245)">
    <rect width="1420" height="495" rx="4" fill="${p.cardBg}" stroke="${p.cardBorder}" stroke-width="1.5" filter="url(#boxShadow)"/>

    <!-- Conceptual Illustration Guardrail Header -->
    <text x="55" y="42" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.8" fill="${p.gold}">
      CONCEPTUAL ILLUSTRATION — NOT EMPIRICAL DATA
    </text>
    <text x="895" y="42" font-family="'JetBrains Mono', monospace" font-size="11" letter-spacing="1.1" fill="${p.textMuted}" text-anchor="end">
      INTERSECTION DOES NOT DETERMINE OPTIMAL TIMING
    </text>

    <!-- Left Coordinate Plot Area -->
    <g transform="translate(80, 68)">
      <!-- Subtle horizontal gridlines -->
      <line x1="50" y1="65" x2="800" y2="65" stroke="${gridColor}" stroke-width="1" stroke-dasharray="4 5"/>
      <line x1="50" y1="145" x2="800" y2="145" stroke="${gridColor}" stroke-width="1" stroke-dasharray="4 5"/>
      <line x1="50" y1="225" x2="800" y2="225" stroke="${gridColor}" stroke-width="1" stroke-dasharray="4 5"/>
      <line x1="50" y1="305" x2="800" y2="305" stroke="${gridColor}" stroke-width="1" stroke-dasharray="4 5"/>

      <!-- Earlier vs Later reference verticals -->
      <line x1="150" y1="88" x2="150" y2="345" stroke="${teal}" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="5 5"/>
      <line x1="690" y1="88" x2="690" y2="345" stroke="${p.gold}" stroke-opacity="0.38" stroke-width="1.2" stroke-dasharray="5 5"/>

      <!-- Axes -->
      <path d="M 50 28 V 345 H 805" fill="none" stroke="${axisColor}" stroke-width="1.8"/>

      <!-- Y-axis label -->
      <text x="-186" y="18" transform="rotate(-90)" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" letter-spacing="0.4" fill="${p.textMuted}" text-anchor="middle">
        Relative exposure (conceptual)
      </text>

      <!-- Technical / Regulatory Uncertainty Curve (Teal - Decreasing) -->
      <path d="M 75 94 C 260 228, 460 294, 775 304" fill="none" stroke="${teal}" stroke-width="4.5" stroke-linecap="round"/>

      <!-- Commercial / Strategic Exposure Curve (Gold - Increasing) -->
      <path d="M 75 304 C 330 296, 540 205, 775 88" fill="none" stroke="${p.gold}" stroke-width="4.5" stroke-linecap="round"/>

      <!-- Endpoint Markers (no intersection dot per editorial guardrail) -->
      <circle cx="150" cy="148" r="5.5" fill="${teal}"/>
      <circle cx="150" cy="298" r="5.5" fill="${p.gold}"/>
      <circle cx="690" cy="299" r="5.5" fill="${teal}"/>
      <circle cx="690" cy="132" r="5.5" fill="${p.gold}"/>

      <!-- Direct Curve Labels -->
      <text x="82" y="38" font-family="Georgia, serif" font-size="17.5" font-weight="700" fill="${teal}">Technical &amp; regulatory uncertainty</text>
      <text x="82" y="58" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${p.textMuted}">Can decline as validation or filing clarity accumulates</text>

      <text x="795" y="38" font-family="Georgia, serif" font-size="17.5" font-weight="700" fill="${p.gold}" text-anchor="end">Commercial &amp; strategic exposure</text>
      <text x="795" y="58" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" fill="${p.textMuted}" text-anchor="end">Can rise via delay, exclusivity loss, or competitor entry</text>

      <!-- X-axis Labels -->
      <text x="150" y="372" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="0.8" fill="${p.textPrimary}" text-anchor="middle">EARLIER DECISION</text>
      <text x="427" y="372" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12.5" fill="${p.textMuted}" text-anchor="middle">Time / additional evidence →</text>
      <text x="690" y="372" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" letter-spacing="0.8" fill="${p.textPrimary}" text-anchor="middle">LATER DECISION</text>
    </g>

    <!-- Vertical Divider -->
    <line x1="940" y1="36" x2="940" y2="458" stroke="${p.divider}" stroke-width="1.2"/>

    <!-- Right Structured Analytical Synthesis Panel -->
    <g transform="translate(972, 42)">
      <text x="0" y="18" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.8" fill="${p.gold}">HOW RISK MIGRATES</text>
      <text x="0" y="48" font-family="Georgia, serif" font-size="20" font-weight="700" fill="${p.textPrimary}">A Moving Balance, Not Uniform Safety</text>

      <!-- Block 1: Technical -->
      <g transform="translate(0, 74)">
        <rect width="398" height="104" rx="3" fill="${tealSoft}" stroke="${teal}" stroke-opacity="0.45" stroke-width="1.2"/>
        <text x="18" y="28" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.3" fill="${teal}">01 · COST OF OBTAINING EVIDENCE</text>
        <text x="18" y="54" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="600" fill="${p.textPrimary}">Stability batches, CMC validation, and</text>
        <text x="18" y="74" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="600" fill="${p.textPrimary}">regulatory clarity reduce technical doubt.</text>
      </g>

      <!-- Block 2: Commercial -->
      <g transform="translate(0, 194)">
        <rect width="398" height="104" rx="3" fill="${p.goldBg}" stroke="${p.goldBorder}" stroke-opacity="0.55" stroke-width="1.2"/>
        <text x="18" y="28" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.3" fill="${p.gold}">02 · OPPORTUNITY COST OF DELAY</text>
        <text x="18" y="54" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="600" fill="${p.textPrimary}">Competitor entry, shorter exclusivity,</text>
        <text x="18" y="74" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="600" fill="${p.textPrimary}">and weaker terms erode commercial upside.</text>
      </g>

      <!-- Block 3: Decision Discipline -->
      <g transform="translate(0, 314)">
        <rect width="398" height="96" rx="3" fill="${p.subBg}" stroke="${p.cardBorder}" stroke-width="1.2"/>
        <text x="18" y="28" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.3" fill="${p.textMuted}">03 · BOUNDARY CONDITION</text>
        <text x="18" y="53" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textPrimary}">Compare proceed vs. defer vs. decline</text>
        <text x="18" y="73" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" fill="${p.textPrimary}">on the same refreshed commercial clock.</text>
      </g>
    </g>
  </g>`;

  return wrapVisualShell({
    isLight,
    headerCenter: 'DECISION TIMING & RISK · CONCEPTUAL MODEL',
    headerRight: 'DRAFT PREVIEW · NOT EMPIRICAL',
    headline: 'The Risk Migration Mechanism',
    subtitle: 'Waiting can reduce technical uncertainty while commercial exposure rises.',
    diagramSvg,
    bottomTag: 'RISK MIGRATION PRINCIPLE',
    bottomText: ' Reducing uncertainty does not always reduce risk; weigh evidence gain against commercial value lost',
  });
}

interface ExplainerSpec {
  slug: string;
  title: string;
  builder: (isLight: boolean) => string;
}

const EXPLAINER_SPECS: ExplainerSpec[] = [
  {
    slug: 'bd_trends_2026',
    title: '7 Pharma BD Trends That Defined 2026',
    builder: buildBdTrends2026Svg,
  },
  {
    slug: 'capability_to_obligation',
    title: 'Capability-to-Obligation Lens',
    builder: buildCapabilityToObligationSvg,
  },
  {
    slug: 'approval_gap',
    title: 'The Approval Gap',
    builder: buildApprovalGapSvg,
  },
  {
    slug: 'execution_deficit',
    title: 'Execution Deficit',
    builder: buildExecutionDeficitSvg,
  },
  {
    slug: 'opportunity_creation',
    title: 'Opportunity Creation vs Processing',
    builder: buildOpportunityCreationSvg,
  },
  {
    slug: 'deal_failures',
    title: 'Why Pharma Deals Stall Before Signing',
    builder: buildDealFailuresSvg,
  },
  {
    slug: 'evidence_maturity',
    title: 'The Evidence Maturity Gap',
    builder: buildEvidenceMaturitySvg,
  },
  {
    slug: 'territory_structure',
    title: 'Territory Structure',
    builder: buildTerritoryStructureSvg,
  },
  {
    slug: 'waiting_for_certainty',
    title: 'The Hidden Cost of Waiting for Certainty (Draft Conceptual)',
    builder: buildRiskMigrationSvg,
  },
];

async function run() {
  if (!fs.existsSync(OUTPUT_IMAGES_DIR)) {
    fs.mkdirSync(OUTPUT_IMAGES_DIR, { recursive: true });
  }

  const args = process.argv.slice(2);
  const slugIdx = args.indexOf('--slug');
  const filterSlug = slugIdx !== -1 ? args[slugIdx + 1] : undefined;

  const specsToRun = filterSlug
    ? EXPLAINER_SPECS.filter((spec) => spec.slug === filterSlug)
    : EXPLAINER_SPECS;

  if (specsToRun.length === 0) {
    console.error(`No explainer spec found matching slug "${filterSlug}".`);
    process.exit(1);
  }

  for (const spec of specsToRun) {
    const darkSvg = spec.builder(false);
    const lightSvg = spec.builder(true);

    const darkPath = path.join(OUTPUT_IMAGES_DIR, `pharmasignal_${spec.slug}_hero_1600x900.png`);
    const lightPath = path.join(OUTPUT_IMAGES_DIR, `pharmasignal_${spec.slug}_hero_1600x900_light.png`);

    await sharp(Buffer.from(darkSvg)).png({ quality: 92, compressionLevel: 9 }).toFile(darkPath);
    await sharp(Buffer.from(lightSvg)).png({ quality: 92, compressionLevel: 9 }).toFile(lightPath);

    console.log(`Generated ${spec.title}:`);
    console.log(`  Dark : ${darkPath} (${fs.statSync(darkPath).size} bytes)`);
    console.log(`  Light: ${lightPath} (${fs.statSync(lightPath).size} bytes)`);
  }
}

run().catch((err) => {
  console.error('Error generating explainer graphics:', err);
  process.exit(1);
});
