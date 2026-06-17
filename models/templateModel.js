/**
 * Template Model
 * MongoDB operations for dynamic templates stored in collection "docforge"
 */

const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

const COLLECTION_NAME = 'docforge';
let validatorReady = false;

const templateJsonSchema = {
  bsonType: 'object',
  // userId is optional to allow public/system templates (null)
  required: ['templateName', 'sections', 'createdAt', 'updatedAt'],
  additionalProperties: false,
  properties: {
    _id: { bsonType: 'objectId' },
    templateName: { bsonType: 'string', minLength: 1, maxLength: 200 },
    userId: { bsonType: ['objectId', 'null'] },
    createdAt: { bsonType: 'date' },
    updatedAt: { bsonType: 'date' },
    sections: {
      bsonType: 'array',
      items: {
        bsonType: 'object',
        required: ['id', 'type', 'label', 'content', 'order'],
        additionalProperties: false,
        properties: {
          id: { bsonType: 'string', minLength: 1 },
          type: { enum: ['heading', 'text', 'module', 'table', 'field'] },
          label: { bsonType: 'string' },
          content: { bsonType: 'string' },
          order: { bsonType: ['int', 'long', 'double'] },
          style: {
            bsonType: 'object',
            additionalProperties: false,
            properties: {
              fontSize: { bsonType: ['int', 'double'] },
              fontWeight: { enum: ['normal', 'medium', 'bold'] },
              alignment: { enum: ['left', 'center', 'right'] },
            },
          },
          modules: {
            bsonType: 'array',
            items: {
              bsonType: 'object',
              additionalProperties: false,
              required: ['title'],
              properties: {
                title: { bsonType: 'string' },
                description: { bsonType: 'string' },
              },
            },
          },
          table: {
            bsonType: 'object',
            additionalProperties: false,
            required: ['headers', 'rows'],
            properties: {
              headers: { bsonType: 'array', items: { bsonType: 'string' } },
              // Allow rows as arrays of flexible items (strings or cell objects)
              rows: {
                bsonType: 'array',
                items: { bsonType: 'array' },
              },
              columnWidths: { bsonType: 'array', items: { bsonType: ['int', 'double'] } },
            },
          },
          fieldKey: { bsonType: 'string' },
        },
      },
    },
  },
};

function toObjectId(value) {
  if (value instanceof ObjectId) return value;
  if (typeof value !== 'string') return null;
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

async function ensureCollectionValidator() {
  if (validatorReady) return;
  const db = getDB();

  try {
    const existing = await db.listCollections({ name: COLLECTION_NAME }).toArray();
    if (existing.length === 0) {
      await db.createCollection(COLLECTION_NAME, {
        validator: { $jsonSchema: templateJsonSchema },
        validationLevel: 'strict',
        validationAction: 'error',
      });
    } else {
      await db.command({
        collMod: COLLECTION_NAME,
        validator: { $jsonSchema: templateJsonSchema },
        validationLevel: 'strict',
        validationAction: 'error',
      });
    }
  } catch (error) {
    // atlas users often lack privileges for collMod; warn but continue
    const msg = error && error.message ? error.message : String(error);
    if (msg.includes('user is not allowed to do action') || msg.includes('Unauthorized')) {
      console.warn(
        `Template validator skipped due to permissions (collection may already exist):`,
        msg
      );
    } else {
      console.warn(`Template validator setup warning for "${COLLECTION_NAME}":`, msg);
    }
  }

  const collection = db.collection(COLLECTION_NAME);
  await collection.createIndex({ userId: 1, updatedAt: -1 });
  validatorReady = true;
}

async function getCollection() {
  await ensureCollectionValidator();
  return getDB().collection(COLLECTION_NAME);
}

async function findAll() {
  const collection = await getCollection();
  return collection.find({}).sort({ updatedAt: -1 }).toArray();
}

async function countAll() {
  const collection = await getCollection();
  return collection.countDocuments();
}

// Return templates visible to a user: public (userId=null) OR owned by userId
async function findVisibleForUser(userId) {
  const db = getDB();
  const collection = await getCollection();
  const query = userId
    ? { $or: [{ userId: null }, { userId: toObjectId(userId) }] }
    : { userId: null };
  return collection.find(query).sort({ updatedAt: -1 }).toArray();
}

async function create(templateData) {
  const collection = await getCollection();
  const now = new Date();
  const document = {
    ...templateData,
    createdAt: now,
    updatedAt: now,
  };
  const result = await collection.insertOne(document);
  return { _id: result.insertedId, ...document };
}

async function findById(id) {
  const templateId = toObjectId(id);
  if (!templateId) return null;
  const collection = await getCollection();
  return collection.findOne({ _id: templateId });
}

async function findByUserId(userId) {
  const userObjectId = toObjectId(userId);
  if (!userObjectId) return [];
  const collection = await getCollection();
  return collection.find({ userId: userObjectId }).sort({ updatedAt: -1 }).toArray();
}

async function update(id, updateData) {
  const templateId = toObjectId(id);
  if (!templateId) return null;
  const collection = await getCollection();
  const result = await collection.updateOne(
    { _id: templateId },
    {
      $set: {
        ...updateData,
        updatedAt: new Date(),
      },
    }
  );
  if (!result.matchedCount) return null;
  return findById(templateId);
}

async function deleteTemplate(id) {
  const templateId = toObjectId(id);
  if (!templateId) return false;
  const collection = await getCollection();
  const result = await collection.deleteOne({ _id: templateId });
  return result.deletedCount > 0;
}

module.exports = {
  create,
  findById,
  findByUserId,
  findAll,
  countAll,
  findVisibleForUser,
  update,
  deleteTemplate,
};
