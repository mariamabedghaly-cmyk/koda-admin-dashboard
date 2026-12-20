import axios from "axios";
import { authHeaders } from "./getUsers";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://e-commerce-api-3wara.vercel.app";

export default async function deleteUser(id) {
  const request = await axios.request({
    method: "DELETE",
    url: `${API_BASE_URL}/users/${id}`,
    headers: authHeaders(),
  });
  return request;
}
