// components/Modal.jsx - a pop-up window shown above the page
import { useEffect } from "react";

function Modal({ onClose, children }) {
  // Close the pop-up with the Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    // Clicking the dark background closes the pop-up
    <div className="modal-overlay" onClick={onClose}>
      {/* stopPropagation: clicks inside the white box should NOT close it */}
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        {children}
      </div>
    </div>
  );
}

export default Modal;
