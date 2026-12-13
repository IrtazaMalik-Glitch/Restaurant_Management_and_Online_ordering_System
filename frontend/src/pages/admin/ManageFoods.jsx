// pages/admin/ManageFoods.jsx - list, edit and delete food items
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import { formatPrice, handleImageError } from "../../utils/helpers";

function ManageFoods() {
  const location = useLocation();
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // A message can be passed from the Add/Edit page after saving
  const [success, setSuccess] = useState((location.state && location.state.message) || "");

  const loadFoods = () => {
    api
      .get("/foods")
      .then((res) => setFoods(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFoods();
  }, []);

  const handleDelete = async (food) => {
    if (!window.confirm(`Delete "${food.name}"? This cannot be undone.`)) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/foods/${food._id}`);
      setFoods(foods.filter((f) => f._id !== food._id)); // remove it from the table
      setSuccess(`"${food.name}" was deleted`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Simple search inside the loaded list
  const filteredFoods = foods.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <Loader />;

  return (
    <div>
      <div className="section-header">
        <h1 className="page-title left">Manage Foods</h1>
        <Link to="/admin/foods/add" className="btn btn-primary">+ Add Food</Link>
      </div>

      <Message type="error">{error}</Message>
      <Message type="success">{success}</Message>

      <input
        className="search-input"
        placeholder="Search foods..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Available</th><th>Popular</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filteredFoods.map((food) => (
              <tr key={food._id}>
                <td><img className="table-img" src={food.image} alt={food.name} onError={handleImageError} /></td>
                <td>{food.name}</td>
                <td>{food.category ? food.category.name : "-"}</td>
                <td>{formatPrice(food.price)}</td>
                <td>{food.available ? <span className="text-success">Yes</span> : <span className="text-danger">No</span>}</td>
                <td>{food.popular ? "⭐" : "-"}</td>
                <td className="actions">
                  <Link to={`/admin/foods/edit/${food._id}`} className="btn btn-outline btn-sm">Edit</Link>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(food)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredFoods.length === 0 && <p className="empty-text">No food items found.</p>}
      </div>
    </div>
  );
}

export default ManageFoods;
