const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: String,
    price: Number,
    quantity: Number,
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  }],
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"],
    default: "Pending"
  },
  address: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Order", orderSchema);
