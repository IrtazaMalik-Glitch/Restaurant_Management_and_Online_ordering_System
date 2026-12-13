// pages/admin/ManageReviews.jsx - see all customer reviews and remove bad ones
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import StarRating from "../../components/StarRating";
import { formatDate } from "../../utils/helpers";

function ManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [starFilter, setStarFilter] = useState(0); // 0 = all ratings
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api
      .get("/reviews/all")
      .then((res) => setReviews(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (review) => {
    if (!window.confirm(`Delete the review by ${review.userName}? It will be removed from the website.`)) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/reviews/${review._id}`);
      setReviews(reviews.filter((r) => r._id !== review._id));
      setSuccess("Review deleted and food ratings updated");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Average of all reviews
  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const visible = starFilter ? reviews.filter((r) => r.rating === starFilter) : reviews;

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="page-title left">Customer Reviews</h1>
      <Message type="error">{error}</Message>
      <Message type="success">{success}</Message>

      <div className="stats-grid">
        <div className="stat-card"><span>⭐ Average Rating</span><strong>{average} / 5</strong><StarRating rating={Number(average)} showNumber={false} /></div>
        <div className="stat-card"><span>💬 Total Reviews</span><strong>{reviews.length}</strong></div>
        <div className="stat-card"><span>😍 5-Star Reviews</span><strong>{reviews.filter((r) => r.rating === 5).length}</strong></div>
        <div className="stat-card"><span>😞 1–2 Star Reviews</span><strong>{reviews.filter((r) => r.rating <= 2).length}</strong></div>
      </div>

      <div className="filter-buttons tabs-left">
        {[0, 5, 4, 3, 2, 1].map((stars) => (
          <button
            key={stars}
            className={starFilter === stars ? "filter-btn active" : "filter-btn"}
            onClick={() => setStarFilter(stars)}
          >
            {stars === 0 ? "All" : `${stars} ★`}
          </button>
        ))}
      </div>

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr><th>Customer</th><th>Rating</th><th>Comment</th><th>Foods</th><th>Order</th><th>Date</th><th></th></tr>
          </thead>
          <tbody>
            {visible.map((review) => (
              <tr key={review._id}>
                <td>{review.userName}</td>
                <td><StarRating rating={review.rating} showNumber={false} /></td>
                <td style={{ maxWidth: 280 }}>{review.comment || <span className="hint">No comment</span>}</td>
                <td>{review.foods.map((f) => f.name).join(", ")}</td>
                <td>{review.order ? review.order.orderId : "-"}</td>
                <td>{formatDate(review.createdAt)}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete(review)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <p className="empty-text">No reviews found.</p>}
      </div>
    </div>
  );
}

export default ManageReviews;
