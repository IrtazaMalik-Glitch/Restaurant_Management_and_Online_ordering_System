// components/ReviewForm.jsx
// Lets a customer rate a delivered order with 1-5 stars and a comment.
import { useState } from "react";
import api, { getErrorMessage } from "../services/api";
import Message from "./Message";

const LABELS = ["", "Poor 😞", "Fair 😐", "Good 🙂", "Very good 😋", "Excellent! 🤩"];

function ReviewForm({ orderId, onReviewed }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0); // star under the mouse
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (rating === 0) {
      setError("Please click on the stars to choose a rating");
      return;
    }

    setSaving(true);
    try {
      const res = await api.post("/reviews", { orderId, rating, comment });
      onReviewed(res.data.review); // tell the parent page the review was saved
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  const shownStars = hover || rating;

  return (
    <form onSubmit={handleSubmit}>
      <Message type="error">{error}</Message>

      <div className="star-input" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            type="button"
            key={star}
            className={star <= shownStars ? "on" : ""}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            aria-label={`${star} star`}
          >
            ★
          </button>
        ))}
      </div>
      <p className="star-label">{LABELS[shownStars]}</p>

      <div className="form-group">
        <label>Tell us more (optional)</label>
        <textarea
          rows="3"
          maxLength="500"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How was the taste, portion size and delivery?"
        />
        <small className="hint">{comment.length}/500</small>
      </div>

      <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
        {saving ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}

export default ReviewForm;
