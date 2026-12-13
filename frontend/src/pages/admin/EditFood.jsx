// pages/admin/EditFood.jsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";
import FoodForm from "../../components/FoodForm";
import Loader from "../../components/Loader";
import Message from "../../components/Message";

function EditFood() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [food, setFood] = useState(null);
  const [error, setError] = useState("");

  // Load the food we want to edit
  useEffect(() => {
    api
      .get(`/foods/${id}`)
      .then((res) => {
        const data = res.data;
        setFood({
          name: data.name,
          description: data.description,
          price: data.price,
          image: data.image,
          category: data.category ? data.category._id : "",
          available: data.available,
          popular: data.popular,
        });
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleUpdate = async (foodData) => {
    await api.put(`/foods/${id}`, foodData);
    navigate("/admin/foods", { state: { message: `"${foodData.name}" was updated` } });
  };

  if (error) return <Message type="error">{error}</Message>;
  if (!food) return <Loader />;

  return (
    <div>
      <h1 className="page-title left">Edit Food</h1>
      <FoodForm initialData={food} onSubmit={handleUpdate} submitText="Update Food" />
    </div>
  );
}

export default EditFood;
