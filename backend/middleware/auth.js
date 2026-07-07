const jwt = require('jsonwebtoken');
const { logger } = require('./logger');

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    logger.warn(`Authentication failed: No token provided - ${req.originalUrl}`);
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      logger.warn(`Authentication failed: Invalid token - ${req.originalUrl}`);
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token.'
      });
    }

    req.user = user;
    logger.info(`User authenticated: ${user.email}`);
    next();
  });
};

// Optional: Role-based authorization middleware
const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      logger.warn(`Authorization failed: Insufficient permissions - ${req.originalUrl}`);
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions.'
      });
    }
    next();
  };
};

module.exports = { authenticateToken, authorizeRole };
