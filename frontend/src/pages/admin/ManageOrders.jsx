// pages/admin/ManageOrders.jsx
// The admin's order desk:
//  - New orders appear here automatically (the list refreshes every 5 seconds)
//  - "Confirm" starts the delivery timer, "Reject" cancels the order
//  - Confirmed orders show a live countdown and become "Delivered" by themselves
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import StatusBadge from "../../components/StatusBadge";
import OrderProgress from "../../components/OrderProgress";
import { ACTIVE_STATUSES, formatDate, formatPrice } from "../../utils/helpers";
import { whatsappLink } from "../../utils/whatsapp";

const REFRESH_SECONDS = 5;

// The tabs at the top. Each tab has a test that says which orders belong in it.
const TABS = [
  { name: "All", test: () => true },
  { name: "New", test: (o) => o.orderStatus === "Pending" },
  { name: "In Progress", test: (o) => ACTIVE_STATUSES.includes(o.orderStatus) },
  { name: "Delivered", test: (o) => o.orderStatus === "Delivered" },
  { name: "Cancelled", test: (o) => o.orderStatus === "Cancelled" },
];

function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyId, setBusyId] = useState(null); // the order whose button was just clicked
  const knownPendingIds = useRef(null); // remembers which new orders we have already seen

  // Loads all orders from the server
  const loadOrders = async () => {
    try {
      const res = await api.get("/orders");
      setOrders(res.data);
      setError("");

      // Show a message when a NEW pending order arrives
      const pendingIds = res.data.filter((o) => o.orderStatus === "Pending").map((o) => o._id);
      if (knownPendingIds.current) {
        const newOnes = pendingIds.filter((id) => !knownPendingIds.current.includes(id));
        if (newOnes.length > 0) {
          setSuccess(`🔔 ${newOnes.length} new order(s) received!`);
        }
      }
      knownPendingIds.current = pendingIds;
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Load once, then refresh every few seconds
  useEffect(() => {
    loadOrders();
    const timer = setInterval(loadOrders, REFRESH_SECONDS * 1000);
    return () => clearInterval(timer);
  }, []);

  // Sends a new status to the server and updates that order in the table
  const changeStatus = async (order, newStatus, successText) => {
    setError("");
    setSuccess("");
    setBusyId(order._id);
    try {
      const res = await api.put(`/orders/${order._id}`, { orderStatus: newStatus });
      setOrders((list) => list.map((o) => (o._id === order._id ? res.data.order : o)));
      setSuccess(successText);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirm = (order) => {
    changeStatus(order, "Confirmed", `Order ${order.orderId} confirmed. The delivery timer has started.`);
  };

  const handleReject = (order) => {
    if (window.confirm(`Reject order ${order.orderId}? The customer will be told it was cancelled.`)) {
      changeStatus(order, "Cancelled", `Order ${order.orderId} was rejected.`);
    }
  };

  const handleDeliverNow = (order) => {
    changeStatus(order, "Delivered", `Order ${order.orderId} marked as delivered.`);
  };

  // The buttons / info shown in the "Action" column, depending on the status
  const renderAction = (order) => {
    const busy = busyId === order._id;

    if (order.orderStatus === "Pending") {
      return (
        <div className="actions">
          <button className="btn btn-success btn-sm" disabled={busy} onClick={() => handleConfirm(order)}>
            ✓ Confirm
          </button>
          <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => handleReject(order)}>
            ✕ Reject
          </button>
        </div>
      );
    }

    if (ACTIVE_STATUSES.includes(order.orderStatus)) {
      return (
        <div>
          <OrderProgress order={order} />
          <button className="link-button" disabled={busy} onClick={() => handleDeliverNow(order)}>
            Mark delivered now
          </button>
        </div>
      );
    }

    if (order.orderStatus === "Delivered") {
      return <button className="btn btn-success btn-sm" disabled>✅ Order Delivered</button>;
    }

    return <span className="text-danger">Cancelled</span>;
  };

  const currentTab = TABS.find((t) => t.name === activeTab);
  const visibleOrders = orders.filter(currentTab.test);

  return (
    <div>
      <div className="section-header">
        <h1 className="page-title left">Manage Orders</h1>
        <span className="hint live-hint">● Live – refreshes every {REFRESH_SECONDS}s</span>
      </div>

      <div className="filter-buttons tabs-left">
        {TABS.map((tab) => (
          <button
            key={tab.name}
            className={activeTab === tab.name ? "filter-btn active" : "filter-btn"}
            onClick={() => setActiveTab(tab.name)}
          >
            {tab.name} ({orders.filter(tab.test).length})
          </button>
        ))}
      </div>

      <Message type="error">{error}</Message>
      <Message type="success">{success}</Message>

      {loading ? (
        <Loader />
      ) : visibleOrders.length === 0 ? (
        <p className="empty-text">No orders here.</p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Phone</th><th>Date</th><th>Total</th><th>Status</th><th>Action</th><th></th></tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order._id} className={order.orderStatus === "Pending" ? "row-new" : ""}>
                  <td>{order.orderId}</td>
                  <td>{order.customerName}</td>
                  <td>{order.phone}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{formatPrice(order.totalAmount)}</td>
                  <td><StatusBadge status={order.orderStatus} /></td>
                  <td className="action-cell">{renderAction(order)}</td>
                  <td className="actions">
                    <Link to={`/admin/orders/${order._id}`} className="btn btn-outline btn-sm">Details</Link>
                    <a className="btn btn-whatsapp btn-sm" href={whatsappLink(order)} target="_blank" rel="noreferrer" title="Send the order details to the customer on WhatsApp">💬 WhatsApp</a>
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

export default ManageOrders;
