const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('dotenv').config();

// Verify if user is authenticated
const verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    if (!req.user) return res.status(401).json({ message: 'Invalid user.' });
    next();
  } catch (err) {
    console.error('Auth error:', err.message);
    res.status(400).json({ message: 'Invalid or expired token.' });
  }
};

// Verify if user is creator
const verifyCreator = (req, res, next) => {
  if (req.user.role === 'creator' || req.user.role === 'admin') next();
  else res.status(403).json({ message: 'Access denied. Creator only.' });
};

// Verify if user is admin
const verifyAdmin = (req, res, next) => {
  if (req.user.role === 'admin') next();
  else res.status(403).json({ message: 'Access denied. Admin only.' });
};

module.exports = { verifyToken, verifyCreator, verifyAdmin };
