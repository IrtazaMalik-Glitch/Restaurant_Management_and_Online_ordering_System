// routes/authRoutes.js
const express = require("express");
const { register, login, logout, getMe } = require("../controllers/authController");
const { checkUser } = require("../middleware/authMiddleware");

const rateLimit = require("../middleware/rateLimit");

const router = express.Router();
const authLimiter = rateLimit({ max: 20 });

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/logout", logout);
router.get("/me", checkUser, getMe); // returns { user: null } for visitors

module.exports = router;
