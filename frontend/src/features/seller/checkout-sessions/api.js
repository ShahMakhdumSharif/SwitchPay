import client from "../../../shared/api/client.js";

export async function fetchCheckoutSessions() {
  const response = await client.get("/api/checkout-sessions");
  return response.data;
}

export async function createCheckoutSession(body) {
  const response = await client.post("/api/checkout-sessions", body);
  return response.data;
}
