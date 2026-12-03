import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Copy, 
  Check, 
  Linkedin, 
  FileDown, 
  AlertCircle,
  ExternalLink,
  ArrowDown
} from 'lucide-react';
import jsPDF from 'jspdf';
import { Article } from '../types';
import { getDealSlideData, getCanonicalUrl, DealSlideData, CustomCarouselSlide } from '../utils/dealSharingData';

interface LinkedInCarouselModalProps {
  article: Article | null;
  isOpen: boolean;
  onClose: () => void;
  darkMode?: boolean;
}

// Utility to reliably trigger file downloads across Chrome, Safari, Android, and iOS
function triggerFileDownload(blob: Blob, filename: string) {
  try {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) {
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(url);
    }, 2500);
  } catch {
    const reader = new FileReader();
    reader.onloadend = () => {
      const link = document.createElement('a');
      link.href = reader.result as string;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (document.body.contains(link)) {
          document.body.removeChild(link);
        }
      }, 1500);
    };
    reader.readAsDataURL(blob);
  }
}

// Helper: Wrap text into array of lines based on maxWidth in Canvas 2D
function getWrappedLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  if (!text) return [];
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i++) {
    const testLine = currentLine ? `${currentLine} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      lines.push(currentLine);
      currentLine = words[i];
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

// Helper: Draw rounded rectangle in Canvas 2D
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fillColor?: string,
  strokeColor?: string,
  lineWidth: number = 1
) {
  ctx.beginPath();
  if (radius <= 0) {
    ctx.rect(x, y, width, height);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
  }
  ctx.closePath();

  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

// Helper: Load image safely as HTMLImageElement
function loadImageAsync(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

type CarouselTemplateStyle = 'broadsheet' | 'classic';

interface RichSpan {
  text: string;
  color: string;
  font: string;
}

// Helper: Draw uppercase tracked text in Canvas 2D without letterSpacing compatibility issues
function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: 'left' | 'right' = 'left'
) {
  const chars = Array.from(text);
  let totalW = 0;
  for (let i = 0; i < chars.length; i++) {
    totalW += ctx.measureText(chars[i]).width + (i < chars.length - 1 ? tracking : 0);
  }
  let cursor = align === 'right' ? x - totalW : x;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursor, y);
    cursor += ctx.measureText(chars[i]).width + tracking;
  }
  return totalW;
}

// Helper: Wrap and render mixed-style inline text spans cleanly across lines
function drawWrappedRichSpans(
  ctx: CanvasRenderingContext2D,
  spans: RichSpan[],
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number = 10
): number {
  const tokens: { text: string; color: string; font: string }[] = [];
  for (const sp of spans) {
    if (!sp.text) continue;
    const parts = sp.text.split(/(\s+)/).filter(Boolean);
    for (const p of parts) {
      tokens.push({ text: p, color: sp.color, font: sp.font });
    }
  }

  const lines: Array<Array<{ text: string; color: string; font: string; width: number }>> = [];
  let currentLine: Array<{ text: string; color: string; font: string; width: number }> = [];
  let currentWidth = 0;

  for (const tok of tokens) {
    ctx.font = tok.font;
    const w = ctx.measureText(tok.text).width;
    const isWhitespace = /^\s+$/.test(tok.text);

    if (currentLine.length === 0 && isWhitespace) {
      continue;
    }

    if (currentWidth + w > maxWidth && currentLine.length > 0 && !isWhitespace) {
      while (currentLine.length > 0 && /^\s+$/.test(currentLine[currentLine.length - 1].text)) {
        currentLine.pop();
      }
      lines.push(currentLine);
      currentLine = [{ ...tok, width: w }];
      currentWidth = w;
    } else {
      currentLine.push({ ...tok, width: w });
      currentWidth += w;
    }
  }
  if (currentLine.length > 0) {
    while (currentLine.length > 0 && /^\s+$/.test(currentLine[currentLine.length - 1].text)) {
      currentLine.pop();
    }
    if (currentLine.length > 0) lines.push(currentLine);
  }

  let y = startY;
  const visibleLines = lines.slice(0, maxLines);
  for (const line of visibleLines) {
    let cursorX = x;
    for (const item of line) {
      ctx.font = item.font;
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, cursorX, y);
      cursorX += item.width;
    }
    y += lineHeight;
  }
  return y;
}

/**
 * Editorial Broadsheet 1080 × 1350 Portrait Renderer
 * Combines Deep Sapphire executive hook/verdict slides (1 & 4) with
 * Warm Alabaster Economist-style broadsheet cards & navy spotlight bands (2 & 3).
 */
async function renderBroadsheetSlideToCanvas(
  article: Article,
  slideIndex: number,
  intel: DealSlideData
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font-loading timeout
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');

  const b = intel.broadsheet!;
  const W = 1080;
  const H = 1350;

  // Palette constants
  const sapphireTop = '#142370';
  const sapphireBottom = '#0B154A';
  const goldAccent = '#E5B94C';
  const inkOnGold = '#0C174C';
  const softIce = '#CBD5E1';
  const mutedIce = '#B4C0E0';

  const paperBg = '#F8F4EC';
  const terracotta = '#A34E2D';
  const terracottaPill = '#9E472A';
  const inkDark = '#111827';
  const inkSlate = '#475569';
  const inkFoot = '#64748B';
  const cardStroke = '#E4DDD0';
  const navySpotlight = '#14213D';
  const sandBg = '#EFE9DC';
  const sandStroke = '#DDD3C0';
  const emerald = '#15803D';

  const drawSapphireBackdrop = () => {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, sapphireTop);
    grad.addColorStop(1, sapphireBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  };

  if (slideIndex === 0) {
    // SLIDE 1: Deep Sapphire Executive Hook
    drawSapphireBackdrop();
    const marginX = 82;
    const contentW = W - marginX * 2;

    // Gold tracked kicker
    ctx.fillStyle = goldAccent;
    ctx.font = '700 18px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    drawTrackedText(ctx, b.slide1.kicker.toUpperCase(), marginX, 146, 2.8);

    // Gold accent bar
    ctx.fillStyle = goldAccent;
    ctx.fillRect(marginX, 178, 66, 5);

    // Dominant white serif headline
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 54px "Playfair Display", Georgia, serif';
    const headLines = getWrappedLines(ctx, b.slide1.headline, contentW);
    let hy = 266;
    for (const hl of headLines.slice(0, 4)) {
      ctx.fillText(hl, marginX, hy);
      hy += 66;
    }

    // Italic context line
    ctx.fillStyle = softIce;
    ctx.font = 'italic 25px "Newsreader", Georgia, serif';
    const ctxLines = getWrappedLines(ctx, b.slide1.contextLine, contentW);
    let cy = hy + 12;
    for (const cl of ctxLines.slice(0, 2)) {
      ctx.fillText(cl, marginX, cy);
      cy += 36;
    }

    // 3 Numbered Circular Gold Badges
    let itemY = Math.max(cy + 58, 640);
    b.slide1.points.slice(0, 3).forEach((pt, idx) => {
      const badgeRadius = 22;
      const badgeCenterX = marginX + badgeRadius;
      const badgeCenterY = itemY - 9;

      ctx.beginPath();
      ctx.arc(badgeCenterX, badgeCenterY, badgeRadius, 0, Math.PI * 2);
      ctx.fillStyle = goldAccent;
      ctx.fill();

      ctx.fillStyle = inkOnGold;
      ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
      const digit = String(idx + 1);
      const dw = ctx.measureText(digit).width;
      ctx.fillText(digit, badgeCenterX - dw / 2, badgeCenterY + 7);

      const spans: RichSpan[] = pt.lead
        ? [
            { text: `${pt.lead} `, color: '#FFFFFF', font: '700 25px "Plus Jakarta Sans", sans-serif' },
            { text: pt.text, color: '#E2E8F0', font: '400 25px "Plus Jakarta Sans", sans-serif' }
          ]
        : [
            { text: pt.text, color: '#FFFFFF', font: '500 25px "Plus Jakarta Sans", sans-serif' }
          ];

      const nextY = drawWrappedRichSpans(ctx, spans, marginX + 70, itemY, contentW - 70, 36, 3);
      itemY = Math.max(nextY + 28, itemY + 124);
    });

    // Hairline bottom divider & attribution
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(marginX, 1214);
    ctx.lineTo(W - marginX, 1214);
    ctx.stroke();

    const parts = b.slide1.footerLeft.split('·');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    const leftLead = parts[0].trim();
    ctx.fillText(leftLead, marginX, 1262);
    const leftLeadW = ctx.measureText(leftLead).width;

    if (parts[1]) {
      ctx.fillStyle = mutedIce;
      ctx.font = '400 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(` · ${parts[1].trim()}`, marginX + leftLeadW, 1262);
    }

    ctx.fillStyle = mutedIce;
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    const rw = ctx.measureText(b.slide1.footerRight).width;
    ctx.fillText(b.slide1.footerRight, W - marginX - rw, 1262);

    return canvas;
  }

  if (slideIndex === 1) {
    // SLIDE 2: Warm Paper Editorial Broadsheet Anatomy
    ctx.fillStyle = paperBg;
    ctx.fillRect(0, 0, W, H);

    const marginX = 64;
    const contentW = W - marginX * 2; // 952

    // Top terracotta kicker
    ctx.fillStyle = terracotta;
    ctx.font = '700 16px "JetBrains Mono", "Courier New", monospace';
    drawTrackedText(ctx, b.slide2.kicker.toUpperCase(), marginX, 82, 2.2);

    // Two-tone headline (dark ink + terracotta accent)
    const hSpans: RichSpan[] = [
      { text: `${b.slide2.headlineDark} `, color: inkDark, font: '700 44px "Playfair Display", Georgia, serif' },
      { text: b.slide2.headlineAccent, color: terracotta, font: '700 44px "Playfair Display", Georgia, serif' }
    ];
    const afterHeadY = drawWrappedRichSpans(ctx, hSpans, marginX, 144, contentW, 54, 3);

    // Muted subhead
    ctx.fillStyle = inkSlate;
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    const subLines = getWrappedLines(ctx, b.slide2.subhead, contentW);
    let sy = afterHeadY + 6;
    for (const sl of subLines.slice(0, 2)) {
      ctx.fillText(sl, marginX, sy);
      sy += 31;
    }

    // Section 1 Pill + Title
    const sec1Y = Math.max(sy + 18, 326);
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    const tagTxt = b.slide2.section1Tag.toUpperCase();
    const pillW = ctx.measureText(tagTxt).width + 28;
    drawRoundedRect(ctx, marginX, sec1Y, pillW, 30, 8, terracottaPill);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(tagTxt, marginX + 14, sec1Y + 20);

    ctx.fillStyle = inkDark;
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    drawTrackedText(ctx, b.slide2.section1Title.toUpperCase(), marginX + pillW + 14, sec1Y + 21, 1.8);

    // 3-Column KPI Stat Cards
    const cardY = sec1Y + 44;
    const cardH = 224;
    const gap = 18;
    const cardW = (contentW - gap * 2) / 3;

    b.slide2.metrics.forEach((m, idx) => {
      const cx = marginX + idx * (cardW + gap);
      drawRoundedRect(ctx, cx, cardY, cardW, cardH, 14, '#FFFFFF', cardStroke, 1.5);

      let statSize = 40;
      ctx.fillStyle = terracotta;
      while (statSize > 24) {
        ctx.font = `700 ${statSize}px "Plus Jakarta Sans", sans-serif`;
        if (ctx.measureText(m.stat).width <= cardW - 44) break;
        statSize -= 2;
      }
      ctx.fillText(m.stat, cx + 22, cardY + 58);

      const mSpans: RichSpan[] = [
        { text: `${m.lead}: `, color: inkDark, font: '700 18.5px "Plus Jakarta Sans", sans-serif' },
        { text: m.detail, color: inkSlate, font: '400 18.5px "Plus Jakarta Sans", sans-serif' }
      ];
      drawWrappedRichSpans(ctx, mSpans, cx + 22, cardY + 100, cardW - 44, 26, 4);
    });

    // Section 2 Label
    const sec2Y = cardY + cardH + 38;
    ctx.fillStyle = inkDark;
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    drawTrackedText(ctx, b.slide2.section2Label.toUpperCase(), marginX, sec2Y, 1.8);

    // Deep Navy Spotlight Band
    const spotY = sec2Y + 18;
    const spotH = 180;
    drawRoundedRect(ctx, marginX, spotY, contentW, spotH, 16, navySpotlight);

    let spotStatFontSize = 42;
    ctx.fillStyle = goldAccent;
    while (spotStatFontSize > 26) {
      ctx.font = `700 ${spotStatFontSize}px "Plus Jakarta Sans", sans-serif`;
      if (ctx.measureText(b.slide2.spotlightStat).width <= 216) break;
      spotStatFontSize -= 2;
    }
    const spotStatW = ctx.measureText(b.slide2.spotlightStat).width;
    ctx.fillText(b.slide2.spotlightStat, marginX + Math.max(24, (266 - spotStatW) / 2), spotY + 104);

    // Subtle divider inside spotlight
    ctx.strokeStyle = 'rgba(229, 185, 76, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(marginX + 266, spotY + 28);
    ctx.lineTo(marginX + 266, spotY + spotH - 28);
    ctx.stroke();

    const spotSpans: RichSpan[] = [
      { text: b.slide2.spotlightBefore, color: '#FFFFFF', font: '400 22px "Plus Jakarta Sans", sans-serif' },
      { text: b.slide2.spotlightGold, color: goldAccent, font: '700 22px "Plus Jakarta Sans", sans-serif' },
      { text: b.slide2.spotlightAfter, color: '#FFFFFF', font: '400 22px "Plus Jakarta Sans", sans-serif' }
    ];
    drawWrappedRichSpans(ctx, spotSpans, marginX + 292, spotY + 56, contentW - 322, 32, 4);

    // Warm Cream/Sand Proof Box
    const boxY = spotY + spotH + 22;
    const boxH = 184;
    drawRoundedRect(ctx, marginX, boxY, contentW, boxH, 14, sandBg, sandStroke, 1.5);

    let pY = boxY + 52;
    b.slide2.proofBullets.slice(0, 2).forEach((pb) => {
      ctx.fillStyle = emerald;
      ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('✓', marginX + 28, pY);

      const pbSpans: RichSpan[] = pb.lead
        ? [
            { text: `${pb.lead} `, color: inkDark, font: '700 20px "Plus Jakarta Sans", sans-serif' },
            { text: pb.text, color: '#334155', font: '400 20px "Plus Jakarta Sans", sans-serif' }
          ]
        : [{ text: pb.text, color: inkDark, font: '500 20px "Plus Jakarta Sans", sans-serif' }];
      const nextPy = drawWrappedRichSpans(ctx, pbSpans, marginX + 60, pY, contentW - 92, 28, 2);
      pY = Math.max(nextPy + 16, pY + 72);
    });

    // Bottom Two-Tone Punchline
    const punchY = boxY + boxH + 46;
    const punchSpans: RichSpan[] = [
      { text: `${b.slide2.closingDark} `, color: inkDark, font: '700 28px "Playfair Display", Georgia, serif' },
      { text: b.slide2.closingAccent, color: terracotta, font: '700 28px "Playfair Display", Georgia, serif' }
    ];
    drawWrappedRichSpans(ctx, punchSpans, marginX, punchY, contentW, 38, 2);

    // Hairline divider & quiet sources footer
    ctx.strokeStyle = '#DDD5C7';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(marginX, 1218);
    ctx.lineTo(W - marginX, 1218);
    ctx.stroke();

    ctx.fillStyle = inkFoot;
    ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
    const srcLines = getWrappedLines(ctx, b.slide2.sourcesNote, 640);
    let srcY = 1248;
    for (const sl of srcLines.slice(0, 2)) {
      ctx.fillText(sl, marginX, srcY);
      srcY += 20;
    }

    ctx.fillStyle = inkDark;
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    const psLabel = 'PharmaSignal';
    ctx.fillText(psLabel, W - marginX - ctx.measureText(psLabel).width, 1248);

    ctx.fillStyle = inkFoot;
    ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
    const subAttr = 'Deal Desk · Verified filing';
    ctx.fillText(subAttr, W - marginX - ctx.measureText(subAttr).width, 1270);

    return canvas;
  }

  if (slideIndex === 2) {
    // SLIDE 3: Warm Paper Diagram & Value vs. Diligence Split
    ctx.fillStyle = paperBg;
    ctx.fillRect(0, 0, W, H);

    const marginX = 64;
    const contentW = W - marginX * 2; // 952

    ctx.fillStyle = terracotta;
    ctx.font = '700 16px "JetBrains Mono", "Courier New", monospace';
    drawTrackedText(ctx, b.slide3.kicker.toUpperCase(), marginX, 82, 2.2);

    const h3Spans: RichSpan[] = [
      { text: `${b.slide3.headlineDark} `, color: inkDark, font: '700 38px "Playfair Display", Georgia, serif' },
      { text: b.slide3.headlineAccent, color: terracotta, font: '700 38px "Playfair Display", Georgia, serif' }
    ];
    const afterH3Y = drawWrappedRichSpans(ctx, h3Spans, marginX, 140, contentW, 48, 2);

    // Light Hero Diagram Card
    const diagY = Math.max(afterH3Y + 12, 224);
    const diagH = 516;
    drawRoundedRect(ctx, marginX, diagY, contentW, diagH, 16, '#FFFFFF', cardStroke, 1.5);

    const diagramSrc = article.imageUrlLight || article.imageUrl;
    if (diagramSrc) {
      try {
        const loadedImg = await loadImageAsync(diagramSrc);
        const imgAspect = loadedImg.width / loadedImg.height;
        const frameAspect = (contentW - 28) / (diagH - 28);
        let dw = contentW - 28;
        let dh = diagH - 28;
        let dx = marginX + 14;
        let dy = diagY + 14;
        if (imgAspect > frameAspect) {
          dh = dw / imgAspect;
          dy = diagY + (diagH - dh) / 2;
        } else {
          dw = dh * imgAspect;
          dx = marginX + (contentW - dw) / 2;
        }
        ctx.drawImage(loadedImg, dx, dy, dw, dh);
      } catch {
        ctx.fillStyle = terracotta;
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(intel.slide2.diagramLabel, marginX + 36, diagY + 80);
      }
    }

    // Two Side-by-Side Rounded Cards: Value Drivers vs. Diligence Gates
    const colY = diagY + diagH + 24;
    const colGap = 24;
    const colW = (contentW - colGap) / 2;
    const colH = 312;

    // Left Card (Value Drivers)
    drawRoundedRect(ctx, marginX, colY, colW, colH, 16, '#FFFFFF', cardStroke, 1.5);
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    const valTagW = ctx.measureText(b.slide3.valueHeader.toUpperCase()).width + 30;
    drawRoundedRect(ctx, marginX + 24, colY + 22, Math.min(colW - 48, valTagW), 28, 7, '#15803D');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(b.slide3.valueHeader.toUpperCase(), marginX + 38, colY + 41);

    let vY = colY + 82;
    b.slide3.valuePoints.slice(0, 3).forEach((vp) => {
      ctx.fillStyle = emerald;
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('✓', marginX + 24, vY);
      const nextVy = drawWrappedRichSpans(
        ctx,
        [{ text: vp, color: inkDark, font: '500 18px "Plus Jakarta Sans", sans-serif' }],
        marginX + 52,
        vY,
        colW - 76,
        24,
        3
      );
      vY = Math.max(nextVy + 14, vY + 62);
    });

    // Right Card (Diligence Gates)
    const rx = marginX + colW + colGap;
    drawRoundedRect(ctx, rx, colY, colW, colH, 16, '#FFFFFF', cardStroke, 1.5);
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    const riskTagW = ctx.measureText(b.slide3.riskHeader.toUpperCase()).width + 30;
    drawRoundedRect(ctx, rx + 24, colY + 22, Math.min(colW - 48, riskTagW), 28, 7, terracottaPill);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(b.slide3.riskHeader.toUpperCase(), rx + 38, colY + 41);

    let rY = colY + 82;
    b.slide3.riskPoints.slice(0, 3).forEach((rp) => {
      ctx.fillStyle = terracotta;
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('!', rx + 26, rY);
      const nextRy = drawWrappedRichSpans(
        ctx,
        [{ text: rp, color: inkDark, font: '500 18px "Plus Jakarta Sans", sans-serif' }],
        rx + 52,
        rY,
        colW - 76,
        24,
        3
      );
      rY = Math.max(nextRy + 14, rY + 62);
    });

    // Bottom Warm Sand Decision Strip
    const stripY = colY + colH + 20;
    const stripH = 104;
    drawRoundedRect(ctx, marginX, stripY, contentW, stripH, 12, sandBg, sandStroke, 1.25);

    ctx.fillStyle = terracotta;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    drawTrackedText(ctx, 'BD DECISION RULE', marginX + 24, stripY + 30, 1.8);

    drawWrappedRichSpans(
      ctx,
      [{ text: b.slide3.decisionUseCase, color: inkDark, font: '600 18.5px "Plus Jakarta Sans", sans-serif' }],
      marginX + 24,
      stripY + 60,
      contentW - 48,
      25,
      2
    );

    // Hairline Footer
    ctx.strokeStyle = '#DDD5C7';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(marginX, 1236);
    ctx.lineTo(W - marginX, 1236);
    ctx.stroke();

    ctx.fillStyle = inkDark;
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PHARMASIGNAL.COM', marginX, 1278);

    ctx.fillStyle = inkFoot;
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    const nextTxt = 'Swipe for BD Checklist →';
    ctx.fillText(nextTxt, W - marginX - ctx.measureText(nextTxt).width, 1278);

    return canvas;
  }

  // SLIDE 4: Deep Sapphire Executive Principle & Diligence Checklist (Bookend)
  drawSapphireBackdrop();
  const marginX = 82;
  const contentW = W - marginX * 2;

  ctx.fillStyle = goldAccent;
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  drawTrackedText(ctx, b.slide4.kicker.toUpperCase(), marginX, 134, 2.6);

  ctx.fillStyle = goldAccent;
  ctx.fillRect(marginX, 166, 66, 5);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 700 38px "Playfair Display", Georgia, serif';
  const qLines = getWrappedLines(ctx, `“${b.slide4.quote}”`, contentW);
  let qy = 248;
  for (const ql of qLines.slice(0, 5)) {
    ctx.fillText(ql, marginX, qy);
    qy += 52;
  }

  const ruleY = Math.max(qy + 22, 480);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(marginX, ruleY);
  ctx.lineTo(W - marginX, ruleY);
  ctx.stroke();

  ctx.fillStyle = goldAccent;
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  drawTrackedText(ctx, b.slide4.checklistHeader.toUpperCase(), marginX, ruleY + 46, 2.2);

  let cpY = ruleY + 106;
  b.slide4.checkpoints.slice(0, 3).forEach((cp, idx) => {
    const badgeRadius = 21;
    const bx = marginX + badgeRadius;
    const by = cpY - 8;

    ctx.beginPath();
    ctx.arc(bx, by, badgeRadius, 0, Math.PI * 2);
    ctx.fillStyle = goldAccent;
    ctx.fill();

    ctx.fillStyle = inkOnGold;
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    const d = String(idx + 1);
    ctx.fillText(d, bx - ctx.measureText(d).width / 2, by + 7);

    const nextCpY = drawWrappedRichSpans(
      ctx,
      [{ text: cp, color: '#F8FAFC', font: '500 24px "Plus Jakarta Sans", sans-serif' }],
      marginX + 66,
      cpY,
      contentW - 66,
      34,
      3
    );
    cpY = Math.max(nextCpY + 26, cpY + 106);
  });

  // High-contrast Sapphire CTA Pill Box
  const ctaY = 1020;
  const ctaH = 156;
  drawRoundedRect(ctx, marginX, ctaY, contentW, ctaH, 16, 'rgba(255, 255, 255, 0.08)', 'rgba(229, 185, 76, 0.72)', 1.5);

  ctx.fillStyle = goldAccent;
  ctx.font = '700 15px "JetBrains Mono", monospace';
  drawTrackedText(ctx, b.slide4.ctaLabel.toUpperCase(), marginX + 34, ctaY + 44, 2.0);

  ctx.fillStyle = '#FFFFFF';
  const cleanUrl = b.slide4.canonicalUrl.replace(/^https?:\/\//, '');
  const maxUrlW = contentW - 68;
  let urlFontSize = 21;
  while (urlFontSize > 13) {
    ctx.font = `700 ${urlFontSize}px "JetBrains Mono", monospace`;
    if (ctx.measureText(cleanUrl).width <= maxUrlW) break;
    urlFontSize -= 1;
  }
  ctx.fillText(cleanUrl, marginX + 34, ctaY + 86);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = 'italic 20px "Newsreader", Georgia, serif';
  ctx.fillText(b.slide4.cadenceLine, marginX + 34, ctaY + 126);

  // Bottom divider & footer
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(marginX, 1214);
  ctx.lineTo(W - marginX, 1214);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PharmaSignal', marginX, 1262);
  const psW = ctx.measureText('PharmaSignal').width;
  ctx.fillStyle = mutedIce;
  ctx.font = '400 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(' · Deal Desk', marginX + psW, 1262);

  const shareText = 'Save & share with your BD team';
  const sw = ctx.measureText(shareText).width;
  ctx.fillText(shareText, W - marginX - sw, 1262);

  return canvas;
}

/**
 * Editorial Broadsheet 1080 × 1350 Renderer for Custom Multi-Slide Decks (e.g., 9-slide 2026 Annual Review)
 */
async function renderBroadsheetCustomSlideToCanvas(
  slideIndex: number,
  cs: CustomCarouselSlide,
  totalSlides: number
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font-loading timeout
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');

  const W = 1080;
  const H = 1350;

  // Editorial Broadsheet Palette
  const sapphireTop = '#142370';
  const sapphireBottom = '#0B154A';
  const goldAccent = '#E5B94C';
  const softIce = '#CBD5E1';
  const mutedIce = '#B4C0E0';

  const paperBg = '#F8F4EC';
  const terracotta = '#A34E2D';
  const terracottaPill = '#9E472A';
  const inkDark = '#111827';
  const inkSlate = '#475569';
  const inkFoot = '#64748B';
  const cardStroke = '#E4DDD0';
  const navySpotlight = '#14213D';
  const sandBg = '#EFE9DC';
  const sandStroke = '#DDD3C0';

  const drawSapphireBackdrop = () => {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, sapphireTop);
    grad.addColorStop(1, sapphireBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  };

  const drawSapphireFooter = (leftText: string, rightText: string) => {
    const marginX = 82;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(marginX, 1214);
    ctx.lineTo(W - marginX, 1214);
    ctx.stroke();

    const parts = leftText.split('·');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    const lead = parts[0].trim();
    ctx.fillText(lead, marginX, 1262);
    const leadW = ctx.measureText(lead).width;

    if (parts[1]) {
      ctx.fillStyle = mutedIce;
      ctx.font = '400 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(` · ${parts[1].trim()}`, marginX + leadW, 1262);
    }

    ctx.fillStyle = mutedIce;
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(rightText, W - marginX - ctx.measureText(rightText).width, 1262);
  };

  const drawPaperHeaderAndFooter = (footerRight: string) => {
    const marginX = 68;
    const contentW = W - marginX * 2;

    ctx.fillStyle = paperBg;
    ctx.fillRect(0, 0, W, H);

    // Kicker + Slide Indicator
    ctx.fillStyle = terracotta;
    ctx.font = '700 15px "JetBrains Mono", "Courier New", monospace';
    drawTrackedText(ctx, cs.kicker.toUpperCase(), marginX, 82, 2.0);

    const counter = `${slideIndex + 1} / ${totalSlides}`;
    ctx.fillStyle = inkFoot;
    ctx.font = '700 14px "JetBrains Mono", "Courier New", monospace';
    ctx.fillText(counter, W - marginX - ctx.measureText(counter).width, 82);

    // Two-tone Playfair Display Headline
    let headlineSize = 44;
    const testFull = `${cs.headlineDark || cs.headline} ${cs.headlineAccent || ''}`.trim();
    while (headlineSize > 34) {
      ctx.font = `700 ${headlineSize}px "Playfair Display", Georgia, serif`;
      if (getWrappedLines(ctx, testFull, contentW).length <= 3) break;
      headlineSize -= 2;
    }

    const spans: RichSpan[] = cs.headlineDark && cs.headlineAccent
      ? [
          { text: `${cs.headlineDark} `, color: inkDark, font: `700 ${headlineSize}px "Playfair Display", Georgia, serif` },
          { text: cs.headlineAccent, color: terracotta, font: `700 ${headlineSize}px "Playfair Display", Georgia, serif` }
        ]
      : [{ text: cs.headline, color: inkDark, font: `700 ${headlineSize}px "Playfair Display", Georgia, serif` }];

    const afterHeadY = drawWrappedRichSpans(ctx, spans, marginX, 146, contentW, headlineSize + 10, 3);

    // Footer divider
    ctx.strokeStyle = '#DDD5C7';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(marginX, 1228);
    ctx.lineTo(W - marginX, 1228);
    ctx.stroke();

    ctx.fillStyle = inkDark;
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cs.footerLeft || 'PHARMASIGNAL.COM', marginX, 1272);

    ctx.fillStyle = inkFoot;
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(footerRight, W - marginX - ctx.measureText(footerRight).width, 1272);

    return { marginX, contentW, afterHeadY };
  };

  const drawSandCallout = (
    marginX: number,
    y: number,
    contentW: number,
    h: number,
    label: string,
    text: string
  ) => {
    drawRoundedRect(ctx, marginX, y, contentW, h, 14, sandBg, sandStroke, 1.5);
    ctx.fillStyle = terracotta;
    ctx.font = '700 14px "JetBrains Mono", "Courier New", monospace';
    drawTrackedText(ctx, label.toUpperCase(), marginX + 32, y + 46, 2.0);

    drawWrappedRichSpans(
      ctx,
      [{ text, color: inkDark, font: '600 26px "Plus Jakarta Sans", sans-serif' }],
      marginX + 32,
      y + 92,
      contentW - 64,
      36,
      3
    );
  };

  const drawBadgePill = (
    x: number,
    y: number,
    text: string,
    bgColor: string,
    textColor: string,
    borderColor?: string
  ) => {
    const upper = text.toUpperCase();
    const tracking = 1.6;
    ctx.font = '700 13px "JetBrains Mono", "Courier New", monospace';
    const chars = Array.from(upper);
    let textW = 0;
    for (let i = 0; i < chars.length; i++) {
      textW += ctx.measureText(chars[i]).width + (i < chars.length - 1 ? tracking : 0);
    }
    const padX = 16;
    drawRoundedRect(ctx, x, y, textW + padX * 2, 34, 8, bgColor, borderColor, borderColor ? 1 : 0);
    ctx.fillStyle = textColor;
    drawTrackedText(ctx, upper, x + padX, y + 22, tracking);
  };

  const layout = cs.broadsheetLayout;

  // SLIDE 1: Cover (Deep Sapphire)
  if (layout === 'bd2026-cover') {
    drawSapphireBackdrop();
    const marginX = 82;
    const contentW = W - marginX * 2;

    ctx.fillStyle = goldAccent;
    ctx.font = '700 17px "JetBrains Mono", "Courier New", monospace';
    drawTrackedText(ctx, cs.kicker.toUpperCase(), marginX, 134, 2.6);

    ctx.fillStyle = goldAccent;
    ctx.fillRect(marginX, 166, 72, 5);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 60px "Playfair Display", Georgia, serif';
    const headLines = getWrappedLines(ctx, cs.headline, contentW);
    let hy = 258;
    for (const hl of headLines.slice(0, 4)) {
      ctx.fillText(hl, marginX, hy);
      hy += 72;
    }

    // Two-line italic thesis
    const sub1 = cs.sublines?.[0] || "The biggest shift wasn't simply where capital moved.";
    const sub2 = cs.sublines?.[1] || 'It was how risk, rights and execution moved into the deal structure.';

    let sy = Math.max(hy + 18, 492);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'italic 27px "Newsreader", Georgia, serif';
    for (const sl of getWrappedLines(ctx, sub1, contentW)) {
      ctx.fillText(sl, marginX, sy);
      sy += 38;
    }
    sy += 8;
    ctx.fillStyle = goldAccent;
    ctx.font = 'italic 700 28px "Newsreader", Georgia, serif';
    for (const sl of getWrappedLines(ctx, sub2, contentW)) {
      ctx.fillText(sl, marginX, sy);
      sy += 40;
    }

    // 7-Trend Architectural Index Matrix
    const gridY = Math.max(sy + 48, 706);
    ctx.fillStyle = goldAccent;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    drawTrackedText(ctx, 'SEVEN STRUCTURAL SHIFTS · ANNUAL INDEX', marginX, gridY - 22, 2.0);

    const items = cs.listItems || [];
    const colGap = 18;
    const tileW = (contentW - colGap) / 2;
    const tileH = 74;
    const rowGap = 16;

    for (let i = 0; i < 8; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const tx = marginX + col * (tileW + colGap);
      const ty = gridY + row * (tileH + rowGap);

      if (i < items.length) {
        drawRoundedRect(ctx, tx, ty, tileW, tileH, 10, 'rgba(255, 255, 255, 0.06)', 'rgba(255, 255, 255, 0.16)', 1.2);
        const parts = items[i].split(' ');
        const num = parts[0];
        const title = parts.slice(1).join(' ');

        ctx.fillStyle = goldAccent;
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText(num, tx + 22, ty + 44);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(title, tx + 64, ty + 44);
      } else {
        drawRoundedRect(ctx, tx, ty, tileW, tileH, 10, 'rgba(229, 185, 76, 0.14)', 'rgba(229, 185, 76, 0.65)', 1.5);
        ctx.fillStyle = goldAccent;
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('→  The 2026 PharmaSignal Read', tx + 22, ty + 44);
      }
    }

    drawSapphireFooter(cs.footerLeft || 'PharmaSignal · 2026 Annual Review', cs.footerRight || 'Swipe for Trend 01 →');
    return canvas;
  }

  // SLIDE 9: Closing / CTA (Deep Sapphire)
  if (layout === 'bd2026-closing') {
    drawSapphireBackdrop();
    const marginX = 82;
    const contentW = W - marginX * 2;

    ctx.fillStyle = goldAccent;
    ctx.font = '700 17px "JetBrains Mono", "Courier New", monospace';
    drawTrackedText(ctx, cs.kicker.toUpperCase(), marginX, 118, 2.4);

    ctx.fillStyle = goldAccent;
    ctx.fillRect(marginX, 148, 68, 5);

    // Shift Contrast: Moving from -> toward
    let y = 212;
    ctx.fillStyle = softIce;
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cs.shiftFromLabel || 'Deal quality is moving from:', marginX, y);
    y += 52;

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 38px "Playfair Display", Georgia, serif';
    ctx.fillText(cs.shiftFromText || '“What is being licensed?”', marginX, y);
    y += 60;

    ctx.fillStyle = goldAccent;
    ctx.font = '700 19px "JetBrains Mono", monospace';
    drawTrackedText(ctx, (cs.shiftToLabel || 'toward:').toUpperCase(), marginX, y, 2.0);
    y += 46;

    const afterToY = drawWrappedRichSpans(
      ctx,
      [{ text: cs.shiftToText || '“How are uncertainty and execution allocated?”', color: '#FFFFFF', font: '700 42px "Playfair Display", Georgia, serif' }],
      marginX,
      y,
      contentW,
      54,
      3
    );

    // Principle Card
    const pY = Math.max(afterToY + 34, 520);
    const pH = 310;
    drawRoundedRect(ctx, marginX, pY, contentW, pH, 16, 'rgba(255, 255, 255, 0.07)', 'rgba(229, 185, 76, 0.58)', 1.5);

    ctx.fillStyle = goldAccent;
    ctx.font = '700 15px "JetBrains Mono", monospace';
    drawTrackedText(ctx, (cs.principleLabel || 'PHARMASIGNAL PRINCIPLE').toUpperCase(), marginX + 40, pY + 54, 2.2);

    drawWrappedRichSpans(
      ctx,
      [{ text: cs.principleQuote || cs.headline, color: '#FFFFFF', font: 'italic 700 34px "Playfair Display", Georgia, serif' }],
      marginX + 40,
      pY + 116,
      contentW - 80,
      48,
      4
    );

    // CTA Block
    const ctaY = pY + pH + 34;
    const ctaH = 188;
    drawRoundedRect(ctx, marginX, ctaY, contentW, ctaH, 16, 'rgba(255, 255, 255, 0.10)', 'rgba(229, 185, 76, 0.78)', 1.75);

    const ctaText = cs.ctaLine || 'Read the full Annual Review → PharmaSignal.com';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    const ctaLines = getWrappedLines(ctx, ctaText, contentW - 72);
    let cyPos = ctaY + 66;
    for (const cl of ctaLines.slice(0, 2)) {
      ctx.fillText(cl, marginX + 36, cyPos);
      cyPos += 34;
    }

    ctx.fillStyle = goldAccent;
    ctx.font = 'italic 22px "Newsreader", Georgia, serif';
    ctx.fillText(cs.cadenceLine || 'Get the PharmaSignal Decision Brief — every two weeks.', marginX + 36, ctaY + 138);

    drawSapphireFooter(cs.footerLeft || 'PharmaSignal · 2026 Annual Review', cs.footerRight || 'Save & share with your BD team');
    return canvas;
  }

  // SLIDES 2–8: Warm Alabaster Broadsheet
  const { marginX, contentW, afterHeadY } = drawPaperHeaderAndFooter(cs.footerRight || 'Swipe →');

  if (layout === 'bd2026-china') {
    // Deep Navy Stat Spotlight
    const spotY = Math.max(afterHeadY + 28, 304);
    const spotH = 264;
    drawRoundedRect(ctx, marginX, spotY, contentW, spotH, 16, navySpotlight);

    ctx.fillStyle = goldAccent;
    ctx.font = '700 92px "Plus Jakarta Sans", sans-serif';
    const stat = cs.statValue || '51%';
    const statW = ctx.measureText(stat).width;
    ctx.fillText(stat, marginX + Math.max(36, (268 - statW) / 2), spotY + 150);

    ctx.fillStyle = softIce;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    const subLbl = 'Q3 2026 · ≥$50M';
    const subLblW = ctx.measureText(subLbl).width;
    ctx.fillText(subLbl, marginX + Math.max(36, (268 - subLblW) / 2), spotY + 194);

    ctx.strokeStyle = 'rgba(229, 185, 76, 0.30)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(marginX + 276, spotY + 38);
    ctx.lineTo(marginX + 276, spotY + spotH - 38);
    ctx.stroke();

    drawWrappedRichSpans(
      ctx,
      [
        { text: '51% ', color: goldAccent, font: '700 27px "Plus Jakarta Sans", sans-serif' },
        { text: 'of large big-pharma licensing deals with ', color: '#FFFFFF', font: '400 27px "Plus Jakarta Sans", sans-serif' },
        { text: '≥$50M upfront ', color: goldAccent, font: '700 27px "Plus Jakarta Sans", sans-serif' },
        { text: 'involved China-origin assets through Q3 2026.', color: '#FFFFFF', font: '400 27px "Plus Jakarta Sans", sans-serif' }
      ],
      marginX + 308,
      spotY + 72,
      contentW - 344,
      40,
      4
    );

    // White Card: What changed
    const cardY = spotY + spotH + 34;
    const cardH = 278;
    drawRoundedRect(ctx, marginX, cardY, contentW, cardH, 16, '#FFFFFF', cardStroke, 1.5);

    drawBadgePill(marginX + 34, cardY + 32, cs.sectionLabel || 'What changed', terracottaPill, '#FFFFFF');

    drawWrappedRichSpans(
      ctx,
      [{ text: cs.sectionText || '', color: inkDark, font: '500 30px "Newsreader", Georgia, serif' }],
      marginX + 34,
      cardY + 116,
      contentW - 68,
      44,
      3
    );

    // Sand Callout: BD implication
    drawSandCallout(marginX, cardY + cardH + 30, contentW, 240, cs.implicationLabel || 'BD implication', cs.implicationText || '');
    return canvas;
  }

  if (layout === 'bd2026-selectivity') {
    const leadY = Math.max(afterHeadY + 14, 276);
    const afterLeadY = drawWrappedRichSpans(
      ctx,
      [{ text: cs.body, color: inkSlate, font: '500 25px "Plus Jakarta Sans", sans-serif' }],
      marginX,
      leadY,
      contentW,
      36,
      3
    );

    const secY = Math.max(afterLeadY + 18, 396);
    drawBadgePill(marginX, secY, cs.sectionLabel || 'THE MECHANISM', terracottaPill, '#FFFFFF');

    // Vertical 3-Step Flow
    const steps = cs.flowSteps || ['Pipeline pressure', 'Scarce differentiated assets', 'Higher strategic-fit threshold'];
    let flowY = secY + 58;
    steps.forEach((step, idx) => {
      const isFinal = idx === steps.length - 1;
      const boxH = 98;
      drawRoundedRect(
        ctx,
        marginX,
        flowY,
        contentW,
        boxH,
        14,
        isFinal ? navySpotlight : '#FFFFFF',
        isFinal ? navySpotlight : cardStroke,
        1.5
      );

      // Index Chip
      drawRoundedRect(ctx, marginX + 26, flowY + 26, 46, 46, 10, isFinal ? goldAccent : sandBg);
      ctx.fillStyle = isFinal ? navySpotlight : terracotta;
      ctx.font = '700 18px "JetBrains Mono", monospace';
      const idxTxt = `0${idx + 1}`;
      ctx.fillText(idxTxt, marginX + 26 + (46 - ctx.measureText(idxTxt).width) / 2, flowY + 55);

      ctx.fillStyle = isFinal ? goldAccent : inkDark;
      ctx.font = '700 28px "Playfair Display", Georgia, serif';
      ctx.fillText(step, marginX + 94, flowY + 58);

      flowY += boxH;
      if (idx < steps.length - 1) {
        ctx.fillStyle = terracotta;
        ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
        const arrow = '↓';
        ctx.fillText(arrow, (W - ctx.measureText(arrow).width) / 2, flowY + 34);
        flowY += 46;
      }
    });

    drawSandCallout(marginX, flowY + 32, contentW, 240, cs.implicationLabel || 'BD implication', cs.implicationText || '');
    return canvas;
  }

  if (layout === 'bd2026-economics') {
    const statCardY = Math.max(afterHeadY + 24, 290);
    const statCardH = 224;
    drawRoundedRect(ctx, marginX, statCardY, contentW, statCardH, 16, '#FFFFFF', cardStroke, 1.5);

    ctx.fillStyle = terracotta;
    ctx.font = '700 84px "Plus Jakarta Sans", sans-serif';
    const stat = cs.statValue || '~6%';
    const statW = ctx.measureText(stat).width;
    ctx.fillText(stat, marginX + Math.max(32, (240 - statW) / 2), statCardY + 138);

    ctx.strokeStyle = cardStroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(marginX + 256, statCardY + 34);
    ctx.lineTo(marginX + 256, statCardY + statCardH - 34);
    ctx.stroke();

    drawWrappedRichSpans(
      ctx,
      [
        { text: 'Upfront cash represented only about ', color: inkDark, font: '400 26px "Plus Jakarta Sans", sans-serif' },
        { text: '6% ', color: terracotta, font: '700 26px "Plus Jakarta Sans", sans-serif' },
        { text: 'of announced biopharma licensing R&D value through Q3 2026.', color: inkDark, font: '400 26px "Plus Jakarta Sans", sans-serif' }
      ],
      marginX + 288,
      statCardY + 62,
      contentW - 324,
      38,
      4
    );

    // Deep Navy Inequality Card
    const eqY = statCardY + statCardH + 30;
    const eqH = 382;
    drawRoundedRect(ctx, marginX, eqY, contentW, eqH, 16, navySpotlight);

    const parts = cs.equationParts || ['Headline value', 'cash at signing', 'capital at risk'];
    const rowY = [eqY + 86, eqY + 204, eqY + 322];
    const eqSymbolY = [eqY + 144, eqY + 262];

    parts.forEach((p, idx) => {
      ctx.fillStyle = idx === 0 ? '#FFFFFF' : idx === 1 ? softIce : goldAccent;
      ctx.font = '700 40px "Playfair Display", Georgia, serif';
      ctx.fillText(p, (W - ctx.measureText(p).width) / 2, rowY[idx]);
    });
    eqSymbolY.forEach((ey) => {
      ctx.fillStyle = goldAccent;
      ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
      const sym = '≠';
      ctx.fillText(sym, (W - ctx.measureText(sym).width) / 2, ey);
    });

    drawSandCallout(marginX, eqY + eqH + 30, contentW, 224, cs.implicationLabel || 'BD question', cs.implicationText || '');
    return canvas;
  }

  if (layout === 'bd2026-earlier') {
    const leadY = Math.max(afterHeadY + 18, 286);
    ctx.fillStyle = inkSlate;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cs.body, marginX, leadY);

    const items = cs.listItems || ['milestones', 'options', 'staged handoffs', 'decision gates', 'reversion rights'];
    let listY = leadY + 42;
    items.forEach((item, idx) => {
      const rowH = 88;
      drawRoundedRect(ctx, marginX, listY, contentW, rowH, 12, '#FFFFFF', cardStroke, 1.5);

      drawRoundedRect(ctx, marginX + 24, listY + 21, 46, 46, 10, sandBg);
      ctx.fillStyle = terracotta;
      ctx.font = '700 18px "JetBrains Mono", monospace';
      const n = `0${idx + 1}`;
      ctx.fillText(n, marginX + 24 + (46 - ctx.measureText(n).width) / 2, listY + 50);

      ctx.fillStyle = inkDark;
      ctx.font = '700 29px "Playfair Display", Georgia, serif';
      ctx.fillText(`•  ${item}`, marginX + 92, listY + 53);

      listY += rowH + 16;
    });

    // Deep Navy Mechanism Box
    const mechY = listY + 22;
    const mechH = 240;
    drawRoundedRect(ctx, marginX, mechY, contentW, mechH, 16, navySpotlight);

    ctx.fillStyle = goldAccent;
    ctx.font = '700 15px "JetBrains Mono", monospace';
    drawTrackedText(ctx, (cs.sectionLabel || 'The mechanism').toUpperCase(), marginX + 36, mechY + 52, 2.0);

    drawWrappedRichSpans(
      ctx,
      [{ text: cs.sectionText || '', color: '#FFFFFF', font: '600 28px "Playfair Display", Georgia, serif' }],
      marginX + 36,
      mechY + 106,
      contentW - 72,
      40,
      3
    );
    return canvas;
  }

  if (layout === 'bd2026-portfolio') {
    const leadY = Math.max(afterHeadY + 14, 286);
    const afterLeadY = drawWrappedRichSpans(
      ctx,
      [{ text: cs.body, color: inkSlate, font: '500 26px "Plus Jakarta Sans", sans-serif' }],
      marginX,
      leadY,
      contentW,
      36,
      2
    );

    const secY = Math.max(afterLeadY + 16, 386);
    drawBadgePill(marginX, secY, cs.sectionLabel || 'Why it matters', terracottaPill, '#FFFFFF');

    const parts = cs.equationParts || ['Asset economics', 'portfolio economics', 'shared governance'];
    let eqY = secY + 54;
    parts.forEach((part, idx) => {
      const boxH = 84;
      drawRoundedRect(ctx, marginX, eqY, contentW, boxH, 12, '#FFFFFF', cardStroke, 1.5);
      const label = idx === 0 ? part : `+  ${part}`;
      ctx.fillStyle = inkDark;
      ctx.font = '700 28px "Playfair Display", Georgia, serif';
      ctx.fillText(label, (W - ctx.measureText(label).width) / 2, eqY + 51);
      eqY += boxH + 14;
    });

    // Deep Navy Convergence Pill
    const convH = 92;
    drawRoundedRect(ctx, marginX, eqY + 6, contentW, convH, 14, navySpotlight);
    const resTxt = cs.sectionText || 'must work together.';
    ctx.fillStyle = goldAccent;
    ctx.font = 'italic 700 30px "Playfair Display", Georgia, serif';
    ctx.fillText(resTxt, (W - ctx.measureText(resTxt).width) / 2, eqY + 60);

    drawSandCallout(marginX, eqY + convH + 34, contentW, 240, cs.implicationLabel || 'BD implication', cs.implicationText || '');
    return canvas;
  }

  if (layout === 'bd2026-territory') {
    const leadY = Math.max(afterHeadY + 14, 286);
    const afterLeadY = drawWrappedRichSpans(
      ctx,
      [{ text: cs.body, color: inkSlate, font: '500 26px "Plus Jakarta Sans", sans-serif' }],
      marginX,
      leadY,
      contentW,
      36,
      2
    );

    const matrixY = Math.max(afterLeadY + 26, 392);
    const tiles = cs.matrixItems || ['RIGHTS', 'DEVELOPMENT', 'REGULATORY', 'CMC / SUPPLY', 'MARKET ACCESS', 'COMMERCIALIZATION'];
    const colGap = 24;
    const rowGap = 20;
    const tileW = (contentW - colGap) / 2;
    const tileH = 114;

    tiles.forEach((tile, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const tx = marginX + col * (tileW + colGap);
      const ty = matrixY + row * (tileH + rowGap);

      drawRoundedRect(ctx, tx, ty, tileW, tileH, 12, '#FFFFFF', cardStroke, 1.5);
      // Crisp top terracotta hairline
      ctx.fillStyle = terracotta;
      ctx.fillRect(tx + 24, ty, 52, 4);

      ctx.fillStyle = inkDark;
      ctx.font = '700 22px "JetBrains Mono", "Courier New", monospace';
      ctx.fillText(tile, tx + 24, ty + 68);
    });

    const capY = matrixY + 3 * (tileH + rowGap) + 8;
    const capH = 88;
    drawRoundedRect(ctx, marginX, capY, contentW, capH, 12, navySpotlight);
    const capTxt = cs.matrixCaption || 'can cross the boundary at different times.';
    ctx.fillStyle = goldAccent;
    ctx.font = 'italic 700 26px "Playfair Display", Georgia, serif';
    ctx.fillText(capTxt, (W - ctx.measureText(capTxt).width) / 2, capY + 52);

    drawSandCallout(marginX, capY + capH + 34, contentW, 210, cs.implicationLabel || 'BD implication', cs.implicationText || '');
    return canvas;
  }

  // SLIDE 8: bd2026-capability (Default remaining broadsheet custom layout)
  const leadY = Math.max(afterHeadY + 14, 286);
  ctx.fillStyle = inkSlate;
  ctx.font = '500 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(cs.body, marginX, leadY);

  // Do not ask card (muted white)
  const badY = leadY + 46;
  const badH = 216;
  drawRoundedRect(ctx, marginX, badY, contentW, badH, 16, '#FFFFFF', cardStroke, 1.5);

  drawBadgePill(marginX + 34, badY + 28, cs.contrastBadLabel || 'Do not ask:', '#F1F5F9', inkSlate, '#CBD5E1');

  drawWrappedRichSpans(
    ctx,
    [{ text: cs.contrastBadText || '', color: inkSlate, font: '600 32px "Playfair Display", Georgia, serif' }],
    marginX + 34,
    badY + 106,
    contentW - 68,
    44,
    2
  );

  // Ask card (Deep Navy + Gold Highlight)
  const goodY = badY + badH + 26;
  const goodH = 278;
  drawRoundedRect(ctx, marginX, goodY, contentW, goodH, 16, navySpotlight);

  drawBadgePill(marginX + 34, goodY + 30, cs.contrastGoodLabel || 'Ask:', goldAccent, navySpotlight);

  drawWrappedRichSpans(
    ctx,
    [{ text: cs.contrastGoodText || '', color: '#FFFFFF', font: '700 34px "Playfair Display", Georgia, serif' }],
    marginX + 34,
    goodY + 114,
    contentW - 68,
    46,
    3
  );

  // Sand PharmaSignal Lens Strip
  drawSandCallout(
    marginX,
    goodY + goodH + 34,
    contentW,
    210,
    cs.sectionLabel || 'PHARMASIGNAL LENS',
    cs.sectionText || 'Capability-to-Obligation Fit'
  );

  return canvas;
}

/**
 * Pure Canvas 2D Portrait Slide Renderer (1080 × 1350px 4:5 Portrait)
 * Conforms to executive BD standard: verified company anchors, no marketing hype, max 35 words/slide.
 */
async function renderSlideToCanvas(
  article: Article,
  slideIndex: number,
  intel: DealSlideData,
  templateStyle: CarouselTemplateStyle = 'broadsheet'
): Promise<HTMLCanvasElement> {
  if (templateStyle === 'broadsheet') {
    const customSlide = intel.customSlides?.[slideIndex];
    if (customSlide?.broadsheetLayout) {
      return renderBroadsheetCustomSlideToCanvas(slideIndex, customSlide, intel.customSlides!.length);
    }
    if ((!intel.customSlides || intel.customSlides.length === 0) && intel.broadsheet) {
      return renderBroadsheetSlideToCanvas(article, slideIndex, intel);
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');

  const W = 1080;
  const H = 1350;
  const marginX = 64;
  const contentW = W - marginX * 2; // 952px

  // Light Mode Palette (matches PharmaSignal Light Hero Diagrams)
  const bgCanvas = '#F8F9FA';
  const bezelColor = '#EAE4D7';
  const cardBg = '#FFFFFF';
  const subCardBg = '#F1F5F9';
  const inkPrimary = '#061426';
  const inkBody = '#1E293B';
  const inkMuted = '#475569';
  const gold = '#9A7426';
  const goldDark = '#805F1C';
  const goldSoft = 'rgba(154, 116, 38, 0.08)';
  const goldBorder = 'rgba(154, 116, 38, 0.45)';
  const goldBorderStrong = 'rgba(154, 116, 38, 0.78)';
  const greenAccent = '#15803D';

  // Background - Warm Editorial Off-White
  ctx.fillStyle = bgCanvas;
  ctx.fillRect(0, 0, W, H);

  // Outer 24px Solid Bezel
  ctx.strokeStyle = bezelColor;
  ctx.lineWidth = 24;
  ctx.strokeRect(12, 12, W - 24, H - 24);

  // Inner Subtle Gold Accent Border
  ctx.strokeStyle = goldBorder;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // Subtle Dot Matrix Background
  ctx.fillStyle = 'rgba(154, 116, 38, 0.09)';
  for (let gx = 44; gx < W - 44; gx += 36) {
    for (let gy = 44; gy < H - 44; gy += 36) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }

  // --- COMMON HEADER (y: 50 - 110) ---
  const isDeal = !!article.isDealSignal;

  // Gold square logo indicator
  ctx.fillStyle = gold;
  ctx.fillRect(marginX, 62, 14, 14);

  // Header Brand Tag
  ctx.fillStyle = goldDark;
  ctx.font = 'bold 15px "Courier New", Courier, monospace';
  ctx.fillText(isDeal ? 'PHARMASIGNAL · DEAL DESK' : 'PHARMASIGNAL · DECISION LENS', marginX + 26, 74);

  // Slide Counter
  const customSlides = intel.customSlides;
  const totalSlides = customSlides && customSlides.length > 0 ? customSlides.length : 4;
  ctx.fillStyle = inkMuted;
  ctx.font = 'bold 13px "Courier New", Courier, monospace';
  const slideText = `SLIDE ${slideIndex + 1} OF ${totalSlides}`;
  const slideTextWidth = ctx.measureText(slideText).width;
  ctx.fillText(slideText, W - marginX - slideTextWidth, 74);

  // Header Divider
  ctx.strokeStyle = 'rgba(154, 116, 38, 0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(marginX, 96);
  ctx.lineTo(W - marginX, 96);
  ctx.stroke();

  // --- COMMON FOOTER (y: 1240 - 1300) ---
  ctx.strokeStyle = 'rgba(154, 116, 38, 0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(marginX, 1245);
  ctx.lineTo(W - marginX, 1245);
  ctx.stroke();

  ctx.fillStyle = goldDark;
  ctx.font = 'bold 13px "Courier New", Courier, monospace';
  ctx.fillText('PHARMASIGNAL.COM · BD DECISION INTELLIGENCE', marginX, 1278);

  const footerRightText = slideIndex === totalSlides - 1
    ? 'Follow PharmaSignal on LinkedIn'
    : `Swipe for Slide ${slideIndex + 2} →`;
  ctx.fillStyle = inkMuted;
  ctx.font = '13px "Courier New", Courier, monospace';
  const footerRightW = ctx.measureText(footerRightText).width;
  ctx.fillText(footerRightText, W - marginX - footerRightW, 1278);

  // --- CUSTOM MULTI-SLIDE DECK RENDERER (LIGHT MODE) ---
  if (customSlides && customSlides[slideIndex]) {
    const cs = customSlides[slideIndex];

    // Top Kicker Badge
    ctx.font = 'bold 13px "Courier New", Courier, monospace';
    const kickerW = Math.min(contentW, ctx.measureText(cs.kicker).width + 32);
    drawRoundedRect(ctx, marginX, 130, kickerW, 34, 0, goldSoft, goldBorderStrong);
    ctx.fillStyle = goldDark;
    ctx.fillText(cs.kicker, marginX + 16, 152);

    if (cs.isCover) {
      // Cover Headline
      ctx.fillStyle = inkPrimary;
      ctx.font = 'bold 46px Georgia, serif';
      const headLines = getWrappedLines(ctx, cs.headline, contentW);
      let hy = 228;
      for (const hl of headLines.slice(0, 3)) {
        ctx.fillText(hl, marginX, hy);
        hy += 58;
      }

      // Cover Lead Card
      const leadY = hy + 10;
      const leadH = 148;
      drawRoundedRect(ctx, marginX, leadY, contentW, leadH, 0, cardBg, goldBorderStrong, 1.5);
      ctx.fillStyle = gold;
      ctx.fillRect(marginX, leadY, 8, leadH);
      ctx.fillStyle = inkBody;
      ctx.font = '24px Georgia, serif';
      const bodyLines = getWrappedLines(ctx, cs.body, contentW - 56);
      let by = leadY + 46;
      for (const bl of bodyLines.slice(0, 3)) {
        ctx.fillText(bl, marginX + 28, by);
        by += 36;
      }

      // Embedded Light Blueprint Visual
      const imgFrameY = leadY + leadH + 26;
      const imgFrameH = 490;
      drawRoundedRect(ctx, marginX, imgFrameY, contentW, imgFrameH, 0, cardBg, goldBorder);
      const diagramSrc = article.imageUrlLight || article.imageUrl;
      if (diagramSrc) {
        try {
          const loadedImg = await loadImageAsync(diagramSrc);
          const imgAspect = loadedImg.width / loadedImg.height;
          const frameAspect = (contentW - 24) / (imgFrameH - 24);
          let dw = contentW - 24;
          let dh = imgFrameH - 24;
          let dx = marginX + 12;
          let dy = imgFrameY + 12;
          if (imgAspect > frameAspect) {
            dh = dw / imgAspect;
            dy = imgFrameY + (imgFrameH - dh) / 2;
          } else {
            dw = dh * imgAspect;
            dx = marginX + (contentW - dw) / 2;
          }
          ctx.drawImage(loadedImg, dx, dy, dw, dh);
        } catch {
          // Ignore image load error
        }
      }

      if (cs.highlightText) {
        const footY = imgFrameY + imgFrameH + 26;
        drawRoundedRect(ctx, marginX, footY, contentW, 110, 0, subCardBg, goldBorder);
        ctx.fillStyle = goldDark;
        ctx.font = 'bold 12px "Courier New", Courier, monospace';
        ctx.fillText(cs.highlightLabel || 'THESIS', marginX + 24, footY + 34);
        ctx.fillStyle = inkPrimary;
        ctx.font = 'bold 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const hLines = getWrappedLines(ctx, cs.highlightText, contentW - 48);
        let hty = footY + 68;
        for (const htl of hLines.slice(0, 2)) {
          ctx.fillText(htl, marginX + 24, hty);
          hty += 28;
        }
      }
      return canvas;
    }

    if (cs.isClosing) {
      // Closing Principle Card
      const qY = 210;
      const qH = 380;
      drawRoundedRect(ctx, marginX, qY, contentW, qH, 0, cardBg, goldBorderStrong, 2);
      ctx.fillStyle = gold;
      ctx.fillRect(marginX, qY, contentW, 8);

      ctx.fillStyle = inkPrimary;
      ctx.font = 'bold italic 38px Georgia, serif';
      const qLines = getWrappedLines(ctx, cs.headline, contentW - 88);
      let qyPos = qY + 110;
      for (const ql of qLines.slice(0, 5)) {
        const qw = ctx.measureText(ql).width;
        ctx.fillText(ql, (W - qw) / 2, qyPos);
        qyPos += 52;
      }

      // Meta-trend Body Box
      const bY = qY + qH + 40;
      const bH = 220;
      drawRoundedRect(ctx, marginX, bY, contentW, bH, 0, subCardBg, goldBorder);
      ctx.fillStyle = inkBody;
      ctx.font = '25px Georgia, serif';
      const bLines = getWrappedLines(ctx, cs.body, contentW - 80);
      let byPos = bY + 78;
      for (const bl of bLines.slice(0, 3)) {
        const bw = ctx.measureText(bl).width;
        ctx.fillText(bl, (W - bw) / 2, byPos);
        byPos += 40;
      }

      // High-contrast Navy CTA Block
      const ctaY = bY + bH + 44;
      const ctaH = 210;
      drawRoundedRect(ctx, marginX, ctaY, contentW, ctaH, 0, inkPrimary, gold, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 21px "Courier New", Courier, monospace';
      const ctaLines = getWrappedLines(ctx, cs.ctaLine || `Read on PharmaSignal`, contentW - 60);
      let cyPos = ctaY + 64;
      for (const cl of ctaLines.slice(0, 2)) {
        const cw = ctx.measureText(cl).width;
        ctx.fillText(cl, (W - cw) / 2, cyPos);
        cyPos += 34;
      }

      ctx.fillStyle = '#E5C368';
      ctx.font = 'bold 20px Georgia, serif';
      const cadence = cs.cadenceLine || 'Get the PharmaSignal Decision Brief — every two weeks.';
      const cadW = ctx.measureText(cadence).width;
      ctx.fillText(cadence, (W - cadW) / 2, ctaY + 162);

      return canvas;
    }

    // Standard Numbered Trend Slide (Slides 2–8)
    ctx.fillStyle = inkPrimary;
    ctx.font = 'bold 40px Georgia, serif';
    const headLines = getWrappedLines(ctx, cs.headline, contentW);
    let hy = 235;
    for (const hl of headLines.slice(0, 3)) {
      ctx.fillText(hl, marginX, hy);
      hy += 54;
    }

    // Main Evidence / Insight Card
    const cardY = Math.max(hy + 20, 380);
    const cardH = 420;
    drawRoundedRect(ctx, marginX, cardY, contentW, cardH, 0, cardBg, goldBorderStrong, 1.5);
    ctx.fillStyle = gold;
    ctx.fillRect(marginX, cardY, 8, cardH);

    ctx.fillStyle = inkBody;
    ctx.font = '29px Georgia, serif';
    const bLines = getWrappedLines(ctx, cs.body, contentW - 72);
    let by = cardY + 95;
    for (const bl of bLines.slice(0, 6)) {
      ctx.fillText(bl, marginX + 36, by);
      by += 46;
    }

    // Bottom Highlight Mechanism / BD Question Card
    if (cs.highlightText) {
      const hlY = cardY + cardH + 36;
      const hlH = 260;
      drawRoundedRect(ctx, marginX, hlY, contentW, hlH, 0, subCardBg, goldBorder, 1.5);

      ctx.fillStyle = goldDark;
      ctx.font = 'bold 15px "Courier New", Courier, monospace';
      ctx.fillText(cs.highlightLabel || 'STRUCTURAL TAKEAWAY', marginX + 36, hlY + 52);

      ctx.fillStyle = inkPrimary;
      ctx.font = 'bold 27px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const hLines = getWrappedLines(ctx, cs.highlightText, contentW - 72);
      let hty = hlY + 114;
      for (const htl of hLines.slice(0, 3)) {
        ctx.fillText(htl, marginX + 36, hty);
        hty += 40;
      }
    }

    return canvas;
  }

  // --- SLIDE SPECIFIC CONTENT (y: 120 - 1220) ---
  if (slideIndex === 0) {
    // ==========================================
    // SLIDE 1: Executive Counterparties & Structure
    // ==========================================
    const s1 = intel.slide1;
    const dateStr = (article.date || 'AUGUST 2026').toUpperCase();

    // Category Pill Badge
    const tagText = `${s1.counterparties.tag || 'DEAL SIGNAL'} · ${dateStr}`;
    ctx.font = 'bold 13px "Courier New", Courier, monospace';
    const tagW = ctx.measureText(tagText).width + 28;
    drawRoundedRect(ctx, marginX, 125, tagW, 30, 0, goldSoft, goldBorderStrong);
    ctx.fillStyle = goldDark;
    ctx.fillText(tagText, marginX + 14, 145);

    // Verified Counterparty Hero Anchors
    const cpY = 185;
    const cpH = 180;
    drawRoundedRect(ctx, marginX, cpY, contentW, cpH, 0, cardBg, goldBorderStrong, 1.5);

    // Left Counterparty: Originator
    const partnerBoxW = 410;
    drawRoundedRect(ctx, marginX + 16, cpY + 16, partnerBoxW, 80, 0, subCardBg, goldBorder);
    ctx.fillStyle = goldDark;
    ctx.font = 'bold 11px "Courier New", Courier, monospace';
    ctx.fillText('ORIGINATOR / PRODUCT CAPABILITY', marginX + 32, cpY + 38);
    ctx.fillStyle = inkPrimary;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(s1.counterparties.originator, marginX + 32, cpY + 72);

    // Right Counterparty: Commercial Partner
    drawRoundedRect(ctx, W - marginX - partnerBoxW - 16, cpY + 16, partnerBoxW, 80, 0, subCardBg, goldBorder);
    ctx.fillStyle = goldDark;
    ctx.font = 'bold 11px "Courier New", Courier, monospace';
    ctx.fillText('PARTNER / COMMERCIAL PLATFORM', W - marginX - partnerBoxW, cpY + 38);
    ctx.fillStyle = inkPrimary;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(s1.counterparties.partner, W - marginX - partnerBoxW, cpY + 72);

    // Center Connection Label & Downward Arrow
    const centerBoxY = cpY + 110;
    ctx.fillStyle = goldDark;
    ctx.font = 'bold 13px "Courier New", Courier, monospace';
    const relText = s1.counterparties.relationshipLabel;
    const relW = ctx.measureText(relText).width;
    ctx.fillText(relText, (W - relW) / 2, centerBoxY);

    // Central downward indicator
    ctx.fillStyle = gold;
    ctx.fillText('↓', W / 2 - 4, centerBoxY + 22);

    // Downward target: Access Route
    const accessText = s1.counterparties.accessLabel || 'COMMERCIAL ACCESS';
    ctx.font = 'bold 14px "Courier New", Courier, monospace';
    const accessW = ctx.measureText(accessText).width;
    ctx.fillStyle = inkPrimary;
    ctx.fillText(accessText, (W - accessW) / 2, centerBoxY + 44);

    // Footer Label of Hero Box
    if (s1.counterparties.tag) {
      ctx.fillStyle = goldDark;
      ctx.font = 'bold 11px "Courier New", Courier, monospace';
      const phaseW = ctx.measureText(s1.counterparties.tag).width;
      ctx.fillText(s1.counterparties.tag, (W - phaseW) / 2, centerBoxY + 62);
    }

    // Headline
    ctx.fillStyle = inkPrimary;
    ctx.font = 'bold 36px Georgia, serif';
    const titleLines = getWrappedLines(ctx, s1.headline, contentW);
    let titleY = 415;
    for (const tl of titleLines.slice(0, 3)) {
      ctx.fillText(tl, marginX, titleY);
      titleY += 46;
    }

    // 3 Structured Transaction Parameter Cards
    const metricsY = Math.max(titleY + 15, 570);
    const mCardW = (contentW - 32) / 3;
    const mCardH = 150;

    s1.metrics.forEach((m, idx) => {
      const mx = marginX + idx * (mCardW + 16);
      drawRoundedRect(ctx, mx, metricsY, mCardW, mCardH, 0, cardBg, goldBorder);

      ctx.fillStyle = goldDark;
      ctx.font = 'bold 12px "Courier New", Courier, monospace';
      ctx.fillText(m.label, mx + 18, metricsY + 36);

      ctx.fillStyle = inkPrimary;
      ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const valLines = getWrappedLines(ctx, m.val, mCardW - 36);
      let vy = metricsY + 76;
      for (const vl of valLines.slice(0, 2)) {
        ctx.fillText(vl, mx + 18, vy);
        vy += 28;
      }
    });

    // Executive Commercial Brief Card
    const sumY = metricsY + mCardH + 36;
    const sumH = 320;
    drawRoundedRect(ctx, marginX, sumY, contentW, sumH, 0, cardBg, goldBorderStrong);
    // Thick gold accent bar on left
    ctx.fillStyle = gold;
    ctx.fillRect(marginX, sumY, 8, sumH);

    ctx.fillStyle = goldDark;
    ctx.font = 'bold 14px "Courier New", Courier, monospace';
    ctx.fillText('EXECUTIVE DEAL BRIEF', marginX + 32, sumY + 44);

    ctx.fillStyle = inkBody;
    ctx.font = '22px Georgia, serif';
    const sumLines = getWrappedLines(ctx, `"${s1.summary}"`, contentW - 64);
    let sy = sumY + 95;
    for (const sl of sumLines.slice(0, 6)) {
      ctx.fillText(sl, marginX + 32, sy);
      sy += 36;
    }

  } else if (slideIndex === 1) {
    // ==========================================
    // SLIDE 2: Transaction Architecture
    // ==========================================
    const s2 = intel.slide2;

    ctx.fillStyle = goldDark;
    ctx.font = 'bold 15px "Courier New", Courier, monospace';
    ctx.fillText(s2.title, marginX, 140);

    ctx.fillStyle = inkMuted;
    ctx.font = '14px "Courier New", Courier, monospace';
    ctx.fillText(s2.subtitle, marginX + 340, 140);

    // Diagram Frame (large 4:5 viewport)
    const frameY = 165;
    const frameH = 680;
    drawRoundedRect(ctx, marginX, frameY, contentW, frameH, 0, cardBg, goldBorderStrong, 1.5);

    const diagramSrc = article.imageUrlLight || article.imageUrl;
    if (diagramSrc) {
      let loadedImg: HTMLImageElement | null = null;
      try {
        loadedImg = await loadImageAsync(diagramSrc);
      } catch {
        if (article.imageUrl && article.imageUrl !== diagramSrc) {
          try {
            loadedImg = await loadImageAsync(article.imageUrl);
          } catch {
            loadedImg = null;
          }
        }
      }

      if (loadedImg) {
        const imgAspect = loadedImg.width / loadedImg.height;
        const frameAspect = (contentW - 32) / (frameH - 32);
        let dw = contentW - 32;
        let dh = frameH - 32;
        let dx = marginX + 16;
        let dy = frameY + 16;

        if (imgAspect > frameAspect) {
          dw = contentW - 32;
          dh = dw / imgAspect;
          dy = frameY + (frameH - dh) / 2;
        } else {
          dh = frameH - 32;
          dw = dh * imgAspect;
          dx = marginX + (contentW - dw) / 2;
        }

        ctx.drawImage(loadedImg, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = goldDark;
        ctx.font = 'bold 18px "Courier New", Courier, monospace';
        ctx.fillText(s2.diagramLabel, marginX + 40, frameY + 80);
      }
    } else {
      ctx.fillStyle = goldDark;
      ctx.font = 'bold 18px "Courier New", Courier, monospace';
      ctx.fillText(s2.diagramLabel, marginX + 40, frameY + 80);
    }

    // Bottom Takeaway Box
    const takeY = frameY + frameH + 32;
    const takeH = 320;
    drawRoundedRect(ctx, marginX, takeY, contentW, takeH, 0, cardBg, goldBorder);

    ctx.fillStyle = goldDark;
    ctx.font = 'bold 14px "Courier New", Courier, monospace';
    ctx.fillText('TRANSACTION BOUNDARIES & OPERATIONAL HANDOVER', marginX + 30, takeY + 44);

    let ty = takeY + 95;
    s2.takeaways.forEach((point) => {
      ctx.fillStyle = gold;
      ctx.font = 'bold 18px "Courier New", Courier, monospace';
      ctx.fillText('▪', marginX + 30, ty);

      ctx.fillStyle = inkBody;
      ctx.font = '21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const pLines = getWrappedLines(ctx, point, contentW - 80);
      for (const pl of pLines) {
        ctx.fillText(pl, marginX + 54, ty);
        ty += 32;
      }
      ty += 16;
    });

  } else if (slideIndex === 2) {
    // ==========================================
    // SLIDE 3: The PharmaSignal Read
    // ==========================================
    const s3 = intel.slide3;

    // Header Pill
    drawRoundedRect(ctx, marginX, 125, 280, 32, 0, goldSoft, goldBorderStrong);
    ctx.fillStyle = goldDark;
    ctx.font = 'bold 13px "Courier New", Courier, monospace';
    ctx.fillText('THE PHARMASIGNAL READ', marginX + 16, 146);

    // Primary Mechanism Headline Box
    const mechY = 175;
    const mechH = 190;
    drawRoundedRect(ctx, marginX, mechY, contentW, mechH, 0, cardBg, goldBorderStrong);
    ctx.fillStyle = gold;
    ctx.fillRect(marginX, mechY, 8, mechH);

    ctx.fillStyle = goldDark;
    ctx.font = 'bold 12px "Courier New", Courier, monospace';
    ctx.fillText('PRIMARY MECHANISM', marginX + 28, mechY + 36);

    ctx.fillStyle = inkPrimary;
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(s3.mechanismTitle, marginX + 28, mechY + 78);

    ctx.fillStyle = inkMuted;
    ctx.font = '20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const mLines = getWrappedLines(ctx, s3.mechanismSummary, contentW - 56);
    let my = mechY + 120;
    for (const ml of mLines.slice(0, 2)) {
      ctx.fillText(ml, marginX + 28, my);
      my += 30;
    }

    // Two Columns: Value Driver (Left) & Structural Risk / Friction (Right)
    const colY = mechY + mechH + 32;
    const colW = (contentW - 32) / 2; // 460px
    const colH = 480;

    // Left Column: Commercial Rationale / Access Value
    drawRoundedRect(ctx, marginX, colY, colW, colH, 0, cardBg, goldBorder);
    ctx.fillStyle = goldDark;
    ctx.font = 'bold 13px "Courier New", Courier, monospace';
    ctx.fillText(s3.valueHeader, marginX + 24, colY + 42);

    let vY = colY + 90;
    s3.valuePoints.forEach((vp) => {
      ctx.fillStyle = greenAccent;
      ctx.font = 'bold 16px "Courier New", Courier, monospace';
      ctx.fillText('✓', marginX + 24, vY);

      ctx.fillStyle = inkBody;
      ctx.font = '19px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const vpLines = getWrappedLines(ctx, vp, colW - 60);
      for (const vpl of vpLines) {
        ctx.fillText(vpl, marginX + 48, vY);
        vY += 28;
      }
      vY += 20;
    });

    // Right Column: Operational Interface / Execution Risk
    drawRoundedRect(ctx, marginX + colW + 32, colY, colW, colH, 0, cardBg, goldBorder);
    ctx.fillStyle = goldDark;
    ctx.font = 'bold 13px "Courier New", Courier, monospace';
    ctx.fillText(s3.frictionHeader, marginX + colW + 56, colY + 42);

    let fY = colY + 90;
    s3.frictionPoints.forEach((fp) => {
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 16px "Courier New", Courier, monospace';
      ctx.fillText('!', marginX + colW + 56, fY);

      ctx.fillStyle = inkBody;
      ctx.font = '19px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const fpLines = getWrappedLines(ctx, fp, colW - 60);
      for (const fpl of fpLines) {
        ctx.fillText(fpl, marginX + colW + 80, fY);
        fY += 28;
      }
      fY += 20;
    });

    // Decision Context Box (Bottom)
    const decY = colY + colH + 32;
    const decH = 170;
    drawRoundedRect(ctx, marginX, decY, contentW, decH, 0, subCardBg, goldBorder);

    ctx.fillStyle = goldDark;
    ctx.font = 'bold 12px "Courier New", Courier, monospace';
    ctx.fillText('DECISION CONTEXT / WHEN TO DEPLOY:', marginX + 24, decY + 36);

    ctx.fillStyle = inkBody;
    ctx.font = '19px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const decLines = getWrappedLines(ctx, s3.decisionContext, contentW - 48);
    let dy = decY + 76;
    for (const dl of decLines.slice(0, 3)) {
      ctx.fillText(dl, marginX + 24, dy);
      dy += 28;
    }

  } else if (slideIndex === 3) {
    // ==========================================
    // SLIDE 4: Strategic Principle & Call to Action
    // ==========================================
    const s4 = intel.slide4;

    // Header Pill
    const tagW = 260;
    drawRoundedRect(ctx, (W - tagW) / 2, 130, tagW, 32, 0, goldSoft, goldBorderStrong);
    ctx.fillStyle = goldDark;
    ctx.font = 'bold 13px "Courier New", Courier, monospace';
    ctx.fillText('PHARMASIGNAL PRINCIPLE', (W - tagW) / 2 + 24, 151);

    // Large Principle Quote Card
    const quoteY = 190;
    const quoteH = 340;
    drawRoundedRect(ctx, marginX, quoteY, contentW, quoteH, 0, cardBg, goldBorderStrong, 1.5);

    ctx.fillStyle = inkPrimary;
    ctx.font = 'bold italic 34px Georgia, serif';
    const qLines = getWrappedLines(ctx, `"${s4.quote}"`, contentW - 96);
    let qy = quoteY + 90;
    for (const ql of qLines.slice(0, 5)) {
      const qWidth = ctx.measureText(ql).width;
      ctx.fillText(ql, (W - qWidth) / 2, qy);
      qy += 48;
    }

    ctx.fillStyle = goldDark;
    ctx.font = 'bold 14px "Courier New", Courier, monospace';
    const attrText = '— PHARMASIGNAL DEAL DESK PRINCIPLE';
    const attrW = ctx.measureText(attrText).width;
    ctx.fillText(attrText, (W - attrW) / 2, quoteY + quoteH - 35);

    // Executive BD Checkpoints Card
    const checkY = quoteY + quoteH + 36;
    const checkH = 350;
    drawRoundedRect(ctx, marginX, checkY, contentW, checkH, 0, cardBg, goldBorder);

    ctx.fillStyle = goldDark;
    ctx.font = 'bold 14px "Courier New", Courier, monospace';
    ctx.fillText('WHAT BD LEADERS MUST VERIFY IN THIS STRUCTURE:', marginX + 32, checkY + 44);

    let cy = checkY + 95;
    s4.checkpoints.forEach((cp, idx) => {
      ctx.fillStyle = goldDark;
      ctx.font = 'bold 18px "Courier New", Courier, monospace';
      ctx.fillText(`0${idx + 1}.`, marginX + 32, cy);

      ctx.fillStyle = inkBody;
      ctx.font = '21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const cpLines = getWrappedLines(ctx, cp, contentW - 96);
      for (const cpl of cpLines) {
        ctx.fillText(cpl, marginX + 76, cy);
        cy += 30;
      }
      cy += 18;
    });

    // Executive Navy CTA Bar (high-contrast anchor on light canvas)
    const ctaY = checkY + checkH + 40;
    const ctaH = 90;
    drawRoundedRect(ctx, marginX, ctaY, contentW, ctaH, 0, inkPrimary, gold);

    ctx.fillStyle = '#D8BE9B';
    ctx.font = 'bold 14px "Courier New", Courier, monospace';
    const ctaLabel = s4.ctaText.toUpperCase();
    const ctaLabelW = ctx.measureText(ctaLabel).width;
    ctx.fillText(ctaLabel, (W - ctaLabelW) / 2, ctaY + 36);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px "Courier New", Courier, monospace';
    const urlDisplay = s4.canonicalUrl.replace(/^https?:\/\//, '');
    const urlW = ctx.measureText(urlDisplay).width;
    ctx.fillText(urlDisplay, (W - urlW) / 2, ctaY + 68);
  }

  return canvas;
}

export default function LinkedInCarouselModal({
  article,
  isOpen,
  onClose,
  darkMode = true
}: LinkedInCarouselModalProps) {
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [templateStyle, setTemplateStyle] = useState<CarouselTemplateStyle>('broadsheet');
  const [activeCopyTab, setActiveCopyTab] = useState<'post' | 'poll' | 'brief'>('post');
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);
  const [isGeneratingPng, setIsGeneratingPng] = useState<boolean>(false);
  const [copiedPost, setCopiedPost] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    // Reset to slide 0 whenever opened
    if (isOpen) {
      setActiveSlide(0);
      setTemplateStyle('broadsheet');
      setActiveCopyTab('post');
      setDownloadError(null);
      setDownloadSuccess(null);
    }
  }, [isOpen, article?.id]);

  if (!isOpen || !article) return null;

  const intel = getDealSlideData(article);
  const customSlides = intel.customSlides;
  const totalSlides = customSlides && customSlides.length > 0 ? customSlides.length : 4;
  const isDeal = !!article.isDealSignal;
  const canonicalUrl = intel.slide4.canonicalUrl;
  const isMissingCanonical = !canonicalUrl || 
    canonicalUrl.includes('[') || 
    canonicalUrl.includes('ADD AFTER PUBLICATION') || 
    canonicalUrl.includes('CANONICAL') ||
    canonicalUrl.includes('placeholder') ||
    (!canonicalUrl.startsWith('https://pharmasignal.com/deal-signals/') &&
     !canonicalUrl.startsWith('https://pharmasignal.com/explainers/'));

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  };

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const activeCopyText = activeCopyTab === 'poll' && intel.linkedInPoll
    ? intel.linkedInPoll
    : activeCopyTab === 'brief' && intel.decisionBriefEmail
      ? intel.decisionBriefEmail
      : intel.linkedInPost;

  // Copy Executive LinkedIn Post / Poll / Brief Text
  const handleCopyPostText = () => {
    const postCopy = activeCopyText;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(postCopy);
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = postCopy;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    setCopiedPost(true);
    setTimeout(() => setCopiedPost(false), 2500);
  };

  const handleCopyLink = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(canonicalUrl);
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = canonicalUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const hasBroadsheetCustom = Boolean(customSlides && customSlides.some((s) => Boolean(s.broadsheetLayout)));
  const supportsBroadsheet = hasBroadsheetCustom || ((!customSlides || customSlides.length === 0) && Boolean(intel.broadsheet));
  const effectiveTemplate: CarouselTemplateStyle = supportsBroadsheet ? templateStyle : 'classic';

  // Export Multi-Page PDF Carousel (1080 × 1350 portrait)
  const handleExportPDF = async () => {
    setPdfProgress('Rendering slides...');
    setDownloadError(null);
    setDownloadSuccess(null);

    try {
      // 1080 × 1350 pt/px portrait PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [1080, 1350],
        compress: true
      });

      for (let i = 0; i < totalSlides; i++) {
        setPdfProgress(`Rendering Slide ${i + 1} of ${totalSlides}...`);
        const slideCanvas = await renderSlideToCanvas(article, i, intel, effectiveTemplate);
        const imgData = slideCanvas.toDataURL('image/jpeg', 0.94);

        if (i > 0) {
          pdf.addPage([1080, 1350], 'portrait');
        }

        // Add selectable text layer stream before visual raster
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(12);
        if (customSlides && customSlides[i]) {
          const csItem = customSlides[i];
          pdf.text(csItem.headline, 64, 100);
          pdf.text(csItem.body, 64, 130);
          const extraText = [
            csItem.sectionText,
            csItem.implicationText,
            csItem.matrixCaption,
            csItem.contrastBadText,
            csItem.contrastGoodText,
            csItem.principleQuote
          ]
            .filter(Boolean)
            .join(' ');
          if (extraText) pdf.text(extraText, 64, 160);
        } else if (effectiveTemplate === 'broadsheet' && intel.broadsheet) {
          const b = intel.broadsheet;
          if (i === 0) {
            pdf.text(b.slide1.headline, 64, 100);
            pdf.text(b.slide1.points.map((p) => p.text).join(' '), 64, 130);
          } else if (i === 1) {
            pdf.text(`${b.slide2.headlineDark} ${b.slide2.headlineAccent}`, 64, 100);
            pdf.text(b.slide2.subhead, 64, 130);
          } else if (i === 2) {
            pdf.text(`${b.slide3.headlineDark} ${b.slide3.headlineAccent}`, 64, 100);
            pdf.text(b.slide3.decisionUseCase, 64, 130);
          } else if (i === 3) {
            pdf.text(b.slide4.quote, 64, 100);
            pdf.text(b.slide4.canonicalUrl, 64, 130);
          }
        } else if (i === 0) {
          pdf.text(intel.slide1.headline, 64, 100);
          pdf.text(intel.slide1.summary, 64, 130);
        } else if (i === 1) {
          pdf.text(intel.slide2.title, 64, 100);
          pdf.text(intel.slide2.takeaways.join(' '), 64, 130);
        } else if (i === 2) {
          pdf.text(intel.slide3.mechanismTitle, 64, 100);
          pdf.text(intel.slide3.mechanismSummary, 64, 130);
        } else if (i === 3) {
          pdf.text(intel.slide4.quote, 64, 100);
          pdf.text(intel.slide4.canonicalUrl, 64, 130);
        }

        // Add rendered high-res canvas on top
        pdf.addImage(imgData, 'JPEG', 0, 0, 1080, 1350, undefined, 'FAST');
      }

      setPdfProgress('Finalizing PDF package...');
      const styleSuffix = effectiveTemplate === 'broadsheet' ? '-broadsheet' : '';
      const fileName = `pharmasignal-${article.id}${styleSuffix}-linkedin-carousel.pdf`;
      const blob = pdf.output('blob');
      triggerFileDownload(blob, fileName);

      setDownloadSuccess('Carousel PDF downloaded successfully!');
      setTimeout(() => setDownloadSuccess(null), 4000);
    } catch (err) {
      console.error('Error generating carousel PDF:', err);
      setDownloadError('Could not render PDF. Try downloading individual PNG slides below.');
      setTimeout(() => setDownloadError(null), 6000);
    } finally {
      setPdfProgress(null);
    }
  };

  // Export single high-resolution PNG slide (1080 × 1350)
  const handleExportSinglePng = async () => {
    setIsGeneratingPng(true);
    setDownloadError(null);
    setDownloadSuccess(null);

    try {
      const slideCanvas = await renderSlideToCanvas(article, activeSlide, intel, effectiveTemplate);
      slideCanvas.toBlob((blob) => {
        if (blob) {
          const styleSuffix = effectiveTemplate === 'broadsheet' ? '-broadsheet' : '';
          const fileName = `pharmasignal-${article.id}${styleSuffix}-slide-${activeSlide + 1}.png`;
          triggerFileDownload(blob, fileName);
          setDownloadSuccess(`Slide #${activeSlide + 1} PNG downloaded!`);
          setTimeout(() => setDownloadSuccess(null), 3000);
        } else {
          throw new Error('Canvas blob conversion failed');
        }
      }, 'image/png');
    } catch (err) {
      console.error('Error exporting single PNG:', err);
      setDownloadError('Could not export slide image. Please try again.');
      setTimeout(() => setDownloadError(null), 5000);
    } finally {
      setIsGeneratingPng(false);
    }
  };

  // Export all 4 slides as individual PNG files
  const handleExportAllPngs = async () => {
    setIsGeneratingPng(true);
    setDownloadError(null);

    try {
      const styleSuffix = effectiveTemplate === 'broadsheet' ? '-broadsheet' : '';
      for (let i = 0; i < totalSlides; i++) {
        const slideCanvas = await renderSlideToCanvas(article, i, intel, effectiveTemplate);
        await new Promise<void>((resolve) => {
          slideCanvas.toBlob((blob) => {
            if (blob) {
              const fileName = `pharmasignal-${article.id}${styleSuffix}-slide-${i + 1}.png`;
              triggerFileDownload(blob, fileName);
            }
            setTimeout(resolve, 500);
          }, 'image/png');
        });
      }
      setDownloadSuccess(`All ${totalSlides} slides downloaded successfully!`);
      setTimeout(() => setDownloadSuccess(null), 4000);
    } catch (err) {
      console.error('Error exporting all PNGs:', err);
      setDownloadError('Failed to download images. Please try again.');
      setTimeout(() => setDownloadError(null), 5000);
    } finally {
      setIsGeneratingPng(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" id="linkedin-carousel-exporter">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#061426]/65 backdrop-blur-md transition-opacity"
      />

      <div className="flex min-h-screen items-center justify-center p-2 sm:p-4 md:p-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ type: 'spring', damping: 26, stiffness: 220 }}
          className="relative w-full max-w-5xl overflow-hidden text-left align-middle shadow-2xl transition-all border border-[#D9C8A4] bg-[#F8F9FA] text-[#061426] flex flex-col rounded-none"
        >
          {/* Header Action Bar */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-[#D9C8A4] bg-white">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-none bg-[#0A66C2] flex items-center justify-center text-white shadow-sm shrink-0">
                <Linkedin size={18} fill="currentColor" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono tracking-widest text-[#9A7426] uppercase font-bold">
                    LINKEDIN CAROUSEL EXPORTER
                  </span>
                  <span className="text-[9px] font-mono px-2 py-0.5 bg-[#9A7426]/10 text-[#805F1C] border border-[#9A7426]/30 uppercase">
                    {effectiveTemplate === 'broadsheet'
                      ? '4:5 Portrait (1080 × 1350 · Editorial Broadsheet)'
                      : '4:5 Portrait (1080 × 1350 · Classic Blueprint)'}
                  </span>
                </div>
                <h2 className="font-serif text-sm sm:text-base font-bold text-[#061426] leading-none line-clamp-1 mt-0.5">
                  {article.title}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyLink}
                disabled={isMissingCanonical}
                className={`px-2.5 py-1.5 border text-xs font-mono tracking-wider uppercase transition-colors flex items-center gap-1.5 ${
                  isMissingCanonical
                    ? 'border-slate-200 text-slate-400 bg-slate-100 cursor-not-allowed'
                    : 'border-slate-300 hover:border-[#9A7426] text-[#061426] hover:text-[#9A7426] bg-slate-50 cursor-pointer'
                }`}
                title={isMissingCanonical ? 'Canonical URL not yet assigned' : 'Copy Canonical Article Link'}
              >
                {copiedLink ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                <span className="hidden md:inline">{isMissingCanonical ? 'URL Pending' : (copiedLink ? 'Copied' : 'Canonical Link')}</span>
              </button>

              <button
                onClick={onClose}
                className="p-1.5 border border-slate-300 hover:border-[#9A7426] text-[#061426] hover:text-[#9A7426] bg-slate-50 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Missing Canonical URL Warning Banner */}
          {isMissingCanonical && (
            <div className="bg-amber-50 border-b border-amber-300 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-amber-900 text-xs font-mono">
              <div className="flex items-center gap-2.5">
                <AlertCircle size={16} className="text-amber-700 shrink-0" />
                <span>
                  <strong>MISSING CANONICAL URL:</strong> Active placeholder detected ({canonicalUrl}). Final PDF export and Copy Post Text are disabled until the canonical URL is confirmed upon publication.
                </span>
              </div>
              <span className="hidden md:inline px-2 py-0.5 bg-amber-100 border border-amber-400 text-[10px] font-bold tracking-wider uppercase text-amber-900">
                PRE-PUBLICATION SAFEGUARD
              </span>
            </div>
          )}

          {/* Toast Notification Alert Banner */}
          {downloadSuccess && (
            <div className="bg-emerald-50 border-b border-emerald-300 px-4 py-2 flex items-center gap-2 text-emerald-900 text-xs font-mono">
              <Check size={14} className="text-emerald-700 shrink-0" />
              <span>{downloadSuccess}</span>
            </div>
          )}

          {downloadError && (
            <div className="bg-red-50 border-b border-red-300 px-4 py-2 flex items-center gap-2 text-red-900 text-xs font-mono">
              <AlertCircle size={14} className="text-red-700 shrink-0" />
              <span>{downloadError}</span>
            </div>
          )}

          {/* Main Body */}
          <div className="p-4 sm:p-6 lg:p-8 flex flex-col lg:grid lg:grid-cols-12 gap-6 items-start">

            {/* Left Column: Carousel Visual Slide Screen (7 cols) */}
            <div className="w-full lg:col-span-7 flex flex-col items-center">

              {/* Template Switcher */}
              {supportsBroadsheet && (
                <div className="w-full max-w-[420px] flex items-center justify-between gap-2 mb-3 bg-white border border-[#D9C8A4] p-1">
                  <button
                    type="button"
                    onClick={() => setTemplateStyle('broadsheet')}
                    className={`flex-1 py-1.5 px-2.5 text-[10px] font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                      templateStyle === 'broadsheet'
                        ? 'bg-[#101D5E] text-[#E5B94C]'
                        : 'text-slate-600 hover:text-[#061426] hover:bg-slate-50'
                    }`}
                  >
                    Editorial Broadsheet
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemplateStyle('classic')}
                    className={`flex-1 py-1.5 px-2.5 text-[10px] font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                      templateStyle === 'classic'
                        ? 'bg-[#061426] text-[#E5C368]'
                        : 'text-slate-600 hover:text-[#061426] hover:bg-slate-50'
                    }`}
                  >
                    Classic Blueprint
                  </button>
                </div>
              )}

              {/* Slide Screen Frame - Exact 4:5 Portrait Preview */}
              {effectiveTemplate === 'broadsheet' && hasBroadsheetCustom && customSlides?.[activeSlide]?.broadsheetLayout ? (
                (() => {
                  const cs = customSlides[activeSlide];
                  const isBookend = cs.broadsheetLayout === 'bd2026-cover' || cs.broadsheetLayout === 'bd2026-closing';
                  return (
                    <div
                      className={`w-full max-w-[420px] aspect-[4/5] shadow-xl relative overflow-hidden flex flex-col justify-between select-none ${
                        isBookend
                          ? 'bg-gradient-to-b from-[#142370] to-[#0B154A] text-white p-6'
                          : 'bg-[#F8F4EC] text-[#111827] border border-[#DDD3C0] p-5 sm:p-6'
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        {cs.broadsheetLayout === 'bd2026-cover' && (
                          <motion.div
                            key="bs-custom-cover"
                            initial={{ opacity: 0, x: 18 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -18 }}
                            className="flex-1 flex flex-col justify-between h-full"
                          >
                            <div className="space-y-2.5 pt-1">
                              <div>
                                <span className="font-mono text-[8.5px] font-bold tracking-[0.18em] text-[#E5B94C] uppercase block">
                                  {cs.kicker}
                                </span>
                                <div className="w-10 h-[3px] bg-[#E5B94C] mt-1.5" />
                              </div>
                              <h3 className="font-serif text-[22px] sm:text-[24px] font-bold text-white leading-[1.12] tracking-tight">
                                {cs.headline}
                              </h3>
                              <div className="space-y-0.5 pt-1">
                                <p className="font-serif italic text-[11px] text-[#E2E8F0] leading-snug">
                                  {cs.sublines?.[0]}
                                </p>
                                <p className="font-serif italic font-bold text-[11px] text-[#E5B94C] leading-snug">
                                  {cs.sublines?.[1]}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-1.5 my-auto py-2">
                              <span className="font-mono text-[7px] font-bold tracking-[0.16em] text-[#E5B94C] uppercase block">
                                SEVEN STRUCTURAL SHIFTS · ANNUAL INDEX
                              </span>
                              <div className="grid grid-cols-2 gap-1.5">
                                {(cs.listItems || []).map((item, idx) => {
                                  const parts = item.split(' ');
                                  return (
                                    <div key={idx} className="bg-white/[0.06] border border-white/15 rounded px-2 py-1.5 flex items-center gap-1.5">
                                      <span className="font-mono text-[8.5px] font-bold text-[#E5B94C] shrink-0">{parts[0]}</span>
                                      <span className="font-sans text-[8.5px] font-semibold text-white truncate">{parts.slice(1).join(' ')}</span>
                                    </div>
                                  );
                                })}
                                <div className="bg-[#E5B94C]/15 border border-[#E5B94C]/60 rounded px-2 py-1.5 flex items-center">
                                  <span className="font-sans text-[8.5px] font-bold text-[#E5B94C] truncate">→ The 2026 Read</span>
                                </div>
                              </div>
                            </div>

                            <div className="border-t border-white/25 pt-2 flex items-center justify-between text-[8.5px] font-sans">
                              <span className="text-[#B4C0E0]">
                                <strong className="text-white font-bold">PharmaSignal</strong> · 2026 Annual Review
                              </span>
                              <span className="text-[#B4C0E0] font-medium">{cs.footerRight}</span>
                            </div>
                          </motion.div>
                        )}

                        {cs.broadsheetLayout === 'bd2026-closing' && (
                          <motion.div
                            key="bs-custom-closing"
                            initial={{ opacity: 0, x: 18 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -18 }}
                            className="flex-1 flex flex-col justify-between h-full"
                          >
                            <div className="space-y-2">
                              <div>
                                <span className="font-mono text-[8.5px] font-bold tracking-[0.18em] text-[#E5B94C] uppercase block">
                                  {cs.kicker}
                                </span>
                                <div className="w-10 h-[3px] bg-[#E5B94C] mt-1.5" />
                              </div>

                              <div className="space-y-1">
                                <span className="font-sans text-[9px] text-[#CBD5E1] block">{cs.shiftFromLabel}</span>
                                <p className="font-serif text-[15px] font-bold text-[#E2E8F0] leading-tight">
                                  {cs.shiftFromText}
                                </p>
                                <span className="font-mono text-[8px] font-bold tracking-widest text-[#E5B94C] uppercase block pt-1">
                                  {cs.shiftToLabel}
                                </span>
                                <p className="font-serif text-[16px] font-bold text-white leading-tight">
                                  {cs.shiftToText}
                                </p>
                              </div>
                            </div>

                            <div className="rounded-xl bg-white/[0.07] border border-[#E5B94C]/60 p-3.5 space-y-1.5">
                              <span className="font-mono text-[7.5px] font-bold tracking-[0.16em] text-[#E5B94C] uppercase block">
                                {cs.principleLabel}
                              </span>
                              <p className="font-serif italic font-bold text-[13.5px] sm:text-[14.5px] text-white leading-snug">
                                {cs.principleQuote}
                              </p>
                            </div>

                            <div className="rounded-xl bg-white/10 border border-[#E5B94C]/75 px-3.5 py-2.5 space-y-1">
                              <span className="font-sans font-bold text-[10.5px] text-white block leading-snug">
                                {cs.ctaLine}
                              </span>
                              <span className="font-serif italic text-[9.5px] text-[#E5B94C] block">
                                {cs.cadenceLine}
                              </span>
                            </div>

                            <div className="border-t border-white/25 pt-2 flex items-center justify-between text-[8.5px] font-sans">
                              <span className="text-[#B4C0E0]">
                                <strong className="text-white font-bold">PharmaSignal</strong> · 2026 Annual Review
                              </span>
                              <span className="text-[#B4C0E0]">{cs.footerRight}</span>
                            </div>
                          </motion.div>
                        )}

                        {!isBookend && (
                          <motion.div
                            key={`bs-custom-${activeSlide}`}
                            initial={{ opacity: 0, x: 18 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -18 }}
                            className="flex-1 flex flex-col justify-between h-full"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[8px] font-bold tracking-[0.16em] text-[#A34E2D] uppercase">
                                  {cs.kicker}
                                </span>
                                <span className="font-mono text-[8px] font-bold text-[#64748B]">
                                  {activeSlide + 1} / {totalSlides}
                                </span>
                              </div>
                              <h3 className="font-serif text-[16px] sm:text-[17.5px] font-bold leading-[1.14] text-[#111827]">
                                {cs.headlineDark ? (
                                  <>
                                    {cs.headlineDark}{' '}
                                    <span className="text-[#A34E2D]">{cs.headlineAccent}</span>
                                  </>
                                ) : (
                                  cs.headline
                                )}
                              </h3>
                            </div>

                            {/* Slide-specific Editorial Visual Middle */}
                            {cs.broadsheetLayout === 'bd2026-china' && (
                              <div className="space-y-2.5 my-auto">
                                <div className="bg-[#14213D] rounded-xl p-3.5 flex items-center gap-3 text-white">
                                  <div className="w-[82px] shrink-0 text-center border-r border-[#E5B94C]/30 pr-2.5">
                                    <span className="font-sans font-bold text-[30px] text-[#E5B94C] leading-none block">
                                      {cs.statValue}
                                    </span>
                                    <span className="font-mono text-[6.5px] text-[#CBD5E1] uppercase block mt-1">
                                      Q3 2026 · ≥$50M
                                    </span>
                                  </div>
                                  <p className="font-sans text-[10.5px] leading-[1.38] text-white">
                                    <strong className="text-[#E5B94C]">51%</strong> of large big-pharma licensing deals with{' '}
                                    <strong className="text-[#E5B94C]">≥$50M upfront</strong> involved China-origin assets through Q3 2026.
                                  </p>
                                </div>
                                <div className="bg-white border border-[#E4DDD0] rounded-xl p-3.5 space-y-1.5">
                                  <span className="inline-block px-2 py-0.5 rounded bg-[#9E472A] text-white font-sans font-bold text-[7.5px] uppercase tracking-wider">
                                    {cs.sectionLabel}
                                  </span>
                                  <p className="font-serif text-[12px] font-medium text-[#111827] leading-snug">
                                    {cs.sectionText}
                                  </p>
                                </div>
                              </div>
                            )}

                            {cs.broadsheetLayout === 'bd2026-selectivity' && (
                              <div className="space-y-2 my-auto">
                                <p className="font-sans text-[10px] text-[#475569] font-medium leading-snug">
                                  {cs.body}
                                </p>
                                <span className="inline-block px-2 py-0.5 rounded bg-[#9E472A] text-white font-sans font-bold text-[7.5px] uppercase tracking-wider">
                                  {cs.sectionLabel}
                                </span>
                                <div className="space-y-1">
                                  {(cs.flowSteps || []).map((step, idx) => {
                                    const isLast = idx === (cs.flowSteps?.length || 0) - 1;
                                    return (
                                      <div key={idx}>
                                        <div
                                          className={`rounded-lg px-3 py-2 flex items-center gap-2.5 border ${
                                            isLast
                                              ? 'bg-[#14213D] border-[#14213D] text-[#E5B94C]'
                                              : 'bg-white border-[#E4DDD0] text-[#111827]'
                                          }`}
                                        >
                                          <span
                                            className={`w-5 h-5 rounded text-[8.5px] font-mono font-bold flex items-center justify-center shrink-0 ${
                                              isLast ? 'bg-[#E5B94C] text-[#14213D]' : 'bg-[#EFE9DC] text-[#A34E2D]'
                                            }`}
                                          >
                                            0{idx + 1}
                                          </span>
                                          <span className="font-serif font-bold text-[11px]">{step}</span>
                                        </div>
                                        {!isLast && (
                                          <div className="text-center text-[#A34E2D] text-[11px] font-bold leading-none py-0.5">
                                            ↓
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {cs.broadsheetLayout === 'bd2026-economics' && (
                              <div className="space-y-2.5 my-auto">
                                <div className="bg-white border border-[#E4DDD0] rounded-xl p-3 flex items-center gap-3">
                                  <span className="font-sans font-bold text-[30px] text-[#A34E2D] leading-none shrink-0 pr-2.5 border-r border-[#E4DDD0]">
                                    {cs.statValue}
                                  </span>
                                  <p className="font-sans text-[10px] leading-[1.38] text-[#111827]">
                                    Upfront cash represented only about <strong className="text-[#A34E2D]">6%</strong> of announced biopharma licensing R&D value through Q3 2026.
                                  </p>
                                </div>
                                <div className="bg-[#14213D] rounded-xl p-4 text-center space-y-1">
                                  <p className="font-serif font-bold text-[15px] text-white leading-tight">
                                    {cs.equationParts?.[0]}
                                  </p>
                                  <span className="font-sans font-bold text-[13px] text-[#E5B94C] block leading-none">≠</span>
                                  <p className="font-serif font-bold text-[15px] text-[#CBD5E1] leading-tight">
                                    {cs.equationParts?.[1]}
                                  </p>
                                  <span className="font-sans font-bold text-[13px] text-[#E5B94C] block leading-none">≠</span>
                                  <p className="font-serif font-bold text-[15.5px] text-[#E5B94C] leading-tight">
                                    {cs.equationParts?.[2]}
                                  </p>
                                </div>
                              </div>
                            )}

                            {cs.broadsheetLayout === 'bd2026-earlier' && (
                              <div className="space-y-2 my-auto">
                                <p className="font-sans text-[10px] font-semibold text-[#475569]">{cs.body}</p>
                                <div className="space-y-1.5">
                                  {(cs.listItems || []).map((item, idx) => (
                                    <div key={idx} className="bg-white border border-[#E4DDD0] rounded-lg px-3 py-1.5 flex items-center gap-2.5">
                                      <span className="w-5 h-5 rounded bg-[#EFE9DC] text-[#A34E2D] font-mono text-[8.5px] font-bold flex items-center justify-center shrink-0">
                                        0{idx + 1}
                                      </span>
                                      <span className="font-serif font-bold text-[11.5px] text-[#111827]">• {item}</span>
                                    </div>
                                  ))}
                                </div>
                                <div className="bg-[#14213D] rounded-xl p-3 space-y-0.5 text-white">
                                  <span className="font-mono text-[7.5px] font-bold tracking-[0.14em] text-[#E5B94C] uppercase block">
                                    {cs.sectionLabel}
                                  </span>
                                  <p className="font-serif font-semibold text-[11px] leading-snug text-white">
                                    {cs.sectionText}
                                  </p>
                                </div>
                              </div>
                            )}

                            {cs.broadsheetLayout === 'bd2026-portfolio' && (
                              <div className="space-y-2 my-auto">
                                <p className="font-sans text-[10px] text-[#475569] font-medium leading-snug">
                                  {cs.body}
                                </p>
                                <span className="inline-block px-2 py-0.5 rounded bg-[#9E472A] text-white font-sans font-bold text-[7.5px] uppercase tracking-wider">
                                  {cs.sectionLabel}
                                </span>
                                <div className="space-y-1.5">
                                  {(cs.equationParts || []).map((part, idx) => (
                                    <div key={idx} className="bg-white border border-[#E4DDD0] rounded-lg px-3 py-2 text-center">
                                      <span className="font-serif font-bold text-[11.5px] text-[#111827]">
                                        {idx === 0 ? part : `+  ${part}`}
                                      </span>
                                    </div>
                                  ))}
                                  <div className="bg-[#14213D] rounded-lg px-3 py-2 text-center">
                                    <span className="font-serif italic font-bold text-[12px] text-[#E5B94C]">
                                      {cs.sectionText}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {cs.broadsheetLayout === 'bd2026-territory' && (
                              <div className="space-y-2 my-auto">
                                <p className="font-sans text-[10px] text-[#475569] font-medium leading-snug">
                                  {cs.body}
                                </p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {(cs.matrixItems || []).map((tile, idx) => (
                                    <div key={idx} className="bg-white border border-[#E4DDD0] rounded-lg px-2.5 py-2.5 relative overflow-hidden">
                                      <div className="w-6 h-[2.5px] bg-[#A34E2D] mb-1.5" />
                                      <span className="font-mono font-bold text-[9px] text-[#111827] block">
                                        {tile}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                                <div className="bg-[#14213D] rounded-lg px-3 py-2 text-center">
                                  <span className="font-serif italic font-bold text-[10.5px] text-[#E5B94C]">
                                    {cs.matrixCaption}
                                  </span>
                                </div>
                              </div>
                            )}

                            {cs.broadsheetLayout === 'bd2026-capability' && (
                              <div className="space-y-2.5 my-auto">
                                <p className="font-sans text-[10px] text-[#475569] font-medium leading-snug">
                                  {cs.body}
                                </p>
                                <div className="bg-white border border-[#E4DDD0] rounded-xl p-3 space-y-1">
                                  <span className="inline-block px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-[#475569] font-sans font-bold text-[7px] uppercase tracking-wider">
                                    {cs.contrastBadLabel}
                                  </span>
                                  <p className="font-serif font-semibold text-[12px] text-[#475569] leading-snug">
                                    {cs.contrastBadText}
                                  </p>
                                </div>
                                <div className="bg-[#14213D] rounded-xl p-3.5 space-y-1 text-white">
                                  <span className="inline-block px-2 py-0.5 rounded bg-[#E5B94C] text-[#14213D] font-sans font-bold text-[7px] uppercase tracking-wider">
                                    {cs.contrastGoodLabel}
                                  </span>
                                  <p className="font-serif font-bold text-[12.5px] text-white leading-snug">
                                    {cs.contrastGoodText}
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Bottom Sand Callout (for all except Earlier Partnering which uses Deep Navy Mechanism box) */}
                            {cs.broadsheetLayout !== 'bd2026-earlier' && (
                              <div className="bg-[#EFE9DC] border border-[#DDD3C0] rounded-xl px-3.5 py-2.5 space-y-0.5">
                                <span className="font-mono text-[7px] font-bold tracking-[0.14em] text-[#A34E2D] uppercase block">
                                  {cs.implicationLabel || cs.sectionLabel}
                                </span>
                                <p className="font-sans font-semibold text-[10.5px] text-[#111827] leading-snug">
                                  {cs.implicationText || cs.sectionText}
                                </p>
                              </div>
                            )}

                            <div className="border-t border-[#DDD5C7] pt-1.5 flex items-center justify-between text-[7.5px] font-sans">
                              <span className="font-bold text-[#111827]">{cs.footerLeft || 'PHARMASIGNAL.COM'}</span>
                              <span className="text-[#64748B]">{cs.footerRight || 'Swipe →'}</span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })()
              ) : effectiveTemplate === 'broadsheet' && intel.broadsheet ? (
                <div
                  className={`w-full max-w-[420px] aspect-[4/5] shadow-xl relative overflow-hidden flex flex-col justify-between select-none ${
                    activeSlide === 0 || activeSlide === 3
                      ? 'bg-gradient-to-b from-[#142370] to-[#0B154A] text-white p-6 sm:p-7'
                      : 'bg-[#F8F4EC] text-[#111827] border border-[#DDD3C0] p-5 sm:p-6'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {activeSlide === 0 && (
                      <motion.div
                        key="broadsheet-0"
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -18 }}
                        className="flex-1 flex flex-col justify-between h-full"
                      >
                        <div className="space-y-3 pt-1">
                          <div>
                            <span className="font-sans text-[10px] font-bold tracking-[0.2em] text-[#E5B94C] uppercase block">
                              {intel.broadsheet.slide1.kicker}
                            </span>
                            <div className="w-10 h-[3px] bg-[#E5B94C] mt-2" />
                          </div>

                          <h3 className="font-serif text-[21px] sm:text-[23px] font-bold text-white leading-[1.18] tracking-tight">
                            {intel.broadsheet.slide1.headline}
                          </h3>

                          <p className="font-serif italic text-[11px] sm:text-[11.5px] text-[#CBD5E1] leading-snug">
                            {intel.broadsheet.slide1.contextLine}
                          </p>
                        </div>

                        <div className="space-y-3 my-auto py-2">
                          {intel.broadsheet.slide1.points.slice(0, 3).map((pt, idx) => (
                            <div key={idx} className="flex items-start gap-2.5">
                              <span className="w-5 h-5 rounded-full bg-[#E5B94C] text-[#0C174C] font-sans font-bold text-[10.5px] flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <p className="font-sans text-[10.5px] sm:text-[11px] leading-[1.4] text-[#E2E8F0]">
                                {pt.lead && <strong className="text-white font-bold">{pt.lead} </strong>}
                                {pt.text}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-white/25 pt-2.5 flex items-center justify-between text-[9px] font-sans">
                          <span className="text-[#B4C0E0]">
                            <strong className="text-white font-bold">
                              {intel.broadsheet.slide1.footerLeft.split('·')[0].trim()}
                            </strong>
                            {intel.broadsheet.slide1.footerLeft.includes('·')
                              ? ` · ${intel.broadsheet.slide1.footerLeft.split('·')[1].trim()}`
                              : ''}
                          </span>
                          <span className="text-[#B4C0E0] font-medium">
                            {intel.broadsheet.slide1.footerRight}
                          </span>
                        </div>
                      </motion.div>
                    )}

                    {activeSlide === 1 && (
                      <motion.div
                        key="broadsheet-1"
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -18 }}
                        className="flex-1 flex flex-col justify-between h-full"
                      >
                        <div className="space-y-1.5">
                          <span className="font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#A34E2D] uppercase block">
                            {intel.broadsheet.slide2.kicker}
                          </span>
                          <h3 className="font-serif text-[16.5px] sm:text-[18px] font-bold leading-[1.15] text-[#111827]">
                            {intel.broadsheet.slide2.headlineDark}{' '}
                            <span className="text-[#A34E2D]">{intel.broadsheet.slide2.headlineAccent}</span>
                          </h3>
                          <p className="font-sans text-[9.5px] text-[#475569] font-medium leading-snug line-clamp-2">
                            {intel.broadsheet.slide2.subhead}
                          </p>
                        </div>

                        {/* Section 1 Pill + 3 KPI Cards */}
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-[#9E472A] text-white font-sans font-bold text-[7.5px] uppercase tracking-wider shrink-0">
                              {intel.broadsheet.slide2.section1Tag}
                            </span>
                            <span className="font-sans font-bold text-[7.5px] tracking-[0.1em] text-[#111827] uppercase truncate">
                              {intel.broadsheet.slide2.section1Title}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-1.5">
                            {intel.broadsheet.slide2.metrics.map((m, idx) => (
                              <div
                                key={idx}
                                className="bg-white border border-[#E4DDD0] rounded-lg p-2 flex flex-col justify-start"
                              >
                                <span className="font-sans font-bold text-[13px] sm:text-[14px] text-[#A34E2D] leading-none mb-1 block">
                                  {m.stat}
                                </span>
                                <p className="font-sans text-[8px] leading-[1.3] text-[#475569] line-clamp-3">
                                  <strong className="text-[#111827] font-bold">{m.lead}:</strong> {m.detail}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Section 2 Deep Navy Spotlight Band + Warm Sand Proof Box */}
                        <div className="space-y-1.5">
                          <span className="font-sans font-bold text-[7.5px] tracking-[0.12em] text-[#111827] uppercase block">
                            {intel.broadsheet.slide2.section2Label}
                          </span>

                          <div className="bg-[#14213D] rounded-lg px-3 py-2.5 flex items-center gap-2.5 text-white">
                            <div className="w-[74px] shrink-0 text-center border-r border-[#E5B94C]/30 pr-2">
                              <span className="font-sans font-bold text-[12px] sm:text-[13px] text-[#E5B94C] leading-tight block">
                                {intel.broadsheet.slide2.spotlightStat}
                              </span>
                            </div>
                            <p className="font-sans text-[8.5px] leading-[1.35] text-white line-clamp-3">
                              {intel.broadsheet.slide2.spotlightBefore}
                              <strong className="text-[#E5B94C] font-bold">
                                {intel.broadsheet.slide2.spotlightGold}
                              </strong>
                              {intel.broadsheet.slide2.spotlightAfter}
                            </p>
                          </div>

                          <div className="bg-[#EFE9DC] border border-[#DDD3C0] rounded-lg px-2.5 py-2 space-y-1">
                            {intel.broadsheet.slide2.proofBullets.slice(0, 2).map((pb, idx) => (
                              <div key={idx} className="flex items-start gap-1.5 text-[8.5px] leading-[1.3]">
                                <span className="text-[#15803D] font-bold shrink-0">✓</span>
                                <p className="font-sans text-[#334155] line-clamp-2">
                                  {pb.lead && <strong className="text-[#111827] font-bold">{pb.lead} </strong>}
                                  {pb.text}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <p className="font-serif text-[11px] font-bold leading-snug text-[#111827]">
                            {intel.broadsheet.slide2.closingDark}{' '}
                            <span className="text-[#A34E2D]">{intel.broadsheet.slide2.closingAccent}</span>
                          </p>
                          <div className="border-t border-[#DDD5C7] pt-1.5 flex items-center justify-between gap-2">
                            <span className="font-sans text-[6.5px] text-[#64748B] line-clamp-2 leading-tight">
                              {intel.broadsheet.slide2.sourcesNote}
                            </span>
                            <div className="text-right shrink-0">
                              <span className="font-sans font-bold text-[8px] text-[#111827] block leading-none">
                                PharmaSignal
                              </span>
                              <span className="font-sans text-[6.5px] text-[#64748B] block">
                                Deal Desk · Verified filing
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {activeSlide === 2 && (
                      <motion.div
                        key="broadsheet-2"
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -18 }}
                        className="flex-1 flex flex-col justify-between h-full"
                      >
                        <div className="space-y-1">
                          <span className="font-mono text-[8.5px] font-bold tracking-[0.16em] text-[#A34E2D] uppercase block">
                            {intel.broadsheet.slide3.kicker}
                          </span>
                          <h3 className="font-serif text-[15px] sm:text-[16.5px] font-bold leading-[1.16] text-[#111827]">
                            {intel.broadsheet.slide3.headlineDark}{' '}
                            <span className="text-[#A34E2D]">{intel.broadsheet.slide3.headlineAccent}</span>
                          </h3>
                        </div>

                        <div className="w-full aspect-[16/9] rounded-lg bg-white border border-[#E4DDD0] p-1.5 flex items-center justify-center overflow-hidden">
                          {(article.imageUrlLight || article.imageUrl) && (
                            <img
                              src={article.imageUrlLight || article.imageUrl}
                              alt={article.title}
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-white border border-[#E4DDD0] rounded-lg p-2 space-y-1.5">
                            <span className="inline-block px-1.5 py-0.5 rounded bg-[#15803D] text-white font-sans font-bold text-[7px] uppercase tracking-wider">
                              {intel.broadsheet.slide3.valueHeader}
                            </span>
                            <ul className="space-y-1">
                              {intel.broadsheet.slide3.valuePoints.slice(0, 3).map((vp, idx) => (
                                <li key={idx} className="flex items-start gap-1 text-[7.5px] leading-[1.3] text-[#111827]">
                                  <span className="text-[#15803D] font-bold shrink-0">✓</span>
                                  <span className="line-clamp-2">{vp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="bg-white border border-[#E4DDD0] rounded-lg p-2 space-y-1.5">
                            <span className="inline-block px-1.5 py-0.5 rounded bg-[#9E472A] text-white font-sans font-bold text-[7px] uppercase tracking-wider">
                              {intel.broadsheet.slide3.riskHeader}
                            </span>
                            <ul className="space-y-1">
                              {intel.broadsheet.slide3.riskPoints.slice(0, 3).map((rp, idx) => (
                                <li key={idx} className="flex items-start gap-1 text-[7.5px] leading-[1.3] text-[#111827]">
                                  <span className="text-[#A34E2D] font-bold shrink-0">!</span>
                                  <span className="line-clamp-2">{rp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="bg-[#EFE9DC] border border-[#DDD3C0] rounded-lg px-2.5 py-1.5">
                          <span className="font-mono text-[6.5px] font-bold tracking-widest text-[#A34E2D] uppercase block">
                            BD DECISION RULE
                          </span>
                          <p className="font-sans font-semibold text-[8px] text-[#111827] leading-snug line-clamp-2">
                            {intel.broadsheet.slide3.decisionUseCase}
                          </p>
                        </div>

                        <div className="border-t border-[#DDD5C7] pt-1.5 flex items-center justify-between text-[7.5px] font-sans">
                          <span className="font-bold text-[#111827]">PHARMASIGNAL.COM</span>
                          <span className="text-[#64748B]">Swipe for BD Checklist →</span>
                        </div>
                      </motion.div>
                    )}

                    {activeSlide === 3 && (
                      <motion.div
                        key="broadsheet-3"
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -18 }}
                        className="flex-1 flex flex-col justify-between h-full"
                      >
                        <div className="space-y-2.5">
                          <div>
                            <span className="font-sans text-[9px] font-bold tracking-[0.18em] text-[#E5B94C] uppercase block">
                              {intel.broadsheet.slide4.kicker}
                            </span>
                            <div className="w-10 h-[3px] bg-[#E5B94C] mt-1.5" />
                          </div>

                          <blockquote className="font-serif italic font-bold text-[15px] sm:text-[16.5px] text-white leading-[1.3]">
                            “{intel.broadsheet.slide4.quote}”
                          </blockquote>
                        </div>

                        <div className="border-t border-white/20 pt-2.5 space-y-2">
                          <span className="font-sans text-[8.5px] font-bold tracking-[0.16em] text-[#E5B94C] uppercase block">
                            {intel.broadsheet.slide4.checklistHeader}
                          </span>
                          <div className="space-y-2">
                            {intel.broadsheet.slide4.checkpoints.slice(0, 3).map((cp, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <span className="w-4 h-4 rounded-full bg-[#E5B94C] text-[#0C174C] font-sans font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <p className="font-sans text-[9.5px] text-slate-100 leading-[1.35] line-clamp-2">
                                  {cp}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-xl bg-white/10 border border-[#E5B94C]/70 px-3 py-2.5 space-y-0.5">
                          <span className="font-mono text-[7px] font-bold tracking-[0.14em] text-[#E5B94C] uppercase block">
                            {intel.broadsheet.slide4.ctaLabel}
                          </span>
                          <span className="font-mono font-bold text-[7.5px] sm:text-[8px] text-white block break-all leading-tight">
                            {intel.broadsheet.slide4.canonicalUrl.replace(/^https?:\/\//, '')}
                          </span>
                          <span className="font-serif italic text-[8.5px] text-slate-200 block">
                            {intel.broadsheet.slide4.cadenceLine}
                          </span>
                        </div>

                        <div className="border-t border-white/25 pt-2 flex items-center justify-between text-[8.5px] font-sans">
                          <span className="text-[#B4C0E0]">
                            <strong className="text-white font-bold">PharmaSignal</strong> · Deal Desk
                          </span>
                          <span className="text-[#B4C0E0]">Save & share with your BD team</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div
                  className="w-full max-w-[420px] aspect-[4/5] bg-[#F8F9FA] border-2 border-[#9A7426]/50 shadow-xl relative overflow-hidden flex flex-col justify-between p-4 sm:p-5 select-none"
                >
                  {/* Subtle Grid Background */}
                  <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#9A7426_1px,transparent_1px)] [background-size:16px_16px]" />

                  {/* Top Bar of Slide */}
                  <div className="relative z-10 flex items-center justify-between border-b border-[#9A7426]/30 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-[#9A7426]" />
                      <span className="font-mono text-[10px] sm:text-[11px] font-bold tracking-widest text-[#805F1C] uppercase">
                        PHARMASIGNAL · {isDeal ? 'DEAL DESK' : 'DECISION LENS'}
                      </span>
                    </div>
                    <span className="font-mono text-[9px] sm:text-[10px] text-slate-600 tracking-wider uppercase font-semibold">
                      SLIDE {activeSlide + 1} OF {totalSlides}
                    </span>
                  </div>

                  {/* Slide Dynamic Content */}
                  <div className="relative z-10 my-auto py-1 sm:py-2 overflow-hidden flex-1 flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                      {customSlides && customSlides[activeSlide] ? (
                        <motion.div
                          key={`custom-slide-${activeSlide}`}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-2.5 sm:space-y-3"
                        >
                          <div className="inline-block px-2 py-0.5 bg-[#9A7426]/10 border border-[#9A7426]/55 text-[#805F1C] font-mono text-[8px] sm:text-[9px] font-bold uppercase tracking-wider">
                            {customSlides[activeSlide].kicker}
                          </div>

                          {customSlides[activeSlide].isCover ? (
                            <>
                              <h3 className="font-serif text-base sm:text-lg font-bold text-[#061426] leading-snug">
                                {customSlides[activeSlide].headline}
                              </h3>
                              <div className="p-2 bg-white border border-[#D9C8A4] border-l-2 border-l-[#9A7426]">
                                <p className="font-serif text-[10px] sm:text-[11px] text-slate-800 leading-relaxed">
                                  {customSlides[activeSlide].body}
                                </p>
                              </div>
                              {(article.imageUrlLight || article.imageUrl) && (
                                <div className="w-full aspect-[16/9] overflow-hidden border border-[#9A7426]/45 bg-white">
                                  <img
                                    src={article.imageUrlLight || article.imageUrl}
                                    alt={article.title}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                              )}
                              {customSlides[activeSlide].highlightText && (
                                <div className="p-2 bg-slate-100 border border-[#D9C8A4]">
                                  <span className="text-[7px] font-mono text-[#805F1C] uppercase font-bold block">
                                    {customSlides[activeSlide].highlightLabel}
                                  </span>
                                  <p className="text-[9px] sm:text-[9.5px] font-sans font-semibold text-[#061426] leading-snug">
                                    {customSlides[activeSlide].highlightText}
                                  </p>
                                </div>
                              )}
                            </>
                          ) : customSlides[activeSlide].isClosing ? (
                            <div className="space-y-2.5 text-center">
                              <blockquote className="p-3 bg-white border border-[#9A7426]/60 border-t-2 border-t-[#9A7426] font-serif text-xs sm:text-sm font-bold text-[#061426] italic leading-snug">
                                {customSlides[activeSlide].headline}
                              </blockquote>
                              <p className="font-serif text-[10px] sm:text-[11px] text-slate-700 px-1 leading-relaxed">
                                {customSlides[activeSlide].body}
                              </p>
                              <div className="p-2.5 bg-[#061426] text-white border border-[#9A7426] font-mono space-y-1">
                                <span className="text-[8.5px] sm:text-[9.5px] font-bold block text-white leading-tight">
                                  {customSlides[activeSlide].ctaLine}
                                </span>
                                <span className="text-[8.5px] font-serif italic block text-[#E5C368]">
                                  {customSlides[activeSlide].cadenceLine}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <>
                              <h3 className="font-serif text-sm sm:text-base font-bold text-[#061426] leading-snug">
                                {customSlides[activeSlide].headline}
                              </h3>
                              <div className="p-2.5 sm:p-3 bg-white border border-[#9A7426]/45 border-l-2 border-l-[#9A7426] shadow-xs">
                                <p className="font-serif text-[10.5px] sm:text-[11.5px] text-slate-800 leading-relaxed">
                                  {customSlides[activeSlide].body}
                                </p>
                              </div>
                              {customSlides[activeSlide].highlightText && (
                                <div className="p-2 sm:p-2.5 bg-slate-100 border border-[#D9C8A4]">
                                  <span className="text-[7.5px] font-mono text-[#805F1C] uppercase font-bold block mb-0.5">
                                    {customSlides[activeSlide].highlightLabel}
                                  </span>
                                  <p className="text-[9.5px] sm:text-[10.5px] font-sans font-semibold text-[#061426] leading-snug">
                                    {customSlides[activeSlide].highlightText}
                                  </p>
                                </div>
                              )}
                            </>
                          )}
                        </motion.div>
                      ) : activeSlide === 0 && (
                        /* SLIDE 1: Executive Deal Brief & Counterparty Anchors */
                        <motion.div
                          key="slide-0"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-2 sm:space-y-2.5"
                        >
                          <div className="inline-block px-2 py-0.5 bg-[#9A7426]/10 border border-[#9A7426]/55 text-[#805F1C] font-mono text-[8px] sm:text-[9px] font-bold uppercase tracking-wider">
                            {intel.slide1.counterparties.tag || 'DEAL SIGNAL'} · {article.date?.toUpperCase()}
                          </div>

                          {/* Verified Counterparty Anchors */}
                          <div className="p-2 sm:p-2.5 bg-white border border-[#9A7426]/45 flex flex-col gap-1.5 shadow-sm">
                            <div className="grid grid-cols-2 gap-1.5">
                              <div className="p-1.5 bg-slate-50 border border-[#9A7426]/35">
                                <span className="text-[7px] font-mono text-[#805F1C] block font-bold">ORIGINATOR</span>
                                <span className="text-[10px] sm:text-[11px] font-serif font-bold text-[#061426] leading-tight block">
                                  {intel.slide1.counterparties.originator}
                                </span>
                              </div>
                              <div className="p-1.5 bg-slate-50 border border-[#9A7426]/35">
                                <span className="text-[7px] font-mono text-[#805F1C] block font-bold">PARTNER</span>
                                <span className="text-[10px] sm:text-[11px] font-serif font-bold text-[#061426] leading-tight block">
                                  {intel.slide1.counterparties.partner}
                                </span>
                              </div>
                            </div>
                            <div className="text-center pt-0.5 border-t border-[#9A7426]/25">
                              <span className="text-[8px] sm:text-[9px] font-mono font-bold text-[#805F1C] block">
                                {intel.slide1.counterparties.relationshipLabel}
                              </span>
                              <div className="flex items-center justify-center gap-1 text-[8px] font-mono text-[#061426]">
                                <span>↓</span>
                                <span className="font-bold">{intel.slide1.counterparties.accessLabel}</span>
                              </div>
                              {intel.slide1.counterparties.tag && (
                                <span className="text-[7px] font-mono text-[#9A7426] tracking-widest block uppercase">
                                  {intel.slide1.counterparties.tag}
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="font-serif text-xs sm:text-sm font-bold text-[#061426] leading-snug line-clamp-2">
                            {intel.slide1.headline}
                          </h3>

                          {/* 3 Parameter Chips */}
                          <div className="grid grid-cols-3 gap-1">
                            {intel.slide1.metrics.map((m, idx) => (
                              <div key={idx} className="p-1 sm:p-1.5 bg-white border border-[#D9C8A4]">
                                <span className="text-[6.5px] font-mono text-[#805F1C] block uppercase font-bold">
                                  {m.label}
                                </span>
                                <span className="text-[8.5px] sm:text-[9px] font-sans font-semibold text-[#061426] block line-clamp-1">
                                  {m.val}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Summary Brief */}
                          <div className="p-2 bg-white border border-[#D9C8A4] border-l-2 border-l-[#9A7426]">
                            <span className="text-[7.5px] font-mono text-[#805F1C] uppercase font-bold block mb-0.5">
                              Executive Deal Brief
                            </span>
                            <p className="font-serif text-[9.5px] sm:text-[10.5px] text-slate-800 italic leading-relaxed line-clamp-3">
                              "{intel.slide1.summary}"
                            </p>
                          </div>
                        </motion.div>
                      )}

                      {!customSlides && activeSlide === 1 && (
                        /* SLIDE 2: Transaction Architecture */
                        <motion.div
                          key="slide-1"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-2 sm:space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[8.5px] sm:text-[9.5px] font-mono tracking-widest text-[#805F1C] font-bold uppercase">
                              {intel.slide2.title}
                            </span>
                            <span className="text-[7.5px] font-mono text-slate-600 uppercase">
                              {intel.slide2.subtitle}
                            </span>
                          </div>

                          {/* Diagram Viewport (Light Hero Image) */}
                          <div className="w-full aspect-[16/10] overflow-hidden border border-[#9A7426]/45 bg-white flex items-center justify-center relative shadow-sm">
                            {(article.imageUrlLight || article.imageUrl) ? (
                              <img
                                src={article.imageUrlLight || article.imageUrl}
                                alt={article.title}
                                className="w-full h-full object-contain object-center"
                                crossOrigin="anonymous"
                              />
                            ) : (
                              <div className="p-3 text-center">
                                <span className="text-xs font-mono text-[#805F1C] block font-bold">
                                  {intel.slide2.diagramLabel}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Structural Boundaries */}
                          <div className="p-2 sm:p-2.5 bg-white border border-[#D9C8A4] space-y-1.5">
                            <span className="text-[7.5px] font-mono text-[#805F1C] uppercase font-bold block">
                              Key Transaction Boundaries
                            </span>
                            {intel.slide2.takeaways.map((takeaway, idx) => (
                              <div key={idx} className="flex items-start gap-1 text-[8.5px] sm:text-[9.5px] text-slate-800 leading-tight">
                                <span className="text-[#9A7426] font-mono">▪</span>
                                <p className="line-clamp-2">{takeaway}</p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {!customSlides && activeSlide === 2 && (
                        /* SLIDE 3: The PharmaSignal Read */
                        <motion.div
                          key="slide-2"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-2 sm:space-y-2.5"
                        >
                          <div className="inline-block px-2 py-0.5 bg-[#9A7426]/10 border border-[#9A7426]/55 text-[#805F1C] font-mono text-[8px] sm:text-[9px] font-bold uppercase tracking-wider">
                            THE PHARMASIGNAL READ
                          </div>

                          <div className="p-2 bg-white border border-[#D9C8A4] border-l-2 border-l-[#9A7426]">
                            <span className="text-[7.5px] font-mono text-[#805F1C] uppercase font-bold block">
                              PRIMARY MECHANISM
                            </span>
                            <h4 className="font-serif text-xs font-bold text-[#061426] leading-snug">
                              {intel.slide3.mechanismTitle}
                            </h4>
                            <p className="text-[8.5px] sm:text-[9px] text-slate-600 font-sans mt-0.5 line-clamp-2">
                              {intel.slide3.mechanismSummary}
                            </p>
                          </div>

                          {/* Value Driver vs Risk Cards */}
                          <div className="grid grid-cols-2 gap-1.5 text-left">
                            <div className="p-1.5 sm:p-2 bg-white border border-[#D9C8A4]">
                              <span className="text-[7px] font-mono text-[#805F1C] uppercase block font-bold mb-1">
                                {intel.slide3.valueHeader}
                              </span>
                              <ul className="space-y-1">
                                {intel.slide3.valuePoints.slice(0, 2).map((vp, i) => (
                                  <li key={i} className="text-[7.5px] sm:text-[8.5px] text-slate-800 leading-tight flex items-start gap-1">
                                    <span className="text-emerald-700 font-bold">✓</span>
                                    <span className="line-clamp-2">{vp}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="p-1.5 sm:p-2 bg-white border border-[#D9C8A4]">
                              <span className="text-[7px] font-mono text-[#805F1C] uppercase block font-bold mb-1">
                                {intel.slide3.frictionHeader}
                              </span>
                              <ul className="space-y-1">
                                {intel.slide3.frictionPoints.slice(0, 2).map((fp, i) => (
                                  <li key={i} className="text-[7.5px] sm:text-[8.5px] text-slate-800 leading-tight flex items-start gap-1">
                                    <span className="text-amber-700 font-bold">!</span>
                                    <span className="line-clamp-2">{fp}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Decision Context */}
                          <div className="p-1.5 bg-slate-100 border border-[#D9C8A4]">
                            <span className="text-[7px] font-mono text-[#805F1C] uppercase block font-bold">
                              DECISION CONTEXT:
                            </span>
                            <p className="text-[8px] sm:text-[8.5px] text-slate-800 font-sans leading-tight line-clamp-2">
                              {intel.slide3.decisionContext}
                            </p>
                          </div>
                        </motion.div>
                      )}

                      {!customSlides && activeSlide === 3 && (
                        /* SLIDE 4: Strategic Principle & Call to Action */
                        <motion.div
                          key="slide-3"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-2.5 sm:space-y-3 text-center"
                        >
                          <div className="inline-block px-2.5 py-0.5 bg-[#9A7426]/10 border border-[#9A7426]/55 text-[#805F1C] font-mono text-[8px] sm:text-[9px] font-bold uppercase tracking-widest">
                            PHARMASIGNAL PRINCIPLE
                          </div>

                          <blockquote className="font-serif text-xs sm:text-sm font-bold text-[#061426] italic leading-snug px-1">
                            "{intel.slide4.quote}"
                          </blockquote>

                          <div className="text-left p-2 bg-white border border-[#D9C8A4] space-y-1">
                            <span className="text-[7px] font-mono text-[#805F1C] uppercase font-bold block">
                              WHAT BD LEADERS MUST VERIFY:
                            </span>
                            {intel.slide4.checkpoints.slice(0, 2).map((cp, idx) => (
                              <div key={idx} className="text-[7.5px] sm:text-[8.5px] text-slate-800 leading-tight flex items-start gap-1">
                                <span className="text-[#9A7426] font-mono font-bold">0{idx + 1}.</span>
                                <span className="line-clamp-2">{cp}</span>
                              </div>
                            ))}
                          </div>

                          <div className="p-2 bg-[#061426] text-white border border-[#9A7426] text-center font-mono">
                            <span className="text-[7.5px] tracking-wider uppercase block font-bold text-[#D8BE9B]">
                              READ FULL DEAL SIGNAL ON PHARMASIGNAL:
                            </span>
                            <span className="text-[9px] sm:text-[10px] font-bold underline block mt-0.5 text-white">
                              {canonicalUrl.replace(/^https?:\/\//, '')}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Bottom Footer of Slide */}
                  <div className="relative z-10 flex items-center justify-between border-t border-[#9A7426]/30 pt-2">
                    <span className="font-mono text-[8px] text-[#805F1C] uppercase tracking-widest font-semibold">
                      PHARMASIGNAL.COM
                    </span>
                    <span className="font-mono text-[8px] text-slate-500 tracking-wider">
                      {article.id}
                    </span>
                  </div>
                </div>
              )}

              {/* Slider Controls */}
              <div className="w-full max-w-[420px] flex items-center justify-between mt-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {Array.from({ length: totalSlides }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveSlide(i)}
                      className={`h-2 transition-all cursor-pointer rounded-none ${
                        activeSlide === i
                          ? 'w-7 bg-[#9A7426]'
                          : 'w-2 bg-slate-300 hover:bg-slate-400'
                      }`}
                      title={`Go to Slide ${i + 1}`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrev}
                    className="p-1.5 border border-slate-300 hover:border-[#9A7426] text-[#061426] hover:text-[#9A7426] bg-white transition-colors cursor-pointer"
                    title="Previous Slide"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="font-mono text-xs text-slate-600 px-1">
                    {activeSlide + 1} / {totalSlides}
                  </span>
                  <button
                    onClick={handleNext}
                    className="p-1.5 border border-slate-300 hover:border-[#9A7426] text-[#061426] hover:text-[#9A7426] bg-white transition-colors cursor-pointer"
                    title="Next Slide"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

            </div>

            {/* Right Column: 1-Click Export Tools (5 cols) */}
            <div className="w-full lg:col-span-5 flex flex-col space-y-3 sm:space-y-4">

              {/* Primary PDF Download Action */}
              <div className="p-4 sm:p-5 bg-white border border-[#D9C8A4] flex flex-col space-y-3 shadow-sm">
                <div className="flex items-center gap-2">
                  <FileDown size={18} className="text-[#9A7426] shrink-0" />
                  <h3 className="font-serif text-sm sm:text-base font-bold text-[#061426]">
                    Export LinkedIn PDF Carousel
                  </h3>
                </div>
                <p className="text-xs text-slate-600 font-sans leading-relaxed">
                  Generates a crisp {totalSlides}-slide 1080×1350{' '}
                  {effectiveTemplate === 'broadsheet' ? 'Editorial Broadsheet' : 'light-mode'} portrait PDF ready to upload directly as a LinkedIn document carousel.
                </p>

                <button
                  onClick={handleExportPDF}
                  disabled={isMissingCanonical || !!pdfProgress}
                  className={`w-full py-3 font-sans text-xs tracking-widest font-bold uppercase transition-all flex items-center justify-center gap-2 shadow-sm ${
                    isMissingCanonical
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                      : 'bg-[#061426] hover:bg-[#102642] text-white border border-[#9A7426]/60 cursor-pointer disabled:opacity-60'
                  }`}
                  title={isMissingCanonical ? 'Final PDF export is disabled until canonical article URL is assigned' : `Download ${totalSlides}-Slide PDF`}
                >
                  {pdfProgress ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                      <span className="truncate">{pdfProgress}</span>
                    </>
                  ) : (
                    <>
                      <Download size={14} />
                      <span>{isMissingCanonical ? 'PDF Export Disabled (URL Pending)' : `Download ${totalSlides}-Slide PDF`}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Single Slide & All PNGs Download */}
              <div className="p-4 bg-white border border-[#D9C8A4] flex flex-col space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-[#805F1C] uppercase font-bold block">
                      HIGH-RES IMAGE EXPORT
                    </span>
                    <span className="text-xs text-slate-700 font-sans">
                      Slide #{activeSlide + 1} as 1080×1350 PNG
                    </span>
                  </div>
                  <button
                    onClick={handleExportSinglePng}
                    disabled={isGeneratingPng}
                    className="px-3 py-1.5 border border-[#9A7426]/60 hover:border-[#9A7426] text-[#805F1C] text-xs font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 bg-[#9A7426]/10 hover:bg-[#9A7426]/20 disabled:opacity-50"
                  >
                    <Download size={12} />
                    <span>{isGeneratingPng ? 'Exporting...' : 'Slide PNG'}</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[11px] text-slate-600 font-sans">
                    Export all {totalSlides} slides as separate images:
                  </span>
                  <button
                    onClick={handleExportAllPngs}
                    disabled={isGeneratingPng}
                    className="text-[11px] font-mono text-[#805F1C] font-semibold underline hover:text-[#061426] transition-colors cursor-pointer"
                  >
                    Download All {totalSlides} PNGs
                  </button>
                </div>
              </div>

              {/* Copy LinkedIn Post Text (+ Poll & Decision Brief when available) */}
              <div className="p-4 sm:p-5 bg-white border border-[#D9C8A4] flex flex-col space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Linkedin size={16} className="text-[#0A66C2] shrink-0" />
                    <h3 className="font-serif text-sm font-bold text-[#061426]">
                      LinkedIn Copy Kit
                    </h3>
                  </div>
                  <span className="text-[9px] font-mono text-[#805F1C] uppercase font-bold">
                    Senior BD&L Tone
                  </span>
                </div>

                {(intel.linkedInPoll || intel.decisionBriefEmail) && (
                  <div className="flex items-center gap-1 border-b border-slate-200 pb-2">
                    <button
                      type="button"
                      onClick={() => setActiveCopyTab('post')}
                      className={`px-2 py-1 text-[10px] font-mono uppercase font-bold cursor-pointer border ${
                        activeCopyTab === 'post'
                          ? 'bg-[#061426] text-white border-[#061426]'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#9A7426]'
                      }`}
                    >
                      Company Post
                    </button>
                    {intel.linkedInPoll && (
                      <button
                        type="button"
                        onClick={() => setActiveCopyTab('poll')}
                        className={`px-2 py-1 text-[10px] font-mono uppercase font-bold cursor-pointer border ${
                          activeCopyTab === 'poll'
                            ? 'bg-[#061426] text-white border-[#061426]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#9A7426]'
                        }`}
                      >
                        Poll Follow-Up
                      </button>
                    )}
                    {intel.decisionBriefEmail && (
                      <button
                        type="button"
                        onClick={() => setActiveCopyTab('brief')}
                        className={`px-2 py-1 text-[10px] font-mono uppercase font-bold cursor-pointer border ${
                          activeCopyTab === 'brief'
                            ? 'bg-[#061426] text-white border-[#061426]'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#9A7426]'
                        }`}
                      >
                        Decision Brief
                      </button>
                    )}
                  </div>
                )}

                <p className="text-xs text-slate-600 font-sans leading-relaxed">
                  {activeCopyTab === 'poll'
                    ? '24–48 hour LinkedIn poll follow-up prompt linking back to the Annual Review.'
                    : activeCopyTab === 'brief'
                      ? 'Biweekly Decision Brief newsletter dispatch (every two weeks).'
                      : 'Tailored senior BD&L post with strategic mechanism, takeaways, and canonical link. No emojis or marketing hype.'}
                </p>

                <div className="max-h-28 overflow-y-auto p-2.5 bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {activeCopyText}
                </div>

                <button
                  onClick={handleCopyPostText}
                  disabled={isMissingCanonical}
                  className={`w-full py-2.5 border font-mono text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2 ${
                    isMissingCanonical
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : 'border-slate-300 hover:border-[#9A7426] text-[#061426] hover:text-[#805F1C] bg-slate-50 cursor-pointer'
                  }`}
                  title={isMissingCanonical ? 'Post copy disabled while canonical URL is missing' : 'Copy selected LinkedIn Kit text'}
                >
                  {copiedPost ? (
                    <>
                      <Check size={14} className="text-emerald-700" />
                      <span className="text-emerald-700 font-bold">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>
                        {isMissingCanonical
                          ? 'Copy Disabled (URL Pending)'
                          : activeCopyTab === 'poll'
                            ? 'Copy LinkedIn Poll'
                            : activeCopyTab === 'brief'
                              ? 'Copy Decision Brief'
                              : 'Copy LinkedIn Post Text'}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Instructions Tip */}
              <div className="p-3 bg-[#9A7426]/10 border-l-2 border-[#9A7426] text-[11px] font-mono text-[#805F1C] space-y-1">
                <span className="font-bold block uppercase">How to Share on LinkedIn:</span>
                <p className="text-slate-700 font-sans text-[11px] leading-relaxed">
                  1. Click "Start a post" on LinkedIn.<br/>
                  2. Click the document icon ("Add a document") and upload the downloaded PDF.<br/>
                  3. Paste the copied post text.
                </p>
              </div>

            </div>

          </div>

        </motion.div>
      </div>
    </div>
  );
}
