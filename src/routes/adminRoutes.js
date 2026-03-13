const express = require("express");
const router = express.Router();
const { creditWallet, debitWallet } = require("../controllers/adminController");
const { validateAmount, validateClientId } = require("../middleware/validators");

// POST /admin/wallet/credit
router.post("/wallet/credit", validateClientId, validateAmount, creditWallet);

// POST /admin/wallet/debit
router.post("/wallet/debit", validateClientId, validateAmount, debitWallet);

module.exports = router;
