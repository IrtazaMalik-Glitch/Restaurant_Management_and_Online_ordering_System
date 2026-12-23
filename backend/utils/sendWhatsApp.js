// utils/sendWhatsApp.js
// Sends WhatsApp messages with the Twilio WhatsApp API:
//   1. NEW ORDER  -> to the restaurant OWNER (always, when Twilio is set up)
//   2. status updates -> to the CUSTOMER (only if WHATSAPP_NOTIFY_CUSTOMER=true)
//
// Settings come from backend/.env:
//   TWILIO_ACCOUNT_SID    your Twilio Account SID
//   TWILIO_AUTH_TOKEN     your Twilio Auth Token
//   TWILIO_WHATSAPP_FROM  the WhatsApp number that sends, e.g. whatsapp:+14155238886 (Twilio sandbox)
//   DEFAULT_COUNTRY_CODE  used for numbers typed like 0328... (92 = Pakistan)
//   RESTAURANT_WHATSAPP   the owner's WhatsApp number (default: the number on the Contact page)
//   WHATSAPP_NOTIFY_CUSTOMER  "true" to also message the customer about their order
//
// If these are empty, WhatsApp messages are simply skipped (like emails),
// so the website still works without them.

const RESTAURANT_NAME = "Spice Garden";
const RESTAURANT_PHONE = "0328-5580982";

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString()}`;

// Turns a phone number typed by a customer into international format.
//   "0328-5580982"  -> "+923285580982"
//   "923285580982"  -> "+923285580982"
//   "+44 7700 900123" -> "+447700900123"
// Returns null if it does not look like a real number.
const normalizePhone = (phone, countryCode = process.env.DEFAULT_COUNTRY_CODE || "92") => {
  let text = String(phone || "").trim();
  const hasPlus = text.startsWith("+");
  let digits = text.replace(/\D/g, "");
  if (!digits) return null;

  if (hasPlus) {
    // already international
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2); // 0092... -> 92...
  } else if (digits.startsWith("0")) {
    digits = countryCode + digits.slice(1); // 0328... -> 92328...
  } else if (!digits.startsWith(countryCode)) {
    digits = countryCode + digits; // 328... -> 92328...
  }

  if (digits.length < 8 || digits.length > 15) return null;
  return "+" + digits;
};

// What each event says at the top of the message
const EVENT_TEXT = {
  placed: "We received your order ✅ and will confirm it shortly.",
  confirmed: "Your order is confirmed ✅ Our chefs have started on your food.",
  delivered: "Your order has been delivered 🛵 Enjoy your meal! Please rate it on our website ⭐",
  cancelled: "Your order was cancelled. If this is a mistake, please call us.",
};

// Builds the WhatsApp text. WhatsApp shows *text* in bold.
const buildOrderMessage = (order, event) => {
  const lines = order.items.map((item) => `• ${item.quantity} x ${item.name} – ${formatPrice(item.price * item.quantity)}`);
  return [
    `*${RESTAURANT_NAME}* 🍽️`,
    `Hello ${order.customerName},`,
    EVENT_TEXT[event] || "Here are your order details.",
    "",
    `*Order ID:* ${order.orderId}`,
    ...lines,
    "",
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Delivery: ${order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}`,
    `*Total (Cash on Delivery): ${formatPrice(order.totalAmount)}*`,
    "",
    `📍 ${order.address}`,
    `📞 Questions? Call ${RESTAURANT_PHONE}`,
  ].join("\n");
};

// The message the OWNER receives when a customer places an order
const buildOwnerMessage = (order) => {
  const lines = order.items.map((item) => `• ${item.quantity} x ${item.name} – ${formatPrice(item.price * item.quantity)}`);
  return [
    `🔔 *New order – ${RESTAURANT_NAME}*`,
    "",
    `*Order ID:* ${order.orderId}`,
    `*Customer:* ${order.customerName}`,
    `*Phone:* ${order.phone}`,
    `*Address:* ${order.address}`,
    ...(order.instructions ? [`*Instructions:* ${order.instructions}`] : []),
    "",
    ...lines,
    "",
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Delivery: ${order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}`,
    `*Total (Cash on Delivery): ${formatPrice(order.totalAmount)}*`,
    "",
    "Open Admin → Orders to confirm it.",
  ].join("\n");
};

// Sends one WhatsApp message. It NEVER throws, so a failure can't break an order.
const sendWhatsApp = async (to, body) => {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  if (!sid || !token || !from) {
    console.log(`[whatsapp] Skipped message to ${to} (TWILIO_* settings not set in .env)`);
    return false;
  }

  try {
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        To: `whatsapp:${to}`,
        From: from.startsWith("whatsapp:") ? from : `whatsapp:${from}`,
        Body: body,
      }),
      signal: AbortSignal.timeout(10000), // give up after 10 seconds
    });

    if (!response.ok) {
      const info = await response.text().catch(() => "");
      console.error(`[whatsapp] Twilio refused the message to ${to}: ${response.status} ${info.slice(0, 200)}`);
      return false;
    }
    console.log(`[whatsapp] Sent to ${to}`);
    return true;
  } catch (error) {
    console.error(`[whatsapp] Could not send to ${to}: ${error.message}`);
    return false;
  }
};

// Sends the order details to the customer's phone number.
// event is one of: "placed", "confirmed", "delivered", "cancelled".
// Callers do not wait for it: the API answers right away, the message is sent in the background.
const sendOrderWhatsApp = (order, event) => {
  const to = normalizePhone(order.phone);
  if (!to) {
    console.log(`[whatsapp] Skipped: "${order.phone}" is not a usable phone number`);
    return Promise.resolve(false);
  }
  return sendWhatsApp(to, buildOrderMessage(order, event));
};

// Sends the NEW ORDER details to the restaurant owner's WhatsApp number.
// The number comes from RESTAURANT_WHATSAPP in .env, or the Contact page number by default.
const sendOwnerWhatsApp = (order) => {
  const to = normalizePhone(process.env.RESTAURANT_WHATSAPP || RESTAURANT_PHONE);
  if (!to) {
    console.log("[whatsapp] Skipped: the owner's WhatsApp number is not valid");
    return Promise.resolve(false);
  }
  return sendWhatsApp(to, buildOwnerMessage(order));
};

// Status messages to the CUSTOMER are optional (WHATSAPP_NOTIFY_CUSTOMER=true),
// because in the Twilio sandbox every customer phone would have to join first.
const notifyCustomerWhatsApp = (order, event) =>
  process.env.WHATSAPP_NOTIFY_CUSTOMER === "true" ? sendOrderWhatsApp(order, event) : Promise.resolve(false);

module.exports = { sendOrderWhatsApp, sendOwnerWhatsApp, notifyCustomerWhatsApp, sendWhatsApp, normalizePhone, buildOrderMessage, buildOwnerMessage };
