// components/Footer.jsx
import { Link } from "react-router-dom";
import { RESTAURANT } from "../utils/restaurantInfo";

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>🍽️ Spice Garden</h3>
          <p>Fresh food, fast delivery and flavours you will remember. Order online today!</p>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://x.com" target="_blank" rel="noreferrer">Twitter</a>
          </div>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/menu">Our Menu</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/cart">Cart</Link></li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul>
            <li>📍 {RESTAURANT.address}</li>
            <li>📞 <a href={RESTAURANT.phoneLink}>{RESTAURANT.phone}</a></li>
            <li className="break-word">✉️ <a href={`mailto:${RESTAURANT.email}`}>{RESTAURANT.email}</a></li>
          </ul>
        </div>
        <div>
          <h4>Opening Hours</h4>
          <ul>
            <li>{RESTAURANT.hoursWeekdays}</li>
            <li>{RESTAURANT.hoursWeekend}</li>
          </ul>
        </div>
      </div>
      <p className="footer-bottom">
        © {new Date().getFullYear()} Spice Garden. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
