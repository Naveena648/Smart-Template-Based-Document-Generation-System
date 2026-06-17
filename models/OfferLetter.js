const mongoose = require('mongoose');

const offerLetterSchema = new mongoose.Schema({
  fromName: { type: String, required: true },
  fromAddress: { type: String, required: true },
  toName: { type: String, required: true },
  toAddress: { type: String, required: true },
  position: { type: String, required: true },
  salary: { type: String, required: true },
  joiningDate: { type: Date, required: true },
  companyName: { type: String, required: true },
  offerDate: { type: Date, default: Date.now },
  resume: { type: String },
  cvDetails: { type: String },
  templateName: { type: String },
  customSections: [
    {
      title: String,
      content: String
    }
  ],
  createdAt: { type: Date, default: Date.now }
}, { collection: 'offerletters' });

module.exports = mongoose.model('OfferLetter', offerLetterSchema, 'offerletters');
