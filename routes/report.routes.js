const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const Template = require('../models/Template');

// Create report
router.post('/', async (req, res) => {
  try {
    const {
      title,
      subtitle,
      authorName,
      authorDesignation,
      organization,
      reportDate,
      executiveSummary,
      introduction,
      methodology,
      findings,
      conclusion,
      recommendations,
      references,
      templateName,
      userId,
      customSections
    } = req.body;

    if (!title) return res.status(400).json({ error: 'title is required' });
    if (!authorName) return res.status(400).json({ error: 'authorName is required' });

    const newReport = new Report({
      title,
      subtitle,
      authorName,
      authorDesignation,
      organization,
      reportDate: reportDate ? new Date(reportDate) : undefined,
      executiveSummary,
      introduction,
      methodology,
      findings,
      conclusion,
      recommendations,
      references,
      templateName,
      customSections: Array.isArray(customSections) ? customSections : []
    });

    const saved = await newReport.save();

    // Also create a Template entry so it appears under Templates
    try {
      const tmpl = new Template({
        userId: userId || null,
        templateType: 'report',
        title: title,
        content: {
          reportId: saved._id,
          title,
          subtitle,
          authorName,
          authorDesignation,
          organization,
          executiveSummary,
          introduction,
          methodology,
          findings,
          conclusion,
          recommendations,
          references
        },
        fontFamily: 'Times New Roman',
        fontSize: 14,
        margin: 1
      });
      await tmpl.save();
    } catch (err) {
      console.warn('Failed to create template mirror for report:', err && err.message ? err.message : err);
    }

    res.status(201).json({ message: 'Report created', data: saved });
  } catch (err) {
    console.error('Error creating report:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get all reports
router.get('/', async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json({ reports });
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get report by id
router.get('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json({ data: report });
  } catch (err) {
    console.error('Error fetching report:', err);
    res.status(500).json({ error: err.message });
  }
});

// Delete report by id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Report.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Report not found' });
    res.json({ message: 'Report deleted' });
  } catch (err) {
    console.error('Error deleting report:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
