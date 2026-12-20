import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://e-commerce-api-3wara.vercel.app";

export function authHeaders() {
  const token = localStorage.getItem("token");

  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default async function getAllUsers() {
  const { data } = await axios.request({
    url: `${API_BASE_URL}/users/all`,
    method: "GET",
    headers: authHeaders(),
  });
  return data;
}
