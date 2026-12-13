// models/Food.js
const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    image: { type: String, required: true, trim: true }, // image URL
    // Relationship: each food belongs to one category (stored as an ObjectId)
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    available: { type: Boolean, default: true },
    popular: { type: Boolean, default: false }, // shown on the homepage
    // Filled in automatically from customer reviews (see utils/updateFoodRatings.js)
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Food", foodSchema);
