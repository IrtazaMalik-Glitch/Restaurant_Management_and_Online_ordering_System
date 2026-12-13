// components/FoodCard.jsx - one food item shown as a card
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import StarRating from "./StarRating";
import { formatPrice, handleImageError } from "../utils/helpers";

function FoodCard({ food, index = 0 }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const handleAdd = () => {
    addToCart(food);
    showToast(`🛒 ${food.name} added to cart`, { to: "/cart", text: "View cart" });
  };

  return (
    // animationDelay makes the cards appear one after another
    <div className="food-card" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <Link to={`/food/${food._id}`} className="food-card-image">
        <img src={food.image} alt={food.name} onError={handleImageError} loading="lazy" />
        {food.popular && <span className="popular-tag">🔥 Popular</span>}
        <span className={food.available ? "availability in" : "availability out"}>
          {food.available ? "Available" : "Sold out"}
        </span>
        <span className="price-tag">{formatPrice(food.price)}</span>
      </Link>

      <div className="food-card-body">
        <div className="food-card-top">
          <span className="food-category">{food.category ? food.category.name : "Uncategorised"}</span>
          {food.reviewCount > 0 ? (
            <span className="food-rating">
              <StarRating rating={food.averageRating} count={food.reviewCount} />
            </span>
          ) : (
            <span className="no-rating">No ratings yet</span>
          )}
        </div>
        <h3><Link to={`/food/${food._id}`}>{food.name}</Link></h3>
        <p className="food-description">{food.description}</p>
        <div className="food-card-actions">
          <Link to={`/food/${food._id}`} className="btn btn-outline btn-sm">Details</Link>
          <button className="btn btn-primary btn-sm" onClick={handleAdd} disabled={!food.available}>
            {food.available ? "Add to Cart" : "Unavailable"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default FoodCard;
