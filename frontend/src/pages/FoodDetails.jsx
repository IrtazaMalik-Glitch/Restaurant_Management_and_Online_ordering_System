// pages/FoodDetails.jsx - details of one food item, with its customer reviews
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import Loader from "../components/Loader";
import Message from "../components/Message";
import StarRating from "../components/StarRating";
import ReviewCard from "../components/ReviewCard";
import { formatPrice, handleImageError } from "../utils/helpers";

function FoodDetails() {
  const { id } = useParams(); // the :id from the URL
  const { addToCart, MAX_QUANTITY } = useCart();
  const { showToast } = useToast();

  const [food, setFood] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    // Load the food and its reviews at the same time
    Promise.all([api.get(`/foods/${id}`), api.get("/reviews", { params: { food: id, limit: 6 } })])
      .then(([foodRes, reviewsRes]) => {
        setFood(foodRes.data);
        setReviews(reviewsRes.data.reviews);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    addToCart(food, quantity);
    showToast(`🛒 ${quantity} x ${food.name} added to cart`, { to: "/cart", text: "View cart" });
  };

  if (loading) return <Loader />;
  if (error) {
    return (
      <div className="container page">
        <Message type="error">{error}</Message>
        <Link to="/menu" className="btn btn-primary">Back to Menu</Link>
      </div>
    );
  }

  return (
    <div className="container page">
      <Link to="/menu" className="back-link">← Back to Menu</Link>

      <div className="food-details">
        <div className="food-details-image">
          <img src={food.image} alt={food.name} onError={handleImageError} />
        </div>

        <div className="food-details-info">
          <span className="food-category">{food.category ? food.category.name : "Uncategorised"}</span>
          <h1>{food.name}</h1>

          {food.reviewCount > 0 ? (
            <StarRating rating={food.averageRating} count={food.reviewCount} />
          ) : (
            <span className="no-rating">No ratings yet — be the first to try it!</span>
          )}

          <p className="food-details-price">{formatPrice(food.price)}</p>
          <p style={{ color: "var(--muted)" }}>{food.description}</p>

          <div className="detail-meta">
            <span className="chip">{food.available ? "✅ Available" : "❌ Sold out"}</span>
            <span className="chip">🛵 30–45 min delivery</span>
            <span className="chip">💵 Cash on Delivery</span>
          </div>

          {food.available && (
            <>
              <div className="quantity-control">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>−</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(Math.min(MAX_QUANTITY, quantity + 1))}>+</button>
              </div>
              <div className="hero-buttons">
                <button className="btn btn-primary btn-lg" onClick={handleAddToCart}>
                  Add to Cart • {formatPrice(food.price * quantity)}
                </button>
                <Link to="/cart" className="btn btn-outline btn-lg">Go to Cart</Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Reviews for this food */}
      <section className="food-reviews">
        <h2>Customer Reviews {food.reviewCount > 0 && `(${food.reviewCount})`}</h2>
        {reviews.length === 0 ? (
          <p className="empty-text">No reviews for this dish yet.</p>
        ) : (
          <div className="testimonial-grid">
            {reviews.map((review) => (
              <ReviewCard key={review._id} review={review} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default FoodDetails;
