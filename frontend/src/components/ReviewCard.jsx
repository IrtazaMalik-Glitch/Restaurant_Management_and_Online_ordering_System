// components/ReviewCard.jsx - one customer review
import StarRating from "./StarRating";

// "Ayesha Khan" -> "AK"
const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// Shows how long ago the review was written, e.g. "3 days ago"
const timeAgo = (date) => {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

function ReviewCard({ review }) {
  return (
    <div className="review-card">
      <StarRating rating={review.rating} showNumber={false} />
      <p className="review-text">{review.comment ? `"${review.comment}"` : "Rated without a comment."}</p>
      {review.foods && review.foods.length > 0 && (
        <p className="review-foods">🍽️ Ordered: {review.foods.map((f) => f.name).join(", ")}</p>
      )}
      <div className="review-author">
        <div className="avatar">{getInitials(review.userName)}</div>
        <div>
          <strong>{review.userName}</strong>
          <small>Verified order • {timeAgo(review.createdAt)}</small>
        </div>
      </div>
    </div>
  );
}

export default ReviewCard;
