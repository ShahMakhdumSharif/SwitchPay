import client from "../../../shared/api/client.js";

// SELLER gets only their own settlements, ADMIN gets all of them
export async function fetchSettlements() {
  const response = await client.get("/api/settlements");
  return response.data;
}

// ADMIN only: pays every pending settlement to the merchants
export async function runSettlement() {
  const response = await client.post("/api/settlements/run");
  return response.data;
}
