import jsPDF from "jspdf";
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { DynamicTemplate, TemplateSection } from "@/shared/dynamicTemplateTypes";

function sortedSections(template: DynamicTemplate): TemplateSection[] {
  return [...(template.sections || [])].sort((a, b) => a.order - b.order);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function generatePDF(template: DynamicTemplate) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 15;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  function writeLine(text: string, bold = false, size = 11) {
    const lines = doc.splitTextToSize(text || " ", maxWidth);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    for (const line of lines) {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += size >= 14 ? 6 : 5;
    }
  }

  writeLine(template.templateName || "Untitled Template", true, 18);
  y += 3;

  for (const section of sortedSections(template)) {
    writeLine(section.label || section.type, true, section.type === "heading" ? 14 : 12);

    if (section.type === "module") {
      for (const moduleItem of section.modules || []) {
        writeLine(`- ${moduleItem.title}`, false, 11);
        if (moduleItem.description) writeLine(`  ${moduleItem.description}`, false, 10);
      }
    } else if (section.type === "table") {
      const headers = section.table?.headers || [];
      const rows = section.table?.rows || [];
      writeLine(headers.join(" | "), true, 10);
      for (const row of rows) writeLine(row.join(" | "), false, 10);
    } else if (section.type === "field") {
      writeLine(`[${section.fieldKey || "field"}] ${section.content || ""}`, false, 11);
    } else {
      writeLine(section.content || "(empty)", false, 11);
    }

    y += 3;
  }

  doc.save(`${template.templateName || "template"}.pdf`);
}

export async function generateWord(template: DynamicTemplate) {
  const children: Array<Paragraph | Table> = [];
  children.push(
    new Paragraph({
      children: [new TextRun({ text: template.templateName || "Untitled Template", bold: true, size: 34 })],
      spacing: { after: 240 },
    })
  );

  for (const section of sortedSections(template)) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: section.label || section.type, bold: true, size: section.type === "heading" ? 30 : 26 })],
        spacing: { before: 120, after: 80 },
      })
    );

    if (section.type === "module") {
      for (const moduleItem of section.modules || []) {
        children.push(new Paragraph({ text: `• ${moduleItem.title}`, spacing: { after: 40 } }));
        if (moduleItem.description) children.push(new Paragraph({ text: moduleItem.description, spacing: { after: 80 } }));
      }
    } else if (section.type === "table") {
      const headers = section.table?.headers || [];
      const rows = section.table?.rows || [];
      const tableRows = [
        new TableRow({
          children: headers.map((header) =>
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
            })
          ),
        }),
        ...rows.map(
          (row) =>
            new TableRow({
              children: row.map((cell) => new TableCell({ children: [new Paragraph(cell || "")] })),
            })
        ),
      ];
      children.push(
        new Table({
          rows: tableRows,
          width: { size: 100, type: WidthType.PERCENTAGE },
        })
      );
    } else if (section.type === "field") {
      children.push(new Paragraph(`[${section.fieldKey || "field"}] ${section.content || ""}`));
    } else {
      const lines = (section.content || "(empty)").split("\n");
      for (const line of lines) children.push(new Paragraph(line || " "));
    }
  }

  const doc = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, `${template.templateName || "template"}.docx`);
}
