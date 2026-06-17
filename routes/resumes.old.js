/**
 * Resume Routes
 * Public API endpoints for resume management (no authentication required)
 */

const express = require('express');
const router = express.Router();
const Resume = require('../models/Resume');

/**
 * POST /api/resumes
 * Create a new resume
 * No authentication required
 */
router.post('/', async (req, res) => {
  try {
    console.log('\n========== CREATE RESUME ==========');
    console.log('📥 [ResumeRoute] Body received:', Object.keys(req.body));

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
      fontFamily,
      fontSize,
      margin
    } = req.body;

    // Validate required fields
    if (!fullName || !email || !phone) {
      console.error('❌ [ResumeRoute] Missing required fields');
      return res.status(400).json({
        error: 'Missing required fields: fullName, email, phone are required'
      });
    }

    // Create resume document
    const newResume = new Resume({
      fullName,
      email,
      phone,
      address: address || '',
      objective: objective || '',
      education: education || [],
      experience: experience || [],
      skills: skills || [],
      hobbies: hobbies || [],
      fontFamily: fontFamily || 'Times New Roman',
      fontSize: typeof fontSize === 'number' ? fontSize : 12,
      margin: typeof margin === 'number' ? margin : 1
    });

    console.log('💾 [ResumeRoute] Saving resume to MongoDB...');
    const savedResume = await newResume.save();

    console.log('✅ [ResumeRoute] Resume saved successfully!');
    console.log('✅ [ResumeRoute] Saved ID:', savedResume._id);
    console.log('========== END CREATE RESUME ==========\n');

    res.status(201).json({
      success: true,
      message: 'Resume saved successfully',
      _id: savedResume._id,
      resume: savedResume
    });
  } catch (err) {
    console.error('❌ [ResumeRoute] Error:', err.message);
    console.error('========== END CREATE RESUME (ERROR) ==========\n');

    res.status(500).json({
      error: 'Failed to save resume',
      details: err.message
    });
  }
});

/**
 * GET /api/resumes
 * Get all resumes
 * No authentication required
 */
router.get('/', async (req, res) => {
  try {
    console.log('\n========== GET ALL RESUMES ==========');

    const resumes = await Resume.find().sort({ createdAt: -1 });

    console.log('✅ [ResumeRoute] Retrieved', resumes.length, 'resumes');
    console.log('========== END GET ALL RESUMES ==========\n');

    res.json({
      success: true,
      count: resumes.length,
      resumes: resumes
    });
  } catch (err) {
    console.error('❌ [ResumeRoute] Error:', err.message);
    console.error('========== END GET ALL RESUMES (ERROR) ==========\n');

    res.status(500).json({
      error: 'Failed to fetch resumes',
      details: err.message
    });
  }
});

/**
 * GET /api/resumes/:id
 * Get a specific resume by ID
 * No authentication required
 */
router.get('/:id', async (req, res) => {
  try {
    console.log('\n========== GET RESUME BY ID ==========');
    const { id } = req.params;

    console.log('📋 [ResumeRoute] Fetching resume with ID:', id);

    const resume = await Resume.findById(id);

    if (!resume) {
      console.error('❌ [ResumeRoute] Resume not found');
      return res.status(404).json({ error: 'Resume not found' });
    }

    console.log('✅ [ResumeRoute] Resume retrieved successfully');
    console.log('========== END GET RESUME BY ID ==========\n');

    res.json({
      success: true,
      resume: resume
    });
  } catch (err) {
    console.error('❌ [ResumeRoute] Error:', err.message);
    console.error('========== END GET RESUME BY ID (ERROR) ==========\n');

    res.status(500).json({
      error: 'Failed to fetch resume',
      details: err.message
    });
  }
});

/**
 * PUT /api/resumes/:id
 * Update a resume by ID
 * No authentication required
 */
router.put('/:id', async (req, res) => {
  try {
    console.log('\n========== UPDATE RESUME ==========');
    const { id } = req.params;

    console.log('📝 [ResumeRoute] Updating resume with ID:', id);

    const resume = await Resume.findByIdAndUpdate(
      id,
      {
        ...req.body,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    );

    if (!resume) {
      console.error('❌ [ResumeRoute] Resume not found');
      return res.status(404).json({ error: 'Resume not found' });
    }

    console.log('✅ [ResumeRoute] Resume updated successfully');
    console.log('========== END UPDATE RESUME ==========\n');

    res.json({
      success: true,
      message: 'Resume updated successfully',
      resume: resume
    });
  } catch (err) {
    console.error('❌ [ResumeRoute] Error:', err.message);
    console.error('========== END UPDATE RESUME (ERROR) ==========\n');

    res.status(500).json({
      error: 'Failed to update resume',
      details: err.message
    });
  }
});

/**
 * DELETE /api/resumes/:id
 * Delete a resume by ID
 * No authentication required
 */
router.delete('/:id', async (req, res) => {
  try {
    console.log('\n========== DELETE RESUME ==========');
    const { id } = req.params;

    console.log('🗑️ [ResumeRoute] Deleting resume with ID:', id);

    const resume = await Resume.findByIdAndDelete(id);

    if (!resume) {
      console.error('❌ [ResumeRoute] Resume not found');
      return res.status(404).json({ error: 'Resume not found' });
    }

    console.log('✅ [ResumeRoute] Resume deleted successfully');
    console.log('========== END DELETE RESUME ==========\n');

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (err) {
    console.error('❌ [ResumeRoute] Error:', err.message);
    console.error('========== END DELETE RESUME (ERROR) ==========\n');

    res.status(500).json({
      error: 'Failed to delete resume',
      details: err.message
    });
  }
});

module.exports = router;
