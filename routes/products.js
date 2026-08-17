const router = require("express").Router();
const Product = require("../models/Product");
const { auth, role } = require("../middleware/auth");

router.get("/", async (req, res) => {
  try {
    const { category, search, seller } = req.query;
    const filter = {};
    if (category && category !== "All") filter.category = category;
    if (seller) filter.seller = seller;
    if (search) filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } }
    ];

    const products = await Product.find(filter)
      .populate("seller", "name storeName")
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/mine", auth, role("seller"), async (req, res) => {
  const products = await Product.find({ seller: req.user.id }).sort({ createdAt: -1 });
  res.json(products);
});

router.post("/", auth, role("seller", "admin"), async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, seller: req.user.id });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", auth, role("seller", "admin"), async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, ...(req.user.role === "seller" ? { seller: req.user.id } : {}) },
    req.body,
    { new: true }
  );
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

router.delete("/:id", auth, role("seller", "admin"), async (req, res) => {
  const product = await Product.findOneAndDelete({
    _id: req.params.id,
    ...(req.user.role === "seller" ? { seller: req.user.id } : {})
  });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product deleted" });
});

module.exports = router;
