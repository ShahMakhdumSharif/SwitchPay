import client from "../../../shared/api/client.js";

export async function fetchEntriesByTransactionRef(transactionRef) {
  const response = await client.get("/api/ledger/entries", {
    params: { transactionRef: transactionRef.trim() },
  });
  return response.data;
}

export async function fetchAccountStatement(accountNo) {
  const response = await client.get(
    `/api/ledger/accounts/${encodeURIComponent(accountNo.trim())}`
  );
  return response.data;
}

export async function fetchRecentTransactions(limit = 6) {
  const response = await client.get("/api/transactions", {
    params: { page: 0, size: limit },
  });
  return response.data?.content || [];
}

export async function fetchLedgerAccounts() {
  const response = await client.get("/api/accounts");
  return Array.isArray(response.data) ? response.data : [];
}
