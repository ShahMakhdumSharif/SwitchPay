import client from "../../../shared/api/client.js";

export async function fetchOpsSummary() {
  const response = await client.get("/api/ops/summary");
  return response.data;
}

// params: status, channel, from, to, page, size (empty values are skipped)
export async function fetchOpsTransactions(params) {
  const clean = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      clean[key] = value;
    }
  });
  const response = await client.get("/api/ops/transactions", { params: clean });
  return response.data;
}

export async function fetchFailedTransactions() {
  const response = await client.get("/api/ops/failed");
  return response.data;
}

export async function fetchStuckTransactions(olderThanMinutes) {
  const response = await client.get("/api/ops/stuck", { params: { olderThanMinutes } });
  return response.data;
}
