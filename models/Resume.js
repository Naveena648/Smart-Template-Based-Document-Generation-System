/**
 * Resume Model
 * Schema for storing resume documents in MongoDB
 */

const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  phone: String,
  address: String,
  objective: String,
  education: [
    { degree: String, institution: String, year: String }
  ],
  experience: [
    { company: String, role: String, duration: String }
  ],
  skills: [String],
  hobbies: [String],
  customSections: [
    { title: String, content: String }
  ],
  fontFamily: String,
  fontSize: Number,
  margin: Number
}, { timestamps: true, collection: 'resumes' });

module.exports = mongoose.model('Resume', resumeSchema);
