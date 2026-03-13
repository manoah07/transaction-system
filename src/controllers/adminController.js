const WalletService = require("../services/walletService");

const creditWallet = async (req, res) => {
  try {
    const { client_id, amount } = req.body;
    const result = await WalletService.credit(client_id, amount);

    return res.status(200).json({
      success: true,
      message: `Credited ₹${amount} to client ${client_id}`,
      data: result,
    });
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
};

const debitWallet = async (req, res) => {
  try {
    const { client_id, amount } = req.body;
    const result = await WalletService.debit(client_id, amount);

    return res.status(200).json({
      success: true,
      message: `Debited ₹${amount} from client ${client_id}`,
      data: result,
    });
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({
      success: false,
      error: error.message || "Internal server error",
      ...(error.currentBalance !== undefined && {
        currentBalance: error.currentBalance,
        requestedAmount: error.requestedAmount,
      }),
    });
  }
};

module.exports = { creditWallet, debitWallet };
