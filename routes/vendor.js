const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const Order = require("../models/Order");
const vendorAuth = require("../middleware/vendor");

// SELLER DASHBOARD
router.get("/dashboard", vendorAuth, async (req, res) => {
  try {
    const products = await Product.find({
      seller: req.user.id
    });

    res.json({
      message: "Seller dashboard",
      seller: req.user,
      totalProducts: products.length,
      products
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to load seller dashboard"
    });
  }
});

module.exports = router;