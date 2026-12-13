// pages/customer/MyOrders.jsx - order history of the logged-in customer
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import StatusBadge from "../../components/StatusBadge";
import OrderProgress from "../../components/OrderProgress";
import { formatDate, formatPrice } from "../../utils/helpers";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load my orders now and every 10 seconds, so status changes show up by themselves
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

  if (loading) return <Loader text="Loading your orders..." />;

  return (
    <div>
      <h1 className="page-title left">My Orders</h1>
      <Message type="error">{error}</Message>

      {orders.length === 0 ? (
        <p className="empty-text">
          You have not placed any orders yet. <Link to="/menu">Browse the menu</Link>
        </p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>{order.orderId}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{order.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                  <td>{formatPrice(order.totalAmount)}</td>
                  <td>
                    <StatusBadge status={order.orderStatus} />
                    <OrderProgress order={order} />
                  </td>
                  <td className="actions">
                    <Link to={`/account/orders/${order._id}`} className="btn btn-outline btn-sm">View</Link>
                    {order.orderStatus === "Delivered" && !order.reviewed && (
                      <Link to={`/account/orders/${order._id}`} className="btn btn-primary btn-sm">⭐ Rate</Link>
                    )}
                    {order.reviewed && <span className="hint" style={{ margin: 0 }}>✓ Rated</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MyOrders;
