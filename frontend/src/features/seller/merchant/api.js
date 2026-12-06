import client from "../../../shared/api/client.js";

// a seller has at most one merchant, so the list has 0 or 1 item
export async function fetchMyMerchant() {
  const response = await client.get("/api/merchants");
  return response.data[0] || null;
}

export async function registerMerchant(body) {
  const response = await client.post("/api/merchants", body);
  return response.data;
}

export async function updateMerchant(id, body) {
  const response = await client.put(`/api/merchants/${id}`, body);
  return response.data;
}
