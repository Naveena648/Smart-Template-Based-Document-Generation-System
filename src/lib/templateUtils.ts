/**
 * Template Utilities
 * Frontend utilities for template management and initialization
 */

export type TemplateType = 'resume' | 'invoice' | 'offer-letter' | 'certificate' | 'report' | 'syllabus';

export interface TableRow {
  [key: string]: string;
}

export interface TableStructure {
  label: string;
  type: 'table';
  headers: string[];
  rows: string[][];
  columnWidths?: number[];
}

export interface SectionField {
  label: string;
  type: 'text' | 'email' | 'textarea' | 'date' | 'number' | 'currency' | 'table' | 'section';
  value?: string;
  required?: boolean;
  readOnly?: boolean;
  hint?: string;
  headers?: string[];
  rows?: string[][];
  columnWidths?: number[];
  fields?: Record<string, SectionField>;
}

export interface TemplateData {
  [key: string]: any;
}

/**
 * Initialize empty document data for a template type
 */
export function initializeTemplateData(templateType: TemplateType): TemplateData {
  const data: TemplateData = {};

  switch (templateType) {
    case 'resume':
      data.fullName = '';
      data.contactInfo = { phone: '', email: '', address: '', linkedin: '' };
      data.careerObjective = '';
      data.education = { rows: [['', '', '', '']] };
      data.technicalSkills = '';
      data.projects = '';
      data.workExperience = { rows: [['', '', '', '']] };
      data.certifications = '';
      data.achievements = '';
      data.declaration = '';
      data.signature = '';
      data.date = new Date().toISOString().split('T')[0];
      break;

    case 'invoice':
      data.companyInfo = { logo: '', name: '', address: '', email: '', phone: '' };
      data.invoiceNumber = 'INV-001';
      data.invoiceDate = new Date().toISOString().split('T')[0];
      data.dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      data.billTo = { name: '', address: '', email: '' };
      data.shippingAddress = '';
      data.items = { rows: [['', '1', '0.00', '0', '0.00']] };
      data.subtotal = '0.00';
      data.taxAmount = '0.00';
      data.grandTotal = '0.00';
      data.paymentTerms = 'Net 30 days';
      data.bankDetails = '';
      data.signature = '';
      break;

    case 'offer-letter':
      data.companyInfo = { logo: '', name: '', address: '' };
      data.date = new Date().toISOString().split('T')[0];
      data.candidateName = '';
      data.candidateAddress = '';
      data.subject = 'Offer of Employment';
      data.salutation = 'Dear [Candidate Name],';
      data.bodyIntro = 'We are pleased to offer you the position as mentioned below:';
      data.jobRole = '';
      data.salaryDetails = { ctc: '0.00', frequency: 'Monthly' };
      data.joiningDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      data.termsAndConditions = '';
      data.closingParagraph = 'We look forward to your joining our team.';
      data.hrName = '';
      data.signature = '';
      break;

    case 'certificate':
      data.organizationName = '';
      data.logo = '';
      data.certificateTitle = 'Certificate of Completion';
      data.recipientName = '';
      data.courseName = '';
      data.duration = '';
      data.date = new Date().toISOString().split('T')[0];
      data.signature = '';
      data.registrationNumber = '';
      break;

    case 'report':
      data.title = '';
      data.subtitle = '';
      data.preparedBy = '';
      data.submittedTo = '';
      data.institutionName = '';
      data.abstract = '';
      data.tableOfContents = '';
      data.chapter1 = '';
      data.chapter2 = '';
      data.chapter3 = '';
      data.conclusion = '';
      data.references = '';
      break;

    case 'syllabus':
      data.universityName = '';
      data.departmentName = '';
      data.courseCode = '';
      data.courseTitle = '';
      data.credits = '3';
      data.objectives = '';
      data.outcomes = '';
      data.units = { 
        rows: [['1', '', '', '6', '', '']]
      };
      data.evaluation = {
        rows: [
          ['Class Participation', '10'],
          ['Assignments', '20'],
          ['Mid Term Exam', '20'],
          ['Final Exam', '50']
        ]
      };
      data.textbooks = '';
      break;
  }

  return data;
}

/**
 * Get template field configuration
 */
export function getTemplateConfig(templateType: TemplateType): Record<string, SectionField> {
  const configs: Record<TemplateType, Record<string, SectionField>> = {
    resume: {
      fullName: { label: 'Full Name', type: 'text', required: true },
      'contactInfo.phone': { label: 'Phone', type: 'text' },
      'contactInfo.email': { label: 'Email', type: 'email' },
      'contactInfo.address': { label: 'Address', type: 'text' },
      'contactInfo.linkedin': { label: 'LinkedIn URL', type: 'text' },
      careerObjective: { label: 'Career Objective', type: 'textarea' },
      education: { 
        label: 'Education', 
        type: 'table',
        headers: ['Degree', 'Institution', 'Year', 'Percentage/CGPA']
      },
      technicalSkills: { label: 'Technical Skills', type: 'textarea' },
      projects: { label: 'Projects', type: 'textarea' },
      workExperience: {
        label: 'Work Experience',
        type: 'table',
        headers: ['Job Title', 'Company', 'Duration', 'Responsibilities']
      },
      certifications: { label: 'Certifications', type: 'textarea' },
      achievements: { label: 'Achievements', type: 'textarea' },
      declaration: { label: 'Declaration', type: 'textarea' },
      signature: { label: 'Signature', type: 'text' },
      date: { label: 'Date', type: 'date' }
    },
    invoice: {
      'companyInfo.name': { label: 'Company Name', type: 'text' },
      'companyInfo.address': { label: 'Company Address', type: 'textarea' },
      'companyInfo.email': { label: 'Email', type: 'email' },
      'companyInfo.phone': { label: 'Phone', type: 'text' },
      invoiceNumber: { label: 'Invoice Number', type: 'text' },
      invoiceDate: { label: 'Invoice Date', type: 'date' },
      dueDate: { label: 'Due Date', type: 'date' },
      'billTo.name': { label: 'Bill To - Name', type: 'text' },
      'billTo.address': { label: 'Bill To - Address', type: 'textarea' },
      'billTo.email': { label: 'Bill To - Email', type: 'email' },
      shippingAddress: { label: 'Shipping Address', type: 'textarea' },
      items: {
        label: 'Items',
        type: 'table',
        headers: ['Item Name', 'Quantity', 'Unit Price', 'Tax %', 'Total']
      },
      paymentTerms: { label: 'Payment Terms', type: 'textarea' },
      bankDetails: { label: 'Bank Details', type: 'textarea' },
      signature: { label: 'Authorized Signature', type: 'text' }
    },
    'offer-letter': {
      'companyInfo.name': { label: 'Company Name', type: 'text' },
      'companyInfo.address': { label: 'Company Address', type: 'textarea' },
      date: { label: 'Date', type: 'date' },
      candidateName: { label: 'Candidate Name', type: 'text' },
      candidateAddress: { label: 'Candidate Address', type: 'textarea' },
      subject: { label: 'Subject', type: 'text' },
      salutation: { label: 'Salutation', type: 'text' },
      bodyIntro: { label: 'Opening Paragraph', type: 'textarea' },
      jobRole: { label: 'Job Role', type: 'text' },
      'salaryDetails.ctc': { label: 'Salary/CTC', type: 'currency' },
      'salaryDetails.frequency': { label: 'Payment Frequency', type: 'text' },
      joiningDate: { label: 'Joining Date', type: 'date' },
      termsAndConditions: { label: 'Terms and Conditions', type: 'textarea' },
      closingParagraph: { label: 'Closing Paragraph', type: 'textarea' },
      hrName: { label: 'HR Name & Designation', type: 'text' },
      signature: { label: 'Authorized Signature', type: 'text' }
    },
    certificate: {
      organizationName: { label: 'Organization Name', type: 'text' },
      certificateTitle: { label: 'Certificate Title', type: 'text' },
      recipientName: { label: 'Recipient Name', type: 'text' },
      courseName: { label: 'Course/Event Name', type: 'text' },
      duration: { label: 'Duration', type: 'text' },
      date: { label: 'Date', type: 'date' },
      signature: { label: 'Authorized Signature', type: 'text' },
      registrationNumber: { label: 'Registration Number', type: 'text' }
    },
    report: {
      title: { label: 'Report Title', type: 'text', required: true },
      subtitle: { label: 'Subtitle', type: 'text' },
      preparedBy: { label: 'Prepared By', type: 'text' },
      submittedTo: { label: 'Submitted To', type: 'text' },
      institutionName: { label: 'Institution Name', type: 'text' },
      abstract: { label: 'Abstract', type: 'textarea' },
      tableOfContents: { label: 'Table of Contents', type: 'textarea' },
      chapter1: { label: 'Chapter 1', type: 'textarea' },
      chapter2: { label: 'Chapter 2', type: 'textarea' },
      chapter3: { label: 'Chapter 3', type: 'textarea' },
      conclusion: { label: 'Conclusion', type: 'textarea' },
      references: { label: 'References', type: 'textarea' }
    },
    syllabus: {
      universityName: { label: 'University Name', type: 'text' },
      departmentName: { label: 'Department Name', type: 'text' },
      courseCode: { label: 'Course Code', type: 'text' },
      courseTitle: { label: 'Course Title', type: 'text' },
      credits: { label: 'Credits', type: 'number' },
      objectives: { label: 'Objectives', type: 'textarea' },
      outcomes: { label: 'Learning Outcomes', type: 'textarea' },
      units: {
        label: 'Course Units',
        type: 'table',
        headers: ['Unit No', 'Unit Title', 'Topics', 'Hours', 'Textbooks', 'References']
      },
      evaluation: {
        label: 'Evaluation Scheme',
        type: 'table',
        headers: ['Assessment Method', 'Weightage %']
      },
      textbooks: { label: 'Recommended Textbooks', type: 'textarea' }
    }
  };

  return configs[templateType] || {};
}

/**
 * Calculate invoice totals
 */
export function calculateInvoiceTotals(items: string[][]): { subtotal: number; tax: number; total: number } {
  let subtotal = 0;
  let tax = 0;

  items.forEach(row => {
    if (row && row[0]) {
      const qty = parseFloat(row[1]) || 0;
      const price = parseFloat(row[2]) || 0;
      const taxPct = parseFloat(row[3]) || 0;
      const lineTotal = qty * price;
      const lineTax = (lineTotal * taxPct) / 100;

      subtotal += lineTotal;
      tax += lineTax;
    }
  });

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    total: parseFloat((subtotal + tax).toFixed(2))
  };
}

/**
 * New helper which works with the InvoiceData interface used in
 * InvoiceEditor and export utilities.  This replaces duplicated logic
 * for computing subtotal/tax/total and is used in both preview and
 * export paths.
 */
export function calculateTotals(invoice: {
  items: { quantity: number; price: number }[];
  taxRate: number;
}): { subtotal: number; tax: number; total: number } {
  const subtotal = invoice.items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );
  const tax = parseFloat((subtotal * (invoice.taxRate / 100)).toFixed(2));
  const total = parseFloat((subtotal + tax).toFixed(2));
  return { subtotal, tax, total };
}

export default {
  initializeTemplateData,
  getTemplateConfig,
  calculateInvoiceTotals
};
