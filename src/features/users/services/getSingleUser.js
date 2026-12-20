import axios from "axios";
import { authHeaders } from "./getUsers";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://e-commerce-api-3wara.vercel.app";

export default async function getSingleUser(userId) {
  const { data } = await axios.request({
    url: `${API_BASE_URL}/users/${userId}`,
    method: "GET",
    headers: authHeaders(),
  });
  return data;
}
