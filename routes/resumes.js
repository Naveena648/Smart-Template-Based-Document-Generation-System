const express = require('express');
const router = express.Router();
const Resume = require('../models/Resume');

// POST /api/resumes - public, creates a resume
router.post('/', async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      address,
      objective,
      education,
      experience,
      skills,
      hobbies,
      customSections,
      fontFamily,
      fontSize,
      margin
    } = req.body;

    if (!fullName || !email || !phone) {
      return res.status(400).json({ error: 'fullName, email and phone are required' });
    }

    const resume = new Resume({
      fullName,
      email,
      phone,
      address: address || '',
      objective: objective || '',
      education: education || [],
      experience: experience || [],
      skills: skills || [],
      hobbies: hobbies || [],
      customSections: customSections || [],
      fontFamily: fontFamily || 'Times New Roman',
      fontSize: typeof fontSize === 'number' ? fontSize : 12,
      margin: typeof margin === 'number' ? margin : 1
    });

    const saved = await resume.save();
    res.status(201).json({ success: true, _id: saved._id, resume: saved });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save resume', details: err.message });
  }
});

// GET /api/resumes - list all resumes
router.get('/', async (req, res) => {
  try {
    const resumes = await Resume.find().sort({ createdAt: -1 });
    res.json({ success: true, count: resumes.length, resumes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch resumes', details: err.message });
  }
});

// GET /api/resumes/:id - get resume by id
router.get('/:id', async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch resume', details: err.message });
  }
});

module.exports = router;
