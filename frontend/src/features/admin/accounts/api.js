import client from "../../../shared/api/client.js";

/**
 * Fetch all banking accounts (ADMIN sees all).
 * GET /api/accounts
 */
export async function fetchAllAccounts() {
  const response = await client.get("/api/accounts");
  return response.data;
}

/**
 * Fetch users so admin can select an owner when creating an account.
 * GET /api/users
 */
export async function fetchUsersList() {
  const response = await client.get("/api/users");
  return response.data;
}

/**
 * Create a new account for a user.
 * POST /api/accounts
 */
export async function createAccount({ accountNo, userId, type, initialBalance }) {
  const response = await client.post("/api/accounts", {
    accountNo: accountNo.trim(),
    userId: Number(userId),
    type,
    initialBalance: Number(initialBalance || 0),
    currency: "BDT",
  });
  return response.data;
}

/**
 * Update account status (e.g. ACTIVE or FROZEN).
 * PUT /api/accounts/{no}
 */
export async function updateAccountStatus(accountNo, status) {
  const response = await client.put(`/api/accounts/${encodeURIComponent(accountNo)}`, {
    status,
  });
  return response.data;
}

/**
 * Soft-close an account (sets status to CLOSED).
 * DELETE /api/accounts/{no}
 */
export async function closeAccount(accountNo) {
  await client.delete(`/api/accounts/${encodeURIComponent(accountNo)}`);
}
