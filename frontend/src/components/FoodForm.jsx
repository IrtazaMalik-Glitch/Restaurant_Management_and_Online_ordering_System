// components/FoodForm.jsx
// The same form is used for "Add Food" and "Edit Food".
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import Message from "./Message";
import { handleImageError } from "../utils/helpers";

const emptyFood = {
  name: "",
  description: "",
  price: "",
  image: "",
  category: "",
  available: true,
  popular: false,
};

function FoodForm({ initialData, onSubmit, submitText }) {
  const [formData, setFormData] = useState(initialData || emptyFood);
  // The image preview only updates when the admin leaves the Image URL box,
  // so the browser doesn't try to load half-typed links.
  const [previewUrl, setPreviewUrl] = useState(formData.image);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Load categories for the dropdown
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  // One change handler for all inputs. Checkboxes use "checked" instead of "value".
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Simple frontend validation (the backend validates again)
    if (!formData.name || !formData.description || !formData.image || !formData.category) {
      setError("Please fill in all required fields");
      return;
    }
    if (Number(formData.price) <= 0) {
      setError("Price must be greater than 0");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({ ...formData, price: Number(formData.price) });
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <Message type="error">{error}</Message>

      <div className="form-group">
        <label>Food Name *</label>
        <input name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Zinger Burger" />
      </div>

      <div className="form-group">
        <label>Description *</label>
        <textarea name="description" rows="3" value={formData.description} onChange={handleChange} placeholder="Short description of the dish" />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Price (Rs.) *</label>
          <input type="number" name="price" min="1" value={formData.price} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Category *</label>
          <select name="category" value={formData.category} onChange={handleChange}>
            <option value="">-- Select category --</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Image URL *</label>
        <input
          name="image"
          value={formData.image}
          onChange={handleChange}
          onBlur={() => setPreviewUrl(formData.image)}
          placeholder="https://..."
        />
        {previewUrl && (
          <img className="image-preview" src={previewUrl} alt="Preview" onError={handleImageError} />
        )}
      </div>

      <div className="checkbox-row">
        <label>
          <input type="checkbox" name="available" checked={formData.available} onChange={handleChange} />
          Available for ordering
        </label>
        <label>
          <input type="checkbox" name="popular" checked={formData.popular} onChange={handleChange} />
          Show as popular on homepage
        </label>
      </div>

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? "Saving..." : submitText}
      </button>
    </form>
  );
}

export default FoodForm;
