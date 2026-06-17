const express = require('express');
const router = express.Router();
const {
  listDocuments,
  getDocumentById,
} = require('../controllers/unifiedDocumentsController');

// Public unified endpoints used by dashboard and editors.
router.get('/', listDocuments);
router.get('/:id', getDocumentById);

module.exports = router;
