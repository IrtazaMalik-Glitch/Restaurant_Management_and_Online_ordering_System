// components/OrderProgress.jsx
// Shows a progress bar and a live countdown for an order that is on its way.
// The server moves the order forward by itself; this only DISPLAYS the progress.
import { useNow } from "../hooks/useNow";
import { ACTIVE_STATUSES, formatCountdown, formatDate } from "../utils/helpers";

function OrderProgress({ order }) {
  const now = useNow(); // re-renders every second

  if (order.orderStatus === "Delivered") {
    return (
      <span className="delivered-label">
        ✅ Order Delivered{order.deliveredAt ? ` • ${formatDate(order.deliveredAt)}` : ""}
      </span>
    );
  }

  // Only show the bar for orders that were confirmed and are on their way
  if (!ACTIVE_STATUSES.includes(order.orderStatus) || !order.confirmedAt || !order.estimatedDeliveryAt) {
    return null;
  }

  const start = new Date(order.confirmedAt).getTime();
  const end = new Date(order.estimatedDeliveryAt).getTime();
  const percent = Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
  const timeLeft = end - now;

  return (
    <div className="order-progress">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${percent}%` }}></div>
      </div>
      <small>
        {timeLeft > 0 ? `🛵 Arriving in ${formatCountdown(timeLeft)}` : "🛵 Arriving now..."}
      </small>
    </div>
  );
}

export default OrderProgress;
