import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, Footer, PageNumber } from 'docx';
import jsPDF from 'jspdf';

export interface DocumentExportMeta {
  documentType: string;
  parties: string;
  effectiveDate: string;
  terms?: string;
  companyName?: string;
}

// Download raw text file (.txt)
export function downloadTxt(text: string, filename: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.txt') ? filename : `${filename}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Generate and download styled Word document (.docx)
export async function downloadDocx(
  text: string,
  meta: DocumentExportMeta,
  filename: string
) {
  const lines = text.split('\n');
  const children: (Paragraph | Table)[] = [];

  // Header branding
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: '⚖ LegalEase',
          font: 'Times New Roman',
          size: 32,
          bold: true,
          color: '1E293B',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
      children: [
        new TextRun({
          text: 'AI Legal Document Generator',
          font: 'Times New Roman',
          size: 20,
          color: '64748B',
          italics: true,
        }),
      ],
    })
  );

  // If terms exist, add a Terms Summary Table
  const termItems = meta.terms
    ? meta.terms.split(';').map(t => t.trim()).filter(Boolean)
    : [];

  if (termItems.length > 0) {
    const tableRows: TableRow[] = [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 10, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: 'No.', bold: true, font: 'Times New Roman', size: 20 })],
              }),
            ],
            shading: { fill: 'F1F5F9' },
          }),
          new TableCell({
            width: { size: 90, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: 'Key Agreed Terms & Conditions', bold: true, font: 'Times New Roman', size: 20 })],
              }),
            ],
            shading: { fill: 'F1F5F9' },
          }),
        ],
      }),
    ];

    termItems.forEach((term, index) => {
      tableRows.push(
        new TableRow({
          children: [
            new TableCell({
              width: { size: 10, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `${index + 1}`, font: 'Times New Roman', size: 20 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 90, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: term, font: 'Times New Roman', size: 20 })],
                }),
              ],
            }),
          ],
        })
      );
    });

    children.push(
      new Paragraph({
        spacing: { before: 200, after: 120 },
        children: [
          new TextRun({
            text: 'Key Terms Summary Schedule',
            bold: true,
            font: 'Times New Roman',
            size: 22,
            color: '0F172A',
          }),
        ],
      }),
      new Table({
        rows: tableRows,
        width: { size: 100, type: WidthType.PERCENTAGE },
      }),
      new Paragraph({ spacing: { after: 280 }, children: [] })
    );
  }

  // Parse document content line by line
  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      children.push(new Paragraph({ spacing: { after: 140 } }));
      continue;
    }

    // Markdown Headers
    if (line.startsWith('# ')) {
      children.push(
        new Paragraph({
          text: line.replace('# ', ''),
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { before: 300, after: 200 },
          style: 'TitleStyle',
        })
      );
    } else if (line.startsWith('## ')) {
      children.push(
        new Paragraph({
          text: line.replace('## ', ''),
          heading: HeadingLevel.HEADING_2,
          alignment: AlignmentType.CENTER,
          spacing: { before: 240, after: 160 },
        })
      );
    } else if (line.startsWith('### ')) {
      children.push(
        new Paragraph({
          text: line.replace('### ', ''),
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 200, after: 120 },
        })
      );
    } else if (/^\d+\.\s+/.test(line)) {
      // Numbered sections e.g., "1. Services"
      children.push(
        new Paragraph({
          spacing: { before: 180, after: 100 },
          children: [
            new TextRun({
              text: line,
              bold: true,
              font: 'Times New Roman',
              size: 22,
              color: '0F172A',
            }),
          ],
        })
      );
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      // Bullet points
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: line.replace(/^[-*]\s+/, ''),
              font: 'Times New Roman',
              size: 22,
            }),
          ],
        })
      );
    } else if (line.toUpperCase() === 'WITNESSETH:' || line.toUpperCase().startsWith('WHEREAS')) {
      children.push(
        new Paragraph({
          spacing: { before: 140, after: 100 },
          children: [
            new TextRun({
              text: line,
              bold: true,
              font: 'Times New Roman',
              size: 22,
            }),
          ],
        })
      );
    } else {
      // Regular paragraph text
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: line,
              font: 'Times New Roman',
              size: 22,
            }),
          ],
        })
      );
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'LegalEase Inc. | contact@legalease.com | All Rights Reserved.  —  Page ',
                    font: 'Times New Roman',
                    size: 18,
                    color: '94A3B8',
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: 'Times New Roman',
                    size: 18,
                    color: '94A3B8',
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.docx') ? filename : `${filename}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Generate and download branded PDF (.pdf)
export function downloadPdf(
  text: string,
  meta: DocumentExportMeta,
  filename: string
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 50;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = margin;

  function renderHeader() {
    doc.setFont('times', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59);
    doc.text('LEGAL EASE', pageWidth / 2, 40, { align: 'center' });

    doc.setFont('times', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('AI-Powered Legal Document Generator', pageWidth / 2, 52, { align: 'center' });

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.line(margin, 60, pageWidth - margin, 60);
  }

  function renderFooter(pageNum: number, totalPages?: number) {
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.8);
    doc.line(margin, pageHeight - 40, pageWidth - margin, pageHeight - 40);

    doc.setFont('times', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'LegalEase Inc. | contact@legalease.com | All Rights Reserved.',
      margin,
      pageHeight - 26
    );
    const pageText = totalPages ? `Page ${pageNum} of ${totalPages}` : `Page ${pageNum}`;
    doc.text(pageText, pageWidth - margin, pageHeight - 26, { align: 'right' });
  }

  renderHeader();
  cursorY = 85;

  const lines = text.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // Check page overflow
    if (cursorY > pageHeight - 65) {
      doc.addPage();
      renderHeader();
      cursorY = 85;
    }

    if (!line) {
      cursorY += 10;
      continue;
    }

    // Markdown H1 or H2 title
    if (line.startsWith('# ') || line.startsWith('## ')) {
      const cleanTitle = line.replace(/^#+\s*/, '');
      doc.setFont('times', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(15, 23, 42);
      doc.text(cleanTitle, pageWidth / 2, cursorY, { align: 'center' });
      cursorY += 24;
      continue;
    }

    // Numbered sections e.g., "1. Services" or "WITNESSETH:"
    if (/^\d+\.\s+/.test(line) || line.toUpperCase() === 'WITNESSETH:' || line.toUpperCase().startsWith('WHEREAS')) {
      cursorY += 6;
      doc.setFont('times', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);

      const splitText = doc.splitTextToSize(line, contentWidth);
      for (const piece of splitText) {
        if (cursorY > pageHeight - 65) {
          doc.addPage();
          renderHeader();
          cursorY = 85;
        }
        doc.text(piece, margin, cursorY);
        cursorY += 14;
      }
      cursorY += 4;
      continue;
    }

    // Bullet points
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const bulletText = line.replace(/^[-*]\s+/, '');
      doc.setFont('times', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);

      const splitText = doc.splitTextToSize(bulletText, contentWidth - 15);
      for (let bIdx = 0; bIdx < splitText.length; bIdx++) {
        if (cursorY > pageHeight - 65) {
          doc.addPage();
          renderHeader();
          cursorY = 85;
        }
        if (bIdx === 0) {
          doc.text('•', margin + 4, cursorY);
        }
        doc.text(splitText[bIdx], margin + 15, cursorY);
        cursorY += 13;
      }
      continue;
    }

    // Regular text
    doc.setFont('times', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const splitText = doc.splitTextToSize(line, contentWidth);

    for (const piece of splitText) {
      if (cursorY > pageHeight - 65) {
        doc.addPage();
        renderHeader();
        cursorY = 85;
      }
      doc.text(piece, margin, cursorY);
      cursorY += 13;
    }
  }

  // Draw footers on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    renderFooter(p, totalPages);
  }

  const finalName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  doc.save(finalName);
}
