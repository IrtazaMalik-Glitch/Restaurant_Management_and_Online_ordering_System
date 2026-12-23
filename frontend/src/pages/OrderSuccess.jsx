// pages/OrderSuccess.jsx - order confirmation message
import { Link, useLocation } from "react-router-dom";
import { formatPrice } from "../utils/helpers";
import { ownerWhatsappLink } from "../utils/whatsapp";
import { RESTAURANT } from "../utils/restaurantInfo";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state && location.state.order; // sent from the Checkout page

  return (
    <div className="container page center">
      <div className="success-card">
        <div className="success-icon">✓</div>
        <h1>Order Placed Successfully!</h1>
        {order ? (
          <>
            <p>Thank you, {order.customerName}. Your order has been received.</p>
            <p className="order-id">Order ID: <strong>{order.orderId}</strong></p>
            <p>Total to pay on delivery: <strong>{formatPrice(order.totalAmount)}</strong></p>
            <p>Status: <strong>{order.orderStatus}</strong></p>
            <div className="whatsapp-box">
              <p>Send your order to the restaurant on WhatsApp so it is prepared quickly.</p>
              <a className="btn btn-whatsapp" href={ownerWhatsappLink(order)} target="_blank" rel="noreferrer">
                💬 Send order on WhatsApp ({RESTAURANT.phone})
              </a>
              <small>WhatsApp opens with your order already written. Just press Send.</small>
            </div>
            <div className="hero-buttons center-buttons">
              <Link to={`/account/orders/${order._id}`} className="btn btn-primary">Track Order</Link>
              <Link to="/menu" className="btn btn-outline">Order More</Link>
            </div>
          </>
        ) : (
          <Link to="/account/orders" className="btn btn-primary">View My Orders</Link>
        )}
      </div>
    </div>
  );
}

export default OrderSuccess;
