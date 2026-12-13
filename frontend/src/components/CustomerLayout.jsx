// components/CustomerLayout.jsx - customer account pages with a side menu
import { NavLink, Outlet } from "react-router-dom";

function CustomerLayout() {
  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h3>My Account</h3>
        <NavLink to="/account" end>🏠 Dashboard</NavLink>
        <NavLink to="/account/orders">🧾 My Orders</NavLink>
        <NavLink to="/account/profile">👤 My Profile</NavLink>
        <NavLink to="/menu">🍕 Order Food</NavLink>
      </aside>
      <section className="dashboard-content">
        <Outlet />
      </section>
    </div>
  );
}

export default CustomerLayout;
