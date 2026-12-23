// controllers/orderController.js
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Food = require("../models/Food");
const {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  DELIVERY_FEE,
  FREE_DELIVERY_ABOVE,
  MAX_QUANTITY_PER_ITEM,
  DELIVERY_TIME_MINUTES,
} = require("../utils/constants");
const { sendOrderEmail, sendNewOrderAlert } = require("../utils/sendEmail");
const { sendOwnerWhatsApp, notifyCustomerWhatsApp } = require("../utils/sendWhatsApp");

// Creates a readable, unique order ID like "ORD-20261212-483920"
const generateOrderId = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(100000 + Math.random() * 900000);
  return `ORD-${date}-${random}`;
};

// POST /api/orders  (logged-in customer)
// The frontend only sends food IDs and quantities.
// All prices are read from the database so nobody can fake a cheaper price.
const createOrder = async (req, res) => {
  const { customerName, phone, address, instructions, paymentMethod, items } = req.body;

  // 1. Validate delivery information
  if ([customerName, phone, address].some((v) => v !== undefined && typeof v !== "string")) {
    return res.status(400).json({ message: "Name, phone and address must be text" });
  }
  if (instructions !== undefined && (typeof instructions !== "string" || instructions.length > 300)) {
    return res.status(400).json({ message: "Instructions must be text of at most 300 characters" });
  }
  if (!customerName || !phone || !address) {
    return res.status(400).json({ message: "Name, phone and address are required" });
  }
  if (!/^[0-9+\-\s]{7,15}$/.test(phone)) {
    return res.status(400).json({ message: "Please enter a valid phone number" });
  }
  if (address.trim().length < 10) {
    return res.status(400).json({ message: "Please enter a complete delivery address" });
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ message: "Only Cash on Delivery is available" });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty" });
  }

  // 2. Build the order items using real database prices
  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    if (!item || typeof item !== "object") {
      return res.status(400).json({ message: "Invalid item in cart" });
    }
    const quantity = Number(item.quantity);

    if (typeof item.food !== "string" || !mongoose.isValidObjectId(item.food)) {
      return res.status(400).json({ message: "Invalid food item in cart" });
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY_PER_ITEM) {
      return res.status(400).json({
        message: `Quantity must be between 1 and ${MAX_QUANTITY_PER_ITEM}`,
      });
    }

    const food = await Food.findById(item.food);
    if (!food) {
      return res.status(400).json({ message: "A food item in your cart no longer exists" });
    }
    if (!food.available) {
      return res.status(400).json({ message: `${food.name} is currently not available` });
    }

    // If the same food appears twice, merge the quantities
    const existing = orderItems.find((i) => i.food.toString() === food._id.toString());
    if (existing) {
      existing.quantity += quantity;
    } else {
      orderItems.push({
        food: food._id,
        name: food.name,
        image: food.image,
        price: food.price,
        quantity,
      });
    }
    subtotal += food.price * quantity;
  }

  // 3. Calculate delivery fee and total
  const deliveryFee = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const totalAmount = subtotal + deliveryFee;

  // 4. Save the order with status "Pending"
  const order = await Order.create({
    orderId: generateOrderId(),
    userId: req.user._id,
    customerName: customerName.trim(),
    phone: phone.trim(),
    address: address.trim(),
    instructions: instructions || "",
    items: orderItems,
    subtotal,
    deliveryFee,
    totalAmount,
    paymentMethod,
    orderStatus: "Pending",
  });

  // 5. Emails (sent in the background, so the customer doesn't wait)
  sendOrderEmail(order, req.user.email, "placed"); // to the customer
  sendNewOrderAlert(order); // to the restaurant
  sendOwnerWhatsApp(order); // WhatsApp message with the order details to the owner
  notifyCustomerWhatsApp(order, "placed"); // optional message to the customer

  res.status(201).json({ message: "Order placed successfully", order });
};

// GET /api/orders  (logged in)
// Admin gets ALL orders (optionally filtered by ?status=...).
// A customer only gets their OWN orders.
const getOrders = async (req, res) => {
  const filter = {};

  if (req.user.role !== "admin") {
    filter.userId = req.user._id;
  }
  if (req.query.status && ORDER_STATUSES.includes(req.query.status)) {
    filter.orderStatus = req.query.status;
  }

  const orders = await Order.find(filter)
    .populate("userId", "name email")
    .sort({ createdAt: -1 });
  res.json(orders);
};

// GET /api/orders/:id  (logged in)
const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate("userId", "name email");
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  // Customers may only view their own orders
  const isOwner = order.userId && order.userId._id.toString() === req.user._id.toString();
  if (req.user.role !== "admin" && !isOwner) {
    return res.status(403).json({ message: "You can only view your own orders" });
  }

  res.json(order);
};

// PUT /api/orders/:id  (logged in)
// Admin: can change the status to any valid status.
//   - "Confirmed" starts the delivery timer (see utils/orderAutoUpdater.js)
//   - "Delivered" finishes the order straight away
// Customer: can only cancel their own order while it is still "Pending".
const updateOrder = async (req, res) => {
  const { orderStatus } = req.body;

  if (!ORDER_STATUSES.includes(orderStatus)) {
    return res.status(400).json({ message: "Invalid order status" });
  }

  const order = await Order.findById(req.params.id).populate("userId", "name email");
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  if (req.user.role !== "admin") {
    const isOwner = order.userId && order.userId._id.toString() === req.user._id.toString();
    if (!isOwner) {
      return res.status(403).json({ message: "You can only update your own orders" });
    }
    if (orderStatus !== "Cancelled" || order.orderStatus !== "Pending") {
      return res.status(400).json({ message: "You can only cancel an order that is still pending" });
    }
  }

  const oldStatus = order.orderStatus;
  // Same status again: do nothing (stops "Confirm" from restarting the delivery timer)
  if (oldStatus === orderStatus) {
    return res.json({ message: "Order status updated", order });
  }
  const now = new Date();
  order.orderStatus = orderStatus;

  if (orderStatus === "Confirmed") {
    // Start the delivery timer
    order.autoProgress = true;
    order.confirmedAt = now;
    order.estimatedDeliveryAt = new Date(now.getTime() + DELIVERY_TIME_MINUTES * 60 * 1000);
    order.deliveredAt = null;
  } else if (orderStatus === "Delivered") {
    order.autoProgress = false;
    order.deliveredAt = now;
  } else if (orderStatus === "Pending" || orderStatus === "Cancelled") {
    // Stop the timer
    order.autoProgress = false;
    order.confirmedAt = null;
    order.estimatedDeliveryAt = null;
    order.deliveredAt = null;
  }
  // "Preparing" / "Out for Delivery" chosen by hand: the timer keeps running

  await order.save();

  // Email the customer when something important changed
  if (oldStatus !== orderStatus && order.userId) {
    const events = { Confirmed: "confirmed", Delivered: "delivered", Cancelled: "cancelled" };
    if (events[orderStatus]) {
      sendOrderEmail(order, order.userId.email, events[orderStatus]);
      notifyCustomerWhatsApp(order, events[orderStatus]);
    }
  }

  res.json({ message: "Order status updated", order });
};

module.exports = { createOrder, getOrders, getOrderById, updateOrder };
