const OrderService = require("../services/orderService");

const createOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    const order = await OrderService.createOrder(req.clientId, amount);

    const statusCode = order.status === "CONFIRMED" ? 201 : 207;

    return res.status(statusCode).json({
      success: true,
      message:
        order.status === "CONFIRMED"
          ? "Order created and fulfilled successfully"
          : "Order created but fulfillment failed — will retry",
      data: order,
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

const getOrder = (req, res) => {
  try {
    const { orderId } = req.params;
    const order = OrderService.getOrder(orderId, req.clientId);

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
};

module.exports = { createOrder, getOrder };
