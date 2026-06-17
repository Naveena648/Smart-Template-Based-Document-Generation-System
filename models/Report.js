const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  authorName: { type: String, required: true },
  authorDesignation: { type: String, default: '' },
  organization: { type: String, default: '' },
  reportDate: { type: Date, default: Date.now },
  executiveSummary: { type: String, default: '' },
  introduction: { type: String, default: '' },
  methodology: { type: String, default: '' },
  findings: { type: String, default: '' },
  conclusion: { type: String, default: '' },
  recommendations: { type: String, default: '' },
  references: { type: String, default: '' },
  templateName: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  // optional user defined custom sections
  customSections: [
    {
      title: String,
      content: String
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
