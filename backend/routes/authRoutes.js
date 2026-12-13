// routes/authRoutes.js
const express = require("express");
const { register, login, logout, getMe } = require("../controllers/authController");
const { checkUser } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", checkUser, getMe); // returns { user: null } for visitors

module.exports = router;
