// controllers/statsController.js
const Order = require("../models/Order");
const User = require("../models/User");
const Food = require("../models/Food");
const Review = require("../models/Review");

// GET /api/stats  (admin) - numbers for the admin dashboard
const getDashboardStats = async (req, res) => {
  const totalOrders = await Order.countDocuments();
  const totalCustomers = await User.countDocuments({ role: "customer" });
  const totalFoods = await Food.countDocuments();
  const pendingOrders = await Order.countDocuments({ orderStatus: "Pending" });
  const activeOrders = await Order.countDocuments({
    orderStatus: { $in: ["Confirmed", "Preparing", "Out for Delivery"] },
  });

  // Completed sales = sum of totalAmount for all Delivered orders
  const sales = await Order.aggregate([
    { $match: { orderStatus: "Delivered" } },
    { $group: { _id: null, total: { $sum: "$totalAmount" }, count: { $sum: 1 } } },
  ]);

  // Customer satisfaction
  const ratings = await Review.aggregate([
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  const recentOrders = await Order.find()
    .populate("userId", "name email")
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    totalOrders,
    totalCustomers,
    totalFoods,
    pendingOrders,
    activeOrders,
    completedSales: sales.length > 0 ? sales[0].total : 0,
    completedOrders: sales.length > 0 ? sales[0].count : 0,
    averageRating: ratings.length ? Math.round(ratings[0].average * 10) / 10 : 0,
    totalReviews: ratings.length ? ratings[0].count : 0,
    recentOrders,
  });
};

module.exports = { getDashboardStats };
