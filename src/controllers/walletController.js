const WalletService = require("../services/walletService");

const getBalance = (req, res) => {
  try {
    const balance = WalletService.getBalance(req.clientId);

    return res.status(200).json({
      success: true,
      data: balance,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
};

module.exports = { getBalance };
