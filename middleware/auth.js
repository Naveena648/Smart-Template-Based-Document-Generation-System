/**
 * Authentication Middleware
 * Verifies JWT token from cookies
 */

const jwt = require('jsonwebtoken');

/**
 * Verify JWT token from request cookies
 */
function verifyToken(req, res, next) {
  try {
    const token = req.cookies.authToken;
    
    if (!token) {
      return res.status(401).json({ error: 'No authentication token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    next();
  } catch (error) {
    console.error('Token verification error:', error.message);
    return res.status(401).json({ error: 'Invalid authentication token' });
  }
}

module.exports = {
  verifyToken
};
