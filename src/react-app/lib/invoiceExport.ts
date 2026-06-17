import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, convertInchesToTwip } from 'docx';
import { calculateTotals } from '@/lib/templateUtils';


interface InvoiceItem {
  description: string;
  quantity: number;
  price: number;
}

interface InvoiceData {
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  items: InvoiceItem[];
  taxRate: number;
  fontFamily: string;
  fontSize: number;
  margin: number;
  customSections?: { title: string; content: string }[];
}  // customSections optional array added

// totals are computed with calculateTotals(invoiceData) when needed


const fontMap: Record<string, string> = {
  Arial: 'helvetica',
  'Times New Roman': 'times',
  Calibri: 'helvetica',
  Georgia: 'times',
  Verdana: 'helvetica',
  Helvetica: 'helvetica'
};

export const exportInvoicePDF = (data: InvoiceData) => {
  // guard against someone calling without data (happens when the form
  // is blank or the invocation is triggered early).  Without this the
  // compiler will still allow it (the param is not nullable) but at
  // runtime all accesses would throw; the early exit also satisfies
  // `strictNullChecks` by narrowing `data`.
  if (!data) {
    console.warn('exportInvoicePDF called with no data');
    return;
  }

  const marginMm = (data.margin || 0.5) * 25.4;
  const fontName = fontMap[data.fontFamily || ''] || 'helvetica';
  const fontSize = data.fontSize || 12;

  // compute totals for display
  const { subtotal, tax, total } = calculateTotals(data);


  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  doc.setFont(fontName);
  doc.setFontSize(fontSize);

  let y = marginMm;
  const pageWidth = doc.internal.pageSize.getWidth();
  const usableWidth = pageWidth - 2 * marginMm;

  // Header
  doc.text('INVOICE', pageWidth - marginMm, y, { align: 'right' });
  y += 8;
  doc.text(`Invoice #: ${String(data.invoiceNumber ?? '')}`, pageWidth - marginMm, y, { align: 'right' });
  y += 6;
  if (data.customerName) {
    doc.text(`Customer: ${String(data.customerName)}`, pageWidth - marginMm, y, { align: 'right' });
    y += 6;
  }
  if (data.customerEmail) {
    doc.text(`Email: ${String(data.customerEmail)}`, pageWidth - marginMm, y, { align: 'right' });
    y += 8;
  }

  // no from/bill fields in new schema

  // Items table
  const startX = marginMm;
  const colWidths = [usableWidth * 0.4, usableWidth * 0.15, usableWidth * 0.15, usableWidth * 0.3];
  doc.setFont(fontName, 'bold');
  doc.text('Item', startX, y);
  doc.text('Qty', startX + colWidths[0], y);
  doc.text('Price', startX + colWidths[0] + colWidths[1], y);
  doc.text('Total', startX + colWidths[0] + colWidths[1] + colWidths[2], y);
  y += 5;
  doc.setFont(fontName, 'normal');

  data.items.forEach(item => {
    if (y > doc.internal.pageSize.getHeight() - marginMm) {
      doc.addPage();
      y = marginMm;
    }
    doc.text(item.description || '-', startX, y);
    doc.text(item.quantity.toString(), startX + colWidths[0], y);
    doc.text(item.price.toFixed(2), startX + colWidths[0] + colWidths[1], y);
    doc.text((item.quantity * item.price).toFixed(2), startX + colWidths[0] + colWidths[1] + colWidths[2], y);
    y += 5;
  });

  y += 5;
  doc.text(`Subtotal: ${subtotal.toFixed(2)}`, startX + colWidths[0] + colWidths[1] + colWidths[2], y, { align: 'right' });
  y += 5;
  doc.text(`Tax: ${tax.toFixed(2)}`, startX + colWidths[0] + colWidths[1] + colWidths[2], y, { align: 'right' });
  y += 5;
  doc.text(`Total: ${total.toFixed(2)}`, startX + colWidths[0] + colWidths[1] + colWidths[2], y, { align: 'right' });

  // Notes
  if (data.customerEmail) {
    // nothing extra
  }

  // append custom sections if provided
  if (Array.isArray(data.customSections) && data.customSections.length) {
    data.customSections.forEach(sec => {
      y += 10;
      if (y > doc.internal.pageSize.getHeight() - marginMm) {
        doc.addPage();
        y = marginMm;
      }
      doc.setFont(fontName, 'bold');
      doc.setFontSize(16);
      doc.text(sec.title || '', marginMm, y);
      y += 8;
      doc.setFont(fontName, 'normal');
      doc.setFontSize(fontSize);
      const lines = doc.splitTextToSize(sec.content || '', usableWidth);
      doc.text(lines, marginMm, y);
      y += lines.length * 5;
    });
  }

  doc.save(`invoice_${data.invoiceNumber ?? Date.now()}.pdf`);
};

export const exportInvoiceWord = async (data: InvoiceData) => {
  if (!data) {
    console.warn('exportInvoiceWord called with no data');
    return;
  }

  const margin = data.margin || 0.5;
  const fontSize = data.fontSize || 12;
  const wordFont = data.fontFamily || 'Arial';

  const children: any[] = [];
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'INVOICE',
          bold: true,
          size: (fontSize + 4) * 2,
          font: wordFont
        })
      ],
      alignment: 'right' as any
    })
  );
  // header info: invoice number, customer name/email
  if (data.invoiceNumber) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Invoice #: ${String(data.invoiceNumber)}`,
            size: fontSize * 2,
            font: wordFont
          })
        ],
        alignment: 'right' as any
      })
    );
  }
  if (data.customerName) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Customer: ${String(data.customerName)}`,
            size: fontSize * 2,
            font: wordFont
          })
        ],
        alignment: 'right' as any
      })
    );
  }
  if (data.customerEmail) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Email: ${String(data.customerEmail)}`,
            size: fontSize * 2,
            font: wordFont
          })
        ],
        alignment: 'right' as any
      })
    );
  }

  // Items table
  const tableRows = [
    new TableRow({
      children: [
        new TableCell({ width: { size: 40, type: WidthType.PERCENTAGE }, children: [
          new Paragraph({ children: [new TextRun({ text: 'Item', bold: true })] })
        ] }),
        new TableCell({ width: { size: 15, type: WidthType.PERCENTAGE }, children: [
          new Paragraph({ children: [new TextRun({ text: 'Qty', bold: true })] })
        ] }),
        new TableCell({ width: { size: 15, type: WidthType.PERCENTAGE }, children: [
          new Paragraph({ children: [new TextRun({ text: 'Price', bold: true })] })
        ] }),
        new TableCell({ width: { size: 30, type: WidthType.PERCENTAGE }, children: [
          new Paragraph({ children: [new TextRun({ text: 'Total', bold: true })] })
        ] })
      ]
    })
  ];
  data.items.forEach(i => {
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: i.description || '', font: wordFont })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: i.quantity.toString(), font: wordFont })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: i.price.toFixed(2), font: wordFont })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: (i.quantity * i.price).toFixed(2), font: wordFont })] })] })
        ]
      })
    );
  });
  children.push(
    new Table({ rows: tableRows })
  );

  // totals from calculateTotals
  const { subtotal: sub2, tax: tax2, total: tot2 } = calculateTotals(data);
  children.push(new Paragraph({ children:[new TextRun({ text: `Subtotal: ${sub2.toFixed(2)}`, font: wordFont })], alignment: 'right' as any }));
  children.push(new Paragraph({ children:[new TextRun({ text: `Tax: ${tax2.toFixed(2)}`, font: wordFont })], alignment: 'right' as any }));
  children.push(new Paragraph({ children:[new TextRun({ text: `Total: ${tot2.toFixed(2)}`, font: wordFont })], alignment: 'right' as any }));

  // append custom sections in word
  if (Array.isArray(data.customSections) && data.customSections.length) {
    data.customSections.forEach(sec => {
      children.push(new Paragraph({ text: '', spacing: { after: 200 } }));
      children.push(new Paragraph({
        children: [new TextRun({ text: sec.title || '', bold: true, size: 32 })],
        alignment: 'left' as any
      }));
      children.push(new Paragraph({ text: sec.content || '', alignment: 'left' as any }));
    });
  }



  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: convertInchesToTwip(margin), bottom: convertInchesToTwip(margin), left: convertInchesToTwip(margin), right: convertInchesToTwip(margin) } } },
      children
    }]
  });

  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `invoice_${data.invoiceNumber ?? Date.now()}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
