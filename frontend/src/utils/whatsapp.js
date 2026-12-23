// utils/whatsapp.js
// Lets the admin send the order details to the customer on WhatsApp with one click.
// It opens WhatsApp (app or web) with the message already written; the admin just presses Send.
// This works without any setup, because it uses WhatsApp's "click to chat" link.
import { RESTAURANT } from "./restaurantInfo";
import { formatPrice } from "./helpers";

const COUNTRY_CODE = "92"; // Pakistan: used for numbers typed like 0328-5580982

// "0328-5580982" -> "923285580982"  (wa.me wants digits only, with the country code)
export const toWhatsAppNumber = (phone) => {
  const hasPlus = String(phone || "").trim().startsWith("+");
  let digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (hasPlus) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return COUNTRY_CODE + digits.slice(1);
  if (digits.startsWith(COUNTRY_CODE)) return digits;
  return COUNTRY_CODE + digits;
};

// The sentence at the top of the message for each order status
const STATUS_TEXT = {
  Pending: "We received your order ✅ and will confirm it shortly.",
  Confirmed: "Your order is confirmed ✅ Our chefs have started on your food.",
  Preparing: "Your order is being prepared 👨‍🍳",
  "Out for Delivery": "Your order is out for delivery 🛵 It will reach you soon.",
  Delivered: "Your order has been delivered 🛵 Enjoy your meal! Please rate it on our website ⭐",
  Cancelled: "Your order was cancelled. If this is a mistake, please call us.",
};

export const buildOrderMessage = (order) => {
  const lines = order.items.map((i) => `• ${i.quantity} x ${i.name} – ${formatPrice(i.price * i.quantity)}`);
  return [
    `*${RESTAURANT.name}* 🍽️`,
    `Hello ${order.customerName},`,
    STATUS_TEXT[order.orderStatus] || "Here are your order details.",
    "",
    `*Order ID:* ${order.orderId}`,
    ...lines,
    "",
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Delivery: ${order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}`,
    `*Total (Cash on Delivery): ${formatPrice(order.totalAmount)}*`,
    "",
    `📍 ${order.address}`,
    `📞 Questions? Call ${RESTAURANT.phone}`,
  ].join("\n");
};

// The link that opens WhatsApp with the customer's chat and the message ready
export const whatsappLink = (order) =>
  `https://wa.me/${toWhatsAppNumber(order.phone)}?text=${encodeURIComponent(buildOrderMessage(order))}`;
