/**
 * Document Routes
 * API endpoints for document management and PDF generation
 */

const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');

// Create a new document (base)
router.post('/', documentController.createDocument);
// Alias for compatibility / explicit save endpoint
// POST /api/documents/save -> behaves exactly like POST /
router.post('/save', documentController.createDocument);

// Get all documents for the authenticated user
router.get('/', documentController.listDocuments);

// Get a specific document by ID
router.get('/:id', documentController.getDocument);

// Update a document
router.put('/:id', documentController.updateDocument);

// Delete a document
router.delete('/:id', documentController.deleteDocument);

// Generate PDF for a document
router.post('/:id/generate-pdf', documentController.generatePDF);

// Save table changes for a template section (legacy)
router.post('/update', documentController.updateDocumentSectionTable);

module.exports = router;
