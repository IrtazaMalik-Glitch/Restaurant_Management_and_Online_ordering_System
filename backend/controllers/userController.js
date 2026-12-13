// controllers/userController.js
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Order = require("../models/Order");
const { safeUser } = require("./authController");

// GET /api/users  (admin) - list all customers with their order count
const getUsers = async (req, res) => {
  const customers = await User.find({ role: "customer" }).sort({ createdAt: -1 });

  // Count orders and money spent for every customer in one database query
  const orderStats = await Order.aggregate([
    {
      $group: {
        _id: "$userId",
        orderCount: { $sum: 1 },
        totalSpent: {
          $sum: { $cond: [{ $eq: ["$orderStatus", "Delivered"] }, "$totalAmount", 0] },
        },
      },
    },
  ]);

  const result = customers.map((customer) => {
    const stats = orderStats.find((s) => s._id.toString() === customer._id.toString());
    return {
      ...safeUser(customer),
      orderCount: stats ? stats.orderCount : 0,
      totalSpent: stats ? stats.totalSpent : 0,
    };
  });

  res.json(result);
};

// DELETE /api/users/:id  (admin) - remove a customer account
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  if (user.role === "admin") {
    return res.status(400).json({ message: "Admin accounts cannot be deleted" });
  }
  await user.deleteOne();
  res.json({ message: "Customer deleted" });
};

// PUT /api/users/profile  (logged in) - update own profile
const updateProfile = async (req, res) => {
  const { name, phone, address, currentPassword, newPassword } = req.body;

  if ([name, phone, address, currentPassword, newPassword].some((v) => v !== undefined && v !== null && typeof v !== "string")) {
    return res.status(400).json({ message: "Invalid profile data" });
  }
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: "Name must be at least 2 characters" });
  }
  if (phone && !/^[0-9+\-\s]{7,15}$/.test(phone)) {
    return res.status(400).json({ message: "Please enter a valid phone number" });
  }

  const user = await User.findById(req.user._id).select("+password");
  user.name = name.trim();
  user.phone = phone || "";
  user.address = address || "";

  // Optional password change
  if (newPassword) {
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }
    const isMatch = await bcrypt.compare(currentPassword || "", user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }
    user.password = await bcrypt.hash(newPassword, 10);
  }

  await user.save();
  res.json({ message: "Profile updated", user: safeUser(user) });
};

module.exports = { getUsers, deleteUser, updateProfile };
