/**
 * Authentication Controller
 * Business logic for register and login
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');
const UserModel = require('../models/userModel');
const { validateEmail, validatePassword } = require('../utils/validation');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

/**
 * Generate JWT token
 */
function generateToken(userId, email) {
  return jwt.sign(
    { userId: userId.toString(), email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

/**
 * Register a new user
 */
async function register(req, res) {
  try {
    console.log('Request Received');
    console.log('Register attempt for:', req.body.email);
    const { email, password, name } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required'
      });
    }

    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({
        error: 'Please provide a valid email address'
      });
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        error: passwordValidation.error
      });
    }

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase();

    // Check if user already exists
    const existingUser = await UserModel.findByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(409).json({
        error: 'User with this email already exists'
      });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user object
    const userData = {
      email: normalizedEmail,
      passwordHash,
      name: name || undefined,
      createdAt: new Date()
    };

    // Insert user into MongoDB
    const result = await UserModel.create(userData);

    // Generate JWT token
    const token = generateToken(result.insertedId, normalizedEmail);

    // Set token in cookie. For cross-origin dev (different ports) we adjust sameSite.
    // In production we use 'none' and secure=true to allow cross-site cookies over HTTPS.
    const sameSitePolicy = process.env.NODE_ENV === 'production' ? 'none' : 'lax';
    res.cookie('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: sameSitePolicy,
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Also include token in the response body to support SPA auth flows (optional).
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      data: {
        id: result.insertedId,
        email: normalizedEmail,
        name: name || null
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: error.message
    });
  }
}

/**
 * Login user
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required'
      });
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase();

    // Find user by email
    const user = await UserModel.findByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password'
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({
        error: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = generateToken(user._id, user.email);

    // Set token in cookie
    res.cookie('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Login successful
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        id: user._id,
        email: user.email,
        name: user.name || null
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login failed',
      message: error.message
    });
  }
}

/**
 * Get current user (requires authentication)
 */
async function getCurrentUser(req, res) {
  try {
    const userId = req.userId;
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      id: user._id,
      email: user.email,
      name: user.name || null
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      error: 'Failed to fetch user',
      message: error.message
    });
  }
}

/**
 * Logout user
 */
async function logout(req, res) {
  try {
    // Clear auth token cookie
    res.clearCookie('authToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      error: 'Logout failed',
      message: error.message
    });
  }
}

module.exports = {
  register,
  login,
  getCurrentUser,
  logout
};
