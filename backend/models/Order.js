// models/Order.js
const mongoose = require("mongoose");
const { ORDER_STATUSES, PAYMENT_METHODS } = require("../utils/constants");

// Each item in an order. We copy the name and price at the time of ordering,
// so old orders stay correct even if the admin changes the food price later.
const orderItemSchema = new mongoose.Schema(
  {
    food: { type: mongoose.Schema.Types.ObjectId, ref: "Food", required: true },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true }, // e.g. ORD-20261212-4821
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    instructions: { type: String, default: "", trim: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: "Cash on Delivery",
    },
    orderStatus: { type: String, enum: ORDER_STATUSES, default: "Pending" },

    // ----- Delivery timer (filled in when the admin clicks "Confirm") -----
    // autoProgress = true means the server moves the order forward by itself:
    // Confirmed -> Preparing -> Out for Delivery -> Delivered
    autoProgress: { type: Boolean, default: false },
    confirmedAt: { type: Date, default: null },
    estimatedDeliveryAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },

    // true after the customer has rated this order
    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
