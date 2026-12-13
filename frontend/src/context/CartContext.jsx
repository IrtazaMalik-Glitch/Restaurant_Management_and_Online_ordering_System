// context/CartContext.jsx
// Stores the shopping cart. The cart is saved in localStorage
// so it is not lost when the page is refreshed.
import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();
const MAX_QUANTITY = 20; // same limit as the backend

// Read the saved cart from localStorage (or start with an empty cart)
const loadCart = () => {
  try {
    const saved = localStorage.getItem("cart");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCart);

  // Save the cart every time it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Add a food to the cart, or increase its quantity if it is already there
  const addToCart = (food, quantity = 1) => {
    setCartItems((items) => {
      const existing = items.find((item) => item._id === food._id);
      if (existing) {
        return items.map((item) =>
          item._id === food._id
            ? { ...item, quantity: Math.min(item.quantity + quantity, MAX_QUANTITY) }
            : item
        );
      }
      return [
        ...items,
        { _id: food._id, name: food.name, price: food.price, image: food.image, quantity },
      ];
    });
  };

  const increaseQuantity = (id) => {
    setCartItems((items) =>
      items.map((item) =>
        item._id === id ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) } : item
      )
    );
  };

  // Decrease quantity; quantity never goes below 1 (use Remove to delete)
  const decreaseQuantity = (id) => {
    setCartItems((items) =>
      items.map((item) =>
        item._id === id ? { ...item, quantity: Math.max(item.quantity - 1, 1) } : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCartItems((items) => items.filter((item) => item._id !== id));
  };

  const clearCart = () => setCartItems([]);

  // Derived values
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        MAX_QUANTITY,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
