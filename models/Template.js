const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  templateType: {
    type: String,
    required: true,
    enum: ['resume', 'invoice', 'offer-letter', 'report', 'certificate', 'syllabus', 'letter', 'dynamic'],
    default: 'resume'
  },
  title: {
    type: String,
    required: true
  },
  // content stores template-specific structured JSON
  content: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  fontFamily: {
    type: String,
    default: 'Times New Roman',
    enum: ['Times New Roman', 'Arial', 'Calibri', 'Georgia', 'Verdana', 'Helvetica']
  },
  fontSize: {
    type: Number,
    default: 12,
    min: 8,
    max: 48
  },
  // page margin in inches (default 1 inch)
  margin: {
    type: Number,
    default: 1,
    min: 0.25,
    max: 2
  }
}, { timestamps: true });

// Creates collection named "templates" (lowercase + plural)
module.exports = mongoose.model('Template', templateSchema);
