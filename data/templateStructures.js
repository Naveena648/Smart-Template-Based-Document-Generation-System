/**
 * Template Structures
 * Predefined JSON schemas for all available templates
 * Each template includes all necessary fields and table structures
 */

const TEMPLATE_STRUCTURES = {
  resume: {
    id: "resume",
    name: "Resume",
    description: "Professional resume for job applications",
    fields: {
      fullName: {
        label: "Full Name",
        type: "text",
        value: "",
        required: true
      },
      contactInfo: {
        label: "Contact Information",
        type: "section",
        fields: {
          phone: { type: "text", label: "Phone", value: "" },
          email: { type: "email", label: "Email", value: "" },
          address: { type: "text", label: "Address", value: "" },
          linkedin: { type: "text", label: "LinkedIn URL", value: "" }
        }
      },
      careerObjective: {
        label: "Career Objective",
        type: "textarea",
        value: ""
      },
      education: {
        label: "Education",
        type: "table",
        headers: ["Degree", "Institution", "Year", "Percentage/CGPA"],
        rows: [
          ["", "", "", ""]
        ],
        columnWidths: [20, 30, 15, 20]
      },
      technicalSkills: {
        label: "Technical Skills",
        type: "textarea",
        value: "",
        hint: "Enter skills separated by commas"
      },
      projects: {
        label: "Projects",
        type: "textarea",
        value: "",
        hint: "List projects with descriptions"
      },
      workExperience: {
        label: "Work Experience",
        type: "table",
        headers: ["Job Title", "Company", "Duration", "Responsibilities"],
        rows: [
          ["", "", "", ""]
        ],
        columnWidths: [20, 20, 15, 35]
      },
      certifications: {
        label: "Certifications",
        type: "textarea",
        value: ""
      },
      achievements: {
        label: "Achievements",
        type: "textarea",
        value: ""
      },
      declaration: {
        label: "Declaration",
        type: "textarea",
        value: "I hereby declare that the above information is true to the best of my knowledge."
      },
      signature: {
        label: "Signature",
        type: "text",
        value: ""
      },
      date: {
        label: "Date",
        type: "date",
        value: new Date().toISOString().split('T')[0]
      }
    }
  },

  invoiceTemplate: {
    id: "invoice",
    name: "Invoice",
    description: "Professional invoice for billing",
    fields: {
      companyInfo: {
        label: "Company Information",
        type: "section",
        fields: {
          logo: { type: "text", label: "Logo URL", value: "" },
          name: { type: "text", label: "Company Name", value: "" },
          address: { type: "textarea", label: "Company Address", value: "" },
          email: { type: "email", label: "Email", value: "" },
          phone: { type: "text", label: "Phone", value: "" }
        }
      },
      invoiceNumber: {
        label: "Invoice Number",
        type: "text",
        value: "INV-001"
      },
      invoiceDate: {
        label: "Invoice Date",
        type: "date",
        value: new Date().toISOString().split('T')[0]
      },
      dueDate: {
        label: "Due Date",
        type: "date",
        value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      billTo: {
        label: "Bill To",
        type: "section",
        fields: {
          name: { type: "text", label: "Client Name", value: "" },
          address: { type: "textarea", label: "Client Address", value: "" },
          email: { type: "email", label: "Client Email", value: "" }
        }
      },
      shippingAddress: {
        label: "Shipping Address",
        type: "textarea",
        value: ""
      },
      items: {
        label: "Items",
        type: "table",
        headers: ["Item Name", "Quantity", "Unit Price", "Tax %", "Total"],
        rows: [
          ["", "1", "0.00", "0", "0.00"]
        ],
        columnWidths: [25, 15, 15, 12, 15]
      },
      subtotal: {
        label: "Subtotal",
        type: "currency",
        value: "0.00",
        readOnly: true
      },
      taxAmount: {
        label: "Tax Amount",
        type: "currency",
        value: "0.00",
        readOnly: true
      },
      grandTotal: {
        label: "Grand Total",
        type: "currency",
        value: "0.00",
        readOnly: true
      },
      paymentTerms: {
        label: "Payment Terms",
        type: "textarea",
        value: "Net 30 days"
      },
      bankDetails: {
        label: "Bank Details",
        type: "textarea",
        value: ""
      },
      signature: {
        label: "Authorized Signature",
        type: "text",
        value: ""
      }
    }
  },

  offerLetter: {
    id: "offer-letter",
    name: "Offer Letter",
    description: "Employment offer letter",
    fields: {
      companyInfo: {
        label: "Company Information",
        type: "section",
        fields: {
          logo: { type: "text", label: "Logo URL", value: "" },
          name: { type: "text", label: "Company Name", value: "" },
          address: { type: "textarea", label: "Company Address", value: "" }
        }
      },
      date: {
        label: "Date",
        type: "date",
        value: new Date().toISOString().split('T')[0]
      },
      candidateName: {
        label: "Candidate Name",
        type: "text",
        value: ""
      },
      candidateAddress: {
        label: "Candidate Address",
        type: "textarea",
        value: ""
      },
      subject: {
        label: "Subject",
        type: "text",
        value: "Offer of Employment"
      },
      salutation: {
        label: "Salutation",
        type: "text",
        value: "Dear [Candidate Name],"
      },
      bodyIntro: {
        label: "Opening Paragraph",
        type: "textarea",
        value: "We are pleased to offer you the position as mentioned below:"
      },
      jobRole: {
        label: "Job Role",
        type: "text",
        value: ""
      },
      salaryDetails: {
        label: "Salary Details",
        type: "section",
        fields: {
          ctc: { type: "currency", label: "CTC/Salary", value: "0.00" },
          frequency: { type: "text", label: "Payment Frequency", value: "Monthly" }
        }
      },
      joiningDate: {
        label: "Joining Date",
        type: "date",
        value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      termsAndConditions: {
        label: "Terms and Conditions",
        type: "textarea",
        value: "The above offer is subject to satisfactory verification of credentials and background check."
      },
      closingParagraph: {
        label: "Closing Paragraph",
        type: "textarea",
        value: "We look forward to your joining our team."
      },
      hrName: {
        label: "HR Name & Designation",
        type: "text",
        value: ""
      },
      signature: {
        label: "Authorized Signature",
        type: "text",
        value: ""
      }
    }
  },

  certificate: {
    id: "certificate",
    name: "Certificate",
    description: "Certificate of completion/achievement",
    fields: {
      organizationName: {
        label: "Organization Name",
        type: "text",
        value: ""
      },
      logo: {
        label: "Logo URL",
        type: "text",
        value: ""
      },
      certificateTitle: {
        label: "Certificate Title",
        type: "text",
        value: "Certificate of Completion"
      },
      recipientName: {
        label: "Recipient Name",
        type: "text",
        value: ""
      },
      courseName: {
        label: "Course/Event Name",
        type: "text",
        value: ""
      },
      duration: {
        label: "Duration",
        type: "text",
        value: ""
      },
      date: {
        label: "Date",
        type: "date",
        value: new Date().toISOString().split('T')[0]
      },
      signature: {
        label: "Authorized Signature",
        type: "text",
        value: ""
      },
      registrationNumber: {
        label: "Registration Number",
        type: "text",
        value: ""
      }
    }
  },

  report: {
    id: "report",
    name: "Report",
    description: "Professional report template",
    fields: {
      title: {
        label: "Report Title",
        type: "text",
        value: ""
      },
      subtitle: {
        label: "Subtitle",
        type: "text",
        value: ""
      },
      preparedBy: {
        label: "Prepared By",
        type: "text",
        value: ""
      },
      submittedTo: {
        label: "Submitted To",
        type: "text",
        value: ""
      },
      institutionName: {
        label: "Institution Name",
        type: "text",
        value: ""
      },
      abstract: {
        label: "Abstract",
        type: "textarea",
        value: ""
      },
      tableOfContents: {
        label: "Table of Contents",
        type: "textarea",
        value: ""
      },
      chapter1: {
        label: "Chapter 1",
        type: "textarea",
        value: ""
      },
      chapter2: {
        label: "Chapter 2",
        type: "textarea",
        value: ""
      },
      chapter3: {
        label: "Chapter 3",
        type: "textarea",
        value: ""
      },
      conclusion: {
        label: "Conclusion",
        type: "textarea",
        value: ""
      },
      references: {
        label: "References",
        type: "textarea",
        value: ""
      }
    }
  },

  syllabus: {
    id: "syllabus",
    name: "Syllabus",
    description: "Course syllabus with page borders and structure",
    fields: {
      universityName: {
        label: "University Name",
        type: "text",
        value: ""
      },
      departmentName: {
        label: "Department Name",
        type: "text",
        value: ""
      },
      courseCode: {
        label: "Course Code",
        type: "text",
        value: ""
      },
      courseTitle: {
        label: "Course Title",
        type: "text",
        value: ""
      },
      credits: {
        label: "Credits",
        type: "number",
        value: "3"
      },
      objectives: {
        label: "Objectives",
        type: "textarea",
        value: ""
      },
      outcomes: {
        label: "Learning Outcomes",
        type: "textarea",
        value: ""
      },
      units: {
        label: "Course Units",
        type: "table",
        headers: ["Unit No", "Unit Title", "Topics", "Hours", "Textbooks", "References"],
        rows: [
          ["1", "", "", "6", "", ""]
        ],
        columnWidths: [8, 12, 20, 8, 26, 26]
      },
      evaluation: {
        label: "Evaluation Scheme",
        type: "table",
        headers: ["Assessment Method", "Weightage %"],
        rows: [
          ["Class Participation", "10"],
          ["Assignments", "20"],
          ["Mid Term Exam", "20"],
          ["Final Exam", "50"]
        ],
        columnWidths: [60, 40]
      },
      textbooks: {
        label: "Recommended Textbooks",
        type: "textarea",
        value: ""
      }
    }
  }
};

module.exports = TEMPLATE_STRUCTURES;
