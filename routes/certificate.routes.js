const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');

// Create certificate (public - no authentication)
router.post('/', async (req, res) => {
  try {
    const {
      certificateId,
      recipientName,
      courseName,
      issuedDate,
      issuerName,
      description,
      fontFamily,
      fontSize,
      margin,
      customSections
    } = req.body;

    if (!certificateId) {
      return res.status(400).json({ error: 'certificateId is required' });
    }

    if (!recipientName) {
      return res.status(400).json({ error: 'recipientName is required' });
    }

    const cert = new Certificate({
      certificateId,
      recipientName,
      courseName: courseName || '',
      issuedDate: issuedDate || '',
      issuerName: issuerName || '',
      description: description || '',
      fontFamily: fontFamily || 'Times New Roman',
      fontSize: typeof fontSize === 'number' ? fontSize : 20,
      margin: typeof margin === 'number' ? margin : 1,
      customSections: Array.isArray(customSections) ? customSections : []
    });

    const saved = await cert.save();
    res.status(201).json({ message: 'Certificate created', data: saved });
  } catch (err) {
    console.error('Error creating certificate:', err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Certificate ID already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Get all certificates
router.get('/', async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ createdAt: -1 });
    res.json({ data: certificates });
  } catch (err) {
    console.error('Error fetching certificates:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get certificate by ID
router.get('/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }
    res.json({ data: certificate });
  } catch (err) {
    console.error('Error fetching certificate:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
