const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const OfferLetter = require('../models/OfferLetter');

// configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// POST /api/offerletters - create a new offer letter
router.post('/', upload.single('resume'), async (req, res) => {
  try {
    const {
      fromName,
      fromAddress,
      toName,
      toAddress,
      position,
      salary,
      joiningDate,
      companyName,
      offerDate,
      cvDetails,
      templateName,
      customSections
    } = req.body;

    // body parser returns form-data fields as strings; customSections may be JSON
    let parsedSections = [];
    if (customSections) {
      if (typeof customSections === 'string') {
        try {
          parsedSections = JSON.parse(customSections);
        } catch (_e) {
          // fallback to empty
        }
      } else if (Array.isArray(customSections)) {
        parsedSections = customSections;
      }
    }

    if (!fromName || !fromAddress || !toName || !toAddress || !position || !salary || !joiningDate || !companyName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const offerData = {
      fromName,
      fromAddress,
      toName,
      toAddress,
      position,
      salary,
      joiningDate: new Date(joiningDate),
      companyName,
      offerDate: offerDate ? new Date(offerDate) : undefined,
      cvDetails: cvDetails || '',
      templateName: templateName || '',
      customSections: Array.isArray(parsedSections) ? parsedSections : []
    };

    if (req.file) {
      offerData.resume = req.file.path;
    }

    const offer = new OfferLetter(offerData);
    const saved = await offer.save();
    res.status(201).json({ success: true, offer: saved });
  } catch (err) {
    console.error('Error saving offer letter:', err);
    res.status(500).json({ error: 'Failed to save offer letter', details: err.message });
  }
});

// GET all offer letters
router.get('/', async (req, res) => {
  try {
    const offers = await OfferLetter.find().sort({ createdAt: -1 });
    res.json({ success: true, count: offers.length, offers });
  } catch (err) {
    console.error('Error fetching offer letters:', err);
    res.status(500).json({ error: 'Failed to fetch offer letters', details: err.message });
  }
});

// GET single offer letter by id
router.get('/:id', async (req, res) => {
  try {
    const offer = await OfferLetter.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ error: 'Offer letter not found' });
    }
    res.json({ success: true, offer });
  } catch (err) {
    console.error('Error fetching offer letter:', err);
    res.status(500).json({ error: 'Failed to fetch offer letter', details: err.message });
  }
});

// DELETE offer letter
router.delete('/:id', async (req, res) => {
  try {
    const result = await OfferLetter.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Offer letter not found' });
    }
    res.json({ success: true, message: 'Offer letter deleted' });
  } catch (err) {
    console.error('Error deleting offer letter:', err);
    res.status(500).json({ error: 'Failed to delete offer letter', details: err.message });
  }
});

module.exports = router;
