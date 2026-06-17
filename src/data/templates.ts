export interface TemplatePlaceholder {
  key: string;
  label: string;
  type: "text" | "textarea" | "date" | "email" | "number" | "list";
  required?: boolean;
  defaultValue?: string;
  description?: string;
}

export interface TemplateSection {
  id: string;
  title: string;
  content: string;
}

export interface PredefinedTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  icon: string;
  color: string;
  placeholders: TemplatePlaceholder[];
  sections: TemplateSection[];
  settings: {
    fontSize: number;
    fontFamily: string;
    marginTop: number;
    marginBottom: number;
    marginLeft: number;
    marginRight: number;
    lineSpacing: number;
  };
}

export const predefinedTemplates: PredefinedTemplate[] = [
  {
    id: "resume",
    name: "Resume",
    type: "resume",
    description: "Professional resume template for job applications",
    icon: "FileUser",
    color: "from-blue-500 to-cyan-500",
    placeholders: [
      { key: "fullName", label: "Full Name", type: "text", required: true },
      { key: "email", label: "Email", type: "email", required: true },
      { key: "phone", label: "Phone Number", type: "text", required: true },
      { key: "address", label: "Address", type: "text" },
      { key: "summary", label: "Professional Summary", type: "textarea" },
      { key: "experience", label: "Work Experience", type: "list" },
      { key: "education", label: "Education", type: "list" },
      { key: "skills", label: "Skills", type: "textarea" },
    ],
    sections: [
      { id: "header", title: "Header", content: "{{fullName}}\n{{email}} | {{phone}} | {{address}}" },
      { id: "summary", title: "Professional Summary", content: "{{summary}}" },
      { id: "experience", title: "Work Experience", content: "{{experience}}" },
      { id: "education", title: "Education", content: "{{education}}" },
      { id: "skills", title: "Skills", content: "{{skills}}" },
    ],
    settings: {
      fontSize: 11,
      fontFamily: "Arial",
      marginTop: 1,
      marginBottom: 1,
      marginLeft: 1,
      marginRight: 1,
      lineSpacing: 1.15,
    },
  },
  {
    id: "invoice",
    name: "Invoice",
    type: "invoice",
    description: "Professional invoice for billing clients",
    icon: "Receipt",
    color: "from-green-500 to-emerald-500",
    placeholders: [
      { key: "invoiceNumber", label: "Invoice Number", type: "text", required: true },
      { key: "invoiceDate", label: "Invoice Date", type: "date", required: true },
      { key: "dueDate", label: "Due Date", type: "date", required: true },
      { key: "companyName", label: "Your Company Name", type: "text", required: true },
      { key: "companyAddress", label: "Your Company Address", type: "textarea" },
      { key: "clientName", label: "Client Name", type: "text", required: true },
      { key: "clientAddress", label: "Client Address", type: "textarea" },
      { key: "items", label: "Line Items", type: "list" },
      { key: "subtotal", label: "Subtotal", type: "number" },
      { key: "tax", label: "Tax", type: "number" },
      { key: "total", label: "Total", type: "number", required: true },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
    sections: [
      { id: "header", title: "Invoice Header", content: "INVOICE\n{{companyName}}\n{{companyAddress}}" },
      { id: "details", title: "Invoice Details", content: "Invoice #: {{invoiceNumber}}\nDate: {{invoiceDate}}\nDue: {{dueDate}}" },
      { id: "billTo", title: "Bill To", content: "{{clientName}}\n{{clientAddress}}" },
      { id: "items", title: "Items", content: "{{items}}" },
      { id: "totals", title: "Totals", content: "Subtotal: {{subtotal}}\nTax: {{tax}}\nTotal: {{total}}" },
      { id: "notes", title: "Notes", content: "{{notes}}" },
    ],
    settings: {
      fontSize: 10,
      fontFamily: "Arial",
      marginTop: 1,
      marginBottom: 1,
      marginLeft: 1,
      marginRight: 1,
      lineSpacing: 1.2,
    },
  },
  {
    id: "offer-letter",
    name: "Offer Letter",
    type: "offer-letter",
    description: "Employment offer letter template",
    icon: "Mail",
    color: "from-purple-500 to-pink-500",
    placeholders: [
      { key: "companyName", label: "Company Name", type: "text", required: true },
      { key: "companyAddress", label: "Company Address", type: "textarea" },
      { key: "candidateName", label: "Candidate Name", type: "text", required: true },
      { key: "candidateAddress", label: "Candidate Address", type: "textarea" },
      { key: "position", label: "Job Position", type: "text", required: true },
      { key: "department", label: "Department", type: "text" },
      { key: "startDate", label: "Start Date", type: "date", required: true },
      { key: "salary", label: "Annual Salary", type: "text", required: true },
      { key: "benefits", label: "Benefits", type: "textarea" },
      { key: "reportingTo", label: "Reporting Manager", type: "text" },
      { key: "offerDate", label: "Offer Date", type: "date", required: true },
      { key: "expiryDate", label: "Offer Expiry Date", type: "date" },
      { key: "hrName", label: "HR Representative Name", type: "text" },
      { key: "hrTitle", label: "HR Representative Title", type: "text" },
    ],
    sections: [
      { id: "header", title: "Company Header", content: "{{companyName}}\n{{companyAddress}}\n\nDate: {{offerDate}}" },
      { id: "recipient", title: "Recipient", content: "{{candidateName}}\n{{candidateAddress}}" },
      { id: "greeting", title: "Greeting", content: "Dear {{candidateName}}," },
      { id: "body", title: "Offer Details", content: "We are pleased to offer you the position of {{position}} in our {{department}} department, starting {{startDate}}.\n\nYour annual salary will be {{salary}}.\n\nYou will report to {{reportingTo}}.\n\nBenefits:\n{{benefits}}" },
      { id: "closing", title: "Closing", content: "Please respond by {{expiryDate}}.\n\nSincerely,\n{{hrName}}\n{{hrTitle}}" },
    ],
    settings: {
      fontSize: 12,
      fontFamily: "Times New Roman",
      marginTop: 1,
      marginBottom: 1,
      marginLeft: 1.25,
      marginRight: 1.25,
      lineSpacing: 1.5,
    },
  },
  {
    id: "report",
    name: "Report",
    type: "report",
    description: "Professional business or academic report",
    icon: "FileText",
    color: "from-orange-500 to-amber-500",
    placeholders: [
      { key: "title", label: "Report Title", type: "text", required: true },
      { key: "subtitle", label: "Subtitle", type: "text" },
      { key: "author", label: "Author Name", type: "text", required: true },
      { key: "organization", label: "Organization", type: "text" },
      { key: "date", label: "Date", type: "date", required: true },
      { key: "executiveSummary", label: "Executive Summary", type: "textarea" },
      { key: "introduction", label: "Introduction", type: "textarea" },
      { key: "methodology", label: "Methodology", type: "textarea" },
      { key: "findings", label: "Findings", type: "textarea" },
      { key: "conclusion", label: "Conclusion", type: "textarea" },
      { key: "recommendations", label: "Recommendations", type: "textarea" },
    ],
    sections: [
      { id: "titlePage", title: "Title Page", content: "{{title}}\n{{subtitle}}\n\nPrepared by: {{author}}\n{{organization}}\n{{date}}" },
      { id: "executiveSummary", title: "Executive Summary", content: "{{executiveSummary}}" },
      { id: "introduction", title: "Introduction", content: "{{introduction}}" },
      { id: "methodology", title: "Methodology", content: "{{methodology}}" },
      { id: "findings", title: "Findings", content: "{{findings}}" },
      { id: "conclusion", title: "Conclusion", content: "{{conclusion}}" },
      { id: "recommendations", title: "Recommendations", content: "{{recommendations}}" },
    ],
    settings: {
      fontSize: 12,
      fontFamily: "Times New Roman",
      marginTop: 1,
      marginBottom: 1,
      marginLeft: 1.25,
      marginRight: 1.25,
      lineSpacing: 1.5,
    },
  },
  {
    id: "certificate",
    name: "Certificate",
    type: "certificate",
    description: "Award or achievement certificate",
    icon: "Award",
    color: "from-rose-500 to-red-500",
    placeholders: [
      { key: "certificateTitle", label: "Certificate Title", type: "text", required: true, defaultValue: "Certificate of Achievement" },
      { key: "recipientName", label: "Recipient Name", type: "text", required: true },
      { key: "achievement", label: "Achievement Description", type: "textarea", required: true },
      { key: "issuingOrganization", label: "Issuing Organization", type: "text", required: true },
      { key: "issueDate", label: "Issue Date", type: "date", required: true },
      { key: "signatoryName", label: "Signatory Name", type: "text" },
      { key: "signatoryTitle", label: "Signatory Title", type: "text" },
      { key: "certificateNumber", label: "Certificate Number", type: "text" },
    ],
    sections: [
      { id: "header", title: "Header", content: "{{certificateTitle}}" },
      { id: "presentation", title: "Presentation", content: "This is to certify that" },
      { id: "recipient", title: "Recipient", content: "{{recipientName}}" },
      { id: "achievement", title: "Achievement", content: "{{achievement}}" },
      { id: "footer", title: "Footer", content: "{{issuingOrganization}}\n{{issueDate}}\n\n{{signatoryName}}\n{{signatoryTitle}}\n\nCertificate #: {{certificateNumber}}" },
    ],
    settings: {
      fontSize: 14,
      fontFamily: "Georgia",
      marginTop: 1.5,
      marginBottom: 1.5,
      marginLeft: 1.5,
      marginRight: 1.5,
      lineSpacing: 1.8,
    },
  },
  {
    id: "syllabus",
    name: "Syllabus",
    type: "syllabus",
    description: "Academic course syllabus template",
    icon: "GraduationCap",
    color: "from-indigo-500 to-violet-500",
    placeholders: [
      { key: "courseName", label: "Course Name", type: "text", required: true },
      { key: "courseCode", label: "Course Code", type: "text", required: true },
      { key: "semester", label: "Semester/Term", type: "text", required: true },
      { key: "year", label: "Academic Year", type: "text", required: true },
      { key: "credits", label: "Credit Hours", type: "number", required: true },
      { key: "instructorName", label: "Instructor Name", type: "text", required: true },
      { key: "instructorEmail", label: "Instructor Email", type: "email", required: true },
      { key: "instructorPhone", label: "Instructor Phone", type: "text" },
      { key: "officeHours", label: "Office Hours", type: "text" },
      { key: "officeLocation", label: "Office Location", type: "text" },
      { key: "classSchedule", label: "Class Schedule", type: "text", required: true },
      { key: "classLocation", label: "Class Location", type: "text" },
      { key: "courseDescription", label: "Course Description", type: "textarea", required: true },
      { key: "prerequisites", label: "Prerequisites", type: "textarea" },
      { key: "learningObjectives", label: "Learning Objectives", type: "textarea", required: true },
      { key: "requiredTextbooks", label: "Required Textbooks", type: "textarea" },
      { key: "recommendedReadings", label: "Recommended Readings", type: "textarea" },
      { key: "gradingPolicy", label: "Grading Policy", type: "textarea", required: true },
      { key: "assignmentsBreakdown", label: "Assignments Breakdown", type: "textarea" },
      { key: "weeklySchedule", label: "Weekly Schedule/Topics", type: "textarea", required: true },
      { key: "attendancePolicy", label: "Attendance Policy", type: "textarea" },
      { key: "academicIntegrity", label: "Academic Integrity Policy", type: "textarea" },
      { key: "accommodations", label: "Disability Accommodations", type: "textarea" },
      { key: "additionalPolicies", label: "Additional Policies", type: "textarea" },
    ],
    sections: [
      { 
        id: "header", 
        title: "Course Header", 
        content: "{{courseName}}\n{{courseCode}}\n{{semester}} {{year}}\nCredits: {{credits}}" 
      },
      { 
        id: "instructor", 
        title: "Instructor Information", 
        content: "Instructor: {{instructorName}}\nEmail: {{instructorEmail}}\nPhone: {{instructorPhone}}\nOffice: {{officeLocation}}\nOffice Hours: {{officeHours}}" 
      },
      { 
        id: "classInfo", 
        title: "Class Information", 
        content: "Schedule: {{classSchedule}}\nLocation: {{classLocation}}" 
      },
      { 
        id: "description", 
        title: "Course Description", 
        content: "{{courseDescription}}\n\nPrerequisites:\n{{prerequisites}}" 
      },
      { 
        id: "objectives", 
        title: "Learning Objectives", 
        content: "Upon successful completion of this course, students will be able to:\n{{learningObjectives}}" 
      },
      { 
        id: "materials", 
        title: "Course Materials", 
        content: "Required Textbooks:\n{{requiredTextbooks}}\n\nRecommended Readings:\n{{recommendedReadings}}" 
      },
      { 
        id: "grading", 
        title: "Grading", 
        content: "Grading Policy:\n{{gradingPolicy}}\n\nAssignments Breakdown:\n{{assignmentsBreakdown}}" 
      },
      { 
        id: "schedule", 
        title: "Course Schedule", 
        content: "{{weeklySchedule}}" 
      },
      { 
        id: "policies", 
        title: "Course Policies", 
        content: "Attendance Policy:\n{{attendancePolicy}}\n\nAcademic Integrity:\n{{academicIntegrity}}\n\nDisability Accommodations:\n{{accommodations}}\n\n{{additionalPolicies}}" 
      },
    ],
    settings: {
      fontSize: 11,
      fontFamily: "Arial",
      marginTop: 1,
      marginBottom: 1,
      marginLeft: 1,
      marginRight: 1,
      lineSpacing: 1.15,
    },
  },
];

export const getTemplateById = (id: string): PredefinedTemplate | undefined => {
  return predefinedTemplates.find((t) => t.id === id);
};

export const getTemplatesByType = (type: string): PredefinedTemplate[] => {
  return predefinedTemplates.filter((t) => t.type === type);
};
