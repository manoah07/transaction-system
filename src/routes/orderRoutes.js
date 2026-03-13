const express = require("express");
const router = express.Router();
const { createOrder, getOrder } = require("../controllers/orderController");
const { requireClientId, validateAmount } = require("../middleware/validators");

// POST /orders
router.post("/", requireClientId, validateAmount, createOrder);

// GET /orders/:orderId
router.get("/:orderId", requireClientId, getOrder);

module.exports = router;
