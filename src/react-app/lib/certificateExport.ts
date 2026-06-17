import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, AlignmentType } from 'docx';

interface CertificateData {
  certificateId: string;
  recipientName: string;
  courseName: string;
  issuedDate: string;
  issuerName: string;
  description: string;
  fontFamily: string;
  fontSize: number;
  margin: number;
  orientation?: 'portrait' | 'landscape';
  customSections?: { title: string; content: string }[];
}

const fontMap: Record<string, string> = {
  Arial: 'helvetica',
  'Times New Roman': 'times',
  Calibri: 'helvetica',
  Georgia: 'times',
  Verdana: 'helvetica',
  Helvetica: 'helvetica'
};

export const exportCertificatePDF = (data: CertificateData) => {
  if (!data) {
    console.warn('exportCertificatePDF called with no data');
    return;
  }

  const marginMm = (data.margin || 1) * 25.4;
  const fontName = fontMap[data.fontFamily || ''] || 'times';
  const fontSize = data.fontSize || 20;
  const orientation = (data.orientation || 'portrait') as 'portrait' | 'landscape';

  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: orientation });
  doc.setFont(fontName);
  doc.setFontSize(fontSize);

  let y = marginMm + 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const usableWidth = pageWidth - 2 * marginMm;
  const centerX = pageWidth / 2;

  // Title
  doc.setFontSize(fontSize + 8);
  doc.text('Certificate of Completion', centerX, y, { align: 'center' });
  y += 20;

  // Recipient Name (larger)
  doc.setFontSize(fontSize + 2);
  doc.setFont(fontName, 'bold');
  doc.text(String(data.recipientName ?? ''), centerX, y, { align: 'center' });
  y += 15;

  // Course Name
  doc.setFontSize(fontSize);
  doc.setFont(fontName, 'normal');
  doc.text(`has successfully completed the course`, centerX, y, { align: 'center' });
  y += 8;

  doc.setFont(fontName, 'bold');
  doc.text(String(data.courseName ?? ''), centerX, y, { align: 'center' });
  y += 15;

  // Description
  if (data.description) {
    doc.setFont(fontName, 'normal');
    const descLines = doc.splitTextToSize(String(data.description ?? ''), usableWidth - 10);
    doc.text(descLines, centerX, y, { align: 'center' });
    y += descLines.length * 5 + 10;
  }

  // Issuer Name
  doc.setFont(fontName, 'bold');
  doc.text(`Issued by: ${String(data.issuerName ?? '')}`, centerX, y, { align: 'center' });
  y += 10;

  // Date
  doc.setFontSize(fontSize - 2);
  doc.setFont(fontName, 'normal');
  doc.text(`Date: ${String(data.issuedDate ?? '')}`, centerX, y, { align: 'center' });
  y += 15;

  // Certificate ID at bottom
  doc.setFontSize(fontSize - 4);
  doc.text(`Certificate ID: ${String(data.certificateId ?? '')}`, marginMm, doc.internal.pageSize.getHeight() - marginMm - 5);

  // append custom sections
  if (Array.isArray(data.customSections) && data.customSections.length) {
    let yPos = doc.internal.pageSize.getHeight() - marginMm - 20;
    data.customSections.forEach(sec => {
      if (yPos > doc.internal.pageSize.getHeight() - marginMm) {
        doc.addPage();
        yPos = marginMm;
      }
      doc.setFont(fontName, 'bold');
      doc.setFontSize(16);
      doc.text(sec.title || '', marginMm, yPos);
      yPos += 8;
      doc.setFont(fontName, 'normal');
      doc.setFontSize(fontSize);
      const lines = doc.splitTextToSize(sec.content || '', usableWidth);
      doc.text(lines, marginMm, yPos);
      yPos += lines.length * 5 + 5;
    });
  }

  doc.save('certificate.pdf');
};

export const exportCertificateWord = async (data: CertificateData) => {
  if (!data) {
    console.warn('exportCertificateWord called with no data');
    return;
  }

  // prepare paragraphs for word export
  const children: any[] = [];

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'Certificate of Completion',
          size: (data.fontSize + 8) * 2,
          bold: true,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: String(data.recipientName ?? ''),
          size: (data.fontSize + 2) * 2,
          bold: true,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'has successfully completed the course',
          size: data.fontSize * 2,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: String(data.courseName ?? ''),
          size: (data.fontSize + 2) * 2,
          bold: true,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  if (data.description) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: String(data.description ?? ''),
            size: data.fontSize * 2,
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
      })
    );
  }

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Issued by: ${String(data.issuerName ?? '')}`,
          size: data.fontSize * 2,
          bold: true,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Date: ${String(data.issuedDate ?? '')}`,
          size: (data.fontSize - 2) * 2,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Certificate ID: ${String(data.certificateId ?? '')}`,
          size: (data.fontSize - 4) * 2,
        }),
      ],
      alignment: AlignmentType.CENTER,
    })
  );

  // after building base paragraphs add custom sections if any
  if (Array.isArray(data.customSections) && data.customSections.length) {
    data.customSections.forEach(sec => {
      children.push(new Paragraph({ text: '', spacing: { after: 200 } }));
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: sec.title || '', bold: true, size: 32 }),
          ],
          alignment: AlignmentType.LEFT,
        })
      );
      children.push(new Paragraph({ text: sec.content || '', alignment: AlignmentType.LEFT }));
    });
  }

  // reconstruct document using updated children array
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: (data.margin || 1) * 914.4,
              bottom: (data.margin || 1) * 914.4,
              left: (data.margin || 1) * 914.4,
              right: (data.margin || 1) * 914.4,
            },
            pageNumbers: {
              start: 1,
            },
            ...(data.orientation === 'landscape' && {
              size: {
                width: 15840, // 11 inches in twips
                height: 12240, // 8.5 inches in twips
              },
            }),
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'certificate.docx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
