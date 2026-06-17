/**
 * MongoDB Atlas Connection
 * Direct connection using official MongoDB driver
 */

const { MongoClient } = require('mongodb');

let mongoClient = null;
let db = null;

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = 'docuforge';

/**
 * Connect to MongoDB Atlas
 */
async function connectDB() {
  try {
    if (!MONGO_URI) {
      throw new Error('MONGO_URI environment variable is not set');
    }

    console.log('Connecting to MongoDB...');
    
    mongoClient = new MongoClient(MONGO_URI, {
      maxPoolSize: 10,
      minPoolSize: 2,
      retryWrites: true,
      w: 'majority'
    });

    // Connect to MongoDB
    await mongoClient.connect();
    
    // Get database reference
    db = mongoClient.db(DB_NAME);
    
    // Verify connection with admin.ping()
    await db.admin().ping();
    
    console.log(`✅ Successfully connected to MongoDB database: ${DB_NAME}`);
    
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    throw error;
  }
}

/**
 * Get database instance
 */
function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return db;
}

/**
 * Get MongoDB client
 */
function getMongoClient() {
  if (!mongoClient) {
    throw new Error('MongoDB client not initialized. Call connectDB() first.');
  }
  return mongoClient;
}

/**
 * Disconnect from MongoDB
 */
async function disconnectDB() {
  try {
    if (mongoClient) {
      await mongoClient.close();
      console.log('Disconnected from MongoDB');
      mongoClient = null;
      db = null;
    }
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error);
  }
}

/**
 * Get a collection
 */
async function getCollection(collectionName) {
  const database = getDB();
  return database.collection(collectionName);
}

module.exports = {
  connectDB,
  getDB,
  getMongoClient,
  disconnectDB,
  getCollection
};
