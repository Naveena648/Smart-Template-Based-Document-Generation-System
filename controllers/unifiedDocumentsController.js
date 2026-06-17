const mongoose = require('mongoose');
const Template = require('../models/Template');
const Resume = require('../models/Resume');
const Invoice = require('../models/Invoice');
const Certificate = require('../models/Certificate');
const OfferLetter = require('../models/OfferLetter');
const Report = require('../models/Report');

function toDateValue(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

function normalizeDoc({ _id, title, templateType, createdAt, updatedAt, data }) {
  return {
    _id: String(_id),
    title: title || templateType,
    templateType,
    createdAt: createdAt || new Date(0),
    updatedAt: updatedAt || createdAt || new Date(0),
    data: data || {}
  };
}

async function listDocuments(_req, res) {
  try {
    const [templates, resumes, invoices, certificates, offers, reports] = await Promise.all([
      Template.find().sort({ createdAt: -1 }).lean(),
      Resume.find().sort({ createdAt: -1 }).lean(),
      Invoice.find().sort({ createdAt: -1 }).lean(),
      Certificate.find().sort({ createdAt: -1 }).lean(),
      OfferLetter.find().sort({ createdAt: -1 }).lean(),
      Report.find().sort({ createdAt: -1 }).lean(),
    ]);

    let genericDocuments = [];
    try {
      const nativeCollection = mongoose.connection.db.collection('documents');
      genericDocuments = await nativeCollection.find({}).sort({ createdAt: -1 }).toArray();
    } catch (err) {
      console.warn('Unified documents: failed to read native documents collection:', err.message);
    }

    const documents = [
      ...templates.map((t) => normalizeDoc({
        _id: t._id,
        title: t.title,
        templateType: t.templateType || 'template',
        createdAt: toDateValue(t.createdAt) || toDateValue(t.updatedAt),
        updatedAt: toDateValue(t.updatedAt) || toDateValue(t.createdAt),
        data: t.content || {}
      })),
      ...resumes.map((r) => normalizeDoc({
        _id: r._id,
        title: r.fullName || 'Resume',
        templateType: 'resume',
        createdAt: toDateValue(r.createdAt),
        updatedAt: toDateValue(r.updatedAt),
        data: r
      })),
      ...invoices.map((i) => normalizeDoc({
        _id: i._id,
        title: i.invoiceNumber || 'Invoice',
        templateType: 'invoice',
        createdAt: toDateValue(i.createdAt),
        updatedAt: toDateValue(i.updatedAt),
        data: i
      })),
      ...certificates.map((c) => normalizeDoc({
        _id: c._id,
        title: c.recipientName || 'Certificate',
        templateType: 'certificate',
        createdAt: toDateValue(c.createdAt),
        updatedAt: toDateValue(c.updatedAt),
        data: c
      })),
      ...offers.map((o) => normalizeDoc({
        _id: o._id,
        title: o.position || o.toName || 'Offer Letter',
        templateType: 'offer-letter',
        createdAt: toDateValue(o.createdAt) || toDateValue(o.offerDate),
        updatedAt: toDateValue(o.updatedAt) || toDateValue(o.createdAt),
        data: o
      })),
      ...reports.map((r) => normalizeDoc({
        _id: r._id,
        title: r.title || 'Report',
        templateType: 'report',
        createdAt: toDateValue(r.createdAt) || toDateValue(r.reportDate),
        updatedAt: toDateValue(r.updatedAt) || toDateValue(r.createdAt),
        data: r
      })),
      ...genericDocuments.map((d) => normalizeDoc({
        _id: d._id,
        title: d.documentName || d.templateType || 'Document',
        templateType: d.templateType || 'template',
        createdAt: toDateValue(d.createdAt),
        updatedAt: toDateValue(d.updatedAt),
        data: d.documentData || {}
      }))
    ]
      .filter((d) => !!d._id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({
      success: true,
      documents
    });
  } catch (error) {
    console.error('Unified listDocuments error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch documents',
      details: error.message
    });
  }
}

async function getDocumentById(req, res) {
  try {
    const { id } = req.params;

    const tryFindById = async (Model, templateType, titleResolver, dataResolver) => {
      try {
        const found = await Model.findById(id).lean();
        if (!found) return null;
        return {
          success: true,
          document: normalizeDoc({
            _id: found._id,
            title: titleResolver(found),
            templateType,
            createdAt: toDateValue(found.createdAt) || toDateValue(found.updatedAt),
            updatedAt: toDateValue(found.updatedAt) || toDateValue(found.createdAt),
            data: dataResolver(found)
          })
        };
      } catch (_err) {
        return null;
      }
    };

    const checks = [
      () => tryFindById(Template, 'template', (d) => d.title || 'Template', (d) => d.content || {}),
      () => tryFindById(Resume, 'resume', (d) => d.fullName || 'Resume', (d) => d),
      () => tryFindById(Invoice, 'invoice', (d) => d.invoiceNumber || 'Invoice', (d) => d),
      () => tryFindById(Certificate, 'certificate', (d) => d.recipientName || 'Certificate', (d) => d),
      () => tryFindById(OfferLetter, 'offer-letter', (d) => d.position || d.toName || 'Offer Letter', (d) => d),
      () => tryFindById(Report, 'report', (d) => d.title || 'Report', (d) => d),
    ];

    for (const runCheck of checks) {
      const result = await runCheck();
      if (result) {
        return res.json(result);
      }
    }

    try {
      const nativeCollection = mongoose.connection.db.collection('documents');
      const objectId = new mongoose.Types.ObjectId(id);
      const generic = await nativeCollection.findOne({ _id: objectId });
      if (generic) {
        return res.json({
          success: true,
          document: normalizeDoc({
            _id: generic._id,
            title: generic.documentName || generic.templateType || 'Document',
            templateType: generic.templateType || 'template',
            createdAt: toDateValue(generic.createdAt),
            updatedAt: toDateValue(generic.updatedAt),
            data: generic.documentData || {}
          })
        });
      }
    } catch (_err) {
      // ignore invalid object ids and continue to 404
    }

    return res.status(404).json({ success: false, error: 'Document not found' });
  } catch (error) {
    console.error('Unified getDocumentById error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch document',
      details: error.message
    });
  }
}

module.exports = {
  listDocuments,
  getDocumentById,
};
