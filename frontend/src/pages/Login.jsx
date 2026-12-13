// pages/Login.jsx
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import Message from "../components/Message";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password");
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      // Go back to the page the user wanted, or to their dashboard
      const from = location.state && location.state.from;
      if (from) navigate(from);
      else navigate(user.role === "admin" ? "/admin" : "/account");
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-split">
        <div className="auth-side">
          <h2>Hungry? 😋</h2>
          <p>Log in to order your favourite dishes and track them live.</p>
          <ul>
            <li>✓ Fresh food, cooked to order</li>
            <li>✓ Live order tracking</li>
            <li>✓ Cash on Delivery</li>
          </ul>
        </div>
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Welcome Back</h1>
        <p className="page-subtitle">Login to order your favourite food</p>
        <Message type="error">{error}</Message>

        <div className="form-group">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
        <div className="demo-box">
          <strong>Demo accounts</strong><br />
          Customer: customer@test.com / customer123<br />
          Admin: admin@restaurant.com / admin123
        </div>
      </form>
      </div>
    </div>
  );
}

export default Login;
