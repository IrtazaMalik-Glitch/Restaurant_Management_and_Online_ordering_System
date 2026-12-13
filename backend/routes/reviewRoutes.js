// routes/reviewRoutes.js
const express = require("express");
const {
  createReview,
  getReviews,
  getOrderReview,
  getAllReviews,
  deleteReview,
} = require("../controllers/reviewController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getReviews); // public
router.post("/", protect, createReview); // customer
router.get("/all", protect, adminOnly, getAllReviews); // admin
router.get("/order/:orderId", protect, getOrderReview); // owner or admin
router.delete("/:id", protect, adminOnly, deleteReview); // admin

module.exports = router;
