import client from "../../shared/api/client.js";

export async function processRefund({ transactionRef, amount, reason }) {
  const response = await client.post("/api/adjustments/refunds", {
    transactionRef: transactionRef.trim(),
    amount: Number(amount),
    reason: reason.trim(),
  });
  return response.data;
}
