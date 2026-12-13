// routes/orderRoutes.js
// All order routes need a logged-in user.
// The controllers check whether the user is an admin or the order owner.
const express = require("express");
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
} = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/", protect, getOrders);
router.get("/:id", protect, getOrderById);
router.put("/:id", protect, updateOrder);

module.exports = router;
