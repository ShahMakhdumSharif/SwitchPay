import client from "../../../shared/api/client.js";

export async function fetchAdjustments(transactionRef) {
  const params = {};
  if (transactionRef && transactionRef.trim()) {
    params.transactionRef = transactionRef.trim();
  }
  const response = await client.get("/api/adjustments", { params });
  return Array.isArray(response.data) ? response.data : [];
}

export async function processReversal({ transactionRef, reason }) {
  const response = await client.post("/api/adjustments/reversals", {
    transactionRef: transactionRef.trim(),
    reason: reason.trim(),
  });
  return response.data;
}
