const { v4: uuidv4 } = require("uuid");
const { orders } = require("../models/store");
const WalletService = require("./walletService");
const FulfillmentService = require("./fulfillmentService");

class OrderService {
  /**
   * Create a new order:
   *  1. Validate wallet balance
   *  2. Debit wallet atomically
   *  3. Create order record
   *  4. Call fulfillment API
   *  5. Store fulfillment ID
   */
  static async createOrder(clientId, amount) {
    // Step 1 & 2: Debit wallet (validates balance internally)
    const orderId = uuidv4();

    const { wallet, ledgerEntry } = await WalletService.debit(
      clientId,
      amount,
      `Order debit - ${orderId}`,
      orderId
    );

    // Step 3: Create order record with PENDING status
    const order = {
      orderId,
      clientId,
      amount,
      status: "PENDING",
      fulfillmentId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    orders.set(orderId, order);

    // Step 4 & 5: Call fulfillment API and store ID
    try {
      const fulfillmentId = await FulfillmentService.fulfill(clientId, orderId);
      order.fulfillmentId = fulfillmentId;
      order.status = "CONFIRMED";
      order.updatedAt = new Date().toISOString();
    } catch (fulfillmentError) {
      // Fulfillment failed — mark order but keep the debit
      // (in production, you'd implement a retry queue or compensation)
      order.status = "FULFILLMENT_FAILED";
      order.updatedAt = new Date().toISOString();
      console.error("Fulfillment failed for order:", orderId, fulfillmentError);
    }

    return order;
  }

  /**
   * Get order by ID, scoped to the requesting client.
   */
  static getOrder(orderId, clientId) {
    const order = orders.get(orderId);

    if (!order) {
      throw { status: 404, message: "Order not found" };
    }

    if (order.clientId !== clientId) {
      throw { status: 403, message: "Access denied: order belongs to another client" };
    }

    return order;
  }
}

module.exports = OrderService;
