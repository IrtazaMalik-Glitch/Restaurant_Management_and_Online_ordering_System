// controllers/categoryController.js
const Category = require("../models/Category");
const Food = require("../models/Food");

// GET /api/categories  (public)
const getCategories = async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
};

// POST /api/categories  (admin)
const createCategory = async (req, res) => {
  const { name, description } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Category name is required" });
  }

  const category = await Category.create({ name: name.trim(), description });
  res.status(201).json(category);
};

// PUT /api/categories/:id  (admin)
const updateCategory = async (req, res) => {
  const { name, description } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Category name is required" });
  }

  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { name: name.trim(), description },
    { returnDocument: "after", runValidators: true } // return the UPDATED document
  );

  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }
  res.json(category);
};

// DELETE /api/categories/:id  (admin)
const deleteCategory = async (req, res) => {
  // Do not allow deleting a category that still has foods in it
  const foodCount = await Food.countDocuments({ category: req.params.id });
  if (foodCount > 0) {
    return res.status(400).json({
      message: `Cannot delete: ${foodCount} food item(s) still use this category`,
    });
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }
  res.json({ message: "Category deleted" });
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
