import jsPDF from 'jspdf';
import {
  BriefingIssueKey,
  MONTHLY_NEWSLETTER_EDITIONS
} from './newslettersArchiveData';

function sanitizePdfText(input: string): string {
  return (input || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, ' -- ')
    .replace(/\u2013/g, '-')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/\u2260/g, '!=')
    .replace(/\u2192/g, '->')
    .replace(/\u00B7/g, ' | ')
    .replace(/\u2022/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function triggerPdfDownload(doc: jsPDF, filename: string) {
  const blob = doc.output('blob');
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
    doc.save(filename);
  }
}

interface PdfCursor {
  doc: jsPDF;
  y: number;
  pageW: number;
  pageH: number;
  marginX: number;
  contentW: number;
  bottomMargin: number;
  runningHeader: string;
}

function addContinuedPage(ctx: PdfCursor) {
  ctx.doc.addPage();
  const { doc, marginX, contentW, runningHeader } = ctx;
  doc.setFillColor(248, 244, 236);
  doc.rect(0, 0, ctx.pageW, 13, 'F');
  doc.setDrawColor(221, 211, 192);
  doc.setLineWidth(0.25);
  doc.line(marginX, 13, marginX + contentW, 13);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(163, 78, 45);
  doc.text(sanitizePdfText(runningHeader), marginX, 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('pharmasignal.com', marginX + contentW, 8.5, { align: 'right' });

  ctx.y = 20;
}

function ensureSpace(ctx: PdfCursor, neededHeightMm: number) {
  if (ctx.y + neededHeightMm > ctx.pageH - ctx.bottomMargin) {
    addContinuedPage(ctx);
  }
}

function drawMasthead(
  ctx: PdfCursor,
  kicker: string,
  title: string,
  subtitle: string,
  editionInfo: string
) {
  const { doc, pageW, marginX, contentW } = ctx;

  doc.setFont('times', 'bold');
  doc.setFontSize(17.5);
  const titleLines = doc.splitTextToSize(sanitizePdfText(title), contentW - 8);

  doc.setFont('times', 'italic');
  doc.setFontSize(10.2);
  const subLines = doc.splitTextToSize(sanitizePdfText(subtitle), contentW - 8);

  const bannerHeight = 20 + titleLines.length * 6.8 + subLines.length * 4.7 + 13;

  doc.setFillColor(6, 20, 38);
  doc.rect(0, 0, pageW, bannerHeight, 'F');

  doc.setFillColor(197, 160, 89);
  doc.rect(0, 0, pageW, 2.2, 'F');

  let cy = 11;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(197, 160, 89);
  doc.text('PHARMASIGNAL', marginX, cy);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(sanitizePdfText(editionInfo), marginX + contentW, cy, { align: 'right' });

  cy += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(229, 185, 76);
  doc.text(sanitizePdfText(kicker), marginX, cy);

  cy += 7.5;
  doc.setFont('times', 'bold');
  doc.setFontSize(17.5);
  doc.setTextColor(255, 255, 255);
  titleLines.forEach((line: string) => {
    doc.text(line, marginX, cy);
    cy += 6.8;
  });

  cy += 1.5;
  doc.setFont('times', 'italic');
  doc.setFontSize(10.2);
  doc.setTextColor(203, 213, 225);
  subLines.forEach((line: string) => {
    doc.text(line, marginX, cy);
    cy += 4.7;
  });

  doc.setFillColor(197, 160, 89);
  doc.rect(0, bannerHeight - 0.8, pageW, 0.8, 'F');

  ctx.y = bannerHeight + 8;
}

function drawSectionHeading(ctx: PdfCursor, kicker: string, heading: string) {
  ensureSpace(ctx, 18);
  const { doc, marginX, contentW } = ctx;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(163, 78, 45);
  doc.text(sanitizePdfText(kicker), marginX, ctx.y);
  ctx.y += 4.5;

  doc.setFont('times', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(6, 20, 38);
  const lines = doc.splitTextToSize(sanitizePdfText(heading), contentW);
  lines.forEach((l: string) => {
    doc.text(l, marginX, ctx.y);
    ctx.y += 5.5;
  });

  doc.setDrawColor(197, 160, 89);
  doc.setLineWidth(0.45);
  doc.line(marginX, ctx.y - 1.5, marginX + 24, ctx.y - 1.5);
  doc.setDrawColor(221, 211, 192);
  doc.setLineWidth(0.2);
  doc.line(marginX + 24, ctx.y - 1.5, marginX + contentW, ctx.y - 1.5);
  ctx.y += 5;
}

function drawKpiStrip(
  ctx: PdfCursor,
  items: Array<{ label: string; value: string; note: string }>
) {
  ensureSpace(ctx, 24);
  const { doc, marginX, contentW } = ctx;
  const colW = contentW / items.length;
  const boxH = 21;

  items.forEach((item, idx) => {
    const x = marginX + idx * colW;
    doc.setFillColor(250, 248, 244);
    doc.setDrawColor(221, 211, 192);
    doc.setLineWidth(0.25);
    doc.rect(x, ctx.y, colW, boxH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(140, 101, 30);
    doc.text(sanitizePdfText(item.label), x + 3, ctx.y + 5);

    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(6, 20, 38);
    doc.text(sanitizePdfText(item.value), x + 3, ctx.y + 11.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    const noteLines = doc.splitTextToSize(sanitizePdfText(item.note), colW - 6);
    doc.text(noteLines.slice(0, 2), x + 3, ctx.y + 15.8);
  });

  ctx.y += boxH + 7;
}

interface PdfTableColumn {
  header: string;
  width: number;
}

function drawFormattedTable(
  ctx: PdfCursor,
  columns: PdfTableColumn[],
  rows: string[][]
) {
  const { doc, marginX, contentW } = ctx;
  const headerH = 8.5;
  const lineH = 3.6;
  const padX = 2.2;
  const padY = 2.8;

  const drawHeaderRow = () => {
    doc.setFillColor(20, 35, 112);
    doc.rect(marginX, ctx.y, contentW, headerH, 'F');

    let cx = marginX;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(255, 255, 255);
    columns.forEach((col) => {
      doc.text(sanitizePdfText(col.header), cx + padX, ctx.y + 5.5);
      cx += col.width;
    });
    ctx.y += headerH;
  };

  ensureSpace(ctx, headerH + 16);
  drawHeaderRow();

  rows.forEach((cells, rowIdx) => {
    const wrappedCells = cells.map((cell, cIdx) => {
      doc.setFont('helvetica', cIdx === 0 ? 'bold' : 'normal');
      doc.setFontSize(cIdx === 0 ? 7.8 : 7.5);
      const maxW = Math.max(12, columns[cIdx].width - padX * 2);
      return doc.splitTextToSize(sanitizePdfText(cell), maxW) as string[];
    });

    const maxLines = Math.max(...wrappedCells.map((arr) => arr.length), 1);
    const rowH = Math.max(10, maxLines * lineH + padY * 2);

    if (ctx.y + rowH > ctx.pageH - ctx.bottomMargin) {
      addContinuedPage(ctx);
      drawHeaderRow();
    }

    if (rowIdx % 2 === 1) {
      doc.setFillColor(250, 248, 244);
      doc.rect(marginX, ctx.y, contentW, rowH, 'F');
    } else {
      doc.setFillColor(255, 255, 255);
      doc.rect(marginX, ctx.y, contentW, rowH, 'F');
    }

    let cx = marginX;
    wrappedCells.forEach((lines, cIdx) => {
      doc.setDrawColor(221, 211, 192);
      doc.setLineWidth(0.2);
      doc.rect(cx, ctx.y, columns[cIdx].width, rowH, 'S');

      doc.setFont('helvetica', cIdx === 0 ? 'bold' : 'normal');
      doc.setFontSize(cIdx === 0 ? 7.8 : 7.5);
      doc.setTextColor(cIdx === 0 ? 6 : 30, cIdx === 0 ? 20 : 41, cIdx === 0 ? 38 : 59);

      let ty = ctx.y + padY + 2.8;
      lines.forEach((ln) => {
        doc.text(ln, cx + padX, ty);
        ty += lineH;
      });
      cx += columns[cIdx].width;
    });

    ctx.y += rowH;
  });

  ctx.y += 7;
}

function drawSapphirePrincipleBox(
  ctx: PdfCursor,
  kicker: string,
  quote: string,
  checklist: string[]
) {
  const { doc, marginX, contentW } = ctx;
  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  const quoteLines = doc.splitTextToSize(`"${sanitizePdfText(quote)}"`, contentW - 14);

  let extraH = 0;
  const wrappedItems: string[][] = [];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  checklist.forEach((item, idx) => {
    const lines = doc.splitTextToSize(`0${idx + 1}. ${sanitizePdfText(item)}`, contentW - 16);
    wrappedItems.push(lines);
    extraH += lines.length * 4 + 2.5;
  });
  extraH += 6;

  const boxH = 14 + quoteLines.length * 5.2 + extraH + 6;
  ensureSpace(ctx, boxH);

  doc.setFillColor(20, 35, 112);
  doc.rect(marginX, ctx.y, contentW, boxH, 'F');
  doc.setDrawColor(229, 185, 76);
  doc.setLineWidth(0.45);
  doc.rect(marginX, ctx.y, contentW, boxH, 'S');

  let cy = ctx.y + 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(229, 185, 76);
  doc.text(sanitizePdfText(kicker), marginX + 6, cy);

  cy += 6;
  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  quoteLines.forEach((ln: string) => {
    doc.text(ln, marginX + 6, cy);
    cy += 5.2;
  });

  if (wrappedItems.length > 0) {
    cy += 2;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.2);
    doc.line(marginX + 6, cy, marginX + contentW - 6, cy);
    cy += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(241, 245, 249);
    wrappedItems.forEach((lines) => {
      lines.forEach((ln) => {
        doc.text(ln, marginX + 6, cy);
        cy += 4;
      });
      cy += 2;
    });
  }

  ctx.y += boxH + 6;
}

function stampFooters(doc: jsPDF, issueLabel: string) {
  const totalPages = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(221, 211, 192);
    doc.setLineWidth(0.25);
    doc.line(15, pageH - 12, pageW - 15, pageH - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      sanitizePdfText(`PharmaSignal Decision Intelligence | ${issueLabel} | pharmasignal.com`),
      15,
      pageH - 7.5
    );
    doc.text(`Page ${p} of ${totalPages}`, pageW - 15, pageH - 7.5, { align: 'right' });
  }
}

export function downloadNewsletterPdf(issue: BriefingIssueKey): string {
  const edition = MONTHLY_NEWSLETTER_EDITIONS[issue];
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const ctx: PdfCursor = {
    doc,
    y: 16,
    pageW: doc.internal.pageSize.getWidth(),
    pageH: doc.internal.pageSize.getHeight(),
    marginX: 15,
    contentW: doc.internal.pageSize.getWidth() - 30,
    bottomMargin: 18,
    runningHeader: `PHARMASIGNAL MONTHLY BRIEF | ${edition.issueNumber.toUpperCase()} | ${edition.monthLabel.toUpperCase()}`
  };

  drawMasthead(
    ctx,
    `PHARMASIGNAL MONTHLY DECISION BRIEF | ${edition.issueNumber.toUpperCase()}`,
    edition.title,
    edition.subtitle,
    `Published ${edition.publishedDate} | ${edition.dealCountLabel}`
  );

  drawKpiStrip(ctx, edition.kpis);

  // Section 01: Executive Synthesis & 3 Macro Shifts
  drawSectionHeading(
    ctx,
    'SECTION 01 | EXECUTIVE SYNTHESIS & CORE SHIFTS',
    `${edition.monthLabel} Deal Flow Synthesis`
  );

  ctx.doc.setFont('times', 'bold');
  ctx.doc.setFontSize(10.5);
  ctx.doc.setTextColor(6, 20, 38);
  const leadLines = ctx.doc.splitTextToSize(sanitizePdfText(edition.openingLead), ctx.contentW);
  leadLines.forEach((ln: string) => {
    ensureSpace(ctx, 5);
    ctx.doc.text(ln, ctx.marginX, ctx.y);
    ctx.y += 4.7;
  });

  ctx.y += 2;
  ctx.doc.setFont('helvetica', 'normal');
  ctx.doc.setFontSize(9);
  ctx.doc.setTextColor(51, 65, 85);
  const contextLines = ctx.doc.splitTextToSize(sanitizePdfText(edition.openingContext), ctx.contentW);
  contextLines.forEach((ln: string) => {
    ensureSpace(ctx, 4.5);
    ctx.doc.text(ln, ctx.marginX, ctx.y);
    ctx.y += 4.2;
  });
  ctx.y += 4;

  edition.macroShifts.forEach((shift) => {
    ctx.doc.setFont('helvetica', 'normal');
    ctx.doc.setFontSize(8.3);
    const sLines = ctx.doc.splitTextToSize(sanitizePdfText(shift.summary), ctx.contentW - 4);
    ensureSpace(ctx, 9 + sLines.length * 4);

    ctx.doc.setFont('helvetica', 'bold');
    ctx.doc.setFontSize(8.7);
    ctx.doc.setTextColor(6, 20, 38);
    ctx.doc.text(
      sanitizePdfText(`${shift.index} | ${shift.tag}: ${shift.title}`),
      ctx.marginX,
      ctx.y
    );
    ctx.y += 4.1;

    ctx.doc.setFont('helvetica', 'normal');
    ctx.doc.setFontSize(8.3);
    ctx.doc.setTextColor(51, 65, 85);
    sLines.forEach((ln: string) => {
      ctx.doc.text(ln, ctx.marginX + 3, ctx.y);
      ctx.y += 3.9;
    });
    ctx.y += 2.2;
  });
  ctx.y += 3;

  // Section 02: Comparative Deals Matrix
  drawSectionHeading(
    ctx,
    'SECTION 02 | COMPARATIVE TRANSACTION MATRIX',
    `${edition.monthLabel} Comparative Deals Table`
  );

  drawFormattedTable(
    ctx,
    [
      { header: 'COUNTERPARTIES & DATE', width: 35 },
      { header: 'STRUCTURE & ASSET', width: 37 },
      { header: 'TERRITORY SCOPE', width: 31 },
      { header: 'MECHANISM & DILIGENCE TEST', width: 49 },
      { header: 'PRIMARY SOURCE', width: 28 }
    ],
    edition.deals.map((deal) => [
      `${deal.counterparties}\n${deal.date}`,
      `${deal.structureAndAsset} (${deal.economicsLabel})`,
      deal.territoryScope,
      `${deal.mechanism}: ${deal.bdDiligenceQuestion}`,
      deal.sourceLabel
    ])
  );

  // Section 03: Featured Briefings (when present, e.g. November & October)
  if (edition.featuredBriefings && edition.featuredBriefings.length > 0) {
    drawSectionHeading(
      ctx,
      `SECTION 03 | PUBLISHED BRIEFINGS (${edition.monthLabel.toUpperCase()})`,
      'Featured Analyses & Frameworks'
    );

    edition.featuredBriefings.forEach((anchor) => {
      ctx.doc.setFont('helvetica', 'normal');
      ctx.doc.setFontSize(8.6);
      const subLines = ctx.doc.splitTextToSize(sanitizePdfText(anchor.subtitle), ctx.contentW);
      const estimatedH = 26 + subLines.length * 4 + anchor.keyFacts.length * 9;
      ensureSpace(ctx, Math.min(estimatedH, 55));

      ctx.doc.setFont('helvetica', 'bold');
      ctx.doc.setFontSize(7.5);
      ctx.doc.setTextColor(163, 78, 45);
      ctx.doc.text(sanitizePdfText(`${anchor.badge} | ${anchor.readTime}`), ctx.marginX, ctx.y);
      ctx.y += 4.5;

      ctx.doc.setFont('times', 'bold');
      ctx.doc.setFontSize(11.2);
      ctx.doc.setTextColor(6, 20, 38);
      const tLines = ctx.doc.splitTextToSize(sanitizePdfText(anchor.title), ctx.contentW);
      tLines.forEach((ln: string) => {
        ensureSpace(ctx, 5);
        ctx.doc.text(ln, ctx.marginX, ctx.y);
        ctx.y += 4.7;
      });

      ctx.doc.setFont('helvetica', 'normal');
      ctx.doc.setFontSize(8.6);
      ctx.doc.setTextColor(51, 65, 85);
      subLines.forEach((ln: string) => {
        ensureSpace(ctx, 4.2);
        ctx.doc.text(ln, ctx.marginX, ctx.y);
        ctx.y += 4;
      });
      ctx.y += 1.5;

      ctx.doc.setFont('helvetica', 'normal');
      ctx.doc.setFontSize(8.3);
      anchor.keyFacts.forEach((fact, fIdx) => {
        const fLines = ctx.doc.splitTextToSize(
          sanitizePdfText(`0${fIdx + 1}. ${fact}`),
          ctx.contentW - 4
        );
        ensureSpace(ctx, fLines.length * 4 + 2);
        ctx.doc.setFont('helvetica', 'normal');
        ctx.doc.setFontSize(8.3);
        ctx.doc.setTextColor(15, 23, 42);
        fLines.forEach((ln: string) => {
          ctx.doc.text(ln, ctx.marginX + 3, ctx.y);
          ctx.y += 3.9;
        });
        ctx.y += 1;
      });

      ctx.doc.setFont('helvetica', 'bold');
      ctx.doc.setFontSize(7.5);
      ctx.doc.setTextColor(20, 35, 112);
      ctx.doc.text(sanitizePdfText(`Full Analysis: ${anchor.canonicalUrl}`), ctx.marginX, ctx.y);
      ctx.y += 6.5;
    });
  }

  // Sapphire Principle & Term-Sheet Checklist
  drawSapphirePrincipleBox(
    ctx,
    `${edition.monthLabel.toUpperCase()} PHARMASIGNAL PRINCIPLE & TERM-SHEET CHECKLIST`,
    edition.principleQuote,
    edition.checklist
  );

  // Source Verification & Last-Day-of-Month Schedule Note
  ensureSpace(ctx, 25);
  ctx.doc.setFillColor(250, 248, 244);
  ctx.doc.setDrawColor(221, 211, 192);
  ctx.doc.setLineWidth(0.25);
  ctx.doc.rect(ctx.marginX, ctx.y, ctx.contentW, 20, 'FD');
  ctx.doc.setFont('helvetica', 'bold');
  ctx.doc.setFontSize(7.4);
  ctx.doc.setTextColor(140, 101, 30);
  ctx.doc.text(
    'SOURCE VERIFICATION & MONTHLY PUBLICATION SCHEDULE',
    ctx.marginX + 5,
    ctx.y + 5.5
  );
  ctx.doc.setFont('helvetica', 'normal');
  ctx.doc.setFontSize(7.7);
  ctx.doc.setTextColor(71, 85, 105);
  const noteLines = ctx.doc.splitTextToSize(
    sanitizePdfText(
      `${edition.verificationNote} Monthly editions publish on the last day of every month. Informational analysis only; not investment advice.`
    ),
    ctx.contentW - 10
  );
  ctx.doc.text(noteLines.slice(0, 3), ctx.marginX + 5, ctx.y + 10.5);
  ctx.y += 24;

  stampFooters(doc, `${edition.monthLabel} (${edition.issueNumber}) | Published ${edition.publishedDate}`);
  const filename = `pharmasignal-newsletter-${edition.urlSlug}.pdf`;
  triggerPdfDownload(doc, filename);
  return filename;
}
