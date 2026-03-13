const { v4: uuidv4 } = require("uuid");
const { wallets, ledger, acquireLock, releaseLock } = require("../models/store");

class WalletService {
  /**
   * Get or create a wallet for a client.
   */
  static getOrCreateWallet(clientId) {
    if (!wallets.has(clientId)) {
      wallets.set(clientId, {
        clientId,
        balance: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
    return wallets.get(clientId);
  }

  /**
   * Get wallet balance for a client.
   */
  static getBalance(clientId) {
    const wallet = this.getOrCreateWallet(clientId);
    return { clientId: wallet.clientId, balance: wallet.balance };
  }

  /**
   * Credit amount to a client's wallet (with lock for atomicity).
   */
  static async credit(clientId, amount, description = "Admin credit") {
    await acquireLock(clientId);
    try {
      const wallet = this.getOrCreateWallet(clientId);
      const balanceBefore = wallet.balance;

      wallet.balance += amount;
      wallet.updatedAt = new Date().toISOString();

      const entry = {
        id: uuidv4(),
        clientId,
        type: "CREDIT",
        amount,
        balanceBefore,
        balanceAfter: wallet.balance,
        reference: null,
        description,
        createdAt: new Date().toISOString(),
      };
      ledger.push(entry);

      return { wallet: { clientId: wallet.clientId, balance: wallet.balance }, ledgerEntry: entry };
    } finally {
      releaseLock(clientId);
    }
  }

  /**
   * Debit amount from a client's wallet (with lock for atomicity).
   */
  static async debit(clientId, amount, description = "Admin debit", reference = null) {
    await acquireLock(clientId);
    try {
      const wallet = this.getOrCreateWallet(clientId);

      if (wallet.balance < amount) {
        throw {
          status: 400,
          message: "Insufficient wallet balance",
          currentBalance: wallet.balance,
          requestedAmount: amount,
        };
      }

      const balanceBefore = wallet.balance;

      wallet.balance -= amount;
      wallet.updatedAt = new Date().toISOString();

      const entry = {
        id: uuidv4(),
        clientId,
        type: "DEBIT",
        amount,
        balanceBefore,
        balanceAfter: wallet.balance,
        reference,
        description,
        createdAt: new Date().toISOString(),
      };
      ledger.push(entry);

      return { wallet: { clientId: wallet.clientId, balance: wallet.balance }, ledgerEntry: entry };
    } finally {
      releaseLock(clientId);
    }
  }
}

module.exports = WalletService;
