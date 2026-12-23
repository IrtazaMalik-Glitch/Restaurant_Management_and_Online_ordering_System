// pages/customer/OrderDetails.jsx
// Shows one order with a tracking timeline.
// This page is used by customers AND admins:
// - customers can cancel a Pending order and watch it live
// - admins can Confirm / Reject / mark Delivered, or pick any status
// The page refreshes every 5 seconds so the tracking moves by itself.
// When the order is Delivered, the customer is asked to rate it.
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import StatusBadge from "../../components/StatusBadge";
import OrderProgress from "../../components/OrderProgress";
import { whatsappLink } from "../../utils/whatsapp";
import Modal from "../../components/Modal";
import ReviewForm from "../../components/ReviewForm";
import ReviewCard from "../../components/ReviewCard";
import { ACTIVE_STATUSES, formatDate, formatPrice, handleImageError, ORDER_STATUSES } from "../../utils/helpers";

// The normal order of steps (Cancelled is shown separately)
const TRACKING_STEPS = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered"];

function OrderDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [review, setReview] = useState(null); // the customer's review of this order
  const [showRating, setShowRating] = useState(false); // is the rating pop-up open?
  const ratingAutoOpened = useRef(false); // open the pop-up automatically only once

  // Load the order now, and again every 5 seconds (live tracking)
  useEffect(() => {
    const loadOrder = () => {
      api
        .get(`/orders/${id}`)
        .then((res) => setOrder(res.data))
        .catch((err) => setError(getErrorMessage(err)))
        .finally(() => setLoading(false));
    };
    loadOrder();
    const timer = setInterval(loadOrder, 5000);
    return () => clearInterval(timer);
  }, [id]);

  // When the order is delivered: load its review (if there is one),
  // and open the rating pop-up for the customer if they have not rated yet.
  const isDelivered = order && order.orderStatus === "Delivered";
  const isReviewed = order && order.reviewed;
  useEffect(() => {
    if (!isDelivered) return;

    if (isReviewed) {
      api.get(`/reviews/order/${id}`).then((res) => setReview(res.data.review)).catch(() => {});
    } else if (!isAdmin && !ratingAutoOpened.current) {
      ratingAutoOpened.current = true;
      setShowRating(true);
    }
  }, [id, isDelivered, isReviewed, isAdmin]);

  // Called by ReviewForm after the review was saved
  const handleReviewed = (newReview) => {
    setReview(newReview);
    setOrder({ ...order, reviewed: true });
    setShowRating(false);
    setSuccess("⭐ Thank you for your review! It is now shown on our website.");
  };

  // Sends the new status to the backend
  const changeStatus = async (newStatus) => {
    setError("");
    setSuccess("");
    try {
      const res = await api.put(`/orders/${id}`, { orderStatus: newStatus });
      setOrder(res.data.order);
      setSuccess(`Order status changed to "${newStatus}"`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCancel = () => {
    const question = isAdmin
      ? "Reject this order? The customer will be told it was cancelled."
      : "Are you sure you want to cancel this order?";
    if (window.confirm(question)) {
      changeStatus("Cancelled");
    }
  };

  if (loading) return <Loader />;
  if (!order) return <Message type="error">{error || "Order not found"}</Message>;

  const currentStep = TRACKING_STEPS.indexOf(order.orderStatus);
  const backLink = isAdmin ? "/admin/orders" : "/account/orders";

  return (
    <div>
      <Link to={backLink} className="back-link">← Back to Orders</Link>
      <div className="order-header">
        <h1 className="page-title left">Order {order.orderId}</h1>
        <StatusBadge status={order.orderStatus} />
      </div>
      <p className="hint">Placed on {formatDate(order.createdAt)}</p>

      <Message type="error">{error}</Message>
      <Message type="success">{success}</Message>

      {/* Tracking timeline */}
      {order.orderStatus === "Cancelled" ? (
        <Message type="error">This order has been cancelled.</Message>
      ) : (
        <div className="tracker">
          {TRACKING_STEPS.map((step, index) => (
            <div
              key={step}
              className={`tracker-step ${index <= currentStep ? "done" : ""} ${index === currentStep && step !== "Delivered" ? "current" : ""}`}
            >
              <div className="tracker-dot">{index <= currentStep ? "✓" : index + 1}</div>
              <span>{step}</span>
            </div>
          ))}
        </div>
      )}

      {/* Live countdown (after the order is confirmed) */}
      {(ACTIVE_STATUSES.includes(order.orderStatus) || order.orderStatus === "Delivered") && (
        <div className="form-card">
          <OrderProgress order={order} />
        </div>
      )}

      {/* Rating: ask the customer, or show the review that was given */}
      {isDelivered && !order.reviewed && !isAdmin && (
        <div className="rate-banner">
          <div>
            <h3>⭐ How was your food?</h3>
            <p>Your order was delivered. Rate it to help other customers!</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowRating(true)}>Rate Your Order</button>
        </div>
      )}
      {isDelivered && order.reviewed && review && (
        <div className="form-card my-review">
          <h3 style={{ marginBottom: 12 }}>{isAdmin ? "Customer's review" : "Your review"}</h3>
          <ReviewCard review={{ ...review, userName: review.userName || user.name }} />
        </div>
      )}
      {showRating && !isAdmin && (
        <Modal onClose={() => setShowRating(false)}>
          <div className="modal-emoji">🍽️</div>
          <h2>Rate your order</h2>
          <p className="modal-subtitle">
            {order.items.map((i) => i.name).join(", ")}
          </p>
          <ReviewForm orderId={order._id} onReviewed={handleReviewed} />
        </Modal>
      )}

      {order.orderStatus === "Pending" && !isAdmin && (
        <Message type="info">⏳ Waiting for the restaurant to confirm your order...</Message>
      )}

      {/* Admin: quick buttons + any status / Customer: cancel */}
      {isAdmin ? (
        <div className="form-card status-box">
          {order.orderStatus === "Pending" && (
            <>
              <button className="btn btn-success" onClick={() => changeStatus("Confirmed")}>✓ Confirm Order</button>
              <button className="btn btn-danger" onClick={handleCancel}>✕ Reject</button>
            </>
          )}
          {ACTIVE_STATUSES.includes(order.orderStatus) && (
            <button className="btn btn-success" onClick={() => changeStatus("Delivered")}>Mark Delivered Now</button>
          )}
          <a className="btn btn-whatsapp" href={whatsappLink(order)} target="_blank" rel="noreferrer">
            💬 Send on WhatsApp
          </a>
          <label>Or set status: </label>
          <select value={order.orderStatus} onChange={(e) => changeStatus(e.target.value)}>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      ) : (
        order.orderStatus === "Pending" && (
          <button className="btn btn-danger" onClick={handleCancel}>Cancel Order</button>
        )
      )}

      <div className="details-grid">
        <div className="form-card">
          <h2>Delivery Details</h2>
          <p><strong>Name:</strong> {order.customerName}</p>
          <p><strong>Phone:</strong> {order.phone}</p>
          <p><strong>Address:</strong> {order.address}</p>
          {order.instructions && <p><strong>Instructions:</strong> {order.instructions}</p>}
          <p><strong>Payment:</strong> {order.paymentMethod}</p>
          {isAdmin && order.userId && (
            <p><strong>Account:</strong> {order.userId.name} ({order.userId.email})</p>
          )}
        </div>

        <div className="form-card">
          <h2>Items</h2>
          {order.items.map((item) => (
            <div className="order-item" key={item.food}>
              <img src={item.image} alt={item.name} onError={handleImageError} />
              <span>{item.quantity} x {item.name}</span>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </div>
          ))}
          <hr />
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span>{order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}</span>
          </div>
          <div className="summary-row summary-total"><span>Total</span><span>{formatPrice(order.totalAmount)}</span></div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetails;
