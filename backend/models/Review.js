// models/Review.js
// A customer's rating (1-5 stars) and comment for one delivered order.
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    // One review per order: "unique" stops a customer reviewing the same order twice
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true }, // copied so the review still shows if the user is deleted
    foods: [{ type: mongoose.Schema.Types.ObjectId, ref: "Food" }], // the foods in that order
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
