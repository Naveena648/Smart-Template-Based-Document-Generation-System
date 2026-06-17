/**
 * Template Routes
 * API endpoints for template management
 */

const express = require('express');
const router = express.Router();
const templateController = require('../controllers/templateController');
const { verifyToken } = require('../middleware/auth');

// All template routes require authentication
router.use(verifyToken);

// Create a new template
router.post('/', templateController.createTemplate);

// Get all templates for the authenticated user
router.get('/', templateController.listTemplates);

// Get a specific template by ID
router.get('/:id', templateController.getTemplate);

// Update a template
router.put('/:id', templateController.updateTemplate);

// Delete a template
router.delete('/:id', templateController.deleteTemplate);

module.exports = router;
