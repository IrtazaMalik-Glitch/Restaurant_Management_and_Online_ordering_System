// pages/Cart.jsx - the shopping cart
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import PageHeader from "../components/PageHeader";
import { formatPrice, getDeliveryFee, handleImageError, FREE_DELIVERY_ABOVE } from "../utils/helpers";

function Cart() {
  const { cartItems, subtotal, increaseQuantity, decreaseQuantity, removeFromCart, clearCart } = useCart();

  const deliveryFee = getDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;

  if (cartItems.length === 0) {
    return (
      <div className="container page center">
        <div className="modal-emoji">🛒</div>
        <h1 className="page-title">Your Cart is Empty</h1>
        <p className="page-subtitle">Looks like you haven't added any food yet.</p>
        <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader label="Your order" title="Shopping Cart" subtitle="Review your items before checkout." />
      <div className="container page">

      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map((item) => (
            <div className="cart-item" key={item._id}>
              <img src={item.image} alt={item.name} onError={handleImageError} />
              <div className="cart-item-info">
                <h3>{item.name}</h3>
                <p>{formatPrice(item.price)} each</p>
              </div>
              <div className="quantity-control">
                <button onClick={() => decreaseQuantity(item._id)} disabled={item.quantity <= 1}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => increaseQuantity(item._id)}>+</button>
              </div>
              <p className="cart-item-total">{formatPrice(item.price * item.quantity)}</p>
              <button className="btn btn-danger btn-sm" onClick={() => removeFromCart(item._id)}>
                Remove
              </button>
            </div>
          ))}
          <button className="btn btn-outline btn-sm" onClick={clearCart}>Clear Cart</button>
        </div>

        <div className="summary-card">
          <h2>Order Summary</h2>
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span>{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</span>
          </div>
          {deliveryFee > 0 ? (
            <div className="free-delivery-bar">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(subtotal / FREE_DELIVERY_ABOVE) * 100}%` }}></div>
              </div>
              <p className="hint">Add {formatPrice(FREE_DELIVERY_ABOVE - subtotal)} more for free delivery 🚚</p>
            </div>
          ) : (
            <p className="hint text-success">🎉 You get free delivery!</p>
          )}
          <div className="summary-row summary-total"><span>Total</span><span>{formatPrice(total)}</span></div>
          <Link to="/checkout" className="btn btn-primary btn-block">Proceed to Checkout</Link>
          <Link to="/menu" className="btn btn-outline btn-block">Continue Shopping</Link>
        </div>
      </div>
      </div>
    </div>
  );
}

export default Cart;
