// routes/userRoutes.js
const express = require("express");
const { getUsers, deleteUser, updateProfile } = require("../controllers/userController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, adminOnly, getUsers);
router.put("/profile", protect, updateProfile);
router.delete("/:id", protect, adminOnly, deleteUser);

module.exports = router;
