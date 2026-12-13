// context/ToastContext.jsx
// Small pop-up messages in the corner ("Added to cart!") that disappear by themselves.
import { createContext, useContext, useState } from "react";
import { Link } from "react-router-dom";

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  // Shows a message for 3 seconds. "link" is optional: { to: "/cart", text: "View cart" }
  const showToast = (text, link) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, text, link }]);
    setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div className="toast" key={toast.id}>
            <span>{toast.text}</span>
            {toast.link && <Link to={toast.link.to}>{toast.link.text}</Link>}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
