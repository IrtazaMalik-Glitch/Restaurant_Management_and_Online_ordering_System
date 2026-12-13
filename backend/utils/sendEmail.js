// utils/sendEmail.js
// Sends order emails with Nodemailer through Gmail (or any SMTP server).
//
// Settings come from backend/.env:
//   EMAIL_USER = the Gmail address that sends the emails
//   EMAIL_PASS = a Gmail "App Password" (NOT your normal Gmail password)
//
// If these are empty, emails are simply skipped and a message is printed,
// so the website still works without email set up.
const nodemailer = require("nodemailer");

const RESTAURANT_NAME = "Spice Garden";
const RESTAURANT_PHONE = "0328-5580982";

// Creates the "transporter" (the connection to the email server) once
let transporter = null;
const getTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null; // email is not configured
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || "smtp.gmail.com",
      port: Number(process.env.EMAIL_PORT) || 465,
      secure: (Number(process.env.EMAIL_PORT) || 465) === 465, // port 465 uses SSL
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

// Sends one email. It NEVER throws, so a failed email can't break an order.
const sendEmail = async (to, subject, html) => {
  const mailer = getTransporter();
  if (!mailer) {
    console.log(`[email] Skipped "${subject}" to ${to} (EMAIL_USER / EMAIL_PASS not set in .env)`);
    return;
  }
  try {
    await mailer.sendMail({
      from: `"${RESTAURANT_NAME}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[email] Sent "${subject}" to ${to}`);
  } catch (error) {
    console.error(`[email] Could not send "${subject}" to ${to}: ${error.message}`);
  }
};

// Makes user text safe to put inside HTML
const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString()}`;

// Builds the order summary table used in every order email
const orderSummaryHtml = (order) => {
  const rows = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding:6px 0">${item.quantity} x ${escapeHtml(item.name)}</td>
          <td style="padding:6px 0;text-align:right">${formatPrice(item.price * item.quantity)}</td>
        </tr>`
    )
    .join("");

  return `
    <p><strong>Order ID:</strong> ${order.orderId}</p>
    <table style="width:100%;border-collapse:collapse;border-top:1px solid #eee">
      ${rows}
      <tr><td style="padding:6px 0;border-top:1px solid #eee">Subtotal</td><td style="text-align:right;border-top:1px solid #eee">${formatPrice(order.subtotal)}</td></tr>
      <tr><td style="padding:6px 0">Delivery Fee</td><td style="text-align:right">${order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}</td></tr>
      <tr><td style="padding:6px 0;font-weight:bold;color:#c0392b">Total (Cash on Delivery)</td><td style="text-align:right;font-weight:bold;color:#c0392b">${formatPrice(order.totalAmount)}</td></tr>
    </table>
    <p><strong>Deliver to:</strong> ${escapeHtml(order.customerName)}, ${escapeHtml(order.phone)}<br/>${escapeHtml(order.address)}</p>`;
};

// Wraps the content in a simple branded email layout
const emailLayout = (title, message, order) => `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#333">
    <div style="background:#c0392b;color:#fff;padding:18px 24px;border-radius:10px 10px 0 0">
      <h2 style="margin:0">🍽️ ${RESTAURANT_NAME}</h2>
    </div>
    <div style="border:1px solid #eee;border-top:none;padding:24px;border-radius:0 0 10px 10px">
      <h3 style="margin-top:0">${title}</h3>
      <p>${message}</p>
      ${orderSummaryHtml(order)}
      <p style="color:#888;font-size:13px">Questions? Call us at ${RESTAURANT_PHONE}.</p>
    </div>
  </div>`;

// The email text for each order event
const MESSAGES = {
  placed: {
    subject: "We received your order",
    title: "Thank you for your order! 🎉",
    text: "Your order has been received and is waiting for the restaurant to confirm it.",
  },
  confirmed: {
    subject: "Your order is confirmed",
    title: "Your order is confirmed ✅",
    text: "Our chefs have started on your food. It should arrive in a few minutes.",
  },
  delivered: {
    subject: "Your order has been delivered",
    title: "Your order has been delivered 🛵",
    text: "Enjoy your meal! Please pay the total amount to the rider (Cash on Delivery).",
  },
  cancelled: {
    subject: "Your order was cancelled",
    title: "Your order was cancelled",
    text: "Your order has been cancelled. If this is a mistake, please contact us.",
  },
};

// Sends the customer an email about their order.
// event is one of: "placed", "confirmed", "delivered", "cancelled"
const sendOrderEmail = (order, customerEmail, event) => {
  const msg = MESSAGES[event];
  if (!msg || !customerEmail) return;
  const subject = `${msg.subject} - ${order.orderId}`;
  // Not awaited on purpose: the API answers right away and the email is sent in the background
  sendEmail(customerEmail, subject, emailLayout(msg.title, msg.text, order));
};

// Tells the restaurant (EMAIL_USER inbox) that a new order arrived
const sendNewOrderAlert = (order) => {
  const restaurantEmail = process.env.RESTAURANT_EMAIL || process.env.EMAIL_USER;
  if (!restaurantEmail) return;
  sendEmail(
    restaurantEmail,
    `🔔 New order ${order.orderId} - ${formatPrice(order.totalAmount)}`,
    emailLayout("New order received", "Open the Admin Panel → Orders to confirm it.", order)
  );
};

module.exports = { sendOrderEmail, sendNewOrderAlert };
