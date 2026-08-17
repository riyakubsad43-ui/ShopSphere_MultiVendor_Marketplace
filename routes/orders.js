const router = require("express").Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const { auth, role } = require("../middleware/auth");

router.post("/", auth, role("customer"), async (req, res) => {
  try {
    const { items, address } = req.body;
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const ids = items.map(i => i.product);
    const products = await Product.find({ _id: { $in: ids } });

    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = products.find(p => String(p._id) === String(item.product));
      if (!product) return res.status(404).json({ message: "Product not found" });
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `${product.name} has insufficient stock` });
      }

      total += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        seller: product.seller
      });

      product.stock -= item.quantity;
      await product.save();
    }

    const order = await Order.create({
      customer: req.user.id,
      items: orderItems,
      total,
      address
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/mine", auth, async (req, res) => {
  const orders = await Order.find({ customer: req.user.id })
    .populate("items.seller", "name storeName")
    .sort({ createdAt: -1 });
  res.json(orders);
});

router.get("/seller", auth, role("seller"), async (req, res) => {
  const orders = await Order.find({ "items.seller": req.user.id })
    .populate("customer", "name email")
    .sort({ createdAt: -1 });
  res.json(orders);
});

router.patch("/:id/status", auth, role("seller", "admin"), async (req, res) => {
  const allowed = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"];
  if (!allowed.includes(req.body.status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const filter = req.user.role === "admin"
    ? { _id: req.params.id }
    : { _id: req.params.id, "items.seller": req.user.id };

  const order = await Order.findOneAndUpdate(filter, { status: req.body.status }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

module.exports = router;
