// pages/admin/ManageCategories.jsx - add, edit and delete categories
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";

function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null); // null = adding, otherwise editing
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = () => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Category name is required");
      return;
    }

    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, { name, description });
        setSuccess("Category updated");
      } else {
        await api.post("/categories", { name, description });
        setSuccess("Category added");
      }
      resetForm();
      loadCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Put the category's values into the form for editing
  const handleEdit = (category) => {
    setEditingId(category._id);
    setName(category.name);
    setDescription(category.description);
    setSuccess("");
    setError("");
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/categories/${category._id}`);
      setSuccess("Category deleted");
      loadCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="page-title left">Manage Categories</h1>
      <Message type="error">{error}</Message>
      <Message type="success">{success}</Message>

      <form className="form-card" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Category" : "Add New Category"}</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sandwiches" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description" />
          </div>
        </div>
        <div className="actions">
          <button type="submit" className="btn btn-primary">{editingId ? "Update Category" : "Add Category"}</button>
          {editingId && <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>}
        </div>
      </form>

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Description</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category._id}>
                <td><strong>{category.name}</strong></td>
                <td>{category.description || "-"}</td>
                <td className="actions">
                  <button className="btn btn-outline btn-sm" onClick={() => handleEdit(category)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(category)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.length === 0 && <p className="empty-text">No categories yet.</p>}
      </div>
    </div>
  );
}

export default ManageCategories;
