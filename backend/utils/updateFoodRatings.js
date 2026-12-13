// utils/updateFoodRatings.js
// Recalculates the average rating and number of reviews for some foods.
// Called whenever a review is added or deleted.
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Food = require("../models/Food");

const updateFoodRatings = async (foodIds) => {
  for (const foodId of foodIds) {
    const id = new mongoose.Types.ObjectId(String(foodId));

    // Average of all reviews whose order contained this food
    const result = await Review.aggregate([
      { $match: { foods: id } },
      { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);

    const average = result.length > 0 ? Math.round(result[0].average * 10) / 10 : 0; // e.g. 4.3
    const count = result.length > 0 ? result[0].count : 0;

    await Food.updateOne({ _id: id }, { averageRating: average, reviewCount: count });
  }
};

module.exports = updateFoodRatings;
