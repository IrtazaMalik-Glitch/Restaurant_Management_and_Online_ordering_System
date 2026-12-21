// controllers/reviewController.js
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Order = require("../models/Order");
const updateFoodRatings = require("../utils/updateFoodRatings");

// POST /api/reviews  (logged-in customer)
// Body: { orderId, rating, comment }
const createReview = async (req, res) => {
  const { orderId, rating, comment } = req.body;
  const stars = Number(rating);

  if (typeof orderId !== "string" || !mongoose.isValidObjectId(orderId)) {
    return res.status(400).json({ message: "Invalid order" });
  }
  if (comment !== undefined && typeof comment !== "string") {
    return res.status(400).json({ message: "Comment must be text" });
  }
  // 1. Validate the input
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return res.status(400).json({ message: "Please choose a rating from 1 to 5 stars" });
  }
  if (comment && comment.length > 500) {
    return res.status(400).json({ message: "Comment can be at most 500 characters" });
  }

  // 2. The order must exist, belong to this customer and be delivered
  const order = await Order.findById(orderId);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  if (order.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      message: `This order was placed by a different account, but you are logged in as ${req.user.email}. Log out and log in with the account that placed the order, then rate it.`,
    });
  }
  if (order.orderStatus !== "Delivered") {
    return res.status(400).json({ message: "You can review an order after it is delivered" });
  }
  if (order.reviewed) {
    return res.status(400).json({ message: "You have already reviewed this order" });
  }

  // 3. Save the review
  const foodIds = order.items.map((item) => item.food);
  const review = await Review.create({
    order: order._id,
    user: req.user._id,
    userName: req.user.name,
    foods: foodIds,
    rating: stars,
    comment: comment ? comment.trim() : "",
  });

  // 4. Mark the order as reviewed and update the foods' average ratings
  order.reviewed = true;
  await order.save();
  await updateFoodRatings(foodIds);

  await review.populate("foods", "name"); // send food names back, not only IDs
  res.status(201).json({ message: "Thank you for your review!", review });
};

// GET /api/reviews  (public)
// Optional query: ?food=<foodId>&limit=6
// Returns the latest reviews plus the average rating.
const getReviews = async (req, res) => {
  const filter = {};
  if (req.query.food) {
    if (!mongoose.isValidObjectId(req.query.food)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    filter.foods = new mongoose.Types.ObjectId(String(req.query.food));
  }
  const limit = Math.min(Number(req.query.limit) || 20, 50);

  const reviews = await Review.find(filter)
    .select("userName rating comment foods createdAt") // only public information
    .populate("foods", "name")
    .sort({ createdAt: -1 })
    .limit(limit);

  // Average rating of ALL matching reviews (not only the ones returned)
  const summary = await Review.aggregate([
    { $match: filter },
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  res.json({
    reviews,
    averageRating: summary.length ? Math.round(summary[0].average * 10) / 10 : 0,
    totalReviews: summary.length ? summary[0].count : 0,
  });
};

// GET /api/reviews/order/:orderId  (logged in) - the review for one order, or null
const getOrderReview = async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  const isOwner = order.userId.toString() === req.user._id.toString();
  if (req.user.role !== "admin" && !isOwner) {
    return res.status(403).json({ message: "You can only view your own orders" });
  }

  const review = await Review.findOne({ order: order._id }).populate("foods", "name");
  res.json({ review });
};

// GET /api/reviews/all  (admin) - every review with its order number
const getAllReviews = async (req, res) => {
  const reviews = await Review.find()
    .populate("foods", "name")
    .populate("order", "orderId")
    .sort({ createdAt: -1 });
  res.json(reviews);
};

// DELETE /api/reviews/:id  (admin) - remove an unsuitable review
const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    return res.status(404).json({ message: "Review not found" });
  }

  await review.deleteOne();
  // Let the customer review that order again, and recalculate the ratings
  await Order.updateOne({ _id: review.order }, { reviewed: false });
  await updateFoodRatings(review.foods);

  res.json({ message: "Review deleted" });
};

module.exports = { createReview, getReviews, getOrderReview, getAllReviews, deleteReview };
