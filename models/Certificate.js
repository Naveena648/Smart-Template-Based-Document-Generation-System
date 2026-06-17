const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema({
  certificateId: { type: String, required: true, unique: true },
  recipientName: { type: String, required: true },
  courseName: { type: String, required: true },
  issuedDate: { type: String, required: true },
  issuerName: { type: String, required: true },
  description: { type: String, default: "" },
  fontFamily: { type: String, default: "Times New Roman" },
  fontSize: { type: Number, default: 20 },
  margin: { type: Number, default: 1 },
  orientation: { type: String, enum: ['portrait', 'landscape'], default: 'portrait' },
  customSections: [
    {
      title: String,
      content: String
    }
  ]
}, { timestamps: true, collection: 'certificates' });

module.exports = mongoose.model("Certificate", certificateSchema, "certificates");
