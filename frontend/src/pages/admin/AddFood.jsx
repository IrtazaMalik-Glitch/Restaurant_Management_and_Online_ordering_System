// pages/admin/AddFood.jsx
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import FoodForm from "../../components/FoodForm";

function AddFood() {
  const navigate = useNavigate();

  // Called by FoodForm when the admin presses "Add Food"
  const handleCreate = async (foodData) => {
    await api.post("/foods", foodData);
    navigate("/admin/foods", { state: { message: `"${foodData.name}" was added` } });
  };

  return (
    <div>
      <h1 className="page-title left">Add New Food</h1>
      <FoodForm onSubmit={handleCreate} submitText="Add Food" />
    </div>
  );
}

export default AddFood;
