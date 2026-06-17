import * as crypto from "crypto";

/**
 * MongoDB User Model
 * Stores user authentication and profile information
 */

export interface UserDocument {
  _id?: string;
  email: string;
  password: string; // hashed password using bcrypt or similar
  name?: string;
  picture?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User schema for MongoDB
 * Passwords are hashed using bcrypt before storage
 */
export const userSchema = {
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
  },
  name: {
    type: String,
    optional: true,
  },
  picture: {
    type: String,
    optional: true,
  },
  createdAt: {
    type: Date,
    default: new Date(),
  },
  updatedAt: {
    type: Date,
    default: new Date(),
  },
};

/**
 * Utility function to generate a salt for password hashing
 */
export function generateSalt(length: number = 10): string {
  return crypto.randomBytes(length).toString("hex");
}

/**
 * Example: MongoDB collection creation command
 * db.createCollection("users", {
 *   validator: {
 *     $jsonSchema: {
 *       bsonType: "object",
 *       required: ["email", "password"],
 *       properties: {
 *         _id: { bsonType: "objectId" },
 *         email: { bsonType: "string" },
 *         password: { bsonType: "string" },
 *         name: { bsonType: "string" },
 *         picture: { bsonType: "string" },
 *         createdAt: { bsonType: "date" },
 *         updatedAt: { bsonType: "date" }
 *       }
 *     }
 *   }
 * })
 *
 * db.users.createIndex({ email: 1 }, { unique: true })
 */
