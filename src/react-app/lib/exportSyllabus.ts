import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType } from 'docx';

/**
 * Utility function to save a blob as a file
 * @param blob - The blob to save
 * @param filename - The filename for the downloaded file
 */
function saveFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Syllabus data type for exports
 */
export interface SyllabusExportData {
  courseCode: string;
  courseTitle: string;
  semester: string;
  category: string;
  periodsPerWeek: {
    L: string;
    T: string;
    P: string;
    S: string;
    C: string;
  };
  prerequisites: string;
  courseType: string;
  courseObjectives: string;
  outcomes: Array<{ id: string; description: string }>;
  modules: Array<{ id: string; title: string; description: string; hours: string }>;
  guidedSelfStudyTopics: string;
  learningResources: Array<{ id: string; type: 'textbook' | 'reference'; title: string; author: string }>;
  totalHours: string;
  customSections?: { title: string; content: string }[];
}  // optional array of custom sections

/**
 * Export syllabus to PDF format
 * Creates a university-style PDF document with all syllabus information
 * 
 * @param syllabusData - The syllabus data to export
 */
export async function exportSyllabusToPDF(syllabusData: SyllabusExportData): Promise<void> {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    // 1 inch margin = 25.4mm
    const margin = 25.4;
    const contentWidth = pageWidth - 2 * margin;
    let yPosition = margin;

    // Set default font
    doc.setFont('helvetica');

    // Title
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('SYLLABUS', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 8;

    // Subtitle
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text('Academic Course Syllabus', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 12;

    // Course Details Table
    const courseDetailsData = [
      ['Course Code', syllabusData.courseCode || '—', 'Semester', syllabusData.semester || '—'],
      ['Course Title', syllabusData.courseTitle || '—', '', ''],
      ['Category', syllabusData.category || '—', 'Course Type', syllabusData.courseType || '—'],
    ];

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);

    // Manually create course details table
    const cellWidth = contentWidth / 2;
    const rowHeight = 8;

    courseDetailsData.forEach((row) => {
      // Left column
      doc.setDrawColor(0, 0, 0);
      doc.rect(margin, yPosition, cellWidth, rowHeight);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(row[0], margin + 2, yPosition + 5);

      doc.rect(margin, yPosition, cellWidth, rowHeight);
      doc.setFont('helvetica', 'normal');
      doc.text(row[1], margin + 20, yPosition + 5);

      yPosition += rowHeight;

      // Right column
      if (row[2]) {
        doc.rect(margin + cellWidth, yPosition - rowHeight, cellWidth, rowHeight);
        doc.setFont('helvetica', 'bold');
        doc.text(row[2], margin + cellWidth + 2, yPosition - rowHeight + 5);

        doc.setFont('helvetica', 'normal');
        doc.text(row[3], margin + cellWidth + 20, yPosition - rowHeight + 5);
      }
    });

    yPosition += 10;

    // Prerequisites
    if (syllabusData.prerequisites) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('Prerequisites:', margin, yPosition);
      yPosition += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const prerequisitesLines = doc.splitTextToSize(syllabusData.prerequisites, contentWidth - 2);
      doc.text(prerequisitesLines, margin + 2, yPosition);
      yPosition += prerequisitesLines.length * 4 + 4;
    }

    // Course Objectives
    if (syllabusData.courseObjectives) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('Course Objectives:', margin, yPosition);
      yPosition += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const objectivesLines = doc.splitTextToSize(syllabusData.courseObjectives, contentWidth - 2);
      doc.text(objectivesLines, margin + 2, yPosition);
      yPosition += objectivesLines.length * 4 + 4;
    }

    // Course Outcomes
    if (syllabusData.outcomes.some((o) => o.description)) {
      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = margin;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('Course Outcomes:', margin, yPosition);
      yPosition += 6;

      syllabusData.outcomes.forEach((outcome, index) => {
        if (outcome.description) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          const lines = doc.splitTextToSize(`CO ${index + 1}: ${outcome.description}`, contentWidth - 4);
          doc.text(lines, margin + 4, yPosition);
          yPosition += lines.length * 4;
        }
      });
      yPosition += 4;
    }

    // Modules
    if (syllabusData.modules.some((m) => m.title || m.description)) {
      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = margin;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('Course Content:', margin, yPosition);
      yPosition += 6;

      syllabusData.modules.forEach((module) => {
        if (module.title || module.description) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          const moduleTitle = module.hours ? `${module.title} (${module.hours} hrs)` : module.title;
          doc.text(moduleTitle, margin + 2, yPosition);
          yPosition += 5;

          if (module.description) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.5);
            const descLines = doc.splitTextToSize(module.description, contentWidth - 4);
            doc.text(descLines, margin + 4, yPosition);
            yPosition += descLines.length * 3.5 + 2;
          }
        }
      });
    }

    // Learning Resources
    const textbooks = syllabusData.learningResources.filter((r) => r.type === 'textbook');
    const referenceBooks = syllabusData.learningResources.filter((r) => r.type === 'reference');

    if (textbooks.length > 0 || referenceBooks.length > 0) {
      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = margin;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('Learning Resources:', margin, yPosition);
      yPosition += 6;

      if (textbooks.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text('Textbooks:', margin + 2, yPosition);
        yPosition += 5;

        textbooks.forEach((book) => {
          if (book.title) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.5);
            const bookText = book.author ? `${book.title} - ${book.author}` : book.title;
            doc.text(`• ${bookText}`, margin + 4, yPosition);
            yPosition += 4;
          }
        });
        yPosition += 2;
      }

      if (referenceBooks.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text('Reference Books:', margin + 2, yPosition);
        yPosition += 5;

        referenceBooks.forEach((book) => {
          if (book.title) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.5);
            const bookText = book.author ? `${book.title} - ${book.author}` : book.title;
            doc.text(`• ${bookText}`, margin + 4, yPosition);
            yPosition += 4;
          }
        });
      }
    }

    // Total Hours
    if (syllabusData.totalHours) {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = margin;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`Total Course Hours: ${syllabusData.totalHours}`, margin, yPosition);
    }

    // Custom sections appended
    if (Array.isArray(syllabusData.customSections) && syllabusData.customSections.length) {
      syllabusData.customSections.forEach(sec => {
        yPosition += 12;
        if (yPosition > pageHeight - 20) {
          doc.addPage();
          yPosition = margin;
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text(sec.title || '', margin, yPosition);
        yPosition += 8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        const lines = doc.splitTextToSize(sec.content || '', contentWidth);
        doc.text(lines, margin, yPosition);
        yPosition += lines.length * 4 + 4;
      });
    }

    // Save the PDF
    const pdfBlob = doc.output('blob');
    saveFile(pdfBlob as Blob, `${syllabusData.courseCode || 'Syllabus'}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

/**
 * Export syllabus to Word format (.docx)
 * Creates a professional Word document with all syllabus information
 * 
 * @param syllabusData - The syllabus data to export
 */
export async function exportSyllabusToWord(syllabusData: SyllabusExportData): Promise<void> {
  try {
    const sections: (Paragraph | Table)[] = [];

    // Title
    sections.push(
      new Paragraph({
        text: 'SYLLABUS',
        alignment: 'center',
        spacing: { after: 0 },
      })
    );

    sections.push(
      new Paragraph({
        text: 'Academic Course Syllabus',
        alignment: 'center',
        spacing: { after: 200 },
      })
    );

    // Course Details Table
    const courseTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: 'Course Code', bold: true })] })],
              shading: { fill: 'DDDDDD' },
            }),
            new TableCell({
              children: [new Paragraph(syllabusData.courseCode || '—')],
            }),
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: 'Semester', bold: true })] })],
              shading: { fill: 'DDDDDD' },
            }),
            new TableCell({
              children: [new Paragraph(syllabusData.semester || '—')],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: 'Course Title', bold: true })] })],
              shading: { fill: 'DDDDDD' },
            }),
            new TableCell({
              columnSpan: 3,
              children: [new Paragraph(syllabusData.courseTitle || '—')],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: 'Category', bold: true })] })],
              shading: { fill: 'DDDDDD' },
            }),
            new TableCell({
              children: [new Paragraph(syllabusData.category || '—')],
            }),
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: 'Course Type', bold: true })] })],
              shading: { fill: 'DDDDDD' },
            }),
            new TableCell({
              children: [new Paragraph(syllabusData.courseType || '—')],
            }),
          ],
        }),
      ],
    });

    sections.push(courseTable);
    sections.push(new Paragraph({ text: '', spacing: { after: 200 } }));

    // Prerequisites
    if (syllabusData.prerequisites) {
      sections.push(new Paragraph({ children: [new TextRun({ text: 'Prerequisites', bold: true })], alignment: 'left' }));
      sections.push(new Paragraph({ text: syllabusData.prerequisites, spacing: { after: 200 }, alignment: 'left' }));
    }

    // Course Objectives
    if (syllabusData.courseObjectives) {
      sections.push(new Paragraph({ children: [new TextRun({ text: 'Course Objectives', bold: true })], alignment: 'left' }));
      sections.push(new Paragraph({ text: syllabusData.courseObjectives, spacing: { after: 200 }, alignment: 'left' }));
    }

    // Course Outcomes
    if (syllabusData.outcomes.some((o) => o.description)) {
      sections.push(new Paragraph({ children: [new TextRun({ text: 'Course Outcomes', bold: true })], alignment: 'left' }));

      syllabusData.outcomes.forEach((outcome) => {
        if (outcome.description) {
          sections.push(new Paragraph({ text: `• ${outcome.description}`, spacing: { after: 50 }, alignment: 'left' }));
        }
      });

      sections.push(new Paragraph({ text: '', spacing: { after: 200 } }));
    }

    // Modules
    if (syllabusData.modules.some((m) => m.title || m.description)) {
      sections.push(new Paragraph({ children: [new TextRun({ text: 'Course Content', bold: true })], alignment: 'left' }));
      sections.push(new Paragraph({ text: '', spacing: { after: 100 } }));

      syllabusData.modules.forEach((module) => {
        if (module.title || module.description) {
          const moduleTitle = module.hours ? `${module.title} (${module.hours} hrs)` : module.title;
          sections.push(
            new Paragraph({ children: [new TextRun({ text: moduleTitle, bold: true })], alignment: 'left' })
          );

          if (module.description) {
            sections.push(new Paragraph({ text: module.description, spacing: { after: 100 }, alignment: 'left' }));
          }
        }
      });
    }

    // Learning Resources
    const textbooks = syllabusData.learningResources.filter((r) => r.type === 'textbook');
    const referenceBooks = syllabusData.learningResources.filter((r) => r.type === 'reference');

    if (textbooks.length > 0 || referenceBooks.length > 0) {
      sections.push(new Paragraph({ children: [new TextRun({ text: 'Learning Resources', bold: true })], alignment: 'left' }));
      sections.push(new Paragraph({ text: '', spacing: { after: 100 } }));

      if (textbooks.length > 0) {
        sections.push(new Paragraph({ children: [new TextRun({ text: 'Textbooks', bold: true })], alignment: 'left' }));

        textbooks.forEach((book) => {
          if (book.title) {
            const bookText = book.author ? `${book.title} - ${book.author}` : book.title;
            sections.push(new Paragraph({ text: `• ${bookText}`, spacing: { after: 50 }, alignment: 'left' }));
          }
        });
      }

      if (referenceBooks.length > 0) {
        sections.push(new Paragraph({ children: [new TextRun({ text: 'Reference Books', bold: true })], alignment: 'left' }));

        referenceBooks.forEach((book) => {
          if (book.title) {
            const bookText = book.author ? `${book.title} - ${book.author}` : book.title;
            sections.push(new Paragraph({ text: `• ${bookText}`, spacing: { after: 50 }, alignment: 'left' }));
          }
        });
      }
    }

    // Total Hours
    if (syllabusData.totalHours) {
      sections.push(new Paragraph({ children: [new TextRun({ text: `Total Course Hours: ${syllabusData.totalHours}`, bold: true })], alignment: 'left' }));
    }

    // custom sections appended in Word
    if (Array.isArray(syllabusData.customSections) && syllabusData.customSections.length) {
      syllabusData.customSections.forEach(sec => {
        sections.push(new Paragraph({ text: '', spacing: { after: 200 } }));
        sections.push(new Paragraph({ children: [new TextRun({ text: sec.title || '', bold: true, size: 28 })], alignment: 'left' }));
        sections.push(new Paragraph({ text: sec.content || '', alignment: 'left' }));
      });
    }

    // Create and save document with 1 inch margins
    const doc = new Document({
      sections: [
        {
          children: sections,
          properties: {
            page: {
              margin: {
                top: 1440,    // 1 inch in twips
                bottom: 1440,
                left: 1440,
                right: 1440,
              },
            },
          },
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const filename = `${syllabusData.courseCode || 'Syllabus'}.docx`;
    saveFile(blob, filename);
  } catch (error) {
    console.error('Error generating Word document:', error);
    throw error;
  }
}
