/**
 * Template Controller
 * Handler functions for template operations
 */

const templateModel = require('../models/templateModel');
const { ObjectId } = require('mongodb');

const SECTION_TYPES = new Set(['heading', 'text', 'module', 'table', 'field']);

function sanitizeSection(section, index) {
  const type = SECTION_TYPES.has(section?.type) ? section.type : 'text';

  const normalized = {
    id: typeof section?.id === 'string' && section.id.trim() ? section.id.trim() : `section-${Date.now()}-${index}`,
    type,
    label: typeof section?.label === 'string' ? section.label : '',
    content: typeof section?.content === 'string' ? section.content : '',
    order: Number.isInteger(section?.order) ? section.order : index,
  };

  if (section?.style && typeof section.style === 'object') {
    const { fontSize, fontWeight, alignment } = section.style;
    normalized.style = {};
    if (typeof fontSize === 'number' && Number.isFinite(fontSize)) normalized.style.fontSize = fontSize;
    if (['normal', 'medium', 'bold'].includes(fontWeight)) normalized.style.fontWeight = fontWeight;
    if (['left', 'center', 'right'].includes(alignment)) normalized.style.alignment = alignment;
    if (!Object.keys(normalized.style).length) delete normalized.style;
  }

  if (type === 'module' && Array.isArray(section?.modules)) {
    normalized.modules = section.modules
      .filter((moduleItem) => moduleItem && typeof moduleItem.title === 'string')
      .map((moduleItem) => ({
        title: moduleItem.title,
        description: typeof moduleItem.description === 'string' ? moduleItem.description : '',
      }));
  }

  if (type === 'table' && section?.table && typeof section.table === 'object') {
    const headers = Array.isArray(section.table.headers)
      ? section.table.headers.map((header) => String(header))
      : [];

    const rows = Array.isArray(section.table.rows)
      ? section.table.rows.map((row) => {
          if (!Array.isArray(row)) return [];
          return row.map((cell) => {
            // Accept either simple string cell or object cell
            if (cell && typeof cell === 'object') {
              return {
                content: typeof cell.content === 'string' ? cell.content : String(cell.content || ''),
                colspan: Number.isInteger(cell.colspan) ? cell.colspan : undefined,
                rowspan: Number.isInteger(cell.rowspan) ? cell.rowspan : undefined,
                width: typeof cell.width === 'number' && Number.isFinite(cell.width) ? cell.width : undefined,
              };
            }
            return { content: String(cell || '') };
          });
        })
      : [];

    const columnWidths = Array.isArray(section.table.columnWidths)
      ? section.table.columnWidths.map((w) => (typeof w === 'number' ? w : undefined))
      : undefined;

    normalized.table = { headers, rows, ...(columnWidths ? { columnWidths } : {}) };
  }

  if (type === 'field' && typeof section?.fieldKey === 'string') {
    normalized.fieldKey = section.fieldKey;
  }

  return normalized;
}

function sanitizeSections(sections) {
  if (!Array.isArray(sections)) return [];
  const ordered = [...sections].sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0));
  return ordered.map((section, index) => ({
    ...sanitizeSection(section, index),
    order: index,
  }));
}

function getAuthenticatedUserId(req) {
  return req.userId || req.user?.id || null;
}

async function createTemplate(req, res) {
  try {
    console.log('\n========== TEMPLATE CREATE REQUEST ==========');
    const { templateName, sections } = req.body;
    const userId = getAuthenticatedUserId(req);

    console.log('📋 [createTemplate] Validating inputs...');
    if (!userId) {
      console.error('❌ [createTemplate] No userId found in request');
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!templateName || typeof templateName !== 'string' || !templateName.trim()) {
      console.error('❌ [createTemplate] Invalid templateName:', templateName);
      return res.status(400).json({ error: 'Template name is required' });
    }
    if (!Array.isArray(sections)) {
      console.error('❌ [createTemplate] Sections not an array:', typeof sections);
      return res.status(400).json({ error: 'Sections must be an array' });
    }

    console.log('✅ [createTemplate] Input validation passed');
    console.log('📚 [createTemplate] Preparing template data...');
    console.log('   - name:', templateName.substring(0, 50));
    console.log('   - sections count:', sections.length);
    console.log('   - userId:', userId);

    const templateData = {
      templateName: templateName.trim(),
      userId: new ObjectId(userId),
      sections: sanitizeSections(sections),
    };

    console.log('💾 [createTemplate] Calling templateModel.create()...');
    const template = await templateModel.create(templateData);

    console.log('\n✅ [createTemplate] SAVE SUCCESSFUL');
    console.log('🆔 [createTemplate] New document _id:', template._id);
    console.log('📊 [createTemplate] Document is now in docuforge.templates collection');
    console.log('========== TEMPLATE CREATE SUCCESS ==========\n');

    return res.status(201).json(template);
  } catch (error) {
    console.error('\n========== TEMPLATE CREATE FAILED ==========');
    console.error('❌ [createTemplate] Error:', error.message);
    console.error('🔍 [createTemplate] Error code:', error.code);
    console.error('📍 [createTemplate] Stack:', error.stack);
    console.error('========== END ERROR ==========\n');
    return res.status(500).json({ error: 'Failed to create template', details: error.message });
  }
}

/**
 * Get template by ID
 */
async function getTemplate(req, res) {
  try {
    const { id } = req.params;
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const template = await templateModel.findById(id);

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Allow access to public templates (userId === null) or templates owned by the user
    if (template.userId && template.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    return res.json(template);
  } catch (error) {
    console.error('Get template error:', error);
    return res.status(500).json({ error: 'Failed to fetch template' });
  }
}

/**
 * Get all templates for user
 */
async function listTemplates(req, res) {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // Return templates visible to the user: public (userId=null) and owned templates
    const templates = await templateModel.findVisibleForUser(userId);
    return res.json(
      templates.map((template) => ({
        _id: template._id,
        templateName: template.templateName,
        sectionCount: Array.isArray(template.sections) ? template.sections.length : 0,
        createdAt: template.createdAt,
        updatedAt: template.updatedAt,
        isPublic: template.userId === null,
      }))
    );
  } catch (error) {
    console.error('List templates error:', error);
    return res.status(500).json({ error: 'Failed to fetch templates' });
  }
}

/**
 * Update template
 */
async function updateTemplate(req, res) {
  try {
    const { id } = req.params;
    const { templateName, sections } = req.body;
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // Verify ownership
    const template = await templateModel.findById(id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (template.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updated = await templateModel.update(id, {
      ...(typeof templateName === 'string' && templateName.trim() && { templateName: templateName.trim() }),
      ...(sections && {
        sections: sanitizeSections(sections),
      }),
    });

    if (!updated) {
      return res.status(500).json({ error: 'Failed to update template' });
    }

    return res.json(updated);
  } catch (error) {
    console.error('Update template error:', error);
    return res.status(500).json({ error: 'Failed to update template' });
  }
}

/**
 * Delete template
 */
async function deleteTemplate(req, res) {
  try {
    const { id } = req.params;
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // Verify ownership
    const template = await templateModel.findById(id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (template.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const deleted = await templateModel.deleteTemplate(id);

    if (!deleted) {
      return res.status(500).json({ error: 'Failed to delete template' });
    }

    return res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Delete template error:', error);
    return res.status(500).json({ error: 'Failed to delete template' });
  }
}

module.exports = {
  createTemplate,
  getTemplate,
  listTemplates,
  updateTemplate,
  deleteTemplate,
};
