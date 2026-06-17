/**
 * Document Model
 * MongoDB operations for user-generated documents
 */

const { getCollection } = require('../config/db');
const { ObjectId } = require('mongodb');

const COLLECTION_NAME = 'documents';

/**
 * Create a new document
 */
async function create(documentData) {
  try {
    console.log('📝 [DocumentModel] Creating document with data:', {
      templateType: documentData.templateType,
      documentName: documentData.documentName,
      userId: documentData.userId,
      dataSize: JSON.stringify(documentData.documentData).length
    });

    const collection = await getCollection(COLLECTION_NAME);
    
    const document = {
      userId: documentData.userId,
      templateType: documentData.templateType,
      documentName: documentData.documentName || `${documentData.templateType}_${Date.now()}`,
      documentData: documentData.documentData,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    console.log('📝 [DocumentModel] Document object created, userId type:', typeof documentData.userId);
    
    const result = await collection.insertOne(document);
    
    console.log('✅ [DocumentModel] Document inserted successfully');
    console.log('✅ [DocumentModel] Inserted ID:', result.insertedId);
    console.log('✅ [DocumentModel] Acknowledged:', result.acknowledged);
    
    return result;
  } catch (error) {
    console.error('❌ [DocumentModel] Error creating document:', error.message);
    console.error('❌ [DocumentModel] Full error:', error);
    throw new Error(`Failed to save document to database: ${error.message}`);
  }
}

/**
 * Get all documents for a user
 */
async function findByUserId(userId) {
  try {
    console.log('🔍 [DocumentModel] Finding documents for userId:', userId);
    
    const collection = await getCollection(COLLECTION_NAME);
    
    let objectId;
    try {
      objectId = new ObjectId(userId);
    } catch {
      console.warn('⚠️ [DocumentModel] Invalid userId format:', userId);
      return [];
    }
    
    const documents = await collection
      .find({ userId: objectId })
      .sort({ createdAt: -1 })
      .toArray();
    
    console.log('✅ [DocumentModel] Found documents:', documents.length);
    return documents;
  } catch (error) {
    console.error('❌ [DocumentModel] Error finding documents:', error.message);
    throw error;
  }
}

/**
 * Get a specific document by ID
 */
async function findById(documentId) {
  try {
    const collection = await getCollection(COLLECTION_NAME);
    
    let objectId;
    try {
      objectId = new ObjectId(documentId);
    } catch {
      console.warn('⚠️ [DocumentModel] Invalid documentId format:', documentId);
      return null;
    }
    
    const document = await collection.findOne({ _id: objectId });
    
    if (document) {
      console.log('✅ [DocumentModel] Document found:', documentId);
    } else {
      console.warn('⚠️ [DocumentModel] Document not found:', documentId);
    }
    
    return document;
  } catch (error) {
    console.error('❌ [DocumentModel] Error finding document:', error.message);
    throw error;
  }
}

/**
 * Update a document
 */
async function update(documentId, updateData) {
  try {
    console.log('✏️ [DocumentModel] Updating document:', { documentId, hasData: !!updateData.documentData });
    
    const collection = await getCollection(COLLECTION_NAME);
    
    let objectId;
    try {
      objectId = new ObjectId(documentId);
    } catch {
      throw new Error('Invalid document ID format');
    }
    
    const result = await collection.updateOne(
      { _id: objectId },
      {
        $set: {
          documentData: updateData.documentData,
          documentName: updateData.documentName,
          updatedAt: new Date()
        }
      }
    );
    
    console.log('✅ [DocumentModel] Document updated');
    console.log('✅ [DocumentModel] Matched:', result.matchedCount, 'Modified:', result.modifiedCount);
    
    if (result.matchedCount === 0) {
      console.warn('⚠️ [DocumentModel] No document found to update for ID:', documentId);
      return result;
    }
    
    return result;
  } catch (error) {
    console.error('❌ [DocumentModel] Error updating document:', error.message);
    throw error;
  }
}

/**
 * Delete a document
 */
async function deleteDocument(documentId) {
  try {
    console.log('🗑️ [DocumentModel] Deleting document:', documentId);
    
    const collection = await getCollection(COLLECTION_NAME);
    
    let objectId;
    try {
      objectId = new ObjectId(documentId);
    } catch {
      throw new Error('Invalid document ID format');
    }
    
    const result = await collection.deleteOne({ _id: objectId });
    
    console.log('✅ [DocumentModel] Document deleted');
    console.log('✅ [DocumentModel] Deleted count:', result.deletedCount);
    
    return result;
  } catch (error) {
    console.error('❌ [DocumentModel] Error deleting document:', error.message);
    throw error;
  }
}

/**
 * Ensure indexes for documents collection
 */
async function ensureIndexes() {
  try {
    console.log('🔑 [DocumentModel] Creating collection indexes...');
    
    const collection = await getCollection(COLLECTION_NAME);
    
    // Index on userId and createdAt for efficient queries
    await collection.createIndex({ userId: 1, createdAt: -1 });
    console.log('✅ [DocumentModel] Index created: userId + createdAt');
    
    await collection.createIndex({ userId: 1, templateType: 1 });
    console.log('✅ [DocumentModel] Index created: userId + templateType');
    
    console.log('✅ Document collection indexes created successfully');
  } catch (error) {
    console.warn('⚠️ [DocumentModel] Index creation warning:', error.message);
  }
}

module.exports = {
  create,
  findByUserId,
  findById,
  update,
  deleteDocument,
  ensureIndexes
};
