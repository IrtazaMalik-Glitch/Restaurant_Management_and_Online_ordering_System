// pages/admin/ManageCustomers.jsx - view and remove customers
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import { formatDate, formatPrice } from "../../utils/helpers";

function ManageCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api
      .get("/users")
      .then((res) => setCustomers(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (customer) => {
    if (!window.confirm(`Delete customer "${customer.name}"? Their past orders will be kept.`)) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/users/${customer._id}`);
      setCustomers(customers.filter((c) => c._id !== customer._id));
      setSuccess("Customer deleted");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="page-title left">Customers ({customers.length})</h1>
      <Message type="error">{error}</Message>
      <Message type="success">{success}</Message>

      <input
        className="search-input"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Orders</th><th>Delivered Spend</th><th>Joined</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.phone || "-"}</td>
                <td>{c.address || "-"}</td>
                <td>{c.orderCount}</td>
                <td>{formatPrice(c.totalSpent)}</td>
                <td>{formatDate(c.createdAt)}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="empty-text">No customers found.</p>}
      </div>
    </div>
  );
}

export default ManageCustomers;
