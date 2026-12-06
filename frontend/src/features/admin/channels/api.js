import client from "../../../shared/api/client.js";

export async function fetchChannels() {
  const response = await client.get("/api/channels");
  return response.data;
}

export async function createChannel(body) {
  const response = await client.post("/api/channels", body);
  return response.data;
}

export async function updateChannel(id, body) {
  const response = await client.put(`/api/channels/${id}`, body);
  return response.data;
}

// soft delete: the backend only marks the channel INACTIVE
export async function deactivateChannel(id) {
  await client.delete(`/api/channels/${id}`);
}
