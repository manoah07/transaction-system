/**
 * In-Memory Data Store
 * Simulates database tables using Maps for O(1) lookups.
 * 
 * Wallets:   Map<clientId, { clientId, balance, createdAt, updatedAt }>
 * Orders:    Map<orderId, { orderId, clientId, amount, status, fulfillmentId, createdAt, updatedAt }>
 * Ledger:    Array<{ id, clientId, type, amount, balanceBefore, balanceAfter, reference, description, createdAt }>
 */

const wallets = new Map();
const orders = new Map();
const ledger = [];

// Mutex-like lock per client to ensure atomic wallet operations
const locks = new Map();

const acquireLock = async (clientId) => {
  while (locks.get(clientId)) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  locks.set(clientId, true);
};

const releaseLock = (clientId) => {
  locks.delete(clientId);
};

module.exports = {
  wallets,
  orders,
  ledger,
  acquireLock,
  releaseLock,
};
