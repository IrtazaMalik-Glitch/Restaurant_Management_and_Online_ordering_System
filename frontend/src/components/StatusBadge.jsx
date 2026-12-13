// components/StatusBadge.jsx - a coloured label for an order status
function StatusBadge({ status }) {
  // "Out for Delivery" -> "status-out-for-delivery"
  const className = "status-badge status-" + status.toLowerCase().replace(/ /g, "-");
  return <span className={className}>{status}</span>;
}

export default StatusBadge;
