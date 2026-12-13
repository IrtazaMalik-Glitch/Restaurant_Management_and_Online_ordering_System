// pages/admin/AdminDashboard.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import StatusBadge from "../../components/StatusBadge";
import { formatDate, formatPrice } from "../../utils/helpers";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the numbers now and every 10 seconds (live dashboard)
  useEffect(() => {
    const loadStats = () => {
      api
        .get("/stats")
        .then((res) => setStats(res.data))
        .catch((err) => setError(getErrorMessage(err)))
        .finally(() => setLoading(false));
    };
    loadStats();
    const timer = setInterval(loadStats, 10000);
    return () => clearInterval(timer);
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;
  if (!stats) return <Message type="error">{error}</Message>;

  return (
    <div>
      <h1 className="page-title left">Dashboard</h1>

      {stats.pendingOrders > 0 && (
        <div className="message message-info alert-row">
          <span>🔔 You have <strong>{stats.pendingOrders}</strong> new order(s) waiting for confirmation.</span>
          <Link to="/admin/orders" className="btn btn-primary btn-sm">Review Orders</Link>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card"><span>🧾 Total Orders</span><strong>{stats.totalOrders}</strong><small>{stats.pendingOrders} new • {stats.activeOrders} in progress</small></div>
        <div className="stat-card"><span>👥 Total Customers</span><strong>{stats.totalCustomers}</strong></div>
        <div className="stat-card"><span>🍔 Total Food Items</span><strong>{stats.totalFoods}</strong></div>
        <div className="stat-card"><span>💰 Completed Sales</span><strong>{formatPrice(stats.completedSales)}</strong><small>{stats.completedOrders} delivered orders</small></div>
        <div className="stat-card"><span>⭐ Customer Rating</span><strong>{stats.totalReviews > 0 ? `${stats.averageRating} / 5` : "—"}</strong><small>{stats.totalReviews} reviews • <Link to="/admin/reviews">view</Link></small></div>
      </div>

      <div className="section-header">
        <h2>Recent Orders</h2>
        <Link to="/admin/orders" className="btn btn-outline btn-sm">View All Orders</Link>
      </div>

      {stats.recentOrders.length === 0 ? (
        <p className="empty-text">No orders yet.</p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((order) => (
                <tr key={order._id}>
                  <td>{order.orderId}</td>
                  <td>{order.customerName}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{formatPrice(order.totalAmount)}</td>
                  <td><StatusBadge status={order.orderStatus} /></td>
                  <td><Link to={`/admin/orders/${order._id}`} className="btn btn-outline btn-sm">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
