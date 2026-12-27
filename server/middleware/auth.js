const jwt = require('jsonwebtoken');

if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be set in production');
}
// Without JWT_SECRET in development, use a random key; sessions reset when the server restarts.
const JWT_SECRET = process.env.JWT_SECRET || require('crypto').randomBytes(32).toString('hex');

function auth(req, res, next) {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.replace(/^Bearer\s+/, '').trim();
    if (!token) {
      return res.status(401).json({ success: false, message: 'Malformed authorization token.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.', error: err.message });
  }
}

// Optional auth helper (attaches user if token present, but doesn't block if not)
function optionalAuth(req, res, next) {
  try {
    const authHeader = req.header('Authorization');
    if (authHeader) {
      const token = authHeader.replace(/^Bearer\s+/, '').trim();
      if (token) {
        req.user = jwt.verify(token, JWT_SECRET);
      }
    }
  } catch (e) {
    // Ignore invalid token in optional mode
  }
  next();
}

module.exports = { auth, optionalAuth, JWT_SECRET };
