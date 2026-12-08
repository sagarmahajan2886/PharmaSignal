import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const OUTPUT_IMAGES_DIR = path.join(process.cwd(), 'public', 'images');
const LOGOS_DIR = path.join(process.cwd(), 'public', 'images', 'logos');

export interface LogoConfig {
  file: string;
  stage?: 'none' | 'white' | 'navy'; // Backing stage only when needed for brand ink contrast
  maxW?: number;
  maxH?: number;
}

export interface PartySide {
  roleLabel: string;
  // Primary official logo (or dual logos, or clean neutral typographic badge if company has no public logo)
  logo?: LogoConfig;
  secondaryLogo?: LogoConfig;
  secondaryTextBadge?: string; // e.g. for Bahiafarma when official site was unreachable
  typographicBadge?: { title: string; subtitle: string; subDetail?: string };
  partnerGrid?: { col1Title: string; col1Items: string[]; col2Title: string; col2Items: string[] };
  fieldLabel: string;
  fieldValue: string;
  bulletText: string;
  bulletColor?: 'green' | 'gold' | 'red';
}

export interface DealGraphicSpec {
  slug: string; // matches filename base: pharmasignal_<slug>_hero_1600x900(.png|_light.png)
  articleId: string;
  topicTag: string;
  dateStr: string;
  headline: string;
  subtitle: string;
  left: {
    dark: PartySide;
    light: PartySide;
  };
  center: {
    tag: string;
    heroMetric: string;
    heroSub: string;
    detailLabel: string;
    detailValue: string;
    accentStatus?: 'gold' | 'amber' | 'red';
  };
  right: {
    dark: PartySide;
    light: PartySide;
  };
  bottomTag: string;
  bottomText: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function rasterizeLogo(
  cfg: LogoConfig
): Promise<{ dataUri: string; w: number; h: number }> {
  const filePath = path.join(LOGOS_DIR, cfg.file);
  const maxW = cfg.maxW ?? 320;
  const maxH = cfg.maxH ?? 66;
  const raw = fs.readFileSync(filePath);
  let pipeline = sharp(raw, { density: 260 });
  try {
    pipeline = pipeline.trim();
  } catch {
    // ignore trim edge cases on single-color frames
  }
  const pngBuf = await pipeline
    .resize(maxW * 2, maxH * 2, { fit: 'inside', withoutEnlargement: false })
    .png()
    .toBuffer();
  const meta = await sharp(pngBuf).metadata();
  const w = Math.round((meta.width ?? maxW * 2) / 2);
  const h = Math.round((meta.height ?? maxH * 2) / 2);
  return {
    dataUri: `data:image/png;base64,${pngBuf.toString('base64')}`,
    w,
    h,
  };
}

function renderPartyCard(
  xOffset: number,
  side: PartySide,
  logoData: { dataUri: string; w: number; h: number } | null,
  secondaryLogoData: { dataUri: string; w: number; h: number } | null,
  isLight: boolean,
  colors: Record<string, string>
): string {
  const { cardBg, cardBorder, textPrimary, textMuted, gold, goldBg, goldBorder, greenAccent, divider, redAccent } = colors;

  const badgeWidth = Math.max(132, side.roleLabel.length * 9 + 30);
  const bulletFill =
    side.bulletColor === 'green'
      ? greenAccent
      : side.bulletColor === 'red'
      ? redAccent
      : gold;
  const bulletTextColor = side.bulletColor === 'green' ? greenAccent : textMuted;

  // Logo / Emblem Stage (x=36..394 => width=358, y=76..158 => height=82)
  let stageContent = '';
  if (side.partnerGrid) {
    const g = side.partnerGrid;
    const panelBg = isLight ? '#F8FAFC' : '#061426';
    const panelStroke = isLight ? '#CBD5E1' : '#1E3A5F';
    stageContent = `
      <g transform="translate(36, 78)">
        <rect x="0" y="0" width="174" height="78" rx="4" fill="${panelBg}" stroke="${panelStroke}" stroke-width="1"/>
        <text x="12" y="19" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" letter-spacing="1" fill="${gold}">${escapeXml(g.col1Title)}</text>
        <text x="12" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="${textPrimary}">${escapeXml(g.col1Items[0] || '')}</text>
        <text x="12" y="56" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="${textPrimary}">${escapeXml(g.col1Items[1] || '')}</text>

        <rect x="184" y="0" width="174" height="78" rx="4" fill="${panelBg}" stroke="${panelStroke}" stroke-width="1"/>
        <text x="196" y="19" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" letter-spacing="1" fill="${gold}">${escapeXml(g.col2Title)}</text>
        <text x="196" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="${textPrimary}">${escapeXml(g.col2Items[0] || '')}</text>
        <text x="196" y="56" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="${textPrimary}">${escapeXml(g.col2Items[1] || '')}</text>
      </g>
    `;
  } else if (side.typographicBadge) {
    const tb = side.typographicBadge;
    const pillBg = isLight ? '#F1F5F9' : '#10243E';
    const pillStroke = isLight ? '#CBD5E1' : '#264266';
    stageContent = `
      <g transform="translate(36, 78)">
        <rect x="0" y="0" width="358" height="76" rx="5" fill="${pillBg}" stroke="${pillStroke}" stroke-width="1.2"/>
        <text x="18" y="34" font-family="Georgia, serif" font-size="22" font-weight="700" letter-spacing="1" fill="${textPrimary}">${escapeXml(tb.title)}</text>
        <text x="18" y="56" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.2" fill="${gold}">${escapeXml(tb.subtitle)}</text>
      </g>
    `;
  } else if (logoData && secondaryLogoData) {
    // Dual logo composition inside 358x80 stage
    const stage1 = side.logo?.stage ?? 'none';
    const stage2 = side.secondaryLogo?.stage ?? 'none';
    const padX = 10;
    const w1 = logoData.w;
    const h1 = logoData.h;
    const y1 = Math.round((78 - h1) / 2);

    const w2 = secondaryLogoData.w;
    const h2 = secondaryLogoData.h;
    const x2 = Math.min(200, w1 + 28);
    const y2 = Math.round((78 - h2) / 2);

    stageContent = `
      <g transform="translate(36, 78)">
        ${
          stage1 === 'white'
            ? `<rect x="0" y="${Math.max(2, y1 - 8)}" width="${w1 + padX * 2}" height="${Math.min(74, h1 + 16)}" rx="6" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>`
            : ''
        }
        <image href="${logoData.dataUri}" x="${stage1 === 'white' ? padX : 0}" y="${y1}" width="${w1}" height="${h1}" preserveAspectRatio="xMinYMid meet"/>
        ${
          stage2 === 'white'
            ? `<rect x="${x2 - 8}" y="${Math.max(2, y2 - 8)}" width="${w2 + 16}" height="${Math.min(74, h2 + 16)}" rx="6" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>`
            : ''
        }
        <image href="${secondaryLogoData.dataUri}" x="${x2}" y="${y2}" width="${w2}" height="${h2}" preserveAspectRatio="xMinYMid meet"/>
      </g>
    `;
  } else if (logoData && side.secondaryTextBadge) {
    // Official logo + clean neutral typographic consortium badge (e.g. Bionovis + Bahiafarma)
    const st = side.logo?.stage ?? 'none';
    const w1 = logoData.w;
    const h1 = logoData.h;
    const y1 = Math.round((78 - h1) / 2);
    const bx = Math.max(w1 + (st === 'white' ? 28 : 18), 188);
    const bw = 358 - bx;
    const pillBg = isLight ? '#F1F5F9' : '#10243E';
    const pillStroke = isLight ? '#CBD5E1' : '#264266';
    stageContent = `
      <g transform="translate(36, 78)">
        ${
          st === 'white'
            ? `<rect x="0" y="${Math.max(4, y1 - 8)}" width="${w1 + 20}" height="${Math.min(70, h1 + 16)}" rx="6" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>`
            : ''
        }
        <image href="${logoData.dataUri}" x="${st === 'white' ? 10 : 0}" y="${y1}" width="${w1}" height="${h1}" preserveAspectRatio="xMinYMid meet"/>
        <rect x="${bx}" y="10" width="${bw}" height="58" rx="5" fill="${pillBg}" stroke="${pillStroke}" stroke-width="1"/>
        <text x="${bx + bw / 2}" y="35" font-family="Georgia, serif" font-size="15.5" font-weight="700" fill="${textPrimary}" text-anchor="middle">${escapeXml(side.secondaryTextBadge)}</text>
        <text x="${bx + bw / 2}" y="53" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" letter-spacing="0.8" fill="${gold}" text-anchor="middle">PUBLIC LAB · BAHIA</text>
      </g>
    `;
  } else if (logoData) {
    const st = side.logo?.stage ?? 'none';
    const padX = 16;
    const padY = 10;
    const yImg = Math.round((78 - logoData.h) / 2);
    if (st === 'white') {
      const rectW = Math.min(358, logoData.w + padX * 2);
      const rectH = Math.min(76, logoData.h + padY * 2);
      const rectY = Math.round((78 - rectH) / 2);
      stageContent = `
        <g transform="translate(36, 78)">
          <rect x="0" y="${rectY}" width="${rectW}" height="${rectH}" rx="7" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
          <image href="${logoData.dataUri}" x="${padX}" y="${Math.round((78 - logoData.h) / 2)}" width="${logoData.w}" height="${logoData.h}" preserveAspectRatio="xMinYMid meet"/>
        </g>
      `;
    } else if (st === 'navy') {
      const rectW = Math.min(358, logoData.w + padX * 2);
      const rectH = Math.min(76, logoData.h + padY * 2);
      const rectY = Math.round((78 - rectH) / 2);
      stageContent = `
        <g transform="translate(36, 78)">
          <rect x="0" y="${rectY}" width="${rectW}" height="${rectH}" rx="7" fill="#0B1C31" stroke="#1E3553" stroke-width="1"/>
          <image href="${logoData.dataUri}" x="${padX}" y="${Math.round((78 - logoData.h) / 2)}" width="${logoData.w}" height="${logoData.h}" preserveAspectRatio="xMinYMid meet"/>
        </g>
      `;
    } else {
      stageContent = `
        <g transform="translate(36, 78)">
          <image href="${logoData.dataUri}" x="0" y="${yImg}" width="${logoData.w}" height="${logoData.h}" preserveAspectRatio="xMinYMid meet"/>
        </g>
      `;
    }
  }

  // Responsive font size for fieldValue so it never clips outside 358px inner width
  const fvLen = side.fieldValue.length;
  const fvSize = fvLen > 30 ? 17.5 : fvLen > 24 ? 19.5 : 21.5;

  // Responsive bullet font size so it never clips outside 336px inner width
  const bLen = side.bulletText.length;
  const bSize = bLen > 42 ? 13.5 : bLen > 35 ? 14.5 : 15.5;

  return `
  <g transform="translate(${xOffset}, 290)" filter="url(#anchorShadow)">
    <rect width="430" height="360" rx="4" fill="${cardBg}" stroke="${cardBorder}" stroke-width="2"/>
    <rect x="0" y="0" width="430" height="6" fill="${gold}"/>

    <g transform="translate(36, 34)">
      <rect x="0" y="0" width="${badgeWidth}" height="26" fill="${goldBg}" stroke="${goldBorder}" stroke-width="1"/>
      <text x="${badgeWidth / 2}" y="17" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="1.4" fill="${gold}" text-anchor="middle">${escapeXml(side.roleLabel)}</text>
    </g>

    ${stageContent}

    <line x1="36" y1="170" x2="394" y2="170" stroke="${divider}" stroke-width="1.5"/>

    <g transform="translate(36, 206)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.5" fill="${gold}">${escapeXml(side.fieldLabel)}</text>
      <text x="0" y="30" font-family="Georgia, serif" font-size="${fvSize}" font-weight="700" fill="${textPrimary}">${escapeXml(side.fieldValue)}</text>

      <g transform="translate(0, 72)">
        <circle cx="7" cy="7" r="4.5" fill="${bulletFill}"/>
        <text x="22" y="12" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="${bSize}" font-weight="600" fill="${bulletTextColor}">${escapeXml(side.bulletText)}</text>
      </g>
    </g>
  </g>
  `;
}

export async function buildDealHeroSvg(spec: DealGraphicSpec, isLight: boolean): Promise<string> {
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
  const redAccent = isLight ? '#B91C1C' : '#F87171';
  const redBg = isLight ? 'rgba(185, 28, 28, 0.07)' : 'rgba(248, 113, 113, 0.10)';
  const divider = isLight ? '#E2E8F0' : '#2A3A4E';

  const colors = {
    cardBg,
    cardBorder,
    textPrimary,
    textMuted,
    gold,
    goldBg,
    goldBorder,
    greenAccent,
    orangeAccent,
    redAccent,
    divider,
  };

  const leftSide = isLight ? spec.left.light : spec.left.dark;
  const rightSide = isLight ? spec.right.light : spec.right.dark;

  const leftPrimary = leftSide.logo ? await rasterizeLogo(leftSide.logo) : null;
  const leftSecondary = leftSide.secondaryLogo ? await rasterizeLogo(leftSide.secondaryLogo) : null;
  const rightPrimary = rightSide.logo ? await rasterizeLogo(rightSide.logo) : null;
  const rightSecondary = rightSide.secondaryLogo ? await rasterizeLogo(rightSide.secondaryLogo) : null;

  const centerMetricColor =
    spec.center.accentStatus === 'red'
      ? redAccent
      : spec.center.accentStatus === 'amber'
      ? orangeAccent
      : gold;
  const centerCardStroke =
    spec.center.accentStatus === 'red' ? redAccent : goldBorder;

  const barAccent =
    spec.center.accentStatus === 'red' ? redAccent : orangeAccent;
  const barBg =
    spec.center.accentStatus === 'red' ? redBg : orangeBg;

  // Responsive hero metric size
  const hmLen = spec.center.heroMetric.length;
  const hmSize = hmLen <= 4 ? 76 : hmLen <= 5 ? 70 : hmLen <= 6 ? 62 : hmLen <= 7 ? 54 : 46;

  // Responsive headline size
  const hLen = spec.headline.length;
  const hSize = hLen > 46 ? 31 : hLen > 40 ? 34 : hLen > 34 ? 37 : 40;

  // Responsive bottom qualifier size
  const totalBottomChars = spec.bottomTag.length + spec.bottomText.length;
  const botSize = totalBottomChars > 86 ? 14 : 15;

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

  <rect width="1600" height="900" fill="${bg}"/>
  <rect x="50" y="45" width="1500" height="810" fill="none" stroke="${goldBorder}" stroke-opacity="${isLight ? '0.35' : '0.3'}" stroke-width="1.5"/>

  <!-- Top Bar -->
  <g transform="translate(90, 82)">
    <text x="0" y="22" font-family="Georgia, serif" font-weight="700" font-size="24" letter-spacing="1.3" fill="${textPrimary}">PHARMA<tspan fill="${gold}">SIGNAL</tspan></text>
    <text x="710" y="22" font-family="'JetBrains Mono', 'Courier New', monospace" font-weight="700" font-size="14" letter-spacing="3" fill="${gold}" text-anchor="middle">${escapeXml(spec.topicTag)}</text>
    <text x="1420" y="22" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="2" fill="${textMuted}" text-anchor="end">${escapeXml(spec.dateStr)}</text>
  </g>

  <line x1="50" y1="125" x2="1550" y2="125" stroke="${isLight ? '#E2E8F0' : '#1E2C3F'}" stroke-width="1"/>

  <!-- Headline & Subtitle -->
  <g transform="translate(800, 192)">
    <text x="0" y="0" font-family="Georgia, serif" font-weight="700" font-size="${hSize}" letter-spacing="0.5" fill="${textPrimary}" text-anchor="middle">${escapeXml(spec.headline)}</text>
    <text x="0" y="40" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" fill="${textMuted}" text-anchor="middle">${escapeXml(spec.subtitle)}</text>
  </g>

  <!-- Connectors -->
  <g stroke="${gold}" stroke-width="2.5" stroke-dasharray="6,5" opacity="0.65">
    <line x1="520" y1="470" x2="585" y2="470"/>
    <line x1="1015" y1="470" x2="1080" y2="470"/>
  </g>
  <polygon points="582,464 594,470 582,476" fill="${gold}"/>
  <polygon points="1018,464 1006,470 1018,476" fill="${gold}"/>

  ${renderPartyCard(90, leftSide, leftPrimary, leftSecondary, isLight, colors)}

  <!-- Center Metric Card -->
  <g transform="translate(585, 290)" filter="url(#centerShadow)">
    <rect width="430" height="360" rx="4" fill="${cardBg}" stroke="${centerCardStroke}" stroke-width="2.5"/>
    <rect x="0" y="0" width="430" height="6" fill="${centerCardStroke}"/>

    <g transform="translate(45, 34)">
      <rect x="0" y="0" width="340" height="32" fill="${spec.center.accentStatus === 'red' ? redBg : goldBg}" stroke="${centerCardStroke}" stroke-width="1"/>
      <text x="170" y="21" font-family="'JetBrains Mono', monospace" font-weight="800" font-size="11.5" letter-spacing="1.8" fill="${centerMetricColor}" text-anchor="middle">${escapeXml(spec.center.tag)}</text>
    </g>

    <g transform="translate(215, 168)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-weight="900" font-size="${hmSize}" letter-spacing="1.5" fill="${centerMetricColor}" text-anchor="middle">${escapeXml(spec.center.heroMetric)}</text>
      <text x="0" y="38" font-family="Georgia, serif" font-weight="700" font-size="20" fill="${textPrimary}" text-anchor="middle">${escapeXml(spec.center.heroSub)}</text>
    </g>

    <line x1="45" y1="240" x2="385" y2="240" stroke="${divider}" stroke-width="1.5"/>

    <g transform="translate(215, 286)">
      <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="11.5" font-weight="700" letter-spacing="1.5" fill="${orangeAccent}" text-anchor="middle">${escapeXml(spec.center.detailLabel)}</text>
      <text x="0" y="28" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15.5" font-weight="600" fill="${textMuted}" text-anchor="middle">${escapeXml(spec.center.detailValue)}</text>
    </g>
  </g>

  ${renderPartyCard(1080, rightSide, rightPrimary, rightSecondary, isLight, colors)}

  <!-- Bottom Qualifier Bar -->
  <g transform="translate(90, 710)">
    <rect width="1420" height="74" rx="3" fill="${barBg}" stroke="${barAccent}" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="710" y="43" font-family="'JetBrains Mono', monospace" font-size="${botSize}" font-weight="700" letter-spacing="1" fill="${barAccent}" text-anchor="middle">${escapeXml(spec.bottomTag)}  ·  <tspan fill="${textPrimary}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="600" letter-spacing="0.2">${escapeXml(spec.bottomText)}</tspan></text>
  </g>
</svg>
`;
}

export const DEAL_SPECS: DealGraphicSpec[] = [
  // #0 Zydus + Gedeon Richter (RGB-17 Global Asset Acquisition)
  {
    slug: 'zydus_richter',
    articleId: 'zydus-richter-rgb17-asset-transfer-handover',
    topicTag: 'DEAL SIGNAL · ASSET ACQUISITION · BIOSIMILARS',
    dateStr: '07 DEC 2026',
    headline: 'OWNERSHIP AT CLOSING. CONTROL IN HANDOVER.',
    subtitle: 'Richter transfers global RGB-17 rights and assets to Zydus with transition & DS supply support.',
    left: {
      dark: {
        roleLabel: 'SELLER · ORIGINATOR',
        logo: { file: 'gedeon_richter_logo.svg', stage: 'white', maxW: 235, maxH: 48 },
        fieldLabel: 'TRANSFERRED ASSET BUNDLE',
        fieldValue: 'RGB-17 (Romiplostim Biosimilar)',
        bulletText: 'Transition support & temp DS supply',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'SELLER · ORIGINATOR',
        logo: { file: 'gedeon_richter_logo.svg', stage: 'none', maxW: 245, maxH: 50 },
        fieldLabel: 'TRANSFERRED ASSET BUNDLE',
        fieldValue: 'RGB-17 (Romiplostim Biosimilar)',
        bulletText: 'Transition support & temp DS supply',
        bulletColor: 'gold',
      },
    },
    center: {
      tag: 'ASSET PURCHASE AGREEMENT',
      heroMetric: 'GLOBAL',
      heroSub: 'IP · Cell Banks · Data · Know-How',
      detailLabel: 'POST-CLOSING GATE',
      detailValue: 'Upfront + deferred milestones & sales price',
      accentStatus: 'amber',
    },
    right: {
      dark: {
        roleLabel: 'BUYER · GLOBAL LEAD',
        logo: { file: 'zydus_logo.jpg', stage: 'white', maxW: 190, maxH: 64 },
        fieldLabel: 'ACQUIRED MANDATE',
        fieldValue: 'Worldwide Rights & Global Strategy',
        bulletText: 'Leads dev, regulatory & commercialization',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'BUYER · GLOBAL LEAD',
        logo: { file: 'zydus_logo.jpg', stage: 'none', maxW: 195, maxH: 66 },
        fieldLabel: 'ACQUIRED MANDATE',
        fieldValue: 'Worldwide Rights & Global Strategy',
        bulletText: 'Leads dev, regulatory & commercialization',
        bulletColor: 'green',
      },
    },
    bottomTag: 'HANDOVER ARCHITECTURE',
    bottomText: 'Legal ownership transfers at closing; operational control follows usable know-how & supply exit',
  },

  // #1 Formycon + Cristália (FYB206 Latin America)
  {
    slug: 'formycon_cristalia',
    articleId: 'formycon-cristalia-fyb206-latin-america-launch-window',
    topicTag: 'DEAL SIGNAL · BIOSIMILARS · LATIN AMERICA',
    dateStr: '30 NOV 2026',
    headline: 'TERRITORY SECURED. LAUNCH WINDOW STILL GATED.',
    subtitle: 'Formycon licenses LatAm FYB206 rights to Cristália; approval and IP resolution gate entry.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'formycon_logo.svg', stage: 'white', maxW: 225, maxH: 48 },
        fieldLabel: 'INVESTIGATIONAL ASSET',
        fieldValue: 'FYB206 (Pembrolizumab Biosimilar)',
        bulletText: 'Upfront, potential milestones & net-sales share',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'formycon_logo.svg', stage: 'none', maxW: 235, maxH: 52 },
        fieldLabel: 'INVESTIGATIONAL ASSET',
        fieldValue: 'FYB206 (Pembrolizumab Biosimilar)',
        bulletText: 'Upfront, potential milestones & net-sales share',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'COMMERCIALIZATION LICENCE',
      heroMetric: 'LATAM',
      heroSub: 'Brazil · Argentina · Chile · Mexico+',
      detailLabel: 'TWO LAUNCH GATES',
      detailValue: 'Approval + IP / exclusivity resolution → Launch',
      accentStatus: 'amber',
    },
    right: {
      dark: {
        roleLabel: 'COMMERCIAL PARTNER',
        logo: { file: 'cristalia_rodape.png', stage: 'white', maxW: 215, maxH: 52 },
        fieldLabel: 'TERRITORY RIGHTS',
        fieldValue: 'Brazil, AR, CL, MX + LatAm & Carib.',
        bulletText: 'Parties collaborate on regional submissions',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'COMMERCIAL PARTNER',
        logo: { file: 'cristalia_rodape.png', stage: 'none', maxW: 225, maxH: 56 },
        fieldLabel: 'TERRITORY RIGHTS',
        fieldValue: 'Brazil, AR, CL, MX + LatAm & Carib.',
        bulletText: 'Parties collaborate on regional submissions',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'TIMING ARCHITECTURE',
    bottomText: 'Territorial rights create opportunity; regulatory approval & IP clearance make it executable',
  },

  // #1 RemeGen + Vor Bio (RC298 Portfolio Amendment)
  {
    slug: 'remegen_vorbio',
    articleId: 'remegen-vor-bio-rc298-portfolio-amendment',
    topicTag: 'DEAL SIGNAL · PORTFOLIO AMENDMENT',
    dateStr: '12 NOV 2026',
    headline: 'REMEGEN & VOR BIO: ~$56M RC298 AMENDMENT',
    subtitle: 'RC298 enters the ex-Greater China alliance with a Phase 1 handoff and portfolio royalties.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'remegen_en_logo.png', stage: 'none', maxW: 270, maxH: 56 },
        fieldLabel: 'ASSET ADDED',
        fieldValue: 'RC298 (IND-Enabling BAFF/APRIL)',
        bulletText: 'Retains Greater China + runs Ph1 in China',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'remegen_en_logo.png', stage: 'navy', maxW: 250, maxH: 48 },
        fieldLabel: 'ASSET ADDED',
        fieldValue: 'RC298 (IND-Enabling BAFF/APRIL)',
        bulletText: 'Retains Greater China + runs Ph1 in China',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'AMENDED & RESTATED LICENCE',
      heroMetric: '~$56M',
      heroSub: '$10M Cash + ~$46M Warrants',
      detailLabel: 'MILESTONES & PORTFOLIO',
      detailValue: 'Up to $300M RC298 + aggregate royalties',
    },
    right: {
      dark: {
        roleLabel: 'EX-CHINA PARTNER',
        logo: { file: 'vor_biopharma_white.svg', stage: 'none', maxW: 245, maxH: 58 },
        fieldLabel: 'TERRITORY & TRIGGER',
        fieldValue: 'Ex-Greater China Post-Phase 1',
        bulletText: 'Takes dev, reg & commercial after Phase 1',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'EX-CHINA PARTNER',
        logo: { file: 'vor_biopharma.svg', stage: 'none', maxW: 245, maxH: 58 },
        fieldLabel: 'TERRITORY & TRIGGER',
        fieldValue: 'Ex-Greater China Post-Phase 1',
        bulletText: 'Takes dev, reg & commercial after Phase 1',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'TWO-LAYER AMENDMENT',
    bottomText: 'RC298 adds a Phase 1 handoff while sales milestones & royalties stay portfolio-wide',
  },

  // #2 Ocugen + Roots
  {
    slug: 'ocugen_roots',
    articleId: 'ocugen-roots-ocu400-mena-execution',
    topicTag: 'DEAL SIGNAL · MENA GENE THERAPY',
    dateStr: '14 OCT 2026',
    headline: 'OCUGEN & ROOTS: OCU400 MENA LICENCE',
    subtitle: 'Roots controls MENA regulatory and commercial execution; Ocugen keeps supply and safety.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'ocugen_logo.svg', stage: 'none', maxW: 260, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'OCU400 (Retinitis Pigmentosa)',
        bulletText: 'Retains commercial supply & safety database',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'ocugen_4c.svg', stage: 'none', maxW: 260, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'OCU400 (Retinitis Pigmentosa)',
        bulletText: 'Retains commercial supply & safety database',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'MENA REGIONAL SCOPE',
      heroMetric: '22%',
      heroSub: 'Royalty on MENA Net Sales',
      detailLabel: 'UPFRONT & MILESTONES',
      detailValue: 'Up to $4M near-term · up to $255M sales',
    },
    right: {
      dark: {
        roleLabel: 'MENA PARTNER',
        logo: { file: 'roots_logo.svg', stage: 'white', maxW: 250, maxH: 52 },
        fieldLabel: 'SCOPE',
        fieldValue: 'MENA Regulatory & Launch',
        bulletText: 'Sole regional regulatory authority control',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'MENA PARTNER',
        logo: { file: 'roots_logo.svg', stage: 'none', maxW: 290, maxH: 64 },
        fieldLabel: 'SCOPE',
        fieldValue: 'MENA Regulatory & Launch',
        bulletText: 'Sole regional regulatory authority control',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'OPERATING BOUNDARY',
    bottomText: 'Country-level MENA launch schedule and commercial supply pricing remain private',
  },

  // #3 Biohaven + Ono
  {
    slug: 'biohaven_ono',
    articleId: 'biohaven-ono-mode-degrader-licensing',
    topicTag: 'DEAL SIGNAL · EAST ASIA CARVE-OUT',
    dateStr: '08 OCT 2026',
    headline: 'BIOHAVEN & ONO: $100M ASIAN MoDE DEAL',
    subtitle: 'Ono licenses East Asia & ASEAN rights; Biohaven keeps US, Europe and China.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'biohaven_white.png', stage: 'none', maxW: 270, maxH: 62 },
        fieldLabel: 'PORTFOLIO',
        fieldValue: 'MoDE™ IgG (BHV-1300 Ph3)',
        bulletText: 'Retains US, Europe, China & RoW rights',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'biohaven_color.png', stage: 'none', maxW: 270, maxH: 62 },
        fieldLabel: 'PORTFOLIO',
        fieldValue: 'MoDE™ IgG (BHV-1300 Ph3)',
        bulletText: 'Retains US, Europe, China & RoW rights',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'JAPAN · KOREA · TAIWAN · ASEAN',
      heroMetric: '~20%',
      heroSub: 'Tiered Net Sales Royalties',
      detailLabel: 'NEAR-TERM CAPITAL',
      detailValue: '$80M upfront + $20M within 12 months',
    },
    right: {
      dark: {
        roleLabel: 'REGIONAL PARTNER',
        logo: { file: 'ono_logo.png', stage: 'white', maxW: 260, maxH: 52 },
        fieldLabel: 'SCOPE',
        fieldValue: 'East Asia & ASEAN Access',
        bulletText: 'PMDA, MFDS & regional launch execution',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'REGIONAL PARTNER',
        logo: { file: 'ono_logo.png', stage: 'none', maxW: 270, maxH: 56 },
        fieldLabel: 'SCOPE',
        fieldValue: 'East Asia & ASEAN Access',
        bulletText: 'PMDA, MFDS & regional launch execution',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'CAPITAL ARBITRAGE',
    bottomText: '$100M near-term package funds global Phase 3 without Western equity dilution',
  },

  // #4 Hengrui + Novo Nordisk
  {
    slug: 'hengrui_novo',
    articleId: 'hengrui-novo-hrs1596-territorial-boundary',
    topicTag: 'DEAL SIGNAL · EX-CHINA GLP-1/GIP',
    dateStr: '29 SEP 2026',
    headline: 'HENGRUI & NOVO: $2.6B EX-CHINA HRS-1596 DEAL',
    subtitle: 'Novo controls ex-China development, CMC and launch; Hengrui retains Greater China.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'hengrui_companieslogo.png', stage: 'white', maxW: 220, maxH: 60 },
        fieldLabel: 'ASSET',
        fieldValue: 'HRS-1596 (Oral GLP-1/GIP)',
        bulletText: 'Retains Greater China + Ph1 approval',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'hengrui_companieslogo.png', stage: 'none', maxW: 230, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'HRS-1596 (Oral GLP-1/GIP)',
        bulletText: 'Retains Greater China + Ph1 approval',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'GLOBAL EX-GREATER CHINA',
      heroMetric: '$300M',
      heroSub: 'Disclosed Upfront Payment',
      detailLabel: 'POTENTIAL VALUE',
      detailValue: 'Up to $2.6B milestones + net sales royalties',
    },
    right: {
      dark: {
        roleLabel: 'GLOBAL LICENSEE',
        logo: { file: 'novo_big_dark.svg', stage: 'none', maxW: 260, maxH: 68 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Global Dev, Mfg & Launch',
        bulletText: 'Full operating control outside Greater China',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'GLOBAL LICENSEE',
        logo: { file: 'novo_big.svg', stage: 'none', maxW: 260, maxH: 68 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Global Dev, Mfg & Launch',
        bulletText: 'Full operating control outside Greater China',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'INTERFACE QUESTION',
    bottomText: 'Cross-border clinical data sharing and global CMC change rules remain undisclosed',
  },

  // #5 Novartis + BoomRay
  {
    slug: 'novartis_boomray',
    articleId: 'novartis-boomray-preclinical-radioligand-licensing',
    topicTag: 'DEAL SIGNAL · RADIOLIGAND THERAPY',
    dateStr: '22 SEP 2026',
    headline: 'NOVARTIS & BOOMRAY: $900M PRECLINICAL RLT DEAL',
    subtitle: 'Novartis licenses BoomRay’s preclinical RLT worldwide via backloaded milestones.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'boomray_footlogo.svg', stage: 'none', maxW: 280, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'Preclinical Radioligand (RLT)',
        bulletText: 'Monetizes discovery without isotope capex',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'boomray_logo.svg', stage: 'none', maxW: 280, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'Preclinical Radioligand (RLT)',
        bulletText: 'Monetizes discovery without isotope capex',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'WORLDWIDE EXCLUSIVE LICENSE',
      heroMetric: '$900M',
      heroSub: 'Potential Milestone Ceiling',
      detailLabel: 'CAPITAL STRUCTURE',
      detailValue: 'Undisclosed upfront · heavily backloaded',
    },
    right: {
      dark: {
        roleLabel: 'GLOBAL LICENSEE',
        logo: { file: 'novartis_wiki.svg', stage: 'white', maxW: 270, maxH: 52 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Global RLT Dev & Isotope CMC',
        bulletText: 'Connects asset to global radioligand supply',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'GLOBAL LICENSEE',
        logo: { file: 'novartis_wiki.svg', stage: 'none', maxW: 280, maxH: 56 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Global RLT Dev & Isotope CMC',
        bulletText: 'Connects asset to global radioligand supply',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'RISK ALLOCATION',
    bottomText: 'Milestone ceiling measures upside success; upfront capital measures immediate conviction',
  },

  // #6 Shilpa + SPIMACO
  {
    slug: 'shilpa_spimaco',
    articleId: 'shilpa-spimaco-mena-local-manufacturing',
    topicTag: 'DEAL SIGNAL · MENA BIOSIMILARS',
    dateStr: '16 SEP 2026',
    headline: 'SHILPA & SPIMACO: MENA PD-1 BIOSIMILAR DEAL',
    subtitle: 'Shilpa supplies MENA launch today; SPIMACO Bio leads access toward Saudi tech transfer.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'shilpa_white.png', stage: 'none', maxW: 260, maxH: 66 },
        fieldLabel: 'PORTFOLIO',
        fieldValue: 'PD-1 Inhibitor Biosimilars',
        bulletText: 'Retains IP, clinical dev & initial supply',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'shilpa_color.png', stage: 'none', maxW: 260, maxH: 66 },
        fieldLabel: 'PORTFOLIO',
        fieldValue: 'PD-1 Inhibitor Biosimilars',
        bulletText: 'Retains IP, clinical dev & initial supply',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'MENA & SAUDI ARABIA',
      heroMetric: '2-STAGE',
      heroSub: 'Import Supply → Local Transfer',
      detailLabel: 'VALUE STREAMS',
      detailValue: 'Upfront, milestones & product supply',
    },
    right: {
      dark: {
        roleLabel: 'REGIONAL PARTNER',
        logo: { file: 'spimaco_cl_dark.svg', stage: 'white', maxW: 110, maxH: 62 },
        fieldLabel: 'SCOPE',
        fieldValue: 'MENA Access & Saudi Mfg',
        bulletText: 'Leads regulatory filings & phased transfer',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'REGIONAL PARTNER',
        logo: { file: 'spimaco_cl_dark.svg', stage: 'none', maxW: 120, maxH: 68 },
        fieldLabel: 'SCOPE',
        fieldValue: 'MENA Access & Saudi Mfg',
        bulletText: 'Leads regulatory filings & phased transfer',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'TRANSITION GATE',
    bottomText: 'Batch release, validation triggers and post-transfer economics remain undisclosed',
  },

  // #7 Biocon + Bionovis & Bahiafarma
  {
    slug: 'biocon_brazil',
    articleId: 'biocon-brazil-pertuzumab-market-access',
    topicTag: 'DEAL SIGNAL · BRAZIL PUBLIC PDP',
    dateStr: '08 SEP 2026',
    headline: 'BIOCON & BRAZIL PDP: 10-YR PERTUZUMAB DEAL',
    subtitle: 'Consortium links pertuzumab supply directly to Brazil’s 10-year SUS public healthcare route.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'biocon_logo.png', stage: 'none', maxW: 250, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'Pertuzumab (HER2+ Biologic)',
        bulletText: 'Supplies product + phased tech transfer',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'biocon_logo.png', stage: 'none', maxW: 250, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'Pertuzumab (HER2+ Biologic)',
        bulletText: 'Supplies product + phased tech transfer',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'BRAZIL SUS PUBLIC CHANNEL',
      heroMetric: '100%',
      heroSub: '10-Yr Pertuzumab PDP Award',
      detailLabel: 'CHANNEL COVERAGE',
      detailValue: '~70% national demand · phased local mfg',
    },
    right: {
      dark: {
        roleLabel: 'BRAZIL CONSORTIUM',
        logo: { file: 'bionovis_logo.svg', stage: 'white', maxW: 152, maxH: 50 },
        secondaryTextBadge: 'Bahiafarma',
        fieldLabel: 'SCOPE',
        fieldValue: 'Public Tender & Localization',
        bulletText: 'Milestones + revenue share on SUS supply',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'BRAZIL CONSORTIUM',
        logo: { file: 'bionovis_logo.svg', stage: 'none', maxW: 170, maxH: 58 },
        secondaryTextBadge: 'Bahiafarma',
        fieldLabel: 'SCOPE',
        fieldValue: 'Public Tender & Localization',
        bulletText: 'Milestones + revenue share on SUS supply',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'EXECUTION TEST',
    bottomText: 'Registration ownership, tender accountability and localization triggers stay key questions',
  },

  // #8 HUTCHMED + GSK
  {
    slug: 'hutchmed_gsk',
    articleId: 'hutchmed-gsk-deal-structure-hmpl-a830',
    topicTag: 'DEAL SIGNAL · ATTC ONCOLOGY',
    dateStr: '03 SEP 2026',
    headline: 'HUTCHMED & GSK: $110M UPFRONT HMPL-A830 DEAL',
    subtitle: 'Territory, Phase I handover and a single-asset ROFN are defined as separate gates.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'hutchmed_big_dark.svg', stage: 'none', maxW: 290, maxH: 60 },
        fieldLabel: 'ASSET',
        fieldValue: 'HMPL-A830 (KRAS-EGFR ATTC)',
        bulletText: 'Retains Greater China + runs global Ph1',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'hutchmed_big.svg', stage: 'none', maxW: 290, maxH: 60 },
        fieldLabel: 'ASSET',
        fieldValue: 'HMPL-A830 (KRAS-EGFR ATTC)',
        bulletText: 'Retains Greater China + runs global Ph1',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'EX-GREATER CHINA LICENSE',
      heroMetric: '$110M',
      heroSub: 'Upfront Cash Commitment',
      detailLabel: 'MILESTONES & OPTION',
      detailValue: 'Up to $1.185B milestones + 1-asset ROFN',
    },
    right: {
      dark: {
        roleLabel: 'GLOBAL PARTNER',
        logo: { file: 'gsk_static.png', stage: 'none', maxW: 210, maxH: 58 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Post-Ph1 Dev & Ex-China Launch',
        bulletText: 'Assumes global dev after Phase I handover',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'GLOBAL PARTNER',
        logo: { file: 'gsk_static.png', stage: 'none', maxW: 210, maxH: 58 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Post-Ph1 Dev & Ex-China Launch',
        bulletText: 'Assumes global dev after Phase I handover',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'PLATFORM RING-FENCE',
    bottomText: 'GSK receives ROFN on one earlier candidate—not blanket ATTC platform access',
  },

  // #9 Alvotech + Lotus
  {
    slug: 'alvotech_lotus',
    articleId: 'alvotech-lotus-selective-commercial-ownership',
    topicTag: 'DEAL SIGNAL · BIOSIMILAR PORTFOLIO',
    dateStr: '21 AUG 2026',
    headline: 'ALVOTECH & LOTUS: ~$150M US + 8 APAC DEAL',
    subtitle: 'Two biosimilars pair shared US commercialization with exclusive licensing in 8 Asian markets.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'alvotech_big_dark.svg', stage: 'none', maxW: 295, maxH: 58 },
        fieldLabel: 'ASSETS',
        fieldValue: 'AVT34 & AVT87 Biosimilars',
        bulletText: 'Direct US co-commercialization + supply',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'alvotech_big.svg', stage: 'none', maxW: 295, maxH: 58 },
        fieldLabel: 'ASSETS',
        fieldValue: 'AVT34 & AVT87 Biosimilars',
        bulletText: 'Direct US co-commercialization + supply',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'DUAL-MODEL STRUCTURE',
      heroMetric: 'US + 8',
      heroSub: 'Shared US · Exclusive APAC',
      detailLabel: 'CONSIDERATION',
      detailValue: '~$150M upfront & milestones + supply',
    },
    right: {
      dark: {
        roleLabel: 'COMMERCIAL PARTNER',
        logo: { file: 'lotus_official.png', stage: 'none', maxW: 210, maxH: 64 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Alvogen US + 8 Asian Markets',
        bulletText: 'Exclusive regional filings & hospital reach',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'COMMERCIAL PARTNER',
        logo: { file: 'lotus_official.png', stage: 'navy', maxW: 195, maxH: 56 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Alvogen US + 8 Asian Markets',
        bulletText: 'Exclusive regional filings & hospital reach',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'SELECTIVE INTEGRATION',
    bottomText: 'Originator captures downstream US margin while outsourcing fragmented APAC launch',
  },

  // #10 Haisco + Sentivera
  {
    slug: 'haisco_sentivera',
    articleId: 'haisco-sentivera-newco-licensing',
    topicTag: 'DEAL SIGNAL · NEWCO ARCHITECTURE',
    dateStr: '25 AUG 2026',
    headline: 'HAISCO & SENTIVERA: $75.9M EX-CHINA NEWCO DEAL',
    subtitle: 'Haisco licenses ex-Greater China rights into investor-backed US Newco Sentivera.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'haisco_big_dark.svg', stage: 'none', maxW: 310, maxH: 62 },
        fieldLabel: 'ASSET',
        fieldValue: 'Type-2 Immunology Molecule',
        bulletText: 'Retains Greater China + Newco equity',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'haisco_big.svg', stage: 'none', maxW: 310, maxH: 62 },
        fieldLabel: 'ASSET',
        fieldValue: 'Type-2 Immunology Molecule',
        bulletText: 'Retains Greater China + Newco equity',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'EX-GREATER CHINA NEWCO',
      heroMetric: '$75.9M',
      heroSub: 'Upfront Cash + Equity Stake',
      detailLabel: 'POTENTIAL MILESTONES',
      detailValue: 'Up to $1.46B milestones + tiered royalties',
    },
    right: {
      dark: {
        roleLabel: 'US NEWCO LICENSEE',
        typographicBadge: {
          title: 'SENTIVERA',
          subtitle: 'US NEWCO · ARCH & PHP BACKED',
        },
        fieldLabel: 'SCOPE',
        fieldValue: 'Dedicated Ex-China Vehicle',
        bulletText: 'Specialist team & capital built for asset',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'US NEWCO LICENSEE',
        typographicBadge: {
          title: 'SENTIVERA',
          subtitle: 'US NEWCO · ARCH & PHP BACKED',
        },
        fieldLabel: 'SCOPE',
        fieldValue: 'Dedicated Ex-China Vehicle',
        bulletText: 'Specialist team & capital built for asset',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'GOVERNANCE DEBT',
    bottomText: 'Multi-stakeholder interface links originator, Newco leadership and VC sponsors',
  },

  // #11 Roche + Alnylam
  {
    slug: 'roche_alnylam',
    articleId: 'roche-alnylam-rnai-expansion',
    topicTag: 'DEAL SIGNAL · RNAi CARDIOVASCULAR',
    dateStr: '28 AUG 2026',
    headline: 'ROCHE & ALNYLAM: $310M ZILEBESIRAN OPTION DEAL',
    subtitle: 'Roche commits $310M upon Phase IIb clearance while Alnylam keeps 50/50 US profit share.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'alnylam_big.svg', stage: 'white', maxW: 250, maxH: 52 },
        fieldLabel: 'ASSET',
        fieldValue: 'Zilebesiran (AGT RNAi · Ph3)',
        bulletText: 'Leads clinical dev + 50/50 US profit share',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'alnylam_big.svg', stage: 'none', maxW: 260, maxH: 58 },
        fieldLabel: 'ASSET',
        fieldValue: 'Zilebesiran (AGT RNAi · Ph3)',
        bulletText: 'Leads clinical dev + 50/50 US profit share',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'KARDIA-2 OPTION EXERCISE',
      heroMetric: '$310M',
      heroSub: 'Development Milestone Trigger',
      detailLabel: 'COMMERCIAL SPLIT',
      detailValue: '50/50 US P&L share · Ex-US to Roche',
    },
    right: {
      dark: {
        roleLabel: 'GLOBAL PARTNER',
        logo: { file: 'roche_logo.svg', stage: 'white', maxW: 190, maxH: 54 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Ex-US Commercial + US Co-Comm',
        bulletText: 'Primary-care CV scale & outcomes trials',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'GLOBAL PARTNER',
        logo: { file: 'roche_logo.svg', stage: 'none', maxW: 200, maxH: 60 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Ex-US Commercial + US Co-Comm',
        bulletText: 'Primary-care CV scale & outcomes trials',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'STAGED COMMITMENT',
    bottomText: 'Endpoint-gated option priced risk cleanly before heavy CVOT capital deployment',
  },

  // #12 miRecule + EMS Group (Rio Biofarma)
  {
    slug: 'mirecule_ems',
    articleId: 'ems-mirecule-upstream-collaboration',
    topicTag: 'DEAL SIGNAL · UPSTREAM RNA PLATFORM',
    dateStr: '04 AUG 2026',
    headline: 'MIRECULE & EMS GROUP: CO-OWNED RNA DEAL',
    subtitle: 'miRecule and Rio Biofarma (EMS Group) combine delivery IP, equity and Brazil GMP.',
    left: {
      dark: {
        roleLabel: 'PLATFORM ORIGINATOR',
        logo: { file: 'mirecule_logo.png', stage: 'white', maxW: 260, maxH: 52 },
        fieldLabel: 'PLATFORM',
        fieldValue: 'NAViGator Extra-Hepatic RNA',
        bulletText: 'Co-owns technology + equity investment',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'PLATFORM ORIGINATOR',
        logo: { file: 'mirecule_logo.png', stage: 'none', maxW: 270, maxH: 58 },
        fieldLabel: 'PLATFORM',
        fieldValue: 'NAViGator Extra-Hepatic RNA',
        bulletText: 'Co-owns technology + equity investment',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'UPSTREAM CO-DEVELOPMENT',
      heroMetric: '3 TARGETS',
      heroSub: 'Co-Owned IP + Direct Equity',
      detailLabel: 'SUPPLY INTEGRATION',
      detailValue: 'Brazil GMP mfg + global co-dev rights',
    },
    right: {
      dark: {
        roleLabel: 'RIO BIOFARMA · EMS',
        logo: { file: 'ems_wiki.svg', stage: 'none', maxW: 190, maxH: 64 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Peptide Delivery & Brazil Mfg',
        bulletText: 'Enters upstream before lead selection',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'RIO BIOFARMA · EMS',
        logo: { file: 'ems_wiki.svg', stage: 'none', maxW: 190, maxH: 64 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Peptide Delivery & Brazil Mfg',
        bulletText: 'Enters upstream before lead selection',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'GOVERNANCE BOUNDARY',
    bottomText: 'Jointly created IP across multiple targets demands clear patent and sublicensing rules',
  },

  // #13 Kaigene + Taisho
  {
    slug: 'kaigene_taisho',
    articleId: 'kaigene-taisho-japan-licensing',
    topicTag: 'DEAL SIGNAL · JAPAN EXECUTION',
    dateStr: '18 AUG 2026',
    headline: 'KAIGENE & TAISHO: JAPAN KG006 FCRN LICENCE',
    subtitle: 'Kaigene keeps global KG006 rights while transferring Japan trials and launch to Taisho.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'kaigene_logo.svg', stage: 'none', maxW: 250, maxH: 58 },
        fieldLabel: 'ASSET',
        fieldValue: 'KG006 (FcRn Inhibitor)',
        bulletText: 'Retains worldwide rights ex-Japan',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'kaigene_logo_on.svg', stage: 'none', maxW: 250, maxH: 58 },
        fieldLabel: 'ASSET',
        fieldValue: 'KG006 (FcRn Inhibitor)',
        bulletText: 'Retains worldwide rights ex-Japan',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'JAPAN TERRITORY ONLY',
      heroMetric: '$5M',
      heroSub: 'Upfront Licensing Payment',
      detailLabel: 'FUTURE ECONOMICS',
      detailValue: 'Dev, regulatory & sales milestones + royalties',
    },
    right: {
      dark: {
        roleLabel: 'JAPAN LICENSEE',
        logo: { file: 'taisho_big.png', stage: 'none', maxW: 270, maxH: 66 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Japan Clinical, PMDA & Launch',
        bulletText: 'Local regulatory & commercial execution',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'JAPAN LICENSEE',
        logo: { file: 'taisho_big.png', stage: 'none', maxW: 270, maxH: 66 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Japan Clinical, PMDA & Launch',
        bulletText: 'Local regulatory & commercial execution',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'EXECUTABLE VALUE',
    bottomText: 'Retaining a complex territory without local infrastructure creates an execution deficit',
  },

  // #14 Merck & Co. + 7 Generic Partners
  {
    slug: 'merck_alimatravir',
    articleId: 'merck-alimatravir-market-access',
    topicTag: 'DEAL SIGNAL · PRE-APPROVAL ACCESS',
    dateStr: '12 AUG 2026',
    headline: 'MERCK & 7 LMIC PARTNERS: ALIMATRAVIR ACCESS',
    subtitle: 'Seven LMIC generic makers licensed during Phase III to compress launch lag.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'merck_big_dark.svg', stage: 'none', maxW: 270, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'Alimatravir (Monthly HIV)',
        bulletText: 'Plans initial supply ahead of local scale',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'merck_big.svg', stage: 'none', maxW: 270, maxH: 64 },
        fieldLabel: 'ASSET',
        fieldValue: 'Alimatravir (Monthly HIV)',
        bulletText: 'Plans initial supply ahead of local scale',
        bulletColor: 'green',
      },
    },
    center: {
      tag: '129 LMIC COUNTRIES',
      heroMetric: '7',
      heroSub: 'Royalty-Free Voluntary Licenses',
      detailLabel: 'PARALLEL TIMING',
      detailValue: 'Signed during Phase III before approval',
    },
    right: {
      dark: {
        roleLabel: 'GENERIC LICENSEES',
        partnerGrid: {
          col1Title: 'INDIA (4)',
          col1Items: ['Aurobindo · Cipla', 'Emcure · Viatris'],
          col2Title: 'AFRICA (3)',
          col2Items: ['Aspen · QCI', 'UCL Kenya'],
        },
        fieldLabel: 'SCOPE',
        fieldValue: 'Public & Private LMIC Supply',
        bulletText: 'Early CMC & registration prep in 129 LMICs',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'GENERIC LICENSEES',
        partnerGrid: {
          col1Title: 'INDIA (4)',
          col1Items: ['Aurobindo · Cipla', 'Emcure · Viatris'],
          col2Title: 'AFRICA (3)',
          col2Items: ['Aspen · QCI', 'UCL Kenya'],
        },
        fieldLabel: 'SCOPE',
        fieldValue: 'Public & Private LMIC Supply',
        bulletText: 'Early CMC & registration prep in 129 LMICs',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'APPROVAL-TO-ACCESS',
    bottomText: 'Overlapping Phase III with generic manufacturing aims to prevent post-approval delay',
  },

  // #15 Innovent + Spero
  {
    slug: 'innovent_spero',
    articleId: 'innovent-spero-ex-china-execution-transfer',
    topicTag: 'DEAL SIGNAL · CROSS-BORDER LICENSE',
    dateStr: '14 JUL 2026',
    headline: 'INNOVENT & SPERO: $1.1B EX-CHINA SP001 DEAL',
    subtitle: 'Spero assumes ex-China R&D, supply and launch; Innovent retains Greater China.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'innovent_big_dark.svg', stage: 'none', maxW: 280, maxH: 52 },
        fieldLabel: 'ASSET',
        fieldValue: 'SP001 / IBI355 Biologic',
        bulletText: 'Retains Greater China (Sjögren’s focus)',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'innovent_big.svg', stage: 'none', maxW: 280, maxH: 52 },
        fieldLabel: 'ASSET',
        fieldValue: 'SP001 / IBI355 Biologic',
        bulletText: 'Retains Greater China (Sjögren’s focus)',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'WORLDWIDE EX-GREATER CHINA',
      heroMetric: '$1.1B',
      heroSub: 'Potential Deal Value Scope',
      detailLabel: 'ECONOMICS',
      detailValue: 'Undisclosed upfront + milestones + royalties',
    },
    right: {
      dark: {
        roleLabel: 'EX-CHINA LICENSEE',
        logo: { file: 'spero_big_dark.svg', stage: 'none', maxW: 270, maxH: 64 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Ex-China R&D, Mfg & Launch',
        bulletText: 'Advances SP001 initially in IgG4-RD',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'EX-CHINA LICENSEE',
        logo: { file: 'spero_big.svg', stage: 'none', maxW: 270, maxH: 64 },
        fieldLabel: 'SCOPE',
        fieldValue: 'Ex-China R&D, Mfg & Launch',
        bulletText: 'Advances SP001 initially in IgG4-RD',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'TWO OPERATING SYSTEMS',
    bottomText: 'Assay history, CMC methods and safety data must cross territorial governance lines',
  },

  // #16 GSK + Relation Therapeutics
  {
    slug: 'gsk_relation',
    articleId: 'gsk-capability-led-opportunity-creation',
    topicTag: 'DEAL SIGNAL · UPSTREAM DISCOVERY',
    dateStr: '30 JUL 2026',
    headline: 'GSK & RELATION: $110M TARGET DISCOVERY DEAL',
    subtitle: 'Relation builds proprietary human cell datasets to generate fibrosis and OA targets.',
    left: {
      dark: {
        roleLabel: 'PHARMA PARTNER',
        logo: { file: 'gsk_static.png', stage: 'none', maxW: 210, maxH: 58 },
        fieldLabel: 'DISEASE FOCUS',
        fieldValue: 'Fibrosis & Osteoarthritis',
        bulletText: 'Secures proprietary target visibility early',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'PHARMA PARTNER',
        logo: { file: 'gsk_static.png', stage: 'none', maxW: 210, maxH: 58 },
        fieldLabel: 'DISEASE FOCUS',
        fieldValue: 'Fibrosis & Osteoarthritis',
        bulletText: 'Secures proprietary target visibility early',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'UPSTREAM RESEARCH ALLIANCE',
      heroMetric: '$110M',
      heroSub: 'Max Collaboration Value',
      detailLabel: 'ENGINE MECHANISM',
      detailValue: 'Patient cell datasets × MORGAN AI models',
    },
    right: {
      dark: {
        roleLabel: 'DISCOVERY ENGINE',
        logo: { file: 'relation_logo.png', stage: 'white', maxW: 270, maxH: 48 },
        fieldLabel: 'CAPABILITY',
        fieldValue: 'Single-Cell Perturbation Data',
        bulletText: 'Generates targets before competitive auctions',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'DISCOVERY ENGINE',
        logo: { file: 'relation_logo.png', stage: 'none', maxW: 280, maxH: 52 },
        fieldLabel: 'CAPABILITY',
        fieldValue: 'Single-Cell Perturbation Data',
        bulletText: 'Generates targets before competitive auctions',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'CONTROL HANDOFF',
    bottomText: 'Target ownership, option triggers and governance decide who captures emergent value',
  },

  // #17 SK Biopharm + Biohaven
  {
    slug: 'sk_biohaven',
    articleId: 'sk-biopharm-biohaven-epilepsy-platform',
    topicTag: 'DEAL SIGNAL · GLOBAL PLATFORM',
    dateStr: '26 AUG 2026',
    headline: 'SK BIOPHARM & BIOHAVEN: $400M KV7 DEAL',
    subtitle: 'SK deploys its XCOPRI epilepsy franchise to buy worldwide Kv7 platform rights.',
    left: {
      dark: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'biohaven_white.png', stage: 'none', maxW: 270, maxH: 62 },
        fieldLabel: 'PLATFORM',
        fieldValue: 'Kv7 Channel (Opakalim · Ph2/3)',
        bulletText: 'RISE3 readout expected in H2 2026',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'ORIGINATOR',
        logo: { file: 'biohaven_color.png', stage: 'none', maxW: 270, maxH: 62 },
        fieldLabel: 'PLATFORM',
        fieldValue: 'Kv7 Channel (Opakalim · Ph2/3)',
        bulletText: 'RISE3 readout expected in H2 2026',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'WORLDWIDE GLOBAL RIGHTS',
      heroMetric: '$400M',
      heroSub: '$350M Closing + $50M in 2027',
      detailLabel: 'FULL CONSIDERATION',
      detailValue: 'Up to $795M total + tiered royalties',
    },
    right: {
      dark: {
        roleLabel: 'GLOBAL ACQUIRER',
        logo: { file: 'skbp_logo.png', stage: 'none', maxW: 295, maxH: 62 },
        fieldLabel: 'ADVANTAGE',
        fieldValue: 'Existing XCOPRI Epilepsy Engine',
        bulletText: 'Specialist salesforce lowers launch cost',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'GLOBAL ACQUIRER',
        logo: { file: 'skbp_logo.png', stage: 'none', maxW: 295, maxH: 62 },
        fieldLabel: 'ADVANTAGE',
        fieldValue: 'Existing XCOPRI Epilepsy Engine',
        bulletText: 'Specialist salesforce lowers launch cost',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'STRATEGIC SHIFT',
    bottomText: 'Specialist Asian commercial engines can now compete directly for global platform rights',
  },

  // #18 Aurigene + Dr. Reddy's
  {
    slug: 'aurigene_dr_reddys',
    articleId: 'aurigene-dr-reddys-tech-transfer-architecture',
    topicTag: 'DEAL SIGNAL · TECH TRANSFER',
    dateStr: '15 AUG 2026',
    headline: 'AURIGENE (DR. REDDY’S): 20+ PRODUCT CDMO DEAL',
    subtitle: 'Aurigene assumes 20+ global products toward ~18M annual commercial units.',
    left: {
      dark: {
        roleLabel: 'CDMO SUBSIDIARY',
        logo: { file: 'aurigene_logo.webp', stage: 'white', maxW: 155, maxH: 52 },
        secondaryLogo: { file: 'drreddys_big_dark.svg', stage: 'none', maxW: 160, maxH: 48 },
        fieldLabel: 'PORTFOLIO',
        fieldValue: '20+ Injectables & Biologics',
        bulletText: 'End-to-end scale-up, validation & supply',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'CDMO SUBSIDIARY',
        logo: { file: 'aurigene_logo.webp', stage: 'none', maxW: 165, maxH: 56 },
        secondaryLogo: { file: 'drreddys_big.svg', stage: 'none', maxW: 165, maxH: 52 },
        fieldLabel: 'PORTFOLIO',
        fieldValue: '20+ Injectables & Biologics',
        bulletText: 'End-to-end scale-up, validation & supply',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'GLOBAL COMMERCIAL SUPPLY',
      heroMetric: '20+ SKUs',
      heroSub: '~18M Peak Units/Yr (2028+)',
      detailLabel: 'TRANSFER HORIZON',
      detailValue: '2–3 yr tech transfer for US, EU, Canada & EM',
    },
    right: {
      dark: {
        roleLabel: 'ORIGINATOR PARTNER',
        typographicBadge: {
          title: 'GLOBAL PHARMA',
          subtitle: 'UNDISCLOSED ORIGINATOR · MATURE BRANDS',
        },
        fieldLabel: 'OBJECTIVE',
        fieldValue: 'Site & Supply Rationalization',
        bulletText: 'Creates high multi-market switching costs',
        bulletColor: 'gold',
      },
      light: {
        roleLabel: 'ORIGINATOR PARTNER',
        typographicBadge: {
          title: 'GLOBAL PHARMA',
          subtitle: 'UNDISCLOSED ORIGINATOR · MATURE BRANDS',
        },
        fieldLabel: 'OBJECTIVE',
        fieldValue: 'Site & Supply Rationalization',
        bulletText: 'Creates high multi-market switching costs',
        bulletColor: 'gold',
      },
    },
    bottomTag: 'STRUCTURAL MOAT',
    bottomText: 'Controlling the regulatory transfer pathway builds durable multi-year supply retention',
  },

  // #19 BMS + Cellares
  {
    slug: 'bms_cellares',
    articleId: 'bms-terminates-cellares-manufacturing-scale-deficit',
    topicTag: 'DEAL SIGNAL · MANUFACTURING SCALE',
    dateStr: '25 AUG 2026',
    headline: 'BMS ENDS $380M CELLARES CAR-T DEAL',
    subtitle: 'BMS ends $380M automated CAR-T partnership after Cell Shuttle fails throughput tests.',
    left: {
      dark: {
        roleLabel: 'BIOPHARMA ORIGINATOR',
        logo: { file: 'bms_big.svg', stage: 'white', maxW: 295, maxH: 48 },
        fieldLabel: 'THERAPY',
        fieldValue: 'Breyanzi (Autologous CAR-T)',
        bulletText: 'Exited collaboration on scale constraints',
        bulletColor: 'green',
      },
      light: {
        roleLabel: 'BIOPHARMA ORIGINATOR',
        logo: { file: 'bms_big.svg', stage: 'none', maxW: 310, maxH: 54 },
        fieldLabel: 'THERAPY',
        fieldValue: 'Breyanzi (Autologous CAR-T)',
        bulletText: 'Exited collaboration on scale constraints',
        bulletColor: 'green',
      },
    },
    center: {
      tag: 'TERMINATED · AUG 2026',
      heroMetric: '$380M',
      heroSub: 'Automated CAR-T Alliance Ended',
      detailLabel: 'FAILURE GATE',
      detailValue: 'Commercial throughput & reliability deficit',
      accentStatus: 'red',
    },
    right: {
      dark: {
        roleLabel: 'TECH PLATFORM',
        logo: { file: 'cellares_logo.svg', stage: 'white', maxW: 260, maxH: 50 },
        fieldLabel: 'SYSTEM',
        fieldValue: 'Automated Cell Shuttle',
        bulletText: 'Clinical GMP failed commercial stress test',
        bulletColor: 'red',
      },
      light: {
        roleLabel: 'TECH PLATFORM',
        logo: { file: 'cellares_logo.svg', stage: 'none', maxW: 270, maxH: 56 },
        fieldLabel: 'SYSTEM',
        fieldValue: 'Automated Cell Shuttle',
        bulletText: 'Clinical GMP failed commercial stress test',
        bulletColor: 'red',
      },
    },
    bottomTag: 'EXECUTION DEFICIT',
    bottomText: 'Clinical-grade automation does not prove commercial throughput, cost per dose or uptime',
  },
];

export async function generateDealHeroPair(spec: DealGraphicSpec) {
  if (!fs.existsSync(OUTPUT_IMAGES_DIR)) fs.mkdirSync(OUTPUT_IMAGES_DIR, { recursive: true });
  if (spec.headline.length > 52) {
    console.warn(`[WARN] ${spec.slug}: headline exceeds 52 chars (${spec.headline.length}); verify visual fit.`);
  }
  if (spec.subtitle.length > 100) {
    console.warn(`[WARN] ${spec.slug}: subtitle exceeds 100 chars (${spec.subtitle.length}); verify visual fit.`);
  }

  const darkFile = `pharmasignal_${spec.slug}_hero_1600x900.png`;
  const lightFile = `pharmasignal_${spec.slug}_hero_1600x900_light.png`;

  const darkSvg = await buildDealHeroSvg(spec, false);
  const lightSvg = await buildDealHeroSvg(spec, true);

  const darkOut = path.join(OUTPUT_IMAGES_DIR, darkFile);
  const lightOut = path.join(OUTPUT_IMAGES_DIR, lightFile);

  const darkBuf = await sharp(Buffer.from(darkSvg))
    .png({ quality: 92, compressionLevel: 9 })
    .toBuffer();
  fs.writeFileSync(darkOut, darkBuf);

  const lightBuf = await sharp(Buffer.from(lightSvg))
    .png({ quality: 92, compressionLevel: 9 })
    .toBuffer();
  fs.writeFileSync(lightOut, lightBuf);

  return {
    articleId: spec.articleId,
    darkPath: `/images/${darkFile}`,
    lightPath: `/images/${lightFile}`,
    darkFile,
    lightFile,
    darkBytes: darkBuf.length,
    lightBytes: lightBuf.length,
  };
}

function getRequestedSlug(argv: string[]): string | null {
  const eqArg = argv.find((a) => a.startsWith('--slug='));
  if (eqArg) return eqArg.slice('--slug='.length).trim() || null;
  const idx = argv.indexOf('--slug');
  if (idx !== -1 && argv[idx + 1]) return argv[idx + 1].trim();
  return null;
}

async function generateAll() {
  const targetSlug = getRequestedSlug(process.argv.slice(2));
  const specsToRun = targetSlug
    ? DEAL_SPECS.filter((s) => s.slug === targetSlug)
    : DEAL_SPECS;

  if (targetSlug && specsToRun.length === 0) {
    console.error(`No DEAL_SPECS entry found for --slug "${targetSlug}".`);
    process.exit(1);
  }

  const manifest: Array<{
    articleId: string;
    darkPath: string;
    lightPath: string;
    darkFile: string;
    lightFile: string;
    darkBytes: number;
    lightBytes: number;
  }> = [];

  for (const spec of specsToRun) {
    const entry = await generateDealHeroPair(spec);
    manifest.push(entry);
    console.log(`Generated ${spec.slug} (dark: ${entry.darkBytes}b, light: ${entry.lightBytes}b)`);
  }

  if (!targetSlug) {
    fs.writeFileSync('/tmp/_deal_graphics_manifest.json', JSON.stringify(manifest, null, 2));
  }
  console.log(`\nDONE: Generated ${manifest.length * 2} minimal hero diagrams across ${manifest.length} deal(s).`);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('generate_all_deal_signals_minimal.ts')) {
  generateAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
