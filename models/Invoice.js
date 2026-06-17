const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true },
  customerName: String,
  customerEmail: String,
  items: [
    {
      description: String,
      quantity: Number,
      price: Number
    }
  ],
  taxRate: { type: Number, default: 0 },
  // store computed totals for convenience
  subtotal: Number,
  tax: Number,
  total: Number,
  fontFamily: { type: String, default: 'Times New Roman' },
  fontSize: { type: Number, default: 12 },
  margin: { type: Number, default: 1 },
  // custom sections added dynamically by user
  customSections: [
    {
      title: String,
      content: String
    }
  ]
}, { timestamps: true, collection: 'invoices' });

module.exports = mongoose.model("Invoice", invoiceSchema, "invoices");
