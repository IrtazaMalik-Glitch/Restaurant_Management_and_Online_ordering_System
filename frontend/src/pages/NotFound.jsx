// pages/NotFound.jsx - shown for unknown URLs
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="container page center">
      <h1 className="page-title">404 - Page Not Found</h1>
      <p className="page-subtitle">Sorry, the page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">Go Home</Link>
    </div>
  );
}

export default NotFound;
