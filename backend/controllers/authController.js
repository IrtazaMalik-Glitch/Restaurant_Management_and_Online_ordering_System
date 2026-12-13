// controllers/authController.js
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const sendTokenCookie = require("../utils/generateToken");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Removes the password before sending a user to the frontend
const safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address,
  createdAt: user.createdAt,
});

// POST /api/auth/register  (public)
const register = async (req, res) => {
  const { name, email, password } = req.body;

  // 1. Validate input
  if ([name, email, password].some((v) => v !== undefined && typeof v !== "string")) {
    return res.status(400).json({ message: "Name, email and password must be text" });
  }
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  if (name.trim().length < 2) {
    return res.status(400).json({ message: "Name must be at least 2 characters" });
  }
  if (!emailPattern.test(email.trim())) {
    return res.status(400).json({ message: "Please enter a valid email" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  // 2. Check that the email is not already used
  const cleanEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: cleanEmail });
  if (existing) {
    return res.status(400).json({ message: "Email is already registered" });
  }

  // 3. Hash the password (never store plain passwords!)
  const hashedPassword = await bcrypt.hash(password, 10);

  // 4. Save the user. New users are always customers.
  const user = await User.create({
    name: name.trim(),
    email: cleanEmail,
    password: hashedPassword,
    role: "customer",
  });

  // 5. Log them in straight away
  sendTokenCookie(res, user._id);
  res.status(201).json({ message: "Registration successful", user: safeUser(user) });
};

// POST /api/auth/login  (public)
const login = async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  // We need the password here, so we ask for it with select("+password")
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  // Compare the typed password with the hashed one in the database
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  sendTokenCookie(res, user._id);
  res.json({ message: "Login successful", user: safeUser(user) });
};

// POST /api/auth/logout
const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  res.json({ message: "Logged out successfully" });
};

// GET /api/auth/me  (public) - returns the logged-in user, or null for visitors
const getMe = (req, res) => {
  res.json({ user: req.user ? safeUser(req.user) : null });
};

module.exports = { register, login, logout, getMe, safeUser };
