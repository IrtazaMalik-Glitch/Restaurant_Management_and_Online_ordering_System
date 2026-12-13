// components/Navbar.jsx
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false); // for the mobile menu
  const [scrolled, setScrolled] = useState(false); // adds a shadow after scrolling down

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    closeMenu();
    // Go to the homepage first, so protected pages don't redirect to Login
    navigate("/");
    await logout();
  };

  return (
    <header className={scrolled ? "navbar scrolled" : "navbar"}>
      <div className="container navbar-inner">
        <Link to="/" className="logo" onClick={closeMenu}>
          <img src="/logo.svg" alt="Spice Garden logo" />
          <span>Spice <span>Garden</span></span>
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/menu" onClick={closeMenu}>Menu</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
          <NavLink to="/cart" onClick={closeMenu} className="cart-link">
            🛒 Cart {cartCount > 0 && <span className="cart-badge" key={cartCount}>{cartCount}</span>}
          </NavLink>

          {user ? (
            <>
              {user.role === "admin" ? (
                <NavLink to="/admin" onClick={closeMenu}>Admin Panel</NavLink>
              ) : (
                <NavLink to="/account" onClick={closeMenu}>My Account</NavLink>
              )}
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMenu}>Login</NavLink>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
