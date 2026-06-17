const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');

// Create invoice (public)
router.post('/', async (req, res) => {
  try {
    const {
      invoiceNumber,
      customerName,
      customerEmail,
      items,
      taxRate,
      fontFamily,
      fontSize,
      margin,
      customSections
    } = req.body;

    if (!invoiceNumber) {
      return res.status(400).json({ error: 'invoiceNumber is required' });
    }

    // compute totals server‑side for integrity
    let subtotal = 0;
    if (Array.isArray(items)) {
      items.forEach(it => {
        const q = Number(it.quantity) || 0;
        const p = Number(it.price) || 0;
        subtotal += q * p;
      });
    }
    subtotal = parseFloat(subtotal.toFixed(2));
    const tax = parseFloat((subtotal * ((Number(taxRate) || 0) / 100)).toFixed(2));
    const total = parseFloat((subtotal + tax).toFixed(2));

    const inv = new Invoice({
      invoiceNumber,
      customerName: customerName || '',
      customerEmail: customerEmail || '',
      items: items || [],
      taxRate: typeof taxRate === 'number' ? taxRate : 0,
      subtotal,
      tax,
      total,
      fontFamily: fontFamily || 'Times New Roman',
      fontSize: typeof fontSize === 'number' ? fontSize : 12,
      margin: typeof margin === 'number' ? margin : 1,
      customSections: Array.isArray(customSections) ? customSections : []
    });

    const saved = await inv.save();
    console.log('💾 [InvoiceRoute] Saved invoice to db:', saved);
    res.status(201).json({ success: true, _id: saved._id, invoice: saved });
  } catch (err) {
    console.error('❌ [InvoiceRoute] save error', err);
    res.status(500).json({ error: 'Failed to save invoice', details: err.message });
  }
});

// List all invoices (public)
router.get('/', async (req, res) => {
  try {
    const invoices = await Invoice.find().sort({ createdAt: -1 });
    res.json({ success: true, count: invoices.length, invoices });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch invoices', details: err.message });
  }
});

// Get invoice by id
router.get('/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json({ success: true, invoice });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch invoice', details: err.message });
  }
});

module.exports = router;
