/**
 * Document Controller
 * Handles document CRUD operations and PDF generation
 */

const documentModel = require('../models/documentModel');
const { ObjectId } = require('mongodb');
const PDFDocument = require('pdfkit');
const { Packer, Document, Paragraph, Table, TableRow, TableCell, WidthType, BorderStyle } = require('docx');
const fs = require('fs');
const path = require('path');

function toObjectId(value) {
  if (!value) return null;
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

/**
 * Create a new document
 * POST /api/documents
 * body: { templateType, documentName, documentData }
 */
async function createDocument(req, res) {
  try {
    console.log('\n========== CREATE DOCUMENT REQUEST ==========');
    console.log('📥 [DocumentController] Received request body:', Object.keys(req.body));
    
    const userId = req.userId || req.user?.id;
    console.log('📥 [DocumentController] UserId extracted:', userId, 'Type:', typeof userId);
    
    if (!userId) {
      console.error('❌ [DocumentController] No userId found in request');
      return res.status(401).json({ error: 'Unauthorized: No user ID found' });
    }

    const { templateType, documentName, documentData } = req.body;
    console.log('📥 [DocumentController] Extracted fields:', {
      templateType,
      documentName,
      hasDocumentData: !!documentData,
      documentDataSize: documentData ? JSON.stringify(documentData).length : 0
    });

    // Validation
    if (!templateType) {
      console.error('❌ [DocumentController] Missing templateType');
      return res.status(400).json({ error: 'Missing required field: templateType' });
    }
    
    if (!documentData) {
      console.error('❌ [DocumentController] Missing documentData');
      return res.status(400).json({ error: 'Missing required field: documentData' });
    }

    // Convert userId to ObjectId
    const userObjectId = toObjectId(userId);
    console.log('📥 [DocumentController] ObjectId conversion:', {
      original: userId,
      converted: userObjectId?.toString(),
      isValid: !!userObjectId
    });

    if (!userObjectId) {
      console.error('❌ [DocumentController] Failed to convert userId to ObjectId');
      return res.status(400).json({ error: 'Invalid user ID format' });
    }

    // Call model to create document
    console.log('📝 [DocumentController] Calling documentModel.create()...');
    const result = await documentModel.create({
      userId: userObjectId,
      templateType,
      documentName: documentName || `${templateType}_${Date.now()}`,
      documentData
    });

    console.log('✅ [DocumentController] Document created successfully');
    console.log('✅ [DocumentController] Insert result:', {
      acknowledged: result.acknowledged,
      insertedId: result.insertedId?.toString(),
      insertedCount: result.insertedCount
    });

    const responsePayload = {
      message: 'Document created successfully',
      documentId: result.insertedId?.toString(),
      document: {
        _id: result.insertedId?.toString(),
        templateType,
        documentName: documentName || `${templateType}_${Date.now()}`,
        createdAt: new Date()
      }
    };

    console.log('📤 [DocumentController] Sending response:', responsePayload);
    console.log('========== END CREATE DOCUMENT ==========\n');

    res.status(201).json(responsePayload);
  } catch (err) {
    console.error('❌ [DocumentController] createDocument error:', err.message);
    console.error('❌ [DocumentController] Full error:', err);
    console.error('========== END CREATE DOCUMENT (ERROR) ==========\n');
    
    res.status(500).json({ 
      error: 'Failed to save document to database', 
      details: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  }
}

/**
 * Get all documents for the authenticated user
 * GET /api/documents
 */
async function listDocuments(req, res) {
  try {
    const userId = req.userId || req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    console.log('📋 [DocumentController] Fetching documents for userId:', userId);
    
    const documents = await documentModel.findByUserId(userId);
    
    console.log('✅ [DocumentController] Retrieved documents:', documents.length);
    
    const responsePayload = {
      count: documents.length,
      documents: documents.map(doc => ({
        _id: doc._id?.toString(),
        templateType: doc.templateType,
        documentName: doc.documentName,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt
      }))
    };

    res.json(responsePayload);
  } catch (err) {
    console.error('❌ [DocumentController] listDocuments error:', err.message);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
}

/**
 * Get a specific document by ID
 * GET /api/documents/:id
 */
async function getDocument(req, res) {
  try {
    const userId = req.userId || req.user?.id;
    const documentId = req.params.id;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!documentId) return res.status(400).json({ error: 'Document ID required' });

    const document = await documentModel.findById(documentId);
    if (!document) return res.status(404).json({ error: 'Document not found' });

    // Verify ownership
    if (document.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(document);
  } catch (err) {
    console.error('getDocument error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
}

/**
 * Update a document
 * PUT /api/documents/:id
 * body: { documentName?, documentData? }
 */
async function updateDocument(req, res) {
  try {
    const userId = req.userId || req.user?.id;
    const documentId = req.params.id;
    const { documentName, documentData } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!documentId) return res.status(400).json({ error: 'Document ID required' });
    if (!documentName && !documentData) {
      return res.status(400).json({ error: 'At least one field (documentName or documentData) is required' });
    }

    const document = await documentModel.findById(documentId);
    if (!document) return res.status(404).json({ error: 'Document not found' });

    // Verify ownership
    if (document.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updateData = {
      documentName: documentName || document.documentName,
      documentData: documentData || document.documentData
    };

    await documentModel.update(documentId, updateData);

    res.json({
      message: 'Document updated successfully',
      documentId,
      updatedAt: new Date()
    });
  } catch (err) {
    console.error('updateDocument error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
}

/**
 * Delete a document
 * DELETE /api/documents/:id
 */
async function deleteDocument(req, res) {
  try {
    const userId = req.userId || req.user?.id;
    const documentId = req.params.id;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!documentId) return res.status(400).json({ error: 'Document ID required' });

    const document = await documentModel.findById(documentId);
    if (!document) return res.status(404).json({ error: 'Document not found' });

    // Verify ownership
    if (document.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await documentModel.deleteDocument(documentId);

    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error('deleteDocument error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
}

/**
 * Update document section table (legacy endpoint)
 * POST /api/documents/update
 * body: { templateId, sectionId, table }
 */
async function updateDocumentSectionTable(req, res) {
  try {
    const userId = req.userId || req.user?.id;
    const { documentId, sectionId, table } = req.body;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!documentId || !sectionId || !table) {
      return res.status(400).json({ error: 'Missing parameters' });
    }

    const document = await documentModel.findById(documentId);
    if (!document) return res.status(404).json({ error: 'Document not found' });

    if (document.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const documentData = document.documentData || {};
    const updatedData = {
      ...documentData,
      [sectionId]: { ...documentData[sectionId], table }
    };

    await documentModel.update(documentId, { documentData: updatedData });

    res.json({ message: 'Section table updated' });
  } catch (err) {
    console.error('updateDocumentSectionTable error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Generate PDF for a document
 * POST /api/documents/:id/generate-pdf
 * Returns PDF as file download
 */
async function generatePDF(req, res) {
  try {
    const userId = req.userId || req.user?.id;
    const documentId = req.params.id;

    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!documentId) return res.status(400).json({ error: 'Document ID required' });

    let document = await documentModel.findById(documentId);

    // If not found in documents collection, try templates collection
    let templateRecord = null;
    if (!document) {
      try {
        const Template = require('../models/Template');
        templateRecord = await Template.findById(documentId).lean();
        if (!templateRecord) return res.status(404).json({ error: 'Document not found' });
        // normalize to expected shape
        document = {
          _id: templateRecord._id,
          userId: templateRecord.userId,
          templateType: templateRecord.templateType,
          documentName: templateRecord.title,
          documentData: templateRecord.content,
          fontFamily: templateRecord.fontFamily,
          fontSize: templateRecord.fontSize,
          margin: templateRecord.margin
        };
      } catch (e) {
        console.warn('Failed to lookup Template model for PDF generation fallback:', e && e.message ? e.message : e);
      }
    }

    if (!document) return res.status(404).json({ error: 'Document not found' });

    if (document.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const templateType = document.templateType;
    const documentData = document.documentData;

    // Prepare PDF options (font/margin/size) from either template record or document fields
    const pdfOptions = {
      fontFamily: document.fontFamily || (documentData && documentData.fontFamily) || 'Helvetica',
      fontSize: document.fontSize || (documentData && documentData.fontSize) || 12,
      margin: document.margin || (documentData && documentData.margin) || 1
    };

    // Generate PDF based on template type
    let pdf;
    switch (templateType) {
      case 'resume':
        pdf = generateResumePDF(documentData, pdfOptions);
        break;
      case 'invoice':
        pdf = generateInvoicePDF(documentData, pdfOptions);
        break;
      case 'offer-letter':
        pdf = generateOfferLetterPDF(documentData, pdfOptions);
        break;
      case 'certificate':
        pdf = generateCertificatePDF(documentData, pdfOptions);
        break;
      case 'report':
        pdf = generateReportPDF(documentData, pdfOptions);
        break;
      case 'syllabus':
        pdf = generateSyllabusPDF(documentData, pdfOptions);
        break;
      default:
        return res.status(400).json({ error: 'Unknown template type' });
    }

    // Set response headers
    const filename = `${document.documentName || templateType}_${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Send PDF
    pdf.pipe(res);
  } catch (err) {
    console.error('generatePDF error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
}

/**
 * PDF Generation Functions
 */

function generateResumePDF(data, options = {}) {
  const marginPts = (options.margin || 1) * 72;
  const baseFontSize = options.fontSize || 12;

  const fontMap = {
    'Times New Roman': 'Times-Roman',
    'Arial': 'Helvetica',
    'Helvetica': 'Helvetica',
    'Calibri': 'Helvetica',
    'Georgia': 'Times-Roman',
    'Verdana': 'Helvetica'
  };

  const baseFont = fontMap[options.fontFamily] || 'Helvetica';
  const boldFont = baseFont === 'Times-Roman' ? 'Times-Bold' : `${baseFont}-Bold`;

  const doc = new PDFDocument({ margin: marginPts });

  // Title
  doc.fontSize(baseFontSize + 6).font(boldFont).text(data.fullName || 'Your Name', { align: 'center' });
  doc.fontSize(baseFontSize - 2).font(baseFont).text(
    [data.contactInfo?.email, data.contactInfo?.phone, data.contactInfo?.address].filter(Boolean).join(' • '),
    { align: 'center' }
  );
  doc.moveDown(0.5);

  // Career Objective
  if (data.careerObjective) {
    doc.fontSize(baseFontSize + 0).font(boldFont).text('Career Objective');
    doc.fontSize(baseFontSize).font(baseFont).text(data.careerObjective);
    doc.moveDown(0.5);
  }

  // Education
  if (data.education) {
    doc.fontSize(baseFontSize + 0).font(boldFont).text('Education');
    if (data.education.rows && Array.isArray(data.education.rows)) {
      data.education.rows.forEach(row => {
        if (row && row[0]) {
          doc.fontSize(baseFontSize).font(boldFont).text(row[0]);
          doc.fontSize(baseFontSize - 1).font(baseFont).text(`${row[1]} • ${row[2]} • ${row[3]}`);
        }
      });
    }
    doc.moveDown(0.5);
  }

  // Technical Skills
  if (data.technicalSkills) {
    doc.fontSize(baseFontSize + 0).font(boldFont).text('Technical Skills');
    doc.fontSize(baseFontSize).font(baseFont).text(data.technicalSkills);
    doc.moveDown(0.5);
  }

  // Work Experience
  if (data.workExperience) {
    doc.fontSize(baseFontSize + 0).font(boldFont).text('Work Experience');
    if (data.workExperience.rows && Array.isArray(data.workExperience.rows)) {
      data.workExperience.rows.forEach(row => {
        if (row && row[0]) {
          doc.fontSize(baseFontSize).font(boldFont).text(row[0]);
          doc.fontSize(baseFontSize - 1).font(baseFont).text(`${row[1]} • ${row[2]}`);
          doc.fontSize(baseFontSize - 1).font(baseFont).text(row[3]);
        }
      });
    }
    doc.moveDown(0.5);
  }

  // Certifications
  if (data.certifications) {
    doc.fontSize(baseFontSize + 0).font(boldFont).text('Certifications');
    doc.fontSize(baseFontSize).font(baseFont).text(data.certifications);
    doc.moveDown(0.5);
  }

  // Declaration and signature
  doc.moveDown(1);
  doc.fontSize(baseFontSize).font(baseFont).text(data.declaration || '');
  doc.moveDown(1);
  doc.text(data.signature || 'Signature: ________________');
  doc.text(`Date: ${data.date || new Date().toLocaleDateString()}`);

  return doc;
}

function generateInvoicePDF(data, options = {}) {
  const marginPts = (options.margin || 1) * 72;
  const baseFontSize = options.fontSize || 12;

  const fontMap = {
    'Times New Roman': 'Times-Roman',
    'Arial': 'Helvetica',
    'Helvetica': 'Helvetica',
    'Calibri': 'Helvetica',
    'Georgia': 'Times-Roman',
    'Verdana': 'Helvetica'
  };

  const baseFont = fontMap[options.fontFamily] || 'Helvetica';
  const boldFont = baseFont === 'Times-Roman' ? 'Times-Bold' : `${baseFont}-Bold`;

  const doc = new PDFDocument({ margin: marginPts });

  // Company Header
  doc.fontSize(baseFontSize + 2).font(boldFont).text(data.companyInfo?.name || 'Company Name', { align: 'left' });
  doc.fontSize(baseFontSize - 3).font(baseFont).text(data.companyInfo?.address || '', { align: 'left' });
  doc.text(data.companyInfo?.email || '');
  doc.text(data.companyInfo?.phone || '');

  doc.moveDown(0.5);
  doc.fontSize(baseFontSize + 4).font(boldFont).text('INVOICE', { align: 'right' });

  // Invoice details
  doc.fontSize(baseFontSize - 3).font(baseFont);
  doc.text(`Invoice #: ${data.invoiceNumber}`, { align: 'right' });
  doc.text(`Date: ${data.invoiceDate}`, { align: 'right' });
  doc.text(`Due: ${data.dueDate}`, { align: 'right' });

  doc.moveDown(1);

  // Bill To
  doc.fontSize(baseFontSize).font(boldFont).text('Bill To:');
  doc.fontSize(baseFontSize - 1).font(baseFont);
  doc.text(data.billTo?.name || '');
  doc.text(data.billTo?.address || '');
  doc.text(data.billTo?.email || '');

  doc.moveDown(1);

  // Items table header
  const y = doc.y;
  doc.fontSize(baseFontSize - 1).font(boldFont);
  doc.text('Item', 50);
  doc.text('Qty', 250);
  doc.text('Price', 300);
  doc.text('Tax %', 350);
  doc.text('Total', 400, y);

  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(0.3);

  // Items
  doc.font(baseFont).fontSize(baseFontSize - 2);
  let subtotal = 0;
  let totalTax = 0;
  doc.text('Tax Amount:', 350);
  doc.text(`$${totalTax.toFixed(2)}`, 400, doc.y - 12);

  doc.moveDown(0.3);
  doc.fontSize(12).font('Helvetica-Bold').text('Grand Total:', 350);
  doc.text(`$${(subtotal + totalTax).toFixed(2)}`, 400, doc.y - 14);

  doc.moveDown(1);
  doc.fontSize(9).font('Helvetica').text('Payment Terms:', { underline: true });
  doc.text(data.paymentTerms || 'Net 30 days');

  doc.moveDown(0.5);
  doc.text('Bank Details:', { underline: true });
  doc.text(data.bankDetails || 'Bank information here');

  doc.moveDown(1);
  doc.text(`Authorized Signature: ${data.signature || '_________________'}`);

  // append custom sections
  if (Array.isArray(data.customSections) && data.customSections.length) {
    doc.addPage();
    data.customSections.forEach(sec => {
      doc.moveDown(1);
      doc.fontSize(baseFontSize + 2).font(boldFont).text(sec.title || '');
      doc.moveDown(0.5);
      doc.fontSize(baseFontSize).font(baseFont).text(sec.content || '');
    });
  }

  return doc;
}

function generateOfferLetterPDF(data) {
  const doc = new PDFDocument({ margin: 50 });

  // Company Info
  if (data.companyInfo?.name) {
    doc.fontSize(14).font('Helvetica-Bold').text(data.companyInfo.name, { align: 'center' });
  }
  if (data.companyInfo?.address) {
    doc.fontSize(9).font('Helvetica').text(data.companyInfo.address, { align: 'center' });
  }

  doc.moveDown(1);

  // Date
  doc.fontSize(10).font('Helvetica').text(`Date: ${data.date || new Date().toLocaleDateString()}`);

  doc.moveDown(0.5);

  // Candidate address
  if (data.candidateName) {
    doc.text(data.candidateName);
  }
  if (data.candidateAddress) {
    doc.text(data.candidateAddress);
  }

  doc.moveDown(1);

  // Subject
  doc.fontSize(11).font('Helvetica-Bold').text(data.subject || 'Offer of Employment');

  doc.moveDown(0.5);

  // Salutation
  doc.fontSize(10).font('Helvetica').text(data.salutation || 'Dear Candidate,');

  doc.moveDown(0.5);

  // Body
  doc.text(data.bodyIntro || '');
  doc.moveDown(0.5);

  // Job Role
  if (data.jobRole) {
    doc.font('Helvetica-Bold').text('Position: ').font('Helvetica').text(data.jobRole, { continued: true });
  }

  // Salary
  doc.moveDown(0.5);
  if (data.salaryDetails?.ctc) {
    doc.font('Helvetica-Bold').text('Salary: ').font('Helvetica')
      .text(`${data.salaryDetails.ctc} ${data.salaryDetails.frequency}`, { continued: true });
  }

  // Joining Date
  doc.moveDown(0.5);
  if (data.joiningDate) {
    doc.font('Helvetica-Bold').text('Joining Date: ').font('Helvetica').text(data.joiningDate, { continued: true });
  }

  // Terms and Conditions
  doc.moveDown(1);
  doc.font('Helvetica-Bold').text('Terms and Conditions:');
  doc.font('Helvetica').text(data.termsAndConditions || '');

  // Closing
  doc.moveDown(1);
  doc.text(data.closingParagraph || '');

  // HR details
  doc.moveDown(1);
  doc.text(data.hrName || 'HR Department');
  doc.moveDown(0.5);
  doc.text(`Signature: ${data.signature || '_________________'}`);

  // append any custom sections
  if (Array.isArray(data.customSections) && data.customSections.length) {
    data.customSections.forEach(sec => {
      doc.addPage();
      doc.fontSize(12).font('Helvetica-Bold').text(sec.title || '', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica').text(sec.content || '');
    });
  }

  return doc;
}

function generateCertificatePDF(data) {
  const doc = new PDFDocument({ margin: 60, size: 'A4' });

  // Decorative border
  doc.rect(30, 30, 540, 750).stroke();
  doc.rect(35, 35, 530, 740).stroke();

  doc.moveDown(3);

  // Organization Name
  if (data.organizationName) {
    doc.fontSize(12).font('Helvetica-Bold').text(data.organizationName, { align: 'center' });
  }

  doc.moveDown(2);

  // Certificate Title
  doc.fontSize(24).font('Helvetica-Bold').text(data.certificateTitle || 'Certificate of Achievement', { align: 'center' });

  doc.moveDown(2);

  // Main text
  doc.fontSize(12).font('Helvetica').text('This is to certify that', { align: 'center' });

  doc.moveDown(0.5);

  // Recipient Name
  if (data.recipientName) {
    doc.fontSize(20).font('Helvetica-Bold').text(data.recipientName, { align: 'center', underline: true });
  }

  doc.moveDown(0.5);

  // Course details
  doc.fontSize(12).font('Helvetica').text('has successfully completed the course', { align: 'center' });
  if (data.courseName) {
    doc.fontSize(14).font('Helvetica-Bold').text(data.courseName, { align: 'center', underline: true });
  }

  if (data.duration) {
    doc.fontSize(11).font('Helvetica').text(`Duration: ${data.duration}`, { align: 'center' });
  }

  doc.moveDown(2);

  // Date
  if (data.date) {
    doc.fontSize(10).font('Helvetica').text(`Date: ${data.date}`, { align: 'center' });
  }

  doc.moveDown(2.5);

  // Signature
  const sigX = 100;
  const regX = 400;

  doc.fontSize(8).font('Helvetica').text('_________________________', sigX, 580);
  doc.text('Authorized Signature', sigX, 595, { width: 100, align: 'center' });

  if (data.registrationNumber) {
    doc.text('_________________________', regX, 580);
    doc.text(`Registration: ${data.registrationNumber}`, regX, 595, { width: 120, align: 'center' });
  }

  // append custom sections
  if (Array.isArray(data.customSections) && data.customSections.length) {
    data.customSections.forEach(sec => {
      doc.addPage();
      doc.fontSize(12).font('Helvetica-Bold').text(sec.title || '');
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica').text(sec.content || '');
    });
  }

  return doc;
}

function generateReportPDF(data) {
  const doc = new PDFDocument({ margin: 50 });

  // Title Page
  doc.fontSize(20).font('Helvetica-Bold').text(data.title || 'Report Title', { align: 'center' });
  doc.moveDown(0.5);

  if (data.subtitle) {
    doc.fontSize(14).font('Helvetica').text(data.subtitle, { align: 'center' });
  }

  doc.moveDown(3);

  doc.fontSize(10).font('Helvetica');
  if (data.preparedBy) doc.text(`Prepared By: ${data.preparedBy}`);
  if (data.submittedTo) doc.text(`Submitted To: ${data.submittedTo}`);
  if (data.institutionName) doc.text(`Institution: ${data.institutionName}`);

  doc.addPage();

  // Abstract
  if (data.abstract) {
    doc.fontSize(12).font('Helvetica-Bold').text('Abstract');
    doc.fontSize(10).font('Helvetica').text(data.abstract);
    doc.moveDown(1);
  }

  // Table of Contents
  if (data.tableOfContents) {
    doc.fontSize(12).font('Helvetica-Bold').text('Table of Contents');
    doc.fontSize(10).font('Helvetica').text(data.tableOfContents);
    doc.moveDown(1);
  }

  // Chapters
  [1, 2, 3].forEach(num => {
    const chapterKey = `chapter${num}`;
    if (data[chapterKey]) {
      doc.fontSize(12).font('Helvetica-Bold').text(`Chapter ${num}`);
      doc.fontSize(10).font('Helvetica').text(data[chapterKey]);
      doc.moveDown(0.8);
    }
  });

  // Conclusion
  if (data.conclusion) {
    doc.fontSize(12).font('Helvetica-Bold').text('Conclusion');
    doc.fontSize(10).font('Helvetica').text(data.conclusion);
    doc.moveDown(1);
  }

  // References
  if (data.references) {
    doc.fontSize(12).font('Helvetica-Bold').text('References');
    doc.fontSize(10).font('Helvetica').text(data.references);
  }

  // append custom sections
  if (Array.isArray(data.customSections) && data.customSections.length) {
    data.customSections.forEach(sec => {
      doc.addPage();
      doc.fontSize(12).font('Helvetica-Bold').text(sec.title || '');
      doc.fontSize(10).font('Helvetica').text(sec.content || '');
    });
  }

  // Footer
  doc.fontSize(8).font('Helvetica').text(`Page [1-${doc.bufferedPageRange().count}]`, 50, 750, { align: 'center' });

  return doc;
}

function generateSyllabusPDF(data) {
  const doc = new PDFDocument({ margin: 40 });

  // Page borders
  doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke();

  // University details centered at top
  if (data.universityName) {
    doc.fontSize(12).font('Helvetica-Bold').text(data.universityName, { align: 'center' });
  }
  if (data.departmentName) {
    doc.fontSize(10).font('Helvetica').text(data.departmentName, { align: 'center' });
  }

  doc.moveDown(0.5);

  // Course details
  doc.fontSize(11).font('Helvetica-Bold').text('COURSE SYLLABUS');
  doc.moveDown(0.5);

  doc.fontSize(10).font('Helvetica-Bold').text('Course Code: ').font('Helvetica').text(data.courseCode || '', { continued: true });
  doc.moveDown(0.3);

  doc.font('Helvetica-Bold').text('Course Title: ').font('Helvetica').text(data.courseTitle || '', { continued: true });
  doc.moveDown(0.3);

  doc.font('Helvetica-Bold').text('Credits: ').font('Helvetica').text(data.credits || '3', { continued: true });
  doc.moveDown(0.7);

  // Objectives
  if (data.objectives) {
    doc.fontSize(11).font('Helvetica-Bold').text('Objectives');
    doc.fontSize(9).font('Helvetica').text(data.objectives);
    doc.moveDown(0.5);
  }

  // Outcomes
  if (data.outcomes) {
    doc.fontSize(11).font('Helvetica-Bold').text('Learning Outcomes');
    doc.fontSize(9).font('Helvetica').text(data.outcomes);
    doc.moveDown(0.5);
  }

  // Units table
  if (data.units && data.units.rows) {
    doc.fontSize(11).font('Helvetica-Bold').text('Course Content - Unit-wise Breakdown');
    doc.moveDown(0.3);
    doc.fontSize(8).font('Helvetica');

    // Simple table printing
    const headers = data.units.headers || ['Unit No', 'Unit Title', 'Topics', 'Hours', 'Textbooks', 'References'];
    const rows = data.units.rows || [];

    doc.text('Unit | Title | Topics | Hours | Textbooks | References', { underline: true });
    rows.forEach(row => {
      if (row && row[0]) {
        doc.text(`${row[0] || ''} | ${row[1] || ''} | ${row[2] || ''} | ${row[3] || ''} | ${row[4] || ''} | ${row[5] || ''}`);
      }
    });
    doc.moveDown(0.5);
  }

  // Evaluation
  if (data.evaluation && data.evaluation.rows) {
    doc.fontSize(11).font('Helvetica-Bold').text('Evaluation Scheme');
    doc.fontSize(8).font('Helvetica');
    doc.text('Assessment Method | Weightage %', { underline: true });
    data.evaluation.rows.forEach(row => {
      if (row) {
        doc.text(`${row[0] || ''} | ${row[1] || ''}%`);
      }
    });
    doc.moveDown(0.5);
  }

  // Textbooks
  if (data.textbooks) {
    doc.fontSize(11).font('Helvetica-Bold').text('Recommended Textbooks');
    doc.fontSize(9).font('Helvetica').text(data.textbooks);
  }

  // custom sections
  if (Array.isArray(data.customSections) && data.customSections.length) {
    data.customSections.forEach(sec => {
      doc.addPage();
      doc.fontSize(12).font('Helvetica-Bold').text(sec.title || '');
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica').text(sec.content || '');
    });
  }

  return doc;
}

module.exports = {
  createDocument,
  listDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
  updateDocumentSectionTable,
  generatePDF
};
