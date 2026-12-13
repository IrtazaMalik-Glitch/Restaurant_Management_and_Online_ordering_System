// utils/constants.js
// Values that are shared by different parts of the backend.

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const PAYMENT_METHODS = ["Cash on Delivery"];

// Delivery rules (prices are in Pakistani Rupees)
const DELIVERY_FEE = 150;
const FREE_DELIVERY_ABOVE = 2000; // orders with subtotal >= 2000 get free delivery
const MAX_QUANTITY_PER_ITEM = 20;

// How many minutes after the admin clicks "Confirm" the order becomes "Delivered".
// You can change it in backend/.env with DELIVERY_TIME_MINUTES=3
const DELIVERY_TIME_MINUTES = Number(process.env.DELIVERY_TIME_MINUTES) || 2;

module.exports = {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  DELIVERY_FEE,
  FREE_DELIVERY_ABOVE,
  MAX_QUANTITY_PER_ITEM,
  DELIVERY_TIME_MINUTES,
};
