// pages/Checkout.jsx - delivery details and placing the order
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api, { getErrorMessage } from "../services/api";
import Message from "../components/Message";
import PageHeader from "../components/PageHeader";
import { formatPrice, getDeliveryFee } from "../utils/helpers";
import { ownerWhatsappLink } from "../utils/whatsapp";

function Checkout() {
  const { user } = useAuth();
  const { cartItems, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  // Pre-fill the form with the saved profile details
  const [formData, setFormData] = useState({
    customerName: user.name || "",
    phone: user.phone || "",
    address: user.address || "",
    instructions: "",
    paymentMethod: "Cash on Delivery",
  });
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  const deliveryFee = getDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.customerName || !formData.phone || !formData.address) {
      setError("Please fill in your name, phone number and address");
      return;
    }

    setPlacing(true);

    // Open the WhatsApp tab NOW (inside the click), because browsers block pop-ups
    // that are opened later. We fill in the order message as soon as the order is saved.
    const whatsappTab = window.open("", "_blank");

    try {
      // We only send food IDs and quantities. The server looks up the real prices.
      const res = await api.post("/orders", {
        ...formData,
        items: cartItems.map((item) => ({ food: item._id, quantity: item.quantity })),
      });
      // Order saved: send the order details to the owner's WhatsApp (the customer presses Send)
      if (whatsappTab) whatsappTab.location.href = ownerWhatsappLink(res.data.order);
      navigate("/order-success", { state: { order: res.data.order } });
      clearCart();
    } catch (err) {
      if (whatsappTab) whatsappTab.close(); // the order failed, so no message
      setError(getErrorMessage(err));
      setPlacing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container page center">
        <h1 className="page-title">Nothing to Checkout</h1>
        <p className="page-subtitle">Your cart is empty.</p>
        <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader label="Almost there" title="Checkout" subtitle="Enter your delivery details and place your order." />
      <div className="container page">

      <div className="cart-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <h2>Delivery Information</h2>
          <Message type="error">{error}</Message>

          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input name="customerName" value={formData.customerName} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Phone Number *</label>
              <input name="phone" value={formData.phone} onChange={handleChange} placeholder="03XX-XXXXXXX" />
            </div>
          </div>

          <div className="form-group">
            <label>Delivery Address *</label>
            <textarea name="address" rows="3" value={formData.address} onChange={handleChange} placeholder="House #, street, area, city" />
          </div>

          <div className="form-group">
            <label>Additional Instructions (optional)</label>
            <textarea name="instructions" rows="2" value={formData.instructions} onChange={handleChange} placeholder="e.g. Less spicy, ring the bell" />
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <label className="radio-option">
              <input type="radio" name="paymentMethod" value="Cash on Delivery" checked readOnly />
              💵 Cash on Delivery
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={placing}>
            {placing ? "Placing order..." : `Place Order (${formatPrice(total)})`}
          </button>
        </form>

        <div className="summary-card">
          <h2>Order Summary</h2>
          {cartItems.map((item) => (
            <div className="summary-row" key={item._id}>
              <span>{item.quantity} x {item.name}</span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
          <hr />
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span>{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</span>
          </div>
          <div className="summary-row summary-total"><span>Total</span><span>{formatPrice(total)}</span></div>
          <p className="hint">Final prices are confirmed by the restaurant when you place the order.</p>
        </div>
      </div>
      </div>
    </div>
  );
}

export default Checkout;
