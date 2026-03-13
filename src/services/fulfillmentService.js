const axios = require("axios");

const FULFILLMENT_API_URL = "https://jsonplaceholder.typicode.com/posts";

class FulfillmentService {
  /**
   * Calls the external fulfillment API and returns the fulfillment ID.
   * @param {string} clientId
   * @param {string} orderId
   * @returns {Promise<number>} fulfillmentId
   */
  static async fulfill(clientId, orderId) {
    try {
      const response = await axios.post(
        FULFILLMENT_API_URL,
        {
          userId: clientId,
          title: orderId,
        },
        {
          headers: { "Content-Type": "application/json" },
          timeout: 10000,
        }
      );

      if (!response.data || !response.data.id) {
        throw new Error("Fulfillment API returned invalid response");
      }

      return response.data.id;
    } catch (error) {
      if (error.response) {
        throw {
          status: 502,
          message: "Fulfillment API returned an error",
          details: `Status: ${error.response.status}`,
        };
      } else if (error.request) {
        throw {
          status: 503,
          message: "Fulfillment API is unreachable",
          details: error.message,
        };
      }
      throw {
        status: 500,
        message: "Fulfillment service error",
        details: error.message,
      };
    }
  }
}

module.exports = FulfillmentService;
