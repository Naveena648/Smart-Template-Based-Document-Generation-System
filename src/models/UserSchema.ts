import bcrypt from "bcryptjs";

/**
 * User Document Type
 * Plain TypeScript interface for user data (no Mongoose)
 */
export interface IUser {
  _id?: string;
  email: string;
  password: string;
  name?: string;
  picture?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Public user info (without password)
 */
export interface IUserPublic {
  _id?: string;
  email: string;
  name?: string;
  picture?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): {
  valid: boolean;
  error?: string;
} {
  if (!password) {
    return { valid: false, error: "Password is required" };
  }
  if (password.length < 8) {
    return { valid: false, error: "Password must be at least 8 characters long" };
  }
  return { valid: true };
}

/**
 * Hash a plaintext password
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
  } catch (error) {
    throw new Error("Password hashing failed");
  }
}

/**
 * Compare plaintext password with hashed password
 */
export async function comparePassword(
  candidatePassword: string,
  hashedPassword: string
): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  } catch (error) {
    throw new Error("Password comparison failed");
  }
}

/**
 * Prepare user document for storage
 * Hashes password and sets timestamps
 */
export async function prepareUserForStorage(user: Partial<IUser>): Promise<IUser> {
  const now = new Date();

  return {
    email: user.email!,
    password: await hashPassword(user.password!),
    name: user.name,
    picture: user.picture,
    createdAt: user.createdAt || now,
    updatedAt: user.updatedAt || now,
  };
}

/**
 * Strip password from user object (for sending to client)
 */
export function sanitizeUser(user: IUser): IUserPublic {
  const { password, ...sanitized } = user;
  return sanitized as IUserPublic;
}
