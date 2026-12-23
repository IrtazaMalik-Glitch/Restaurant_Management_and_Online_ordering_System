// utils/orderAutoUpdater.js
// After the admin clicks "Confirm", the order moves forward by itself:
//
//   Confirmed  ->  Preparing  ->  Out for Delivery  ->  Delivered
//   (0%)           (25%)          (60%)                 (100% of the delivery time)
//
// Every few seconds we check all running orders and update their status
// based on how much time has passed since they were confirmed.
const Order = require("../models/Order");
const { sendOrderEmail } = require("./sendEmail");
const { notifyCustomerWhatsApp } = require("./sendWhatsApp");

const CHECK_EVERY_SECONDS = 3;

// Works out which status an order should have, based on the time
const getStatusForTime = (order, now) => {
  const total = order.estimatedDeliveryAt - order.confirmedAt;
  const passed = now - order.confirmedAt;
  const progress = passed / total; // 0 = just confirmed, 1 = delivery time reached

  if (progress >= 1) return "Delivered";
  if (progress >= 0.6) return "Out for Delivery";
  if (progress >= 0.25) return "Preparing";
  return "Confirmed";
};

// The normal order of steps, used to only ever move FORWARD
const STEPS = ["Confirmed", "Preparing", "Out for Delivery", "Delivered"];

const updateRunningOrders = async () => {
  const now = new Date();
  const orders = await Order.find({
    autoProgress: true,
    orderStatus: { $in: ["Confirmed", "Preparing", "Out for Delivery"] },
  }).populate("userId", "email");

  for (const order of orders) {
    const newStatus = getStatusForTime(order, now);

    // Only move forward (if the admin already moved it further by hand, keep that)
    if (STEPS.indexOf(newStatus) <= STEPS.indexOf(order.orderStatus)) continue;

    order.orderStatus = newStatus;
    if (newStatus === "Delivered") {
      order.deliveredAt = now;
      order.autoProgress = false; // finished
      if (order.userId) sendOrderEmail(order, order.userId.email, "delivered");
      notifyCustomerWhatsApp(order, "delivered");
    }
    await order.save();
    console.log(`[orders] ${order.orderId} is now "${newStatus}"`);
  }
};

const startOrderAutoUpdater = () => {
  setInterval(() => {
    updateRunningOrders().catch((error) => {
      console.error("[orders] Auto update failed:", error.message);
    });
  }, CHECK_EVERY_SECONDS * 1000);
};

module.exports = { startOrderAutoUpdater };
