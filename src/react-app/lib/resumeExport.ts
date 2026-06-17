/**
 * Resume Export Utilities
 * PDF and Word export functionality for resume data
 */

import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, convertInchesToTwip } from 'docx';

/**
 * Map frontend font names to jsPDF compatible fonts
 */
const fontMap: Record<string, string> = {
  'Times New Roman': 'times',
  'Arial': 'helvetica',
  'Calibri': 'helvetica',
  'Georgia': 'times',
  'Verdana': 'helvetica',
  'Helvetica': 'helvetica'
};

interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  objective: string;
  education: Array<{ degree: string; institution: string; year: string }>;
  experience: Array<{ company: string; role: string; duration: string }>;
  skills: string[];
  hobbies: string[];
  customSections: Array<{ title: string; content: string }>;
  fontFamily: string;
  fontSize: number;
  margin: number;
}

/**
 * Export resume to PDF
 */
export const exportResumePDF = (resumeData: ResumeData) => {
  const marginPts = (resumeData.margin || 1) * 25.4; // Convert inches to mm
  const baseFontSize = resumeData.fontSize || 12;
  const fontName = fontMap[resumeData.fontFamily] || 'times';

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  let yPosition = marginPts;
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - 2 * marginPts;
  const lineHeight = baseFontSize * 0.35;

  const addSection = (title: string, content: string, isTitle: boolean = false) => {
    yPosition += 2;

    if (yPosition > doc.internal.pageSize.getHeight() - marginPts) {
      doc.addPage();
      yPosition = marginPts;
    }

    doc.setFont(fontName, isTitle ? 'bold' : 'normal');
    doc.setFontSize(isTitle ? baseFontSize + 2 : baseFontSize);
    doc.text(title, marginPts, yPosition);
    yPosition += lineHeight + 2;

    if (content) {
      doc.setFont(fontName, 'normal');
      doc.setFontSize(baseFontSize - 1);
      const lines = doc.splitTextToSize(content, contentWidth);
      lines.forEach((line: string) => {
        if (yPosition > doc.internal.pageSize.getHeight() - marginPts) {
          doc.addPage();
          yPosition = marginPts;
        }
        doc.text(line, marginPts, yPosition);
        yPosition += lineHeight;
      });
    }
  };

  // Title - Full Name
  doc.setFont(fontName, 'bold');
  doc.setFontSize(baseFontSize + 4);
  doc.text(resumeData.fullName || 'Resume', marginPts, yPosition);
  yPosition += lineHeight + 3;

  // Contact Info
  doc.setFont(fontName, 'normal');
  doc.setFontSize(baseFontSize - 2);
  const contactInfo = [resumeData.email, resumeData.phone, resumeData.address]
    .filter(Boolean)
    .join(' • ');
  doc.text(contactInfo, marginPts, yPosition);
  yPosition += lineHeight + 4;

  // Objective
  if (resumeData.objective) {
    addSection('OBJECTIVE', resumeData.objective, true);
  }

  // Education
  if (resumeData.education && resumeData.education.length > 0) {
    addSection('EDUCATION', '', true);
    resumeData.education.forEach(edu => {
      if (edu.degree) {
        doc.setFont(fontName, 'bold');
        doc.setFontSize(baseFontSize);
        doc.text(`${edu.degree}`, marginPts, yPosition);
        yPosition += lineHeight;

        doc.setFont(fontName, 'normal');
        doc.setFontSize(baseFontSize - 1);
        doc.text(`${edu.institution} • ${edu.year}`, marginPts, yPosition);
        yPosition += lineHeight + 2;
      }
    });
  }

  // Experience
  if (resumeData.experience && resumeData.experience.length > 0) {
    addSection('EXPERIENCE', '', true);
    resumeData.experience.forEach(exp => {
      if (exp.company) {
        doc.setFont(fontName, 'bold');
        doc.setFontSize(baseFontSize);
        doc.text(`${exp.role} at ${exp.company}`, marginPts, yPosition);
        yPosition += lineHeight;

        doc.setFont(fontName, 'normal');
        doc.setFontSize(baseFontSize - 1);
        doc.text(`${exp.duration}`, marginPts, yPosition);
        yPosition += lineHeight + 2;
      }
    });
  }

  // Skills
  if (resumeData.skills && resumeData.skills.length > 0) {
    const skillsText = resumeData.skills.filter(s => s).join(', ');
    if (skillsText) {
      addSection('SKILLS', skillsText, true);
    }
  }

  // Hobbies
  if (resumeData.hobbies && resumeData.hobbies.length > 0) {
    const hobbiesText = resumeData.hobbies.filter(h => h).join(', ');
    if (hobbiesText) {
      addSection('HOBBIES', hobbiesText, true);
    }
  }

  // Custom Sections
  if (resumeData.customSections && resumeData.customSections.length > 0) {
    resumeData.customSections.forEach(section => {
      if (section.title || section.content) {
        addSection(section.title.toUpperCase(), section.content, true);
      }
    });
  }

  // Download PDF
  doc.save(`${resumeData.fullName || 'resume'}.pdf`);
};

/**
 * Export resume to Word document
 */
export const exportResumeWord = async (resumeData: ResumeData) => {
  const marginInches = resumeData.margin || 1;
  const baseFontSize = resumeData.fontSize || 12;

  const sections = [];

  // Title - Full Name
  sections.push(
    new Paragraph({
      text: resumeData.fullName || 'Resume',
      bold: true,
      size: (baseFontSize + 4) * 2,
      spacing: { after: 200 }
    })
  );

  // Contact Info
  const contactInfo = [resumeData.email, resumeData.phone, resumeData.address]
    .filter(Boolean)
    .join(' • ');
  sections.push(
    new Paragraph({
      text: contactInfo,
      size: (baseFontSize - 2) * 2,
      spacing: { after: 400 }
    })
  );

  // Objective
  if (resumeData.objective) {
    sections.push(
      new Paragraph({
        text: 'OBJECTIVE',
        bold: true,
        size: baseFontSize * 2,
        spacing: { before: 200, after: 100 }
      }),
      new Paragraph({
        text: resumeData.objective,
        size: baseFontSize * 2,
        spacing: { after: 400 }
      })
    );
  }

  // Education
  if (resumeData.education && resumeData.education.length > 0) {
    sections.push(
      new Paragraph({
        text: 'EDUCATION',
        bold: true,
        size: baseFontSize * 2,
        spacing: { before: 200, after: 100 }
      })
    );

    resumeData.education.forEach(edu => {
      if (edu.degree) {
        sections.push(
          new Paragraph({
            text: edu.degree,
            bold: true,
            size: baseFontSize * 2,
            spacing: { after: 100 }
          }),
          new Paragraph({
            text: `${edu.institution} • ${edu.year}`,
            size: (baseFontSize - 1) * 2,
            spacing: { after: 200 }
          })
        );
      }
    });
  }

  // Experience
  if (resumeData.experience && resumeData.experience.length > 0) {
    sections.push(
      new Paragraph({
        text: 'EXPERIENCE',
        bold: true,
        size: baseFontSize * 2,
        spacing: { before: 200, after: 100 }
      })
    );

    resumeData.experience.forEach(exp => {
      if (exp.company) {
        sections.push(
          new Paragraph({
            text: `${exp.role} at ${exp.company}`,
            bold: true,
            size: baseFontSize * 2,
            spacing: { after: 100 }
          }),
          new Paragraph({
            text: exp.duration,
            size: (baseFontSize - 1) * 2,
            spacing: { after: 200 }
          })
        );
      }
    });
  }

  // Skills
  if (resumeData.skills && resumeData.skills.length > 0) {
    const skillsText = resumeData.skills.filter(s => s).join(', ');
    if (skillsText) {
      sections.push(
        new Paragraph({
          text: 'SKILLS',
          bold: true,
          size: baseFontSize * 2,
          spacing: { before: 200, after: 100 }
        }),
        new Paragraph({
          text: skillsText,
          size: baseFontSize * 2,
          spacing: { after: 400 }
        })
      );
    }
  }

  // Hobbies
  if (resumeData.hobbies && resumeData.hobbies.length > 0) {
    const hobbiesText = resumeData.hobbies.filter(h => h).join(', ');
    if (hobbiesText) {
      sections.push(
        new Paragraph({
          text: 'HOBBIES',
          bold: true,
          size: baseFontSize * 2,
          spacing: { before: 200, after: 100 }
        }),
        new Paragraph({
          text: hobbiesText,
          size: baseFontSize * 2,
          spacing: { after: 400 }
        })
      );
    }
  }

  // Custom Sections
  if (resumeData.customSections && resumeData.customSections.length > 0) {
    resumeData.customSections.forEach(section => {
      if (section.title || section.content) {
        sections.push(
          new Paragraph({
            text: section.title.toUpperCase(),
            bold: true,
            size: baseFontSize * 2,
            spacing: { before: 200, after: 100 }
          }),
          new Paragraph({
            text: section.content,
            size: baseFontSize * 2,
            spacing: { after: 400 }
          })
        );
      }
    });
  }

  // Create document with proper margins
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(marginInches),
              bottom: convertInchesToTwip(marginInches),
              left: convertInchesToTwip(marginInches),
              right: convertInchesToTwip(marginInches)
            }
          }
        },
        children: sections
      }
    ]
  });

  // Generate and download
  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${resumeData.fullName || 'resume'}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
