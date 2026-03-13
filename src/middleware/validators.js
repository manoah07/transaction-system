/**
 * Validates that client-id header is present.
 */
const requireClientId = (req, res, next) => {
  const clientId = req.headers["client-id"];
  if (!clientId || typeof clientId !== "string" || clientId.trim() === "") {
    return res.status(400).json({
      success: false,
      error: "Missing or invalid 'client-id' header",
    });
  }
  req.clientId = clientId.trim();
  next();
};

/**
 * Validates amount in request body.
 */
const validateAmount = (req, res, next) => {
  const { amount } = req.body;

  if (amount === undefined || amount === null) {
    return res.status(400).json({ success: false, error: "Amount is required" });
  }

  const numAmount = Number(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ success: false, error: "Amount must be a positive number" });
  }

  if (!Number.isFinite(numAmount)) {
    return res.status(400).json({ success: false, error: "Amount must be a finite number" });
  }

  // Round to 2 decimal places to avoid floating point issues
  req.body.amount = Math.round(numAmount * 100) / 100;
  next();
};

/**
 * Validates client_id in request body (for admin routes).
 */
const validateClientId = (req, res, next) => {
  const { client_id } = req.body;
  if (!client_id || typeof client_id !== "string" || client_id.trim() === "") {
    return res.status(400).json({
      success: false,
      error: "client_id is required in request body",
    });
  }
  req.body.client_id = client_id.trim();
  next();
};

module.exports = { requireClientId, validateAmount, validateClientId };
