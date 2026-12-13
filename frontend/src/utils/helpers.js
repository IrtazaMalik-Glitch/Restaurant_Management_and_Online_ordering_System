// utils/helpers.js
// Small helper functions used on many pages.

// These match the backend rules in backend/utils/constants.js.
// The frontend only SHOWS an estimate; the backend calculates the real total.
export const DELIVERY_FEE = 150;
export const FREE_DELIVERY_ABOVE = 2000;

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export const getDeliveryFee = (subtotal) => {
  if (subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE) return 0;
  return DELIVERY_FEE;
};

// 1500 -> "Rs. 1,500"
export const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString()}`;

// "2026-12-12T10:30:00Z" -> "12 Dec 2026, 3:30 pm"
export const formatDate = (date) =>
  new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// Shows a placeholder if a food image fails to load
export const handleImageError = (event) => {
  event.target.onerror = null;
  event.target.src = "/placeholder-food.svg";
};

// Statuses where the order is being prepared or delivered
export const ACTIVE_STATUSES = ["Confirmed", "Preparing", "Out for Delivery"];

// 83000 milliseconds -> "1:23"
export const formatCountdown = (milliseconds) => {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};
