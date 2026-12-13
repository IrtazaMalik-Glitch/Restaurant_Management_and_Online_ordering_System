// pages/customer/CustomerDashboard.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import StatusBadge from "../../components/StatusBadge";
import OrderProgress from "../../components/OrderProgress";
import { formatDate, formatPrice } from "../../utils/helpers";

function CustomerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load my orders now and every 10 seconds
  useEffect(() => {
    const loadOrders = () => {
      api
        .get("/orders")
        .then((res) => setOrders(res.data))
        .catch((err) => setError(getErrorMessage(err)))
        .finally(() => setLoading(false));
    };
    loadOrders();
    const timer = setInterval(loadOrders, 10000);
    return () => clearInterval(timer);
  }, []);

  if (loading) return <Loader />;

  // Orders that are not finished yet
  const activeOrders = orders.filter(
    (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancelled"
  );
  const deliveredCount = orders.filter((o) => o.orderStatus === "Delivered").length;
  const toRate = orders.filter((o) => o.orderStatus === "Delivered" && !o.reviewed);

  return (
    <div>
      <h1 className="page-title left">Hello, {user.name} 👋</h1>
      <Message type="error">{error}</Message>

      {toRate.length > 0 && (
        <div className="rate-banner">
          <div>
            <h3>⭐ You have {toRate.length} order(s) to rate</h3>
            <p>Tell us how your food was — your review appears on our website.</p>
          </div>
          <Link to={`/account/orders/${toRate[0]._id}`} className="btn btn-primary">Rate Now</Link>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card"><span>Total Orders</span><strong>{orders.length}</strong></div>
        <div className="stat-card"><span>Active Orders</span><strong>{activeOrders.length}</strong></div>
        <div className="stat-card"><span>Delivered</span><strong>{deliveredCount}</strong></div>
      </div>

      <h2>Active Orders</h2>
      {activeOrders.length === 0 ? (
        <p className="empty-text">
          No active orders. <Link to="/menu">Order something tasty!</Link>
        </p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Order ID</th><th>Date</th><th>Total</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {activeOrders.map((order) => (
                <tr key={order._id}>
                  <td>{order.orderId}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{formatPrice(order.totalAmount)}</td>
                  <td>
                    <StatusBadge status={order.orderStatus} />
                    <OrderProgress order={order} />
                  </td>
                  <td><Link to={`/account/orders/${order._id}`} className="btn btn-outline btn-sm">Track</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CustomerDashboard;
