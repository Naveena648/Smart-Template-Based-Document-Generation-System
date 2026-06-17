/**
 * User Model
 * MongoDB operations for users
 */

const { getCollection } = require('../config/db');

const COLLECTION_NAME = 'users';

/**
 * Create a new user
 */
async function create(userData) {
  const collection = await getCollection(COLLECTION_NAME);
  const result = await collection.insertOne(userData);
  return result;
}

/**
 * Find user by email
 */
async function findByEmail(email) {
  const collection = await getCollection(COLLECTION_NAME);
  const user = await collection.findOne({ email: email.toLowerCase() });
  return user;
}

/**
 * Find user by ID
 */
async function findById(id) {
  const { ObjectId } = require('mongodb');
  const collection = await getCollection(COLLECTION_NAME);
  
  // Convert string to ObjectId if necessary
  let userId = id;
  if (typeof id === 'string') {
    try {
      userId = new ObjectId(id);
    } catch (e) {
      return null;
    }
  }
  
  const user = await collection.findOne({ _id: userId });
  return user;
}

/**
 * Find all users
 */
async function findAll() {
  const collection = await getCollection(COLLECTION_NAME);
  const users = await collection.find({}).toArray();
  return users;
}

/**
 * Update user
 */
async function update(id, updateData) {
  const { ObjectId } = require('mongodb');
  const collection = await getCollection(COLLECTION_NAME);
  
  let userId = id;
  if (typeof id === 'string') {
    userId = new ObjectId(id);
  }
  
  const result = await collection.updateOne(
    { _id: userId },
    { $set: updateData }
  );
  return result;
}

/**
 * Delete user
 */
async function deleteUser(id) {
  const { ObjectId } = require('mongodb');
  const collection = await getCollection(COLLECTION_NAME);
  
  let userId = id;
  if (typeof id === 'string') {
    userId = new ObjectId(id);
  }
  
  const result = await collection.deleteOne({ _id: userId });
  return result;
}

module.exports = {
  create,
  findByEmail,
  findById,
  findAll,
  update,
  deleteUser
};
