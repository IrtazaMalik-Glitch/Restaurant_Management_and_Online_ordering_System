// middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// protect: only lets logged-in users continue.
// It reads the JWT from the HTTP-only cookie, verifies it,
// and attaches the user to req.user.
const protect = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Please login to continue" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Session expired, please login again" });
  }
};

// checkUser: like protect, but does NOT block visitors.
// If a valid login cookie exists, req.user is the user; otherwise req.user is null.
// Used by GET /api/auth/me so guests get "user: null" instead of an error.
const checkUser = async (req, res, next) => {
  req.user = null;
  const token = req.cookies.token;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch (error) {
      req.user = null; // expired or invalid token = not logged in
    }
  }
  next();
};

// adminOnly: must be used AFTER protect. Only admins can continue.
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ message: "Access denied. Admins only." });
};

module.exports = { protect, checkUser, adminOnly };
