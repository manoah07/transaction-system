const express = require("express");
const router = express.Router();
const { getBalance } = require("../controllers/walletController");
const { requireClientId } = require("../middleware/validators");

// GET /wallet/balance
router.get("/balance", requireClientId, getBalance);

module.exports = router;
