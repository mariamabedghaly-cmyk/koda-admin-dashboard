import axios from "axios";
import { authHeaders } from "./getUsers";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://e-commerce-api-3wara.vercel.app";

export default async function changeUserRole(userId, role) {
  const request = await axios.request({
    method: "PATCH",
    url: `${API_BASE_URL}/auth/change-role`,
    data: { userId, role },
    headers: authHeaders(),
  });
  return request;
}
