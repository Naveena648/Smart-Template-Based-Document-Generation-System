/**
 * Default templates to seed into the database on first server start.
 * Templates are public (userId: null) so users can clone and edit them.
 */
module.exports = [
  // RESUME
  {
    templateName: 'Resume',
    sections: [
      { id: 'fullName', type: 'heading', label: 'Full Name', content: '{{fullName}}', order: 0 },
      { id: 'contact', type: 'text', label: 'Contact Information', content: 'Phone: {{phone}}\nEmail: {{email}}\nAddress: {{address}}', order: 1 },
      { id: 'objective', type: 'text', label: 'Career Objective', content: '{{objective}}', order: 2 },
      {
        id: 'education', type: 'table', label: 'Educational Details', order: 3,
        table: { headers:['Degree','Institution','Year','Percentage/CGPA'], rows:[] }
      },
      { id: 'skills', type: 'text', label: 'Technical Skills', content: '{{#each skills}}- {{this}}\n{{/each}}', order: 4 },
      { id: 'projects', type: 'text', label: 'Projects', content: '{{#each projects}}- {{this}}\n{{/each}}', order: 5 },
      { id: 'experience', type: 'text', label: 'Work Experience', content: '{{#each experience}}- {{this}}\n{{/each}}', order: 6 },
      { id: 'certifications', type: 'text', label: 'Certifications', content: '{{#each certifications}}- {{this}}\n{{/each}}', order: 7 },
      { id: 'achievements', type: 'text', label: 'Achievements', content: '{{achievements}}', order: 8 },
      { id: 'declaration', type: 'text', label: 'Declaration', content: '{{declaration}}', order: 9 },
      { id: 'signature', type: 'text', label: 'Signature', content: '{{signature}}', order: 10 },
      { id: 'date', type: 'text', label: 'Date', content: '{{date}}', order: 11 },
    ],
  },

  // OFFER LETTER
  {
    templateName: 'Offer Letter',
    sections: [
      { id: 'logo', type: 'text', label: 'Company Logo', content: '{{companyLogoUrl}}', order: 0 },
      { id: 'companyName', type: 'heading', label: 'Company Name', content: '{{companyName}}', order: 1 },
      { id: 'companyAddress', type: 'text', label: 'Company Address', content: '{{companyAddress}}', order: 2 },
      { id: 'date', type: 'text', label: 'Date', content: '{{date}}', order: 3 },
      { id: 'to', type: 'text', label: 'To (Candidate)', content: '{{candidateName}}', order: 4 },
      { id: 'candidateAddress', type: 'text', label: 'Candidate Address', content: '{{candidateAddress}}', order: 5 },
      { id: 'subject', type: 'text', label: 'Subject', content: '{{subject}}', order: 6 },
      { id: 'salutation', type: 'text', label: 'Salutation', content: '{{salutation}}', order: 7 },
      { id: 'body', type: 'text', label: 'Body', content: '{{body}}', order: 8 },
      { id: 'jobRole', type: 'text', label: 'Job Role', content: '{{jobRole}}', order: 9 },
      { id: 'salary', type: 'text', label: 'Salary Details', content: '{{salaryDetails}}', order: 10 },
      { id: 'joiningDate', type: 'text', label: 'Joining Date', content: '{{joiningDate}}', order: 11 },
      { id: 'terms', type: 'text', label: 'Terms and Conditions', content: '{{terms}}', order: 12 },
      { id: 'closing', type: 'text', label: 'Closing', content: '{{closing}}', order: 13 },
      { id: 'signature', type: 'text', label: 'Authorized Signature', content: '{{authorizedSignature}}', order: 14 },
      { id: 'hrName', type: 'text', label: 'HR Name & Designation', content: '{{hrName}}', order: 15 },
    ],
  },

  // INVOICE
  {
    templateName: 'Invoice',
    sections: [
      { id: 'logo', type: 'text', label: 'Company Logo', content: '{{companyLogoUrl}}', order: 0 },
      { id: 'companyDetails', type: 'text', label: 'Company Details', content: '{{companyDetails}}', order: 1 },
      { id: 'invoiceNumber', type: 'text', label: 'Invoice Number', content: '{{invoiceNumber}}', order: 2 },
      { id: 'invoiceDate', type: 'text', label: 'Invoice Date', content: '{{invoiceDate}}', order: 3 },
      { id: 'dueDate', type: 'text', label: 'Due Date', content: '{{dueDate}}', order: 4 },
      { id: 'billTo', type: 'text', label: 'Bill To', content: '{{billTo}}', order: 5 },
      { id: 'shippingAddress', type: 'text', label: 'Shipping Address', content: '{{shippingAddress}}', order: 6 },
      {
        id: 'items',
        type: 'table',
        label: 'Item Table',
        order: 7,
        table: { headers:['Item','Qty','Unit Price','Tax','Total'], rows:[] }
      },
      { id: 'subtotal', type: 'text', label: 'Subtotal', content: '{{subtotal}}', order: 8 },
      { id: 'tax', type: 'text', label: 'Tax Amount', content: '{{taxAmount}}', order: 9 },
      { id: 'grandTotal', type: 'text', label: 'Grand Total', content: '{{grandTotal}}', order: 10 },
      { id: 'paymentTerms', type: 'text', label: 'Payment Terms', content: '{{paymentTerms}}', order: 11 },
      { id: 'bankDetails', type: 'text', label: 'Bank Details', content: '{{bankDetails}}', order: 12 },
      { id: 'signature', type: 'text', label: 'Authorized Signature', content: '{{authorizedSignature}}', order: 13 },
    ],
  },

  // CERTIFICATE
  {
    templateName: 'Certificate',
    sections: [
      { id: 'orgName', type: 'heading', label: 'Organization Name', content: '{{organizationName}}', order: 0 },
      { id: 'logo', type: 'text', label: 'Logo', content: '{{logoUrl}}', order: 1 },
      { id: 'title', type: 'heading', label: 'Certificate Title', content: '{{certificateTitle}}', order: 2 },
      { id: 'recipient', type: 'text', label: 'This is to certify that', content: '{{recipientName}}', order: 3 },
      { id: 'course', type: 'text', label: 'Course/Event Name', content: '{{courseName}}', order: 4 },
      { id: 'duration', type: 'text', label: 'Duration', content: '{{duration}}', order: 5 },
      { id: 'date', type: 'text', label: 'Date', content: '{{date}}', order: 6 },
      { id: 'signature', type: 'text', label: 'Signature', content: '{{signature}}', order: 7 },
      { id: 'seal', type: 'text', label: 'Seal', content: '{{sealUrl}}', order: 8 },
      { id: 'regNo', type: 'text', label: 'Registration Number', content: '{{registrationNumber}}', order: 9 },
    ],
  },

  // REPORT
  {
    templateName: 'Report',
    sections: [
      { id: 'title', type: 'heading', label: 'Title', content: '{{title}}', order: 0 },
      { id: 'subtitle', type: 'text', label: 'Subtitle', content: '{{subtitle}}', order: 1 },
      { id: 'preparedBy', type: 'text', label: 'Prepared By', content: '{{preparedBy}}', order: 2 },
      { id: 'submittedTo', type: 'text', label: 'Submitted To', content: '{{submittedTo}}', order: 3 },
      { id: 'institution', type: 'text', label: 'Institution Name', content: '{{institution}}', order: 4 },
      { id: 'abstract', type: 'text', label: 'Abstract', content: '{{abstract}}', order: 5 },
      { id: 'toc', type: 'text', label: 'Table of Contents', content: '{{tableOfContents}}', order: 6 },
      { id: 'chapters', type: 'text', label: 'Chapters', content: '{{chapters}}', order: 7 },
      { id: 'conclusion', type: 'text', label: 'Conclusion', content: '{{conclusion}}', order: 8 },
      { id: 'references', type: 'text', label: 'References', content: '{{references}}', order: 9 },
      { id: 'footer', type: 'text', label: 'Footer (page number)', content: '{{footer}}', order: 10 },
    ],
  },

  // SYLLABUS
  {
    templateName: 'Syllabus',
    sections: [
      { id: 'univName', type: 'heading', label: 'University Name', content: '{{universityName}}', order: 0 },
      { id: 'deptName', type: 'text', label: 'Department Name', content: '{{departmentName}}', order: 1 },
      { id: 'courseCode', type: 'text', label: 'Course Code', content: '{{courseCode}}', order: 2 },
      { id: 'courseTitle', type: 'text', label: 'Course Title', content: '{{courseTitle}}', order: 3 },
      { id: 'credits', type: 'text', label: 'Credits', content: '{{credits}}', order: 4 },
      {
        id: 'objectives', type: 'text', label: 'Objectives', content: '{{objectives}}', order: 5
      },
      {
        id: 'outcomes', type: 'text', label: 'Outcomes', content: '{{outcomes}}', order: 6
      },
      {
        id: 'units', type: 'table', label: 'Unit-wise Table', order: 7,
        table: { headers:['Unit No','Unit Title','Topics','Hours'], rows:[] }
      },
      { id: 'textbooks', type: 'text', label: 'Textbooks', content: '{{textbooks}}', order: 8 },
      { id: 'references', type: 'text', label: 'References', content: '{{references}}', order: 9 },
      {
        id: 'evaluation', type: 'table', label: 'Evaluation Scheme Table', order: 10,
        table: { headers:['Component','Weight'], rows:[] }
      },
    ],
  },
];
