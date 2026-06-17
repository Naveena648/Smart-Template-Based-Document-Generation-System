/**
 * MongoDB Data API Client
 * Uses standard fetch calls to MongoDB Data API - no Node.js dependencies, no punycode errors
 * Works seamlessly with Cloudflare Workers
 * 
 * Environment Variables Required:
 * - MONGODB_API_URL: MongoDB Data API endpoint
 *   Example: https://data.mongodb-api.com/app/{APP_ID}/endpoint/data/v1
 * - MONGODB_API_KEY: Data API key from MongoDB Atlas
 * - MONGODB_DATABASE: Database name (e.g., "sample_mflix")
 */

interface MongoDBDocument {
  _id?: any;
  [key: string]: any;
}

interface InsertResponse {
  insertedId: any;
}

interface FindResponse {
  documents: MongoDBDocument[];
}

interface UpdateResponse {
  matchedCount: number;
  modifiedCount: number;
}

interface DeleteResponse {
  deletedCount: number;
}

/** MongoDB Data API Client - pure fetch-based, Cloudflare Worker compatible */
class MongoDBDataAPIClient {
  private apiUrl: string;
  private apiKey: string;
  private database: string;

  constructor() {
    this.apiUrl = (globalThis as any).MONGODB_API_URL || process.env.MONGODB_API_URL || "";
    this.apiKey = (globalThis as any).MONGODB_API_KEY || process.env.MONGODB_API_KEY || "";
    this.database = (globalThis as any).MONGODB_DATABASE || process.env.MONGODB_DATABASE || "sample_mflix";

    if (!this.apiUrl || !this.apiKey) {
      throw new Error(
        "MongoDB Data API not configured. " +
        "Set MONGODB_API_URL and MONGODB_API_KEY in .dev.vars"
      );
    }
  }

  /**
   * Make a Data API request using fetch
   */
  private async apiRequest<T>(
    endpoint: string,
    body: any
  ): Promise<T> {
    const url = `${this.apiUrl}/databases/${this.database}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": this.apiKey,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Data API error ${response.status}: ${error}`);
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      throw new Error(
        `MongoDB Data API request failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Find documents
   */
  async findDocuments(
    collectionName: string,
    filter: Record<string, any> = {}
  ): Promise<MongoDBDocument[]> {
    try {
      const response = await this.apiRequest<FindResponse>(
        `/collections/${collectionName}/find`,
        { filter }
      );
      return response.documents || [];
    } catch (error) {
      throw new Error(
        `Failed to find documents in ${collectionName}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Find a single document
   */
  async findOne(
    collectionName: string,
    filter: Record<string, any> = {}
  ): Promise<MongoDBDocument | null> {
    try {
      const response = await this.apiRequest<{ document: MongoDBDocument | null }>(
        `/collections/${collectionName}/findOne`,
        { filter }
      );
      return response.document || null;
    } catch (error) {
      throw new Error(
        `Failed to find document in ${collectionName}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Insert a single document
   */
  async insertOne(
    collectionName: string,
    document: MongoDBDocument
  ): Promise<{ insertedId: any }> {
    try {
      const response = await this.apiRequest<InsertResponse>(
        `/collections/${collectionName}/insertOne`,
        { document }
      );
      return { insertedId: response.insertedId };
    } catch (error) {
      throw new Error(
        `Failed to insert document into ${collectionName}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Insert multiple documents
   */
  async insertMany(
    collectionName: string,
    documents: MongoDBDocument[]
  ): Promise<{ insertedIds: any[] }> {
    try {
      const response = await this.apiRequest<{ insertedIds: any[] }>(
        `/collections/${collectionName}/insertMany`,
        { documents }
      );
      return { insertedIds: response.insertedIds || [] };
    } catch (error) {
      throw new Error(
        `Failed to insert documents into ${collectionName}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Update a single document
   */
  async updateOne(
    collectionName: string,
    filter: Record<string, any>,
    update: Record<string, any>
  ): Promise<UpdateResponse> {
    try {
      const response = await this.apiRequest<UpdateResponse>(
        `/collections/${collectionName}/updateOne`,
        { filter, update }
      );
      return response;
    } catch (error) {
      throw new Error(
        `Failed to update document in ${collectionName}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Delete a single document
   */
  async deleteOne(
    collectionName: string,
    filter: Record<string, any>
  ): Promise<DeleteResponse> {
    try {
      const response = await this.apiRequest<DeleteResponse>(
        `/collections/${collectionName}/deleteOne`,
        { filter }
      );
      return response;
    } catch (error) {
      throw new Error(
        `Failed to delete document from ${collectionName}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
}

// Export a singleton instance
let client: MongoDBDataAPIClient | null = null;

/**
 * Get or create MongoDB Data API client
 */
export function getMongoDBClient(): MongoDBDataAPIClient {
  if (!client) {
    client = new MongoDBDataAPIClient();
  }
  return client;
}

/**
 * Check if MongoDB client is properly configured
 */
export function isMongodbConnected(): boolean {
  try {
    getMongoDBClient();
    return true;
  } catch {
    return false;
  }
}

/**
 * Initialize connection (validates API credentials)
 */
export async function connectToDatabase(): Promise<void> {
  try {
    const client = getMongoDBClient();
    // Verify connection by attempting a simple find operation
    await client.findOne("movies", { _id: { $exists: true } });
    console.log("Connected to MongoDB Data API");
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Failed to connect to MongoDB:", errorMessage);
    throw error;
  }
}

/**
 * Disconnect (no-op for Data API, but kept for compatibility)
 */
export async function disconnectFromDatabase(): Promise<void> {
  return Promise.resolve();
}

export default {
  getMongoDBClient,
  isMongodbConnected,
  connectToDatabase,
  disconnectFromDatabase,
};
