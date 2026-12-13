// components/AdminLayout.jsx - admin pages with a sidebar on the left
import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import api from "../services/api";

function AdminLayout() {
  const [newOrders, setNewOrders] = useState(0); // number of Pending orders

  // Check for new (Pending) orders every 10 seconds, to show a red badge
  useEffect(() => {
    const checkNewOrders = () => {
      api
        .get("/orders", { params: { status: "Pending" } })
        .then((res) => setNewOrders(res.data.length))
        .catch(() => {}); // a failed check is not important
    };
    checkNewOrders();
    const timer = setInterval(checkNewOrders, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="dashboard-layout">
      <aside className="sidebar admin-sidebar">
        <h3>Admin Panel</h3>
        <NavLink to="/admin" end>📊 Dashboard</NavLink>
        <NavLink to="/admin/orders">
          🧾 Orders {newOrders > 0 && <span className="sidebar-badge">{newOrders} new</span>}
        </NavLink>
        <NavLink to="/admin/foods" end>🍔 Manage Foods</NavLink>
        <NavLink to="/admin/foods/add">➕ Add Food</NavLink>
        <NavLink to="/admin/categories">📂 Categories</NavLink>
        <NavLink to="/admin/customers">👥 Customers</NavLink>
        <NavLink to="/admin/reviews">⭐ Reviews</NavLink>
      </aside>
      <section className="dashboard-content">
        {/* The selected admin page is shown here */}
        <Outlet />
      </section>
    </div>
  );
}

export default AdminLayout;
