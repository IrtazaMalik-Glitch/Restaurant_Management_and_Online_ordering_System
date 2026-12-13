// controllers/foodController.js
const mongoose = require("mongoose");
const Food = require("../models/Food");
const Category = require("../models/Category");

// Makes user text safe to use inside a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Checks the food fields sent by the admin. Returns an error message or null.
const validateFood = async (body) => {
  const { name, description, price, image, category } = body;

  if (!name || !description || !image || !category || price === undefined || price === "") {
    return "Name, description, price, image and category are required";
  }
  if ([name, description, image, category].some((v) => typeof v !== "string")) {
    return "Name, description, image and category must be text";
  }
  if (isNaN(price) || Number(price) <= 0) {
    return "Price must be a positive number";
  }
  if (!mongoose.isValidObjectId(category)) {
    return "Selected category does not exist";
  }
  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    return "Selected category does not exist";
  }
  return null;
};

// GET /api/foods  (public)
// Optional query params: ?search=burger&category=<categoryId>&popular=true
const getFoods = async (req, res) => {
  const { search, category, popular } = req.query;
  const filter = {};

  if (typeof search === "string" && search) {
    filter.name = { $regex: escapeRegex(search), $options: "i" }; // "i" = case insensitive
  }
  if (typeof category === "string" && mongoose.isValidObjectId(category)) {
    filter.category = category;
  }
  if (popular === "true") {
    filter.popular = true;
  }

  // populate replaces the category ObjectId with the real category document
  const foods = await Food.find(filter).populate("category", "name").sort({ createdAt: -1 });
  res.json(foods);
};

// GET /api/foods/:id  (public)
const getFoodById = async (req, res) => {
  const food = await Food.findById(req.params.id).populate("category", "name");
  if (!food) {
    return res.status(404).json({ message: "Food not found" });
  }
  res.json(food);
};

// POST /api/foods  (admin)
const createFood = async (req, res) => {
  const error = await validateFood(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const { name, description, price, image, category, available, popular } = req.body;
  const food = await Food.create({
    name,
    description,
    price: Number(price),
    image,
    category,
    available: available !== false,
    popular: popular === true,
  });
  res.status(201).json(food);
};

// PUT /api/foods/:id  (admin)
const updateFood = async (req, res) => {
  const error = await validateFood(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const { name, description, price, image, category, available, popular } = req.body;
  const food = await Food.findByIdAndUpdate(
    req.params.id,
    {
      name,
      description,
      price: Number(price),
      image,
      category,
      available: available !== false,
      popular: popular === true,
    },
    { returnDocument: "after", runValidators: true }
  );

  if (!food) {
    return res.status(404).json({ message: "Food not found" });
  }
  res.json(food);
};

// DELETE /api/foods/:id  (admin)
const deleteFood = async (req, res) => {
  const food = await Food.findByIdAndDelete(req.params.id);
  if (!food) {
    return res.status(404).json({ message: "Food not found" });
  }
  res.json({ message: "Food deleted" });
};

module.exports = { getFoods, getFoodById, createFood, updateFood, deleteFood };
